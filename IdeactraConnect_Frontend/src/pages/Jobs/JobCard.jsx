import { Briefcase, MapPin, DollarSign, Users, Pencil, Trash2, ExternalLink, CheckCircle2 } from 'lucide-react';
import ProfileAvatar from '../../components/profile/ProfileAvatar';
import { formatConversationTime } from '../../services/utils';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

const JOB_TYPE_STYLES = {
  'Full-time': 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800',
  'Part-time': 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800',
  'Contract': 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-400 dark:border-indigo-800',
  'Internship': 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-400 dark:border-purple-800',
  'Remote': 'bg-cyan/10 text-cyan border-cyan/30 dark:bg-cyan/20 dark:text-cyan dark:border-cyan/40',
};

export default function JobCard({ job, currentUserId, onApply, onWithdraw, onEdit, onDelete }) {
  // Consume global app context safely
  const { isDark } = useApp();

  const isOwner = Boolean(currentUserId) && job.poster?.id === currentUserId;
  const badgeClass = JOB_TYPE_STYLES[job.job_type] || (isDark ? 'bg-gray-800 text-gray-300 border-gray-700' : 'bg-slate-100 text-slate-700 border-slate-200');

  // Dynamic Theme Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-slate-50/50 border-slate-200 text-slate-900';
  const titleClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-600';
  const descClass = isDark ? 'text-gray-300' : 'text-slate-600';
  const borderDividerClass = isDark ? 'border-gray-700/70' : 'border-slate-200/70';
  const actionBtnClass = isDark 
    ? 'border-gray-700 hover:bg-gray-800 text-gray-300 hover:text-white' 
    : 'border-slate-300 hover:bg-slate-100 text-slate-500 hover:text-slate-800';

  return (
    <div className={`p-5 border rounded-2xl hover:shadow-soft transition flex flex-col gap-4 ${cardBgClass}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex items-start gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-[#0B1736] flex items-center justify-center shrink-0 mt-0.5">
            <Briefcase className="h-4.5 w-4.5 text-white" />
          </div>
          <div className="min-w-0">
            <h3 className={`font-bold text-base truncate ${titleClass}`}>{job.title}</h3>
            <p className={`text-sm font-semibold truncate mt-0.5 ${subTextClass}`}>{job.company_name}</p>
          </div>
        </div>
        <span className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold border ${badgeClass}`}>
          {job.job_type}
        </span>
      </div>

      {/* Meta */}
      <div className={`flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
        {job.location && (
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {job.location}
          </span>
        )}
        {job.salary_range && (
          <span className="flex items-center gap-1">
            <DollarSign className="h-3.5 w-3.5" />
            {job.salary_range}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Users className="h-3.5 w-3.5" />
          {job.applicants_count} applicant{job.applicants_count === 1 ? '' : 's'}
        </span>
      </div>

      {/* Description */}
      <div
        className="text-xs text-slate-600 leading-relaxed max-h-[4.5rem] overflow-hidden"
        dangerouslySetInnerHTML={{ __html: job.description }}
      />

      {/* Footer */}
      <div className={`flex items-center justify-between gap-3 pt-3 border-t ${borderDividerClass}`}>
        <div className="flex items-center gap-2 min-w-0">
          <ProfileAvatar name={job.poster?.full_name || 'User'} src={job.poster?.profile_picture} className="h-7 w-7" />
          <span className={`text-[11px] font-semibold truncate ${subTextClass}`}>
            {job.poster?.full_name} · {formatConversationTime(job.created_at)}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isOwner ? (
            <>
              <button
                type="button"
                onClick={onEdit}
                className={`p-2 border rounded-[10px] transition ${actionBtnClass}`}
                title="Edit job"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onDelete}
                className={`p-2 border rounded-[10px] transition ${
                  isDark ? 'border-gray-700 hover:bg-rose-950/40 text-gray-400 hover:text-rose-400' : 'border-slate-300 hover:bg-rose-50 text-slate-500 hover:text-rose-600'
                }`}
                title="Delete job"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          ) : job.has_applied ? (
            <button
              type="button"
              onClick={onWithdraw}
              className="px-3.5 py-1.5 border border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800 rounded-[10px] text-xs font-bold transition flex items-center gap-1.5 hover:bg-emerald-100"
              title="Withdraw application"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Applied
            </button>
          ) : (
            <button
              type="button"
              onClick={onApply}
              className="px-3.5 py-1.5 bg-[#0B1736] hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white rounded-[10px] text-xs font-bold transition shadow-sm flex items-center gap-1.5"
            >
              Apply
              {job.apply_url && <ExternalLink className="h-3 w-3" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}