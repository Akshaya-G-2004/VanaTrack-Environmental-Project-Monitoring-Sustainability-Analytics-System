import { CheckCircle2, Clock } from 'lucide-react';

export default function StatusBadge({ status }) {
  const isCompleted = status === 'completed';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        isCompleted
          ? 'bg-[#E8F3ED] text-[#124D36]'
          : 'bg-[#FEF3C7] text-[#92400E]'
      }`}
    >
      {isCompleted ? (
        <CheckCircle2 className="h-3.5 w-3.5 text-[#18794E]" />
      ) : (
        <Clock className="h-3.5 w-3.5 text-[#D97706]" />
      )}
      {isCompleted ? 'Completed' : 'Active'}
    </span>
  );
}
