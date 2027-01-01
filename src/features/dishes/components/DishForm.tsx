import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useFieldArray, useForm, useWatch, type Control } from 'react-hook-form';
import { Button } from '../../../components/ui/Button';
import { Notice } from '../../../components/ui/Notice';
import { Sheet } from '../../../components/ui/Modal';
import { TextField } from '../../../components/ui/TextField';
import { CATEGORIES } from '../../../lib/catalog';
import { errorMessage } from '../../../lib/errors';
import { strings } from '../../../lib/strings';
import { normalizeName } from '../../../lib/text';
import { useDishes, useIngredientNames, useSaveDish, type Dish } from '../api/dishesApi';
import {
  dishFormSchema,
  emptyIngredient,
  toFormValues,
  type DishContent,
  type DishFormValues,
  type DishInput,
} from '../dishSchema';

const text = strings.dishes;

/** Thêm món mới, hoặc sửa `dish`. */
export function DishForm({ dish, onClose }: { dish?: Dish; onClose: () => void }) {
  const save = useSaveDish();
  return (
    <DishFormSheet
      title={dish ? text.editTitle : text.add}
      submitLabel={text.save}
      initial={dish}
      editingId={dish?.id}
      pending={save.isPending}
      error={save.error}
      onSubmit={(values) => save.mutate({ ...values, id: dish?.id }, { onSuccess: onClose })}
      onClose={onClose}
    />
  );
}

interface DishFormSheetProps {
  title: string;
  submitLabel: string;
  initial?: DishContent | undefined;
  /** Món đang sửa, để không báo trùng tên với chính nó. */
  editingId?: string | undefined;
  pending: boolean;
  error: unknown;
  onSubmit: (dish: DishInput) => void;
  onClose: () => void;
}

/** Form món ăn dùng chung cho lưu món (F1) và đề xuất món (F3). */
export function DishFormSheet({
  title,
  submitLabel,
  initial,
  editingId,
  pending,
  error,
  onSubmit,
  onClose,
}: DishFormSheetProps) {
  const listId = useId();
  const dishes = useDishes();
  const ingredientNames = useIngredientNames();
  const { control, register, handleSubmit, formState } = useForm<
    DishFormValues,
    unknown,
    DishInput
  >({
    resolver: zodResolver(dishFormSchema),
    defaultValues: toFormValues(initial),
  });
  const ingredients = useFieldArray({ control, name: 'ingredients' });
  const { errors } = formState;

  const name = normalizeName(useWatch({ control, name: 'name' }));
  const duplicated =
    name !== '' &&
    dishes.data?.some(
      (other) => other.active && other.id !== editingId && normalizeName(other.name) === name,
    );

  return (
    <Sheet title={title} onClose={onClose}>
      <form
        noValidate
        className="grid gap-5"
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      >
        <div className="grid gap-2">
          <TextField label={text.name} error={errors.name?.message} {...register('name')} />
          {duplicated && <p role="status">{text.duplicated}</p>}
        </div>

        <label className="grid gap-1 font-bold">
          {text.category}
          <select
            aria-invalid={Boolean(errors.category)}
            className="min-h-11 rounded-card border-2 border-kitchen bg-card px-4 aria-invalid:border-pink-shadow"
            {...register('category')}
          >
            <option value="" disabled>
              {text.chooseCategory}
            </option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {strings.categories[category]}
              </option>
            ))}
          </select>
          {errors.category && <span className="text-sm">{errors.category.message}</span>}
        </label>

        <fieldset className="grid gap-2">
          <legend className="mb-1 font-title text-lg font-bold">{text.ingredients}</legend>
          <datalist id={listId}>
            {ingredientNames.data?.map((value) => (
              <option key={value} value={value} />
            ))}
          </datalist>
          {ingredients.fields.map((field, index) => (
            <div key={field.id} className="rounded-card bg-card p-3 shadow-sm">
              <div className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <TextField
                    label={text.ingredientName}
                    list={listId}
                    {...register(`ingredients.${index}.name`)}
                  />
                </div>
                <RemoveButton
                  label={text.removeIngredient(index + 1)}
                  onClick={() => ingredients.remove(index)}
                />
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <TextField
                  label={text.quantity}
                  inputMode="decimal"
                  error={errors.ingredients?.[index]?.quantity?.message}
                  {...register(`ingredients.${index}.quantity`)}
                />
                <TextField label={text.unit} {...register(`ingredients.${index}.unit`)} />
              </div>
            </div>
          ))}
          {(errors.ingredients?.root?.message ?? errors.ingredients?.message) && (
            <p role="alert">{errors.ingredients?.root?.message ?? errors.ingredients?.message}</p>
          )}
          <Button variant="secondary" onClick={() => ingredients.append(emptyIngredient)}>
            {text.addIngredient}
          </Button>
        </fieldset>

        <StepsField control={control} name="prep_steps" title={text.prepSteps} />
        <StepsField control={control} name="cooking_steps" title={text.cookingSteps} />

        {error ? <Notice>{errorMessage(error)}</Notice> : null}
        <Button type="submit" disabled={pending}>
          {submitLabel}
        </Button>
      </form>
    </Sheet>
  );
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="size-11 shrink-0 cursor-pointer rounded-full bg-kitchen font-bold"
    >
      ✕
    </button>
  );
}

interface StepsFieldProps {
  control: Control<DishFormValues, unknown, DishInput>;
  name: 'prep_steps' | 'cooking_steps';
  title: string;
}

function StepsField({ control, name, title }: StepsFieldProps) {
  const { fields, append, remove, move } = useFieldArray({ control, name });
  const moveButton = 'size-11 cursor-pointer rounded-full bg-kitchen font-bold disabled:opacity-45';
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 font-title text-lg font-bold">{title}</legend>
      {fields.map((field, index) => (
        <div key={field.id} className="grid gap-2 rounded-card bg-card p-3 shadow-sm">
          <TextField label={text.step(index + 1)} {...control.register(`${name}.${index}.text`)} />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              aria-label={text.moveUp(index + 1)}
              disabled={index === 0}
              onClick={() => move(index, index - 1)}
              className={moveButton}
            >
              ↑
            </button>
            <button
              type="button"
              aria-label={text.moveDown(index + 1)}
              disabled={index === fields.length - 1}
              onClick={() => move(index, index + 1)}
              className={moveButton}
            >
              ↓
            </button>
            <RemoveButton label={text.removeStep(index + 1)} onClick={() => remove(index)} />
          </div>
        </div>
      ))}
      <Button variant="secondary" onClick={() => append({ text: '' })}>
        {text.addStep}
      </Button>
    </fieldset>
  );
}
