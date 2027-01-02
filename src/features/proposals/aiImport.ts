import { z } from 'zod';
import { CATEGORIES } from '../../lib/catalog';
import { strings } from '../../lib/strings';
import type { DishContent } from '../dishes';

const text = strings.aiImport;

/** Giữ nguyên văn theo docs/03-chuc-nang.md mục F3. */
export const AI_PROMPT = `Hãy phân tích nội dung tôi gửi và liệt kê các món ăn có trong đó.
Chỉ trả về JSON, không giải thích, theo đúng cấu trúc:
{"dishes":[{"name":"","category":"","ingredients":[{"name":"","quantity":null,"unit":null}],"prep_steps":[],"cooking_steps":[]}]}
category chỉ được là một trong: special, canh, mon_man, rau, mon_sang, mon_phu, an_vat, trang_mieng.
Không rõ số lượng hoặc đơn vị thì để null. Không tự bịa nguyên liệu.`;

const name = (error: string) => z.string({ error }).trim().min(1, error);
const steps = z
  .array(z.string({ error: text.notText }), { error: text.notList })
  .nullish()
  .transform((rows) => (rows ?? []).map((row) => row.trim()).filter(Boolean));

const dishSchema = z
  .object(
    {
      name: name(text.nameMissing),
      category: z.enum(CATEGORIES, { error: text.categoryWrong(CATEGORIES.join(', ')) }),
      ingredients: z
        .array(
          z.object(
            {
              name: name(text.nameMissing),
              quantity: z
                .number({ error: text.quantityWrong })
                .positive(text.quantityWrong)
                .nullish()
                .transform((value) => value ?? null),
              unit: z
                .string({ error: text.notText })
                .nullish()
                .transform((value) => value?.trim() || null),
            },
            { error: text.ingredientWrong },
          ),
          { error: text.ingredientsMissing },
        )
        .min(1, text.ingredientsMissing),
      prep_steps: steps,
      cooking_steps: steps,
    },
    { error: text.dishWrong },
  )
  .transform(({ prep_steps: prepSteps, cooking_steps: cookingSteps, ...dish }): DishContent => ({
    ...dish,
    prepSteps,
    cookingSteps,
  }));

const answerSchema = z.object(
  { dishes: z.array(dishSchema, { error: text.dishesMissing }).min(1, text.dishesMissing) },
  { error: text.dishesMissing },
);

/** Khối { … } bắt đầu ở `start`, bỏ qua dấu ngoặc nằm trong chuỗi. */
function blockAt(pasted: string, start: number): string | null {
  let depth = 0;
  let inString = false;
  for (let i = start; i < pasted.length; i++) {
    const char = pasted[i];
    if (inString) {
      if (char === '\\') i++;
      else if (char === '"') inString = false;
    } else if (char === '"') inString = true;
    else if (char === '{') depth++;
    else if (char === '}' && --depth === 0) return pasted.slice(start, i + 1);
  }
  return null;
}

/** Khối JSON đầu tiên đọc được, dù có chữ thừa hay ```json bao quanh. */
function firstJson(pasted: string): unknown {
  let start = pasted.indexOf('{');
  while (start >= 0) {
    const block = blockAt(pasted, start);
    if (block) {
      try {
        return JSON.parse(block);
      } catch {
        // Chữ thừa có dấu ngoặc, tìm tiếp khối sau.
      }
    }
    start = pasted.indexOf('{', start + 1);
  }
  return undefined;
}

/** "Món 2, nguyên liệu 1, số lượng" từ đường dẫn lỗi của Zod. */
function describePath(path: readonly PropertyKey[]): string {
  const [, dish, field, row, subField] = path;
  const parts: string[] = [];
  if (typeof dish === 'number') parts.push(text.dish(dish + 1));
  if (typeof row === 'number') parts.push(text.row(String(field), row + 1));
  else if (field !== undefined) parts.push(text.field(String(field)));
  if (subField !== undefined) parts.push(text.field(String(subField)));
  return parts.join(', ');
}

export type AiAnswer = { ok: true; dishes: DishContent[] } | { ok: false; errors: string[] };

export function parseAiAnswer(pasted: string): AiAnswer {
  const json = firstJson(pasted);
  if (json === undefined) return { ok: false, errors: [text.noJson] };
  const result = answerSchema.safeParse(json);
  if (result.success) return { ok: true, dishes: result.data.dishes };
  return {
    ok: false,
    errors: result.error.issues.map(({ path, message }) => {
      const where = describePath(path);
      return where ? `${where}: ${message}` : message;
    }),
  };
}
