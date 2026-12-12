import { useEffect, useState, useCallback } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Pencil,
  Trash2,
  Target,
  TrendingUp,
  PlusCircle,
  History,
} from 'lucide-react';
import AppLayout from '../components/Layout/AppLayout';
import StatusBadge from '../components/UI/StatusBadge';
import CategoryBadge from '../components/UI/CategoryBadge';
import ProgressBar from '../components/UI/ProgressBar';
import ConfirmModal from '../components/UI/ConfirmModal';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import ErrorBanner from '../components/UI/ErrorBanner';
import SuccessBanner from '../components/UI/SuccessBanner';
import ProgressHistoryChart from '../components/Dashboard/ProgressHistoryChart';
import { deleteProject, getProjectById, updateProject } from '../services/projectService';
import {
  addProgressLog,
  deleteProgressLog,
  getProjectProgressLogs,
} from '../services/progressLogService';
import {
  buildProjectHistorySeries,
  calculateProgress,
  formatDate,
  formatNumber,
  resolveProjectStatus,
} from '../utils/projectUtils';
import { useAuth } from '../context/AuthContext';

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAdmin } = useAuth();

  const [project, setProject] = useState(null);
  const [logs, setLogs] = useState([]);
  const [logsTableMissing, setLogsTableMissing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState(location.state?.successMessage || '');

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Quick Progress Log form state (Admin only)
  const [logAchieved, setLogAchieved] = useState('');
  const [logDate, setLogDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [logNote, setLogNote] = useState('');
  const [logError, setLogError] = useState('');
  const [logging, setLogging] = useState(false);
  const [logToDelete, setLogToDelete] = useState(null);
  const [deletingLog, setDeletingLog] = useState(false);

  const loadProject = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [projectData, logResult] = await Promise.all([
        getProjectById(id),
        getProjectProgressLogs(id).catch(() => ({ logs: [], tableMissing: false })),
      ]);
      setProject(projectData);
      setLogAchieved(String(projectData.achieved ?? 0));
      setLogs(logResult.logs || []);
      setLogsTableMissing(Boolean(logResult.tableMissing));
    } catch (err) {
      setError(err.message || 'Unable to load project details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  async function handleDelete() {
    setDeleting(true);
    try {
      const deletedName = project?.name || 'Project';
      await deleteProject(id);
      navigate('/projects', {
        replace: true,
        state: { successMessage: `Project "${deletedName}" deleted successfully.` },
      });
    } catch (err) {
      setError(err.message || 'Failed to delete project.');
      setShowDeleteModal(false);
    } finally {
      setDeleting(false);
    }
  }

  async function handleLogSubmit(event) {
    event.preventDefault();
    setLogError('');
    setSuccessMessage('');

    const numericVal = Number(logAchieved);
    const maxTarget = Number(project?.target || 0);

    if (logAchieved === '' || !Number.isFinite(numericVal) || numericVal < 0) {
      setLogError('Achieved value cannot be negative.');
      return;
    }
    if (numericVal > maxTarget) {
      setLogError(`Achieved value cannot exceed target (${formatNumber(maxTarget)}).`);
      return;
    }
    if (!logDate) {
      setLogError('Please select a recorded date.');
      return;
    }

    setLogging(true);
    try {
      await addProgressLog({
        project_id: id,
        achieved_value: numericVal,
        recorded_date: logDate,
        note: logNote,
      });

      // Keep the parent project's achieved value & status in sync
      const nextStatus = resolveProjectStatus(numericVal, maxTarget, project.status);
      await updateProject(id, {
        ...project,
        target: maxTarget,
        achieved: numericVal,
        status: nextStatus,
      });

      setLogNote('');
      setSuccessMessage('Progress update logged and project metrics updated.');
      await loadProject();
    } catch (err) {
      setLogError(err.message || 'Failed to log progress update.');
    } finally {
      setLogging(false);
    }
  }

  async function handleConfirmDeleteLog() {
    if (!logToDelete) return;
    setDeletingLog(true);
    try {
      await deleteProgressLog(logToDelete.id);
      setLogToDelete(null);
      setSuccessMessage('Progress log entry removed.');
      await loadProject();
    } catch (err) {
      setLogError(err.message || 'Failed to delete progress log.');
      setLogToDelete(null);
    } finally {
      setDeletingLog(false);
    }
  }

  const progress = project ? calculateProgress(project.achieved, project.target) : 0;
  const historySeries = buildProjectHistorySeries(logs);

  return (
    <AppLayout
      title={project ? project.name : 'Project Details'}
      subtitle="Detailed environmental impact metrics and progress history"
    >
      {loading ? (
        <LoadingSpinner label="Loading project details..." />
      ) : error ? (
        <div className="space-y-4">
          <ErrorBanner message={error} onRetry={loadProject} />
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#18794E] hover:text-[#124D36]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>
        </div>
      ) : (
        <div className="mx-auto max-w-4xl space-y-6">
          <SuccessBanner
            message={successMessage}
            onDismiss={() => setSuccessMessage('')}
          />

          {/* Top Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-lg border border-[#D9E2DC] bg-white px-3.5 py-2 text-sm font-medium text-[#202B25] transition-colors hover:bg-[#F7F9F7]"
            >
              <ArrowLeft className="h-4 w-4" />
              All Projects
            </Link>

            {isAdmin && (
              <div className="flex items-center gap-2.5">
                <Link
                  to={`/projects/${project.id}/edit`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9E2DC] bg-white px-3.5 py-2 text-sm font-medium text-[#202B25] transition-colors hover:bg-[#E8F3ED] hover:text-[#124D36]"
                >
                  <Pencil className="h-4 w-4" />
                  Edit Project
                </Link>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            )}
          </div>

          {/* Overview Card */}
          <div className="rounded-xl border border-[#E2E8E4] bg-white p-6 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <CategoryBadge category={project.category} />
                  <StatusBadge status={project.status} />
                </div>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#202B25] sm:text-3xl">
                  {project.name}
                </h2>
                <div className="mt-1.5 flex items-center gap-1.5 text-sm text-[#78847D]">
                  <MapPin className="h-4 w-4 text-[#18794E]" />
                  <span>{project.location}</span>
                </div>
              </div>

              <div className="text-right text-xs text-[#78847D]">
                <p>Last updated</p>
                <p className="mt-0.5 font-medium text-[#202B25]">
                  {formatDate(project.updated_at)}
                </p>
              </div>
            </div>

            <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-[#202B25]">
              {project.description}
            </p>

            {/* Progress Section */}
            <div className="mt-6 rounded-xl border border-[#E2E8E4] bg-[#F7F9F7] p-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#202B25]">Overall Progress</span>
                <span className="text-xs font-medium text-[#78847D]">
                  {formatNumber(project.achieved)} of {formatNumber(project.target)} {project.unit}
                </span>
              </div>
              <ProgressBar percentage={progress} />
            </div>
          </div>

          {/* Metrics & Timeline Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E2E8E4] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#78847D]">
                <Target className="h-4 w-4 text-[#18794E]" />
                Target Quantity
              </div>
              <p className="mt-2 text-2xl font-semibold text-[#202B25]">
                {formatNumber(project.target)}
              </p>
              <p className="mt-1 text-xs text-[#78847D]">{project.unit}</p>
            </div>

            <div className="rounded-xl border border-[#E2E8E4] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#78847D]">
                <TrendingUp className="h-4 w-4 text-[#18794E]" />
                Achieved Quantity
              </div>
              <p className="mt-2 text-2xl font-semibold text-[#202B25]">
                {formatNumber(project.achieved)}
              </p>
              <p className="mt-1 text-xs text-[#78847D]">{project.unit}</p>
            </div>

            <div className="rounded-xl border border-[#E2E8E4] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#78847D]">
                <Calendar className="h-4 w-4 text-[#18794E]" />
                Project Timeline
              </div>
              <p className="mt-2 text-sm font-semibold text-[#202B25]">
                {formatDate(project.start_date)}
              </p>
              <p className="mt-1 text-xs text-[#78847D]">to {formatDate(project.end_date)}</p>
            </div>
          </div>

          {/* Time-Series Progress Chart */}
          <ProgressHistoryChart
            mode="project"
            data={historySeries}
            unit={project.unit}
            target={project.target}
            tableMissing={logsTableMissing}
          />

          {/* Admin Quick Progress Update Form */}
          {isAdmin && !logsTableMissing && (
            <form
              onSubmit={handleLogSubmit}
              className="rounded-xl border border-[#E2E8E4] bg-white p-5 shadow-sm"
            >
              <div className="mb-4 flex items-center gap-2">
                <PlusCircle className="h-4 w-4 text-[#18794E]" />
                <div>
                  <h3 className="text-base font-semibold text-[#202B25]">
                    Log Progress Update
                  </h3>
                  <p className="text-xs text-[#78847D]">
                    Adds a snapshot to <code className="text-[#202B25]">progress_logs</code> and updates the project&apos;s achieved count.
                  </p>
                </div>
              </div>

              <ErrorBanner message={logError} />

              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="logAchieved" className="block text-xs font-medium text-[#202B25]">
                    Cumulative Achieved ({project.unit})
                  </label>
                  <input
                    id="logAchieved"
                    type="number"
                    min="0"
                    max={project.target}
                    step="any"
                    required
                    value={logAchieved}
                    onChange={(e) => setLogAchieved(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#D9E2DC] px-3 py-2 text-sm text-[#202B25] focus:border-[#18794E] focus:outline-none focus:ring-2 focus:ring-[#18794E]/20"
                  />
                </div>

                <div>
                  <label htmlFor="logDate" className="block text-xs font-medium text-[#202B25]">
                    Recorded Date
                  </label>
                  <input
                    id="logDate"
                    type="date"
                    required
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#D9E2DC] px-3 py-2 text-sm text-[#202B25] focus:border-[#18794E] focus:outline-none focus:ring-2 focus:ring-[#18794E]/20"
                  />
                </div>

                <div>
                  <label htmlFor="logNote" className="block text-xs font-medium text-[#202B25]">
                    Note (optional)
                  </label>
                  <input
                    id="logNote"
                    type="text"
                    value={logNote}
                    onChange={(e) => setLogNote(e.target.value)}
                    placeholder="e.g., Phase 2 planting complete"
                    className="mt-1.5 w-full rounded-lg border border-[#D9E2DC] px-3 py-2 text-sm text-[#202B25] placeholder-[#94A099] focus:border-[#18794E] focus:outline-none focus:ring-2 focus:ring-[#18794E]/20"
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={logging}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#18794E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#124D36] disabled:opacity-60"
                >
                  <PlusCircle className="h-4 w-4" />
                  {logging ? 'Saving...' : 'Save Progress Log'}
                </button>
              </div>
            </form>
          )}

          {/* Recorded History List */}
          {!logsTableMissing && logs.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-[#E2E8E4] bg-white shadow-sm">
              <div className="flex items-center gap-2 border-b border-[#E2E8E4] px-5 py-4">
                <History className="h-4 w-4 text-[#18794E]" />
                <h3 className="text-base font-semibold text-[#202B25]">Progress Log History</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E2E8E4] bg-[#F7F9F7] text-xs font-medium uppercase tracking-wider text-[#78847D]">
                    <tr>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3">Achieved</th>
                      <th className="px-5 py-3">Note</th>
                      {isAdmin && <th className="px-5 py-3 text-right">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2EF]">
                    {[...logs].reverse().map((entry) => (
                      <tr key={entry.id} className="hover:bg-[#F7F9F7]/70">
                        <td className="whitespace-nowrap px-5 py-3 text-xs font-medium text-[#202B25]">
                          {formatDate(entry.recorded_date)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 text-xs font-semibold text-[#18794E]">
                          {formatNumber(entry.achieved_value)} {project.unit}
                        </td>
                        <td className="px-5 py-3 text-xs text-[#78847D]">
                          {entry.note || '—'}
                        </td>
                        {isAdmin && (
                          <td className="px-5 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => setLogToDelete(entry)}
                              className="rounded-lg p-1.5 text-[#78847D] hover:bg-red-50 hover:text-red-600"
                              aria-label="Delete progress log"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Project"
        message={
          project
            ? `Are you sure you want to permanently delete "${project.name}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Project"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />

      <ConfirmModal
        isOpen={Boolean(logToDelete)}
        title="Delete Progress Log"
        message={
          logToDelete
            ? `Remove the progress entry recorded on ${formatDate(logToDelete.recorded_date)}?`
            : ''
        }
        confirmLabel="Delete Entry"
        loading={deletingLog}
        onConfirm={handleConfirmDeleteLog}
        onCancel={() => setLogToDelete(null)}
      />
    </AppLayout>
  );
}
