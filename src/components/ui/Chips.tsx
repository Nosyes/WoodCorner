interface ChipsProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  selected: readonly T[];
  onToggle: (value: T) => void;
  /** Xếp một hàng cuộn ngang thay vì xuống dòng. */
  scroll?: boolean;
}

export function Chips<T extends string>({
  label,
  options,
  selected,
  onToggle,
  scroll = false,
}: ChipsProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`flex gap-2 ${scroll ? '-mx-4 overflow-x-auto px-4 py-1' : 'flex-wrap'}`}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={selected.includes(option.value)}
          onClick={() => onToggle(option.value)}
          className="min-h-11 shrink-0 cursor-pointer rounded-full bg-card px-4 font-bold shadow-sm active:translate-y-0.5 aria-pressed:bg-pink"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
