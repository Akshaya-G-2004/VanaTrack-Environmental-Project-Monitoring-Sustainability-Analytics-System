export const PROJECT_CATEGORIES = [
  'Tree Plantation',
  'Waste Management',
  'Water Conservation',
  'Renewable Energy',
  'Biodiversity',
];

export const PROJECT_STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export const CATEGORY_COLORS = {
  'Tree Plantation': '#18794E',
  'Waste Management': '#2E8B57',
  'Water Conservation': '#0EA5E9',
  'Renewable Energy': '#D97706',
  Biodiversity: '#124D36',
};

/**
 * Dynamically calculate progress percentage: (achieved / target) * 100.
 * Returns a number between 0 and 100 rounded to 1 decimal place.
 */
export function calculateProgress(achieved, target) {
  const numTarget = Number(target);
  const numAchieved = Number(achieved);

  if (!Number.isFinite(numTarget) || numTarget <= 0) {
    return 0;
  }
  if (!Number.isFinite(numAchieved) || numAchieved <= 0) {
    return 0;
  }

  const raw = (numAchieved / numTarget) * 100;
  return Math.min(100, Math.round(raw * 10) / 10);
}

/**
 * Resolve effective project status according to business rules:
 * - If achieved === target, status must be 'completed'.
 * - If achieved < target, allow 'active' (or 'completed' if explicitly closed).
 */
export function resolveProjectStatus(achieved, target, requestedStatus = 'active') {
  const numTarget = Number(target);
  const numAchieved = Number(achieved);

  if (Number.isFinite(numTarget) && numTarget > 0 && numAchieved === numTarget) {
    return 'completed';
  }
  return requestedStatus === 'completed' ? 'completed' : 'active';
}

/**
 * Validate project form fields and enforce all business rules.
 */
export function validateProjectForm(values) {
  const errors = {};

  if (!values.name || !values.name.trim()) {
    errors.name = 'Project name is required.';
  } else if (values.name.trim().length > 120) {
    errors.name = 'Project name must be 120 characters or fewer.';
  }

  if (!values.location || !values.location.trim()) {
    errors.location = 'Location is required.';
  }

  if (!PROJECT_CATEGORIES.includes(values.category)) {
    errors.category = 'Please select a valid environmental category.';
  }

  if (!values.description || !values.description.trim()) {
    errors.description = 'Description is required.';
  }

  if (!values.unit || !values.unit.trim()) {
    errors.unit = 'Measurement unit is required (e.g., Saplings, Tonnes, MWh).';
  }

  const target = Number(values.target);
  const achieved = Number(values.achieved);

  if (values.target === '' || !Number.isFinite(target) || target <= 0) {
    errors.target = 'Target quantity must be greater than zero.';
  }

  if (values.achieved === '' || !Number.isFinite(achieved) || achieved < 0) {
    errors.achieved = 'Achieved quantity cannot be negative.';
  } else if (Number.isFinite(target) && target > 0 && achieved > target) {
    errors.achieved = 'Achieved quantity cannot exceed target quantity.';
  }

  if (!values.start_date) {
    errors.start_date = 'Start date is required.';
  }

  if (!values.end_date) {
    errors.end_date = 'End date is required.';
  } else if (values.start_date && values.end_date < values.start_date) {
    errors.end_date = 'End date must be on or after the start date.';
  }

  if (
    Number.isFinite(target) &&
    Number.isFinite(achieved) &&
    achieved === target &&
    values.status === 'active'
  ) {
    errors.status = 'Status is automatically set to Completed when achieved equals target.';
  }

  return errors;
}

export function formatNumber(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

/**
 * Format a YYYY-MM key into a short readable month label (e.g., "Nov 2026").
 */
export function formatMonthLabel(monthKey) {
  if (!monthKey || typeof monthKey !== 'string') return '';
  const [year, month] = monthKey.split('-').map(Number);
  if (!year || !month) return monthKey;
  const date = new Date(Date.UTC(year, month - 1, 1));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/**
 * Build a month-by-month average completion % series across all projects
 * using the latest cumulative progress log for each project up to each month.
 */
export function buildMonthlyCompletionSeries(logs, projects) {
  if (!Array.isArray(logs) || logs.length === 0 || !Array.isArray(projects) || projects.length === 0) {
    return [];
  }

  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const monthKeys = Array.from(
    new Set(
      logs
        .map((log) => (log.recorded_date || '').slice(0, 7))
        .filter((key) => /^\d{4}-\d{2}$/.test(key))
    )
  ).sort();

  const sortedLogs = [...logs].sort((a, b) =>
    String(a.recorded_date || '').localeCompare(String(b.recorded_date || ''))
  );

  const latestByProject = new Map();
  let logIndex = 0;

  return monthKeys.map((monthKey) => {
    while (
      logIndex < sortedLogs.length &&
      String(sortedLogs[logIndex].recorded_date || '').slice(0, 7) <= monthKey
    ) {
      const entry = sortedLogs[logIndex];
      if (projectMap.has(entry.project_id)) {
        latestByProject.set(entry.project_id, Number(entry.achieved_value || 0));
      }
      logIndex += 1;
    }

    let sumPct = 0;
    let count = 0;
    for (const [projectId, achievedVal] of latestByProject.entries()) {
      const proj = projectMap.get(projectId);
      if (proj && Number(proj.target) > 0) {
        sumPct += calculateProgress(achievedVal, proj.target);
        count += 1;
      }
    }

    const avgProgress = count > 0 ? Math.round((sumPct / count) * 10) / 10 : 0;
    return {
      monthKey,
      month: formatMonthLabel(monthKey),
      Progress: avgProgress,
      projectsTracked: count,
    };
  });
}

/**
 * Build a month-by-month (or dated) achieved-value series for a single project.
 */
export function buildProjectHistorySeries(logs) {
  if (!Array.isArray(logs) || logs.length === 0) return [];

  const sorted = [...logs].sort((a, b) =>
    String(a.recorded_date || '').localeCompare(String(b.recorded_date || ''))
  );

  return sorted.map((log) => ({
    id: log.id,
    date: log.recorded_date,
    label: formatDate(log.recorded_date),
    month: formatMonthLabel(String(log.recorded_date || '').slice(0, 7)),
    Achieved: Number(log.achieved_value || 0),
    note: log.note || '',
  }));
}
