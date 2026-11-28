import { useState, useEffect, useCallback } from 'react';
import PageShell from '../../components/PageShell';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';
import JobCard from './JobCard';
import JobFormModal from './JobFormModal';
import { Briefcase, Search, Plus, MapPin, SlidersHorizontal } from 'lucide-react';

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'];

export default function JobsPage() {
  const { user } = useAuth();
  // Consume global app context safely
  const { isDark } = useApp();

  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [jobType, setJobType] = useState('');
  const [location, setLocation] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);

  const fetchJobs = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (jobType) params.job_type = jobType;
      if (location.trim()) params.location = location.trim();

      const response = await api.get('/jobs', { params });
      setJobs(response.data || []);
    } catch (err) {
      console.error('JobsPage: Failed to load jobs:', err);
    } finally {
      setIsLoading(false);
    }
  }, [search, jobType, location]);

  // Debounce search/filter requests so we don't spam the API on every keystroke
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchJobs();
    }, 300);
    return () => clearTimeout(handler);
  }, [fetchJobs]);

  const handleCreateClick = () => {
    setEditingJob(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (job) => {
    setEditingJob(job);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingJob(null);
  };

  const handleFormSubmit = async (formData) => {
    if (editingJob) {
      const response = await api.put(`/jobs/${editingJob.id}`, formData);
      setJobs(prev => prev.map(j => (j.id === editingJob.id ? response.data : j)));
    } else {
      const response = await api.post('/jobs', formData);
      setJobs(prev => [response.data, ...prev]);
    }
    handleModalClose();
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm('Delete this job posting? This cannot be undone.')) return;
    try {
      await api.delete(`/jobs/${jobId}`);
      setJobs(prev => prev.filter(j => j.id !== jobId));
    } catch (err) {
      console.error('JobsPage: Failed to delete job:', err);
      alert(err.response?.data?.detail || 'Failed to delete job posting.');
    }
  };

  const handleApply = async (job) => {
    try {
      await api.post(`/jobs/${job.id}/apply`);
      setJobs(prev => prev.map(j => (
        j.id === job.id ? { ...j, has_applied: true, applicants_count: j.applicants_count + 1 } : j
      )));
      if (job.apply_url) {
        window.open(job.apply_url, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      console.error('JobsPage: Failed to apply to job:', err);
      alert(err.response?.data?.detail || 'Failed to submit application.');
    }
  };

  const handleWithdraw = async (jobId) => {
    try {
      await api.delete(`/jobs/${jobId}/apply`);
      setJobs(prev => prev.map(j => (
        j.id === jobId ? { ...j, has_applied: false, applicants_count: Math.max(0, j.applicants_count - 1) } : j
      )));
    } catch (err) {
      console.error('JobsPage: Failed to withdraw application:', err);
      alert(err.response?.data?.detail || 'Failed to withdraw application.');
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setJobType('');
    setLocation('');
  };

  const hasActiveFilters = Boolean(search.trim() || jobType || location.trim());

  // Dynamic Theme Styling Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingTextClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const inputBgClass = isDark
    ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-white focus:bg-gray-900'
    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:bg-white';
  const clearBtnClass = isDark
    ? 'border-gray-700 text-gray-300 hover:bg-gray-800'
    : 'border-slate-200 text-slate-600 hover:bg-slate-50';
  const postBtnClass = isDark
    ? 'bg-blue-600 hover:bg-blue-500 text-white'
    : 'bg-[#0B1736] hover:bg-slate-800 text-white';

  return (
    <PageShell>
      <div className="flex flex-col gap-6">
        {/* Header + Search/Filters */}
        <div className={`rounded-[32px] border p-6 sm:p-8 shadow-md transition-colors duration-200 ${cardBgClass}`}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className={`text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5 ${headingTextClass}`}>
                <Briefcase className={`h-7 w-7 ${isDark ? 'text-blue-400' : 'text-[#0B1736]'}`} />
                Jobs
              </h1>
              <p className={`mt-1.5 text-sm font-medium ${subTextClass}`}>
                Explore roles, saved opportunities, and applications tailored to your profile.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCreateClick}
              className={`inline-flex items-center justify-center gap-2 rounded-[14px] px-5 py-3 text-sm font-bold leading-none shadow-soft transition shrink-0 ${postBtnClass}`}
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span className="leading-none">Post a Job</span>
            </button>
          </div>

          {/* Search & Filters */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="relative sm:col-span-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, company..."
                className={`w-full rounded-[12px] border py-2.5 pl-10 pr-3 text-sm font-medium outline-none transition ${inputBgClass}`}
              />
            </div>

            <div className="relative">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location"
                className={`w-full rounded-[12px] border py-2.5 pl-10 pr-3 text-sm font-medium outline-none transition ${inputBgClass}`}
              />
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <SlidersHorizontal className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                  className={`w-full appearance-none rounded-[12px] border py-2.5 pl-10 pr-3 text-sm font-medium outline-none transition ${inputBgClass}`}
                >
                  <option value="" className={isDark ? 'bg-gray-800 text-white' : 'bg-white text-slate-900'}>
                    All Job Types
                  </option>
                  {JOB_TYPES.map(type => (
                    <option key={type} value={type} className={isDark ? 'bg-gray-800 text-white' : 'bg-white text-slate-900'}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className={`shrink-0 rounded-[12px] border px-4 py-2.5 text-xs font-bold transition ${clearBtnClass}`}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Job Listings */}
        <div className={`rounded-[32px] border p-6 sm:p-8 shadow-md min-h-[400px] transition-colors duration-200 ${cardBgClass}`}>
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className={`h-8 w-8 animate-spin rounded-full border-4 ${
                isDark ? 'border-gray-700 border-t-blue-500' : 'border-slate-300 border-t-[#0B1736]'
              }`} />
            </div>
          ) : jobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className={`h-16 w-16 rounded-full flex items-center justify-center mb-4 border ${
                isDark ? 'bg-gray-800 border-gray-700 text-gray-400' : 'bg-slate-50 border-slate-100 text-slate-400'
              }`}>
                <Briefcase className="h-8 w-8" />
              </div>
              <p className={`text-sm font-bold ${isDark ? 'text-gray-200' : 'text-slate-700'}`}>No jobs found</p>
              <p className={`text-xs max-w-[280px] mt-1 leading-relaxed ${subTextClass}`}>
                {hasActiveFilters
                  ? 'Try adjusting your search or filters.'
                  : 'Be the first to post a job opportunity for the community.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {jobs.map(job => (
                <JobCard
                  key={job.id}
                  job={job}
                  currentUserId={user?.id}
                  onApply={() => handleApply(job)}
                  onWithdraw={() => handleWithdraw(job.id)}
                  onEdit={() => handleEditClick(job)}
                  onDelete={() => handleDelete(job.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <JobFormModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        initialData={editingJob}
        onSubmit={handleFormSubmit}
      />
    </PageShell>
  );
}