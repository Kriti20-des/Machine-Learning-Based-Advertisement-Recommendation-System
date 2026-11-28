import { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function SkillsSection({
  profile,
  isEditing,
  editData,
  setEditData
}) {
  const { isDark } = useApp();
  const [newSkill, setNewSkill] = useState('');

  const handleAddSkill = () => {
    const skillClean = newSkill.trim();
    if (!skillClean) return;

    // Avoid duplicates (case-insensitive)
    const exists = editData.skills.some(
      (s) => s.toLowerCase() === skillClean.toLowerCase()
    );
    if (!exists) {
      setEditData({
        ...editData,
        skills: [...editData.skills, skillClean]
      });
    }
    setNewSkill('');
  };

  const handleRemoveSkill = (indexToRemove) => {
    const updated = editData.skills.filter((_, idx) => idx !== indexToRemove);
    setEditData({
      ...editData,
      skills: updated
    });
  };

  const displaySkills = profile?.skills || [];

  // Dynamic Theme Styling Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const chipBgClass = isDark ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-slate-100 border-slate-200 text-[#0f172a]';
  const chipRemoveBtnClass = isDark ? 'hover:bg-gray-700 text-gray-400 hover:text-white' : 'hover:bg-slate-200 text-slate-500 hover:text-slate-900';
  const inputBgClass = isDark 
    ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-white focus:bg-gray-900' 
    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-slate-900';
  const addBtnClass = isDark ? 'bg-blue-600 hover:bg-blue-500 text-white' : 'bg-slate-900 hover:bg-slate-800 text-white';
  const skillCardClass = isDark ? 'border-gray-700 bg-gray-800/60' : 'border-slate-200 bg-slate-50';
  const skillTextClass = isDark ? 'text-white' : 'text-[#0f172a]';

  return (
    <div className={`rounded-[32px] border shadow-md p-8 transition-colors duration-200 ${cardBgClass}`}>
      <h3 className={`text-2xl font-semibold mb-6 ${headingClass}`}>Skills</h3>

      {isEditing ? (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-3">
            {editData.skills.map((skill, index) => (
              <span
                key={`${skill}-${index}`}
                className={`inline-flex items-center gap-2 rounded-[14px] border px-4 py-2 text-sm font-semibold ${chipBgClass}`}
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(index)}
                  className={`rounded-full p-0.5 transition cursor-pointer ${chipRemoveBtnClass}`}
                  aria-label={`Remove skill ${skill}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Add a new skill..."
              className={`border rounded-[12px] p-2.5 flex-grow text-sm outline-none transition ${inputBgClass}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className={`rounded-[12px] px-4 py-2.5 text-sm font-medium transition cursor-pointer ${addBtnClass}`}
            >
              Add
            </button>
          </div>
        </div>
      ) : (
        <>
          {displaySkills.length === 0 ? (
            <p className="text-base italic text-slate-400">No skills added yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {displaySkills.map((skill) => (
                <div key={skill.id || skill.name} className={`rounded-[16px] border p-4 ${skillCardClass}`}>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className={`font-semibold truncate ${skillTextClass}`}>{skill.name}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}