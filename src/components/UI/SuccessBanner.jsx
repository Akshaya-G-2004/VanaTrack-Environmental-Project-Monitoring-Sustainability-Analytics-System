import { CheckCircle2, X } from 'lucide-react';

export default function SuccessBanner({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      role="status"
      className="flex items-center justify-between gap-3 rounded-xl border border-[#BCE3CD] bg-[#E8F3ED] px-4 py-3 text-sm font-medium text-[#124D36]"
    >
      <div className="flex items-center gap-2.5">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#18794E]" />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-lg p-1 text-[#124D36] hover:bg-[#D5EBDD]"
          aria-label="Dismiss message"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
