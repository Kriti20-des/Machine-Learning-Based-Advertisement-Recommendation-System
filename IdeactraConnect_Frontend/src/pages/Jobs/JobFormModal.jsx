import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'];

const emptyForm = {
  title: '',
  company_name: '',
  location: '',
  job_type: 'Full-time',
  description: '',
  requirements: '',
  salary_range: '',
  apply_url: '',
};

const labelClass = 'block text-xs font-bold text-slate-600 mb-1.5';
const fieldClass = 'w-full h-11 px-4 rounded-[12px] bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition';
const textareaClass = 'w-full px-4 py-3 rounded-[12px] bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition resize-none';

export default function JobFormModal({ isOpen, onClose, initialData, onSubmit }) {
  const [formData, setFormData] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setFormData(initialData ? {
        title: initialData.title || '',
        company_name: initialData.company_name || '',
        location: initialData.location || '',
        job_type: initialData.job_type || 'Full-time',
        description: initialData.description || '',
        requirements: initialData.requirements || '',
        salary_range: initialData.salary_range || '',
        apply_url: initialData.apply_url || '',
      } : emptyForm);
      setError(null);
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.company_name.trim() || !formData.description.trim()) return;
    setIsSaving(true);
    setError(null);
    try {
      const payload = {
        ...formData,
        location: formData.location.trim() || null,
        requirements: formData.requirements.trim() || null,
        salary_range: formData.salary_range.trim() || null,
        apply_url: formData.apply_url.trim() || null,
      };
      await onSubmit(payload);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save job posting.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-[28px] border border-slate-200 shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <h3 className="text-lg sm:text-xl font-bold text-[#0f172a]">
            {initialData ? 'Edit Job Posting' : 'Post a New Job'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6 custom-scrollbar">
          <form id="job-form" onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-600">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5">
              <div className="flex flex-col">
                <label className={labelClass}>Job Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  required
                  className={fieldClass}
                  placeholder="e.g. Frontend Engineer"
                />
              </div>
              <div className="flex flex-col">
                <label className={labelClass}>Company Name *</label>
                <input
                  type="text"
                  value={formData.company_name}
                  onChange={(e) => handleChange('company_name', e.target.value)}
                  required
                  className={fieldClass}
                  placeholder="e.g. Acme Corp"
                />
              </div>
              <div className="flex flex-col">
                <label className={labelClass}>Location</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  className={fieldClass}
                  placeholder="e.g. Remote, Bengaluru"
                />
              </div>
              <div className="flex flex-col">
                <label className={labelClass}>Job Type *</label>
                <select
                  value={formData.job_type}
                  onChange={(e) => handleChange('job_type', e.target.value)}
                  required
                  className={fieldClass}
                >
                  {JOB_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col">
                <label className={labelClass}>Salary Range</label>
                <input
                  type="text"
                  value={formData.salary_range}
                  onChange={(e) => handleChange('salary_range', e.target.value)}
                  className={fieldClass}
                  placeholder="e.g. $80k - $100k"
                />
              </div>
              <div className="flex flex-col">
                <label className={labelClass}>External Apply Link</label>
                <input
                  type="text"
                  value={formData.apply_url}
                  onChange={(e) => handleChange('apply_url', e.target.value)}
                  className={fieldClass}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="flex flex-col">
              <label className={labelClass}>Description *</label>
              <textarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                required
                rows={5}
                className={textareaClass}
                placeholder="Describe the role, responsibilities, and what makes it exciting..."
              />
            </div>

            <div className="flex flex-col">
              <label className={labelClass}>Requirements</label>
              <textarea
                value={formData.requirements}
                onChange={(e) => handleChange('requirements', e.target.value)}
                rows={4}
                className={textareaClass}
                placeholder="List required skills, experience, or qualifications..."
              />
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 border-t border-slate-100 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-5 rounded-[12px] bg-slate-50 text-slate-900 font-bold text-sm hover:bg-slate-100 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="job-form"
            disabled={isSaving}
            className="h-11 px-5 rounded-[12px] bg-[#0B1736] text-white font-bold text-sm hover:bg-slate-800 transition disabled:opacity-50"
          >
            {isSaving ? 'Saving…' : (initialData ? 'Save Changes' : 'Post Job')}
          </button>
        </div>
      </div>
    </div>
  );
}