import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <Loader2 className="h-7 w-7 animate-spin text-[#18794E]" />
      <p className="mt-3 text-sm font-medium text-[#78847D]">{label}</p>
    </div>
  );
}
