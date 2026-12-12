import { FolderOpen } from 'lucide-react';

export default function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D3DDD7] bg-white px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8F3ED] text-[#18794E]">
        <FolderOpen className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#202B25]">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-[#78847D]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
