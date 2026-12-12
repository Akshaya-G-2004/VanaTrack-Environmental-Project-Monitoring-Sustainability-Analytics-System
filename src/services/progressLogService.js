import { supabase } from '../lib/supabase';

function ensureClient() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.'
    );
  }
}

function isMissingTableError(error) {
  return (
    error?.code === 'PGRST205' ||
    error?.code === '42P01' ||
    String(error?.message || '').toLowerCase().includes('progress_logs')
  );
}

/**
 * Fetch all progress logs across all projects for the Dashboard time-series chart.
 * Returns { logs, tableMissing } so the Dashboard degrades cleanly before SQL migration is run.
 */
export async function getAllProgressLogs() {
  ensureClient();

  const { data, error } = await supabase
    .from('progress_logs')
    .select('id, project_id, achieved_value, recorded_date, note, created_at')
    .order('recorded_date', { ascending: true });

  if (error) {
    if (isMissingTableError(error)) {
      return { logs: [], tableMissing: true };
    }
    throw new Error('Failed to load progress history.');
  }

  return { logs: data || [], tableMissing: false };
}

/**
 * Fetch progress logs for a single project.
 */
export async function getProjectProgressLogs(projectId) {
  ensureClient();

  const { data, error } = await supabase
    .from('progress_logs')
    .select('id, project_id, achieved_value, recorded_date, note, created_at')
    .eq('project_id', projectId)
    .order('recorded_date', { ascending: true });

  if (error) {
    if (isMissingTableError(error)) {
      return { logs: [], tableMissing: true };
    }
    throw new Error('Failed to load project progress history.');
  }

  return { logs: data || [], tableMissing: false };
}

/**
 * Insert a new progress log entry (Admin only via RLS).
 */
export async function addProgressLog({ project_id, achieved_value, recorded_date, note }) {
  ensureClient();

  const numericAchieved = Number(achieved_value);
  if (!Number.isFinite(numericAchieved) || numericAchieved < 0) {
    throw new Error('Achieved value cannot be negative.');
  }
  if (!recorded_date) {
    throw new Error('Recorded date is required.');
  }

  const { data, error } = await supabase
    .from('progress_logs')
    .insert([
      {
        project_id,
        achieved_value: numericAchieved,
        recorded_date,
        note: note?.trim() || null,
      },
    ])
    .select()
    .single();

  if (error) {
    if (error.code === '42501') {
      throw new Error('Permission denied: only Admin users can log progress updates.');
    }
    if (isMissingTableError(error)) {
      throw new Error(
        'The progress_logs table is not set up yet. Run supabase/progress_logs.sql in Supabase SQL Editor.'
      );
    }
    throw new Error(error.message || 'Failed to save progress log.');
  }

  return data;
}

/**
 * Delete a progress log entry (Admin only via RLS).
 */
export async function deleteProgressLog(id) {
  ensureClient();

  const { error } = await supabase.from('progress_logs').delete().eq('id', id);

  if (error) {
    if (error.code === '42501') {
      throw new Error('Permission denied: only Admin users can delete progress logs.');
    }
    throw new Error(error.message || 'Failed to delete progress log.');
  }
}
