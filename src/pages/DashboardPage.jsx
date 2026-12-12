import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  Activity,
  TrendingUp,
  ArrowRight,
  Plus,
  RefreshCw,
} from 'lucide-react';
import AppLayout from '../components/Layout/AppLayout';
import StatCard from '../components/UI/StatCard';
import StatusBadge from '../components/UI/StatusBadge';
import CategoryBadge from '../components/UI/CategoryBadge';
import ProgressBar from '../components/UI/ProgressBar';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import EmptyState from '../components/UI/EmptyState';
import ErrorBanner from '../components/UI/ErrorBanner';
import ProgressComparisonChart from '../components/Dashboard/ProgressComparisonChart';
import CategoryDistributionChart from '../components/Dashboard/CategoryDistributionChart';
import ProgressHistoryChart from '../components/Dashboard/ProgressHistoryChart';
import { getProjects } from '../services/projectService';
import { getAllProgressLogs } from '../services/progressLogService';
import {
  buildMonthlyCompletionSeries,
  calculateProgress,
  formatDate,
  formatNumber,
} from '../utils/projectUtils';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [progressLogs, setProgressLogs] = useState([]);
  const [logsTableMissing, setLogsTableMissing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [projectData, logResult] = await Promise.all([
        getProjects(),
        getAllProgressLogs().catch(() => ({ logs: [], tableMissing: false })),
      ]);
      setProjects(projectData);
      setProgressLogs(logResult.logs || []);
      setLogsTableMissing(Boolean(logResult.tableMissing));
    } catch (err) {
      setError(err.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const totalProjects = projects.length;
  const activeProjects = projects.filter((p) => p.status === 'active').length;
  const completedProjects = projects.filter((p) => p.status === 'completed').length;

  const totalTarget = projects.reduce((sum, p) => sum + Number(p.target || 0), 0);
  const totalAchieved = projects.reduce((sum, p) => sum + Number(p.achieved || 0), 0);
  const overallProgress = calculateProgress(totalAchieved, totalTarget);

  const recentProjects = projects.slice(0, 5);
  const monthlySeries = buildMonthlyCompletionSeries(progressLogs, projects);
  const userHandle = user?.email ? user.email.split('@')[0] : 'Team';

  return (
    <AppLayout
      title="Dashboard"
      subtitle="Environmental impact monitoring and sustainability analytics"
    >
      {loading ? (
        <LoadingSpinner label="Loading environmental analytics..." />
      ) : error ? (
        <ErrorBanner message={error} onRetry={loadProjects} />
      ) : totalProjects === 0 ? (
        <EmptyState
          title="No environmental projects yet"
          description="Once initiatives are added to the database, KPIs, progress charts, and category breakdowns will appear here."
          action={
            isAdmin ? (
              <Link
                to="/projects/new"
                className="inline-flex items-center gap-2 rounded-lg bg-[#18794E] px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-[#124D36]"
              >
                <Plus className="h-4 w-4" />
                Create First Project
              </Link>
            ) : null
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8E4] bg-white p-6 shadow-sm sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-[#202B25]">
                Welcome back, <span className="capitalize text-[#18794E]">{userHandle}</span>
              </h2>
              <p className="mt-1 text-sm text-[#78847D]">
                Tracking {formatNumber(totalProjects)} sustainability initiatives —{' '}
                {formatNumber(completedProjects)} completed and {formatNumber(activeProjects)}{' '}
                currently active.
              </p>
            </div>
            <button
              type="button"
              onClick={loadProjects}
              className="inline-flex items-center gap-2 self-start rounded-lg border border-[#E2E8E4] bg-[#F7F9F7] px-3.5 py-2 text-xs font-medium text-[#202B25] transition-colors hover:border-[#C8D6CE] hover:bg-[#E8F3ED] sm:self-auto"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#18794E]" />
              Refresh Data
            </button>
          </section>

          {/* Statistics Cards */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title="Total Projects"
              value={formatNumber(totalProjects)}
              subtitle={`${formatNumber(completedProjects)} completed`}
              icon={FolderKanban}
            />
            <StatCard
              title="Active Projects"
              value={formatNumber(activeProjects)}
              subtitle="In-progress initiatives"
              icon={Activity}
            />
            <StatCard
              title="Overall Progress"
              value={`${overallProgress}%`}
              subtitle={`${formatNumber(totalAchieved)} / ${formatNumber(totalTarget)} total units`}
              icon={TrendingUp}
            />
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ProgressComparisonChart projects={projects} />
            <CategoryDistributionChart projects={projects} />
          </section>

          {/* Month-by-Month Growth Trend */}
          <section>
            <ProgressHistoryChart
              mode="dashboard"
              data={monthlySeries}
              tableMissing={logsTableMissing}
            />
          </section>

          {/* Recent Project Activity */}
          <section className="overflow-hidden rounded-xl border border-[#E2E8E4] bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-[#E2E8E4] px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-[#202B25]">Recent Project Activity</h2>
                <p className="text-xs text-[#78847D]">
                  Latest updates synced from your Supabase database
                </p>
              </div>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1 text-sm font-medium text-[#18794E] hover:text-[#124D36]"
              >
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E2E8E4] bg-[#F7F9F7] text-xs font-medium uppercase tracking-wider text-[#78847D]">
                  <tr>
                    <th className="px-5 py-3">Project</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Progress</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2EF]">
                  {recentProjects.map((project) => {
                    const progress = calculateProgress(project.achieved, project.target);
                    return (
                      <tr key={project.id} className="transition-colors hover:bg-[#F7F9F7]/80">
                        <td className="px-5 py-3.5">
                          <Link
                            to={`/projects/${project.id}`}
                            className="font-medium text-[#202B25] hover:text-[#18794E]"
                          >
                            {project.name}
                          </Link>
                          <p className="text-xs text-[#78847D]">{project.location}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <CategoryBadge category={project.category} />
                        </td>
                        <td className="min-w-[170px] px-5 py-3.5">
                          <ProgressBar percentage={progress} />
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={project.status} />
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-xs text-[#78847D]">
                          {formatDate(project.updated_at || project.created_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </AppLayout>
  );
}
