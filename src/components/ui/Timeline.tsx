/** Dòng thời gian kiểu đơn giao hàng, cũ trước mới sau. */
export function Timeline({ steps }: { steps: { id: string; label: string; detail: string }[] }) {
  return (
    <ol>
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        return (
          <li key={step.id} className="relative pb-4 pl-8 last:pb-0">
            {!last && (
              <span
                aria-hidden="true"
                className="absolute top-3 bottom-0 left-2.5 -mb-2 w-1 bg-kitchen"
              />
            )}
            <span
              aria-hidden="true"
              className={`absolute top-1 left-1 size-4 rounded-full border-2 border-ink ${last ? 'bg-pink' : 'bg-mint'}`}
            />
            <p className="font-bold">{step.label}</p>
            <p className="text-sm">{step.detail}</p>
          </li>
        );
      })}
    </ol>
  );
}
