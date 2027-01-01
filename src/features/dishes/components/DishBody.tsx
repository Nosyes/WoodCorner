import { Card } from '../../../components/ui/Card';
import { strings } from '../../../lib/strings';
import { formatQuantity, type DishContent } from '../dishSchema';

const text = strings.dishes;

/** Nguyên liệu và các bước, dùng cho chi tiết món và đề xuất món. */
export function DishBody({ dish }: { dish: DishContent }) {
  return (
    <>
      <Card>
        <h2 className="mb-1 text-xl">{text.ingredients}</h2>
        <ul>
          {dish.ingredients.map((item) => (
            <li key={item.name} className="flex justify-between gap-3 border-b border-kitchen py-2">
              <span className="min-w-0 break-words">{item.name}</span>
              <span>
                {[item.quantity === null ? null : formatQuantity(item.quantity), item.unit]
                  .filter(Boolean)
                  .join(' ')}
              </span>
            </li>
          ))}
        </ul>
      </Card>
      <Steps title={text.prepSteps} steps={dish.prepSteps} />
      <Steps title={text.cookingSteps} steps={dish.cookingSteps} />
    </>
  );
}

function Steps({ title, steps }: { title: string; steps: string[] }) {
  if (steps.length === 0) return null;
  return (
    <Card>
      <h2 className="mb-1 text-xl">{title}</h2>
      <ol className="list-inside list-decimal">
        {steps.map((step, index) => (
          <li key={index} className="py-1 break-words">
            {step}
          </li>
        ))}
      </ol>
    </Card>
  );
}
