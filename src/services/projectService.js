import { supabase } from '../lib/supabase';
import { resolveProjectStatus, validateProjectForm } from '../utils/projectUtils';

function ensureClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.');
  }
}

function sanitizeProjectPayload(values) {
  const errors = validateProjectForm(values);
  if (Object.keys(errors).length > 0) {
    const firstError = Object.values(errors)[0];
    throw new Error(firstError);
  }

  const target = Number(values.target);
  const achieved = Number(values.achieved);
  const status = resolveProjectStatus(achieved, target, values.status);

  return {
    name: values.name.trim(),
    location: values.location.trim(),
    category: values.category,
    description: values.description.trim(),
    target,
    achieved,
    unit: values.unit.trim(),
    start_date: values.start_date,
    end_date: values.end_date,
    status,
  };
}

export async function getProjects() {
  ensureClient();

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) {
    throw new Error('Failed to load projects from the database.');
  }

  return data || [];
}

export async function getProjectById(id) {
  ensureClient();

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error('Failed to load project details.');
  }

  if (!data) {
    throw new Error('Project not found.');
  }

  return data;
}

export async function createProject(values) {
  ensureClient();

  const payload = sanitizeProjectPayload(values);

  const { data, error } = await supabase
    .from('projects')
    .insert([payload])
    .select()
    .single();

  if (error) {
    if (error.code === '42501') {
      throw new Error('Permission denied: only Admin users can create projects.');
    }
    throw new Error(error.message || 'Failed to create project.');
  }

  return data;
}

export async function updateProject(id, values) {
  ensureClient();

  const payload = {
    ...sanitizeProjectPayload(values),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('projects')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    if (error.code === '42501') {
      throw new Error('Permission denied: only Admin users can update projects.');
    }
    throw new Error(error.message || 'Failed to update project.');
  }

  return data;
}

export async function deleteProject(id) {
  ensureClient();

  const { error } = await supabase.from('projects').delete().eq('id', id);

  if (error) {
    if (error.code === '42501') {
      throw new Error('Permission denied: only Admin users can delete projects.');
    }
    throw new Error(error.message || 'Failed to delete project.');
  }
}
