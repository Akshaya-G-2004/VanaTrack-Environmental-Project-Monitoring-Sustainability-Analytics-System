export default function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="rounded-xl border border-[#E2E8E4] bg-white p-5 shadow-sm transition-all hover:border-[#C8D6CE] hover:shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-[#78847D]">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#202B25]">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-[#78847D]">{subtitle}</p>}
        </div>
        {Icon && (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F3ED] text-[#18794E]">
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
