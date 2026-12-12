import { useEffect, useState } from 'react';
import { Save, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  calculateProgress,
  resolveProjectStatus,
  validateProjectForm,
} from '../../utils/projectUtils';
import ProgressBar from '../UI/ProgressBar';
import ErrorBanner from '../UI/ErrorBanner';

const DEFAULT_VALUES = {
  name: '',
  location: '',
  category: PROJECT_CATEGORIES[0],
  description: '',
  target: '',
  achieved: '0',
  unit: '',
  start_date: '',
  end_date: '',
  status: 'active',
};

export default function ProjectForm({
  initialValues,
  onSubmit,
  submitLabel = 'Save Project',
  cancelTo = '/projects',
}) {
  const [values, setValues] = useState({ ...DEFAULT_VALUES, ...initialValues });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialValues) {
      setValues({ ...DEFAULT_VALUES, ...initialValues });
    }
  }, [initialValues]);

  const progress = calculateProgress(values.achieved, values.target);
  const isTargetReached =
    Number(values.target) > 0 &&
    Number(values.achieved) === Number(values.target);

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((prev) => {
      const next = { ...prev, [name]: value };
      const target = Number(next.target);
      const achieved = Number(next.achieved);

      // Automatically mark completed when achieved equals target
      if (Number.isFinite(target) && target > 0 && achieved === target) {
        next.status = 'completed';
      } else if (
        (name === 'achieved' || name === 'target') &&
        Number.isFinite(target) &&
        achieved < target &&
        prev.status === 'completed'
      ) {
        next.status = 'active';
      }

      return next;
    });

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');

    const normalized = {
      ...values,
      status: resolveProjectStatus(
        values.achieved,
        values.target,
        values.status
      ),
    };

    const validationErrors = validateProjectForm(normalized);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(normalized);
    } catch (err) {
      setSubmitError(err.message || 'An error occurred while saving the project.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass = (field) =>
    `mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#202B25] placeholder-[#94A099] transition-colors focus:outline-none focus:ring-2 focus:ring-[#18794E]/20 ${
      errors[field]
        ? 'border-red-400 focus:border-red-500'
        : 'border-[#D9E2DC] focus:border-[#18794E]'
    }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <ErrorBanner message={submitError} />

      <div className="rounded-xl border border-[#E2E8E4] bg-white p-6">
        <h2 className="text-base font-semibold text-[#202B25]">Project Information</h2>
        <p className="mt-1 text-xs text-[#78847D]">
          Provide clear details about the sustainability initiative and its location.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="name" className="block text-sm font-medium text-[#202B25]">
              Project Name <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={values.name}
              onChange={handleChange}
              placeholder="e.g., Western Ghats Native Reforestation"
              className={inputClass('name')}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="location" className="block text-sm font-medium text-[#202B25]">
              Location <span className="text-red-500">*</span>
            </label>
            <input
              id="location"
              name="location"
              type="text"
              value={values.location}
              onChange={handleChange}
              placeholder="e.g., Kodagu, Karnataka"
              className={inputClass('location')}
            />
            {errors.location && <p className="mt-1 text-xs text-red-600">{errors.location}</p>}
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium text-[#202B25]">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              id="category"
              name="category"
              value={values.category}
              onChange={handleChange}
              className={inputClass('category')}
            >
              {PROJECT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category}</p>}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="description" className="block text-sm font-medium text-[#202B25]">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={values.description}
              onChange={handleChange}
              placeholder="Describe the environmental objectives, scope, and impact..."
              className={inputClass('description')}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Targets, Achievement & Timeline */}
      <div className="rounded-xl border border-[#E2E8E4] bg-white p-6">
        <h2 className="text-base font-semibold text-[#202B25]">Targets & Timeline</h2>
        <p className="mt-1 text-xs text-[#78847D]">
          Progress is calculated automatically as Achieved / Target × 100.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="target" className="block text-sm font-medium text-[#202B25]">
              Target Quantity <span className="text-red-500">*</span>
            </label>
            <input
              id="target"
              name="target"
              type="number"
              min="0.01"
              step="any"
              value={values.target}
              onChange={handleChange}
              placeholder="e.g., 1000"
              className={inputClass('target')}
            />
            {errors.target && (
              <p className="mt-1 text-xs text-red-600">{errors.target}</p>
            )}
          </div>

          <div>
            <label htmlFor="achieved" className="block text-sm font-medium text-[#202B25]">
              Achieved Quantity <span className="text-red-500">*</span>
            </label>
            <input
              id="achieved"
              name="achieved"
              type="number"
              min="0"
              step="any"
              value={values.achieved}
              onChange={handleChange}
              placeholder="e.g., 600"
              className={inputClass('achieved')}
            />
            {errors.achieved && (
              <p className="mt-1 text-xs text-red-600">{errors.achieved}</p>
            )}
          </div>

          <div>
            <label htmlFor="unit" className="block text-sm font-medium text-[#202B25]">
              Unit <span className="text-red-500">*</span>
            </label>
            <input
              id="unit"
              name="unit"
              type="text"
              value={values.unit}
              onChange={handleChange}
              placeholder="e.g., Saplings, Tonnes, MWh"
              className={inputClass('unit')}
            />
            {errors.unit && <p className="mt-1 text-xs text-red-600">{errors.unit}</p>}
          </div>

          <div>
            <label htmlFor="start_date" className="block text-sm font-medium text-[#202B25]">
              Start Date <span className="text-red-500">*</span>
            </label>
            <input
              id="start_date"
              name="start_date"
              type="date"
              value={values.start_date}
              onChange={handleChange}
              className={inputClass('start_date')}
            />
            {errors.start_date && <p className="mt-1 text-xs text-red-600">{errors.start_date}</p>}
          </div>

          <div>
            <label htmlFor="end_date" className="block text-sm font-medium text-[#202B25]">
              End Date <span className="text-red-500">*</span>
            </label>
            <input
              id="end_date"
              name="end_date"
              type="date"
              value={values.end_date}
              onChange={handleChange}
              className={inputClass('end_date')}
            />
            {errors.end_date && <p className="mt-1 text-xs text-red-600">{errors.end_date}</p>}
          </div>

          <div>
            <label htmlFor="status" className="block text-sm font-medium text-[#202B25]">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              id="status"
              name="status"
              value={isTargetReached ? 'completed' : values.status}
              onChange={handleChange}
              disabled={isTargetReached}
              className={`${inputClass('status')} disabled:cursor-not-allowed disabled:bg-[#F7F9F7]`}
            >
              {PROJECT_STATUSES.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.label}
                </option>
              ))}
            </select>
            {isTargetReached && (
              <p className="mt-1 text-xs text-[#18794E]">
                Automatically marked Completed when achieved equals target.
              </p>
            )}
            {errors.status && <p className="mt-1 text-xs text-red-600">{errors.status}</p>}
          </div>
        </div>

        {/* Live Progress Preview */}
        <div className="mt-6 rounded-lg border border-[#E2E8E4] bg-[#F7F9F7] p-4">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#78847D]">
            <span>Calculated Progress Preview</span>
            <span className="text-[#202B25]">
              {values.achieved || 0} / {values.target || 0}{' '}
              {values.unit || 'units'}
            </span>
          </div>
          <ProgressBar percentage={progress} />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between gap-3">
        <Link
          to={cancelTo}
          className="inline-flex items-center gap-2 rounded-lg border border-[#D9E2DC] bg-white px-4 py-2.5 text-sm font-medium text-[#202B25] transition-colors hover:bg-[#F7F9F7]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-[#18794E] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#124D36] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
