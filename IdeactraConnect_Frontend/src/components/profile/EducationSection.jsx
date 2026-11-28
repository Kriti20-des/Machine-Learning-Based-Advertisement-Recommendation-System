import React from 'react';
import { BookOpen, Calendar, Trash2, Plus } from 'lucide-react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function EducationSection({
  profile,
  isEditing,
  editData,
  setEditData
}) {
  const { isDark } = useApp();
  const educationList = isEditing ? editData.education : (profile?.education || []);

  const handleUpdateItem = (index, field, value) => {
    const updated = editData.education.map((item, idx) => {
      if (idx === index) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setEditData({
      ...editData,
      education: updated
    });
  };

  const handleAddItem = () => {
    setEditData({
      ...editData,
      education: [
        ...editData.education,
        {
          college: '',
          degree: '',
          start_year: '',
          end_year: ''
        }
      ]
    });
  };

  const handleRemoveItem = (index) => {
    const updated = editData.education.filter((_, idx) => idx !== index);
    setEditData({
      ...editData,
      education: updated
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
  const iconBoxClass = isDark ? 'bg-gray-800 text-gray-200' : 'bg-slate-100 text-slate-700';

  return (
    <div className={`rounded-[32px] border shadow-md p-8 transition-colors duration-200 ${cardBgClass}`}>
      <div className="flex items-center justify-between mb-8">
        <h3 className={`text-2xl font-semibold mb-0 flex items-center gap-3 ${headingClass}`}>
          <BookOpen className="h-6 w-6" />
          Education
        </h3>
        {isEditing && (
          <button
            type="button"
            onClick={handleAddItem}
            className="flex items-center gap-1 bg-slate-900 text-white rounded-[12px] px-4 py-2 text-sm font-semibold hover:bg-slate-800 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Add Education</span>
          </button>
        )}
      </div>

      {educationList.length === 0 ? (
        <p className={`text-base italic ${emptyTextClass}`}>No education records added yet.</p>
      ) : (
        <div className="space-y-6">
          {educationList.map((edu, idx) => (
            <div key={idx} className={`pb-6 border-b last:border-0 ${borderClass}`}>
              {isEditing ? (
                <div className={`space-y-4 p-5 rounded-[20px] border relative ${editBoxClass}`}>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    className="absolute top-4 right-4 p-2 text-rose-600 hover:bg-rose-50 rounded-[10px] transition"
                    title="Remove education"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${labelClass}`}>College *</label>
                      <input
                        type="text"
                        value={edu.college}
                        onChange={(e) => handleUpdateItem(idx, 'college', e.target.value)}
                        className={`w-full border rounded-[10px] p-2 text-sm focus:outline-none ${inputBgClass}`}
                        placeholder="e.g. Stanford University"
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${labelClass}`}>Degree *</label>
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) => handleUpdateItem(idx, 'degree', e.target.value)}
                        className={`w-full border rounded-[10px] p-2 text-sm focus:outline-none ${inputBgClass}`}
                        placeholder="e.g. Bachelor of Science"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${labelClass}`}>Start Year *</label>
                      <input
                        type="text"
                        value={edu.start_year}
                        onChange={(e) => handleUpdateItem(idx, 'start_year', e.target.value)}
                        className={`w-full border rounded-[10px] p-2 text-sm focus:outline-none ${inputBgClass}`}
                        placeholder="e.g. 2020"
                        maxLength={4}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${labelClass}`}>End Year (Optional)</label>
                      <input
                        type="text"
                        value={edu.end_year || ''}
                        onChange={(e) => handleUpdateItem(idx, 'end_year', e.target.value)}
                        className={`w-full border rounded-[10px] p-2 text-sm focus:outline-none ${inputBgClass}`}
                        placeholder="e.g. 2024"
                        maxLength={4}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={`h-12 w-12 rounded-[12px] flex items-center justify-center flex-shrink-0 ${iconBoxClass}`}>
                    <BookOpen className="h-6 w-6" />
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <h4 className={`text-lg font-semibold ${titleClass}`}>{edu.degree}</h4>
                    <p className={`font-medium mt-1 ${subTextClass}`}>{edu.college}</p>
                    
                    <div className={`flex items-center gap-2 text-sm font-medium mt-3 ${dateClass}`}>
                      <Calendar className="h-4 w-4" />
                      <span>
                        {edu.start_year ? (edu.end_year ? `${edu.start_year} - ${edu.end_year}` : `${edu.start_year} - Present`) : ''}
                      </span>
                    </div>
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