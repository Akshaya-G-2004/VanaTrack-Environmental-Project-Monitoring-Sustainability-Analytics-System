import { useEffect, useState, useCallback, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Plus, Eye, Pencil, Trash2, MapPin } from 'lucide-react';
import AppLayout from '../components/Layout/AppLayout';
import StatusBadge from '../components/UI/StatusBadge';
import CategoryBadge from '../components/UI/CategoryBadge';
import ProgressBar from '../components/UI/ProgressBar';
import ConfirmModal from '../components/UI/ConfirmModal';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import EmptyState from '../components/UI/EmptyState';
import ErrorBanner from '../components/UI/ErrorBanner';
import SuccessBanner from '../components/UI/SuccessBanner';
import { deleteProject, getProjects } from '../services/projectService';
import {
  PROJECT_CATEGORIES,
  calculateProgress,
  formatNumber,
} from '../utils/projectUtils';
import { useAuth } from '../context/AuthContext';

export default function ProjectsPage() {
  const { isAdmin } = useAuth();
  const location = useLocation();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState(location.state?.successMessage || '');

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [projectToDelete, setProjectToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getProjects();
      setProjects(data);
    } catch (err) {
      setError(err.message || 'Unable to load projects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesSearch =
        !query ||
        project.name.toLowerCase().includes(query) ||
        project.location.toLowerCase().includes(query) ||
        project.category.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === 'all' || project.category === categoryFilter;

      const matchesStatus = statusFilter === 'all' || project.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [projects, searchQuery, categoryFilter, statusFilter]);

  async function handleConfirmDelete() {
    if (!projectToDelete) return;
    setDeleting(true);
    setDeleteError('');

    try {
      const deletedName = projectToDelete.name;
      await deleteProject(projectToDelete.id);
      setProjectToDelete(null);
      setSuccessMessage(`Project "${deletedName}" deleted successfully.`);
      await loadProjects();
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete project.');
      setProjectToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AppLayout
      title="Projects"
      subtitle="Browse, search, and manage sustainability initiatives"
    >
      <div className="space-y-5">
        <SuccessBanner
          message={successMessage}
          onDismiss={() => setSuccessMessage('')}
        />
        <ErrorBanner message={deleteError} />

        {/* Search & Filters */}
        <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8E4] bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#78847D]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by project name, location, or category..."
              className="w-full rounded-lg border border-[#D9E2DC] py-2 pl-9 pr-3.5 text-sm text-[#202B25] placeholder-[#94A099] focus:border-[#18794E] focus:outline-none focus:ring-2 focus:ring-[#18794E]/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="rounded-lg border border-[#D9E2DC] bg-white px-3 py-2 text-sm text-[#202B25] focus:border-[#18794E] focus:outline-none"
            >
              <option value="all">All Categories</option>
              {PROJECT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="rounded-lg border border-[#D9E2DC] bg-white px-3 py-2 text-sm text-[#202B25] focus:border-[#18794E] focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>

            {isAdmin && (
              <Link
                to="/projects/new"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#18794E] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#124D36]"
              >
                <Plus className="h-4 w-4" />
                Add Project
              </Link>
            )}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <LoadingSpinner label="Loading projects..." />
        ) : error ? (
          <ErrorBanner message={error} onRetry={loadProjects} />
        ) : filteredProjects.length === 0 ? (
          <EmptyState
            title={projects.length === 0 ? 'No projects found' : 'No matching projects'}
            description={
              projects.length === 0
                ? 'Get started by creating your organization’s first environmental project.'
                : 'Try adjusting your search query or category/status filters.'
            }
            action={
              projects.length === 0 && isAdmin ? (
                <Link
                  to="/projects/new"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#18794E] px-4 py-2 text-sm font-medium text-white hover:bg-[#124D36]"
                >
                  <Plus className="h-4 w-4" />
                  Create Project
                </Link>
              ) : null
            }
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#E2E8E4] bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E2E8E4] bg-[#F7F9F7] text-xs font-medium uppercase tracking-wider text-[#78847D]">
                  <tr>
                    <th className="px-5 py-3.5">Project</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Achieved / Target</th>
                    <th className="px-5 py-3.5">Progress</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2EF]">
                  {filteredProjects.map((project) => {
                    const progress = calculateProgress(
                      project.achieved,
                      project.target
                    );

                    return (
                      <tr key={project.id} className="transition-colors hover:bg-[#F7F9F7]/70">
                        <td className="px-5 py-4">
                          <Link
                            to={`/projects/${project.id}`}
                            className="font-semibold text-[#202B25] hover:text-[#18794E]"
                          >
                            {project.name}
                          </Link>
                          <div className="mt-0.5 flex items-center gap-1 text-xs text-[#78847D]">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span>{project.location}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <CategoryBadge category={project.category} />
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-[#202B25]">
                          {formatNumber(project.achieved)} /{' '}
                          {formatNumber(project.target)}{' '}
                          <span className="text-[#78847D]">{project.unit}</span>
                        </td>
                        <td className="min-w-[160px] px-5 py-4">
                          <ProgressBar percentage={progress} />
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={project.status} />
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={`/projects/${project.id}`}
                              className="rounded-lg p-2 text-[#78847D] transition-colors hover:bg-[#E8F3ED] hover:text-[#18794E]"
                              title="View details"
                              aria-label={`View ${project.name}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Link>

                            {isAdmin && (
                              <>
                                <Link
                                  to={`/projects/${project.id}/edit`}
                                  className="rounded-lg p-2 text-[#78847D] transition-colors hover:bg-[#E8F3ED] hover:text-[#18794E]"
                                  title="Edit project"
                                  aria-label={`Edit ${project.name}`}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => setProjectToDelete(project)}
                                  className="rounded-lg p-2 text-[#78847D] transition-colors hover:bg-red-50 hover:text-red-600"
                                  title="Delete project"
                                  aria-label={`Delete ${project.name}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(projectToDelete)}
        title="Delete Project"
        message={
          projectToDelete
            ? `Are you sure you want to permanently delete "${projectToDelete.name}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Project"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setProjectToDelete(null)}
      />
    </AppLayout>
  );
}
