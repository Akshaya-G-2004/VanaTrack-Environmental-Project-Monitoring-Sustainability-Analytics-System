import { Menu, Plus, ShieldCheck, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Topbar({ title, subtitle, onMenuClick }) {
  const { user, isAdmin, role } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E2E8E4] bg-white/95 px-4 shadow-sm backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-[#78847D] hover:bg-[#F7F9F7] hover:text-[#202B25] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[#202B25] sm:text-xl">
            {title}
          </h1>
          {subtitle && <p className="hidden text-xs text-[#78847D] sm:block">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-full border border-[#E2E8E4] bg-[#F7F9F7] px-3 py-1.5 sm:inline-flex">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E8F3ED] text-[#18794E]">
            {isAdmin ? <ShieldCheck className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
          </span>
          <span className="max-w-[180px] truncate text-xs font-medium text-[#202B25]">
            {user?.email || 'Account'}
          </span>
          <span className="rounded-full bg-[#E8F3ED] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#124D36]">
            {role}
          </span>
        </div>

        {isAdmin && (
          <Link
            to="/projects/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#18794E] px-3.5 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#124D36]"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Project</span>
          </Link>
        )}
      </div>
    </header>
  );
}
