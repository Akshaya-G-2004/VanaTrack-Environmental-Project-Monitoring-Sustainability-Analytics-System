import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppLayout from '../components/Layout/AppLayout';
import ProjectForm from '../components/Projects/ProjectForm';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import ErrorBanner from '../components/UI/ErrorBanner';
import { getProjectById, updateProject } from '../services/projectService';

export default function EditProjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProject = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getProjectById(id);
      setProject(data);
    } catch (err) {
      setError(err.message || 'Unable to load project.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  async function handleUpdate(values) {
    const updated = await updateProject(id, values);
    navigate(`/projects/${id}`, {
      replace: true,
      state: { successMessage: `Project "${updated.name}" updated successfully.` },
    });
  }

  return (
    <AppLayout
      title="Edit Project"
      subtitle="Update targets, achievements, and project status"
    >
      <div className="mx-auto max-w-3xl">
        {loading ? (
          <LoadingSpinner label="Loading project..." />
        ) : error ? (
          <ErrorBanner message={error} onRetry={loadProject} />
        ) : (
          <ProjectForm
            initialValues={{
              name: project.name,
              location: project.location,
              category: project.category,
              description: project.description,
              target: String(project.target),
              achieved: String(project.achieved),
              unit: project.unit,
              start_date: project.start_date,
              end_date: project.end_date,
              status: project.status,
            }}
            onSubmit={handleUpdate}
            submitLabel="Save Changes"
            cancelTo={`/projects/${id}`}
          />
        )}
      </div>
    </AppLayout>
  );
}
