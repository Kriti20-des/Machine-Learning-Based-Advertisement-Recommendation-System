import { Briefcase, Calendar, Trash2, Plus } from 'lucide-react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

function formatExperienceDate(startDateStr, endDateStr) {
  if (!startDateStr) return '';
  const parseDateStr = (dateStr) => {
    if (!dateStr) return null;
    const parts = dateStr.split('-');
    if (parts.length < 2) return null;
    const year = parts[0];
    const monthIndex = parseInt(parts[1], 10) - 1;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[monthIndex]} ${year}`;
  };

  const startText = parseDateStr(startDateStr);
  if (!startText) return '';
  const endText = parseDateStr(endDateStr);
  return endText ? `${startText} - ${endText}` : `${startText} - Present`;
}

export default function ExperienceSection({
  profile,
  isEditing,
  editData,
  setEditData
}) {
  const { isDark } = useApp();
  const experiences = isEditing ? editData.experience : (profile?.experience || []);

  const handleUpdateItem = (index, field, value) => {
    const updated = editData.experience.map((item, idx) => {
      if (idx === index) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setEditData({
      ...editData,
      experience: updated
    });
  };

  const handleAddItem = () => {
    setEditData({
      ...editData,
      experience: [
        ...editData.experience,
        {
          company: '',
          role: '',
          start_date: '',
          end_date: null,
          description: ''
        }
      ]
    });
  };

  const handleRemoveItem = (index) => {
    const updated = editData.experience.filter((_, idx) => idx !== index);
    setEditData({
      ...editData,
      experience: updated
    });
  };

  // Dynamic Theme Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const emptyTextClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const borderClass = isDark ? 'border-gray-700' : 'border-slate-200';
  const editBoxClass = isDark ? 'bg-gray-800/60 border-gray-700' : 'bg-slate-50 border-slate-200';
  const inputBgClass = isDark ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:bg-gray-700' : 'bg-white border-slate-300 text-slate-900 focus:border-slate-900';
  const labelClass = isDark ? 'text-gray-300' : 'text-slate-700';
  const titleClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const subTextClass = isDark ? 'text-gray-300' : 'text-slate-800';
  const dateClass = isDark ? 'text-gray-400' : 'text-slate-700';
  const timelineDotClass = isDark ? 'bg-cyan-500' : 'bg-slate-900';
  const timelineLineClass = isDark ? 'bg-gray-700' : 'bg-slate-200';

  return (
    <div className={`rounded-[32px] border shadow-md p-8 transition-colors duration-200 ${cardBgClass}`}>
      <div className="flex items-center justify-between mb-8">
        <h3 className={`text-2xl font-semibold flex items-center gap-3 ${headingClass}`}>
          <Briefcase className="h-6 w-6" />
          Experience
        </h3>
        {isEditing && (
          <button
            type="button"
            onClick={handleAddItem}
            className="flex items-center gap-1 bg-slate-900 text-white rounded-[12px] px-4 py-2 text-sm font-semibold hover:bg-slate-800 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Add Experience</span>
          </button>
        )}
      </div>

      {experiences.length === 0 ? (
        <p className={`text-base italic ${emptyTextClass}`}>No work experience added yet.</p>
      ) : (
        <div className="space-y-6">
          {experiences.map((exp, idx) => (
            <div key={idx} className={`pb-6 border-b last:border-0 ${borderClass}`}>
              {isEditing ? (
                <div className={`space-y-4 p-5 rounded-[20px] border relative ${editBoxClass}`}>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    className="absolute top-4 right-4 p-2 text-rose-600 hover:bg-rose-50 rounded-[10px] transition"
                    title="Remove experience"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${labelClass}`}>Company *</label>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) => handleUpdateItem(idx, 'company', e.target.value)}
                        className={`w-full border rounded-[10px] p-2 text-sm focus:outline-none ${inputBgClass}`}
                        placeholder="e.g. Google"
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${labelClass}`}>Role *</label>
                      <input
                        type="text"
                        value={exp.role}
                        onChange={(e) => handleUpdateItem(idx, 'role', e.target.value)}
                        className={`w-full border rounded-[10px] p-2 text-sm focus:outline-none ${inputBgClass}`}
                        placeholder="e.g. Software Engineer"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${labelClass}`}>Start Date *</label>
                      <input
                        type="date"
                        value={exp.start_date}
                        onChange={(e) => handleUpdateItem(idx, 'start_date', e.target.value)}
                        className={`w-full border rounded-[10px] p-2 text-sm focus:outline-none ${inputBgClass}`}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${labelClass}`}>End Date</label>
                      <input
                        type="date"
                        value={exp.end_date || ''}
                        onChange={(e) => handleUpdateItem(idx, 'end_date', e.target.value)}
                        disabled={!exp.end_date}
                        className={`w-full border rounded-[10px] p-2 text-sm focus:outline-none disabled:opacity-50 ${inputBgClass}`}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`curr-${idx}`}
                      checked={!exp.end_date}
                      onChange={(e) => {
                        if (e.target.checked) {
                          handleUpdateItem(idx, 'end_date', null);
                        } else {
                          handleUpdateItem(idx, 'end_date', new Date().toISOString().split('T')[0]);
                        }
                      }}
                      className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 h-4 w-4"
                    />
                    <label htmlFor={`curr-${idx}`} className={`text-sm font-medium ${subTextClass}`}>
                      I currently work here
                    </label>
                  </div>

                  <div>
                    <label className={`block text-xs font-semibold mb-1 ${labelClass}`}>Description</label>
                    <textarea
                      value={exp.description || ''}
                      onChange={(e) => handleUpdateItem(idx, 'description', e.target.value)}
                      className={`w-full border rounded-[10px] p-2 text-sm h-20 resize-none focus:outline-none ${inputBgClass}`}
                      placeholder="Describe your role and impact..."
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-4">
                  {/* Timeline dot */}
                  <div className="flex flex-col items-center mt-1">
                    <div className={`h-4 w-4 rounded-full ${timelineDotClass}`} />
                    {idx !== experiences.length - 1 && (
                      <div className={`w-0.5 h-20 mt-4 ${timelineLineClass}`} />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 pt-1">
                    <h4 className={`text-lg font-semibold ${titleClass}`}>{exp.role}</h4>
                    <p className={`font-medium mt-1 ${subTextClass}`}>{exp.company}</p>
                    
                    <div className={`flex items-center gap-2 text-sm font-medium mt-2 ${dateClass}`}>
                      <Calendar className="h-4 w-4" />
                      <span>{formatExperienceDate(exp.start_date, exp.end_date)}</span>
                    </div>
                    
                    {exp.description && (
                      <p className={`mt-3 leading-relaxed break-words ${subTextClass}`}>{exp.description}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}