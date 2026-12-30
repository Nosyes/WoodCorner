import { useEffect, useId, useRef, type ReactNode } from 'react';
import { strings } from '../../lib/strings';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

const FRAMES = {
  dialog: 'm-auto w-[calc(100%-2rem)] max-w-md rounded-card',
  sheet: 'mx-auto mt-auto mb-0 w-full max-w-app rounded-t-card',
};

/** Dùng thẻ dialog có sẵn: tự giữ focus bên trong, Esc để đóng. */
function Modal({ title, onClose, children, frame }: ModalProps & { frame: keyof typeof FRAMES }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={`max-h-[90dvh] overflow-y-auto bg-bg p-0 text-ink backdrop:bg-ink/50 ${FRAMES[frame]}`}
    >
      <div className="grid gap-4 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <header className="flex items-start justify-between gap-2">
          <h2 id={titleId} className="pt-1 text-2xl leading-tight">
            {title}
          </h2>
          <button
            type="button"
            aria-label={strings.common.close}
            onClick={onClose}
            className="size-11 shrink-0 cursor-pointer rounded-full bg-card text-xl shadow-sm"
          >
            ✕
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

/** Hộp thoại giữa màn hình, cho câu hỏi ngắn. */
export const Dialog = (props: ModalProps) => <Modal {...props} frame="dialog" />;

/** Bảng trượt từ cạnh dưới, cho nội dung dài. */
export const Sheet = (props: ModalProps) => <Modal {...props} frame="sheet" />;
