import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/Layout/AppLayout';
import ProjectForm from '../components/Projects/ProjectForm';
import { createProject } from '../services/projectService';
export default function AddProjectPage() {
  const navigate = useNavigate();

  async function handleCreate(values) {
    const created = await createProject(values);
    navigate(`/projects/${created.id}`, {
      replace: true,
      state: { successMessage: `Project "${created.name}" created successfully.` },
    });
  }

  return (
    <AppLayout
      title="Add Project"
      subtitle="Create a new environmental sustainability initiative"
    >
      <div className="mx-auto max-w-3xl">
        <ProjectForm
          onSubmit={handleCreate}
          submitLabel="Create Project"
          cancelTo="/projects"
        />
      </div>
    </AppLayout>
  );
}
