import React from 'react';
import { Award, ExternalLink } from 'lucide-react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

function formatCertDate(issueDateStr) {
  if (!issueDateStr) return '';
  try {
    const issue = new Date(issueDateStr);
    return `${issue.getFullYear()}`;
  } catch (e) {
    return '';
  }
}

export default function CertificationsSection({ profile }) {
  const { isDark } = useApp();
  const certifications = profile?.certifications || [];

  // Dynamic Theme Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const emptyTextClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const certChipClass = isDark 
    ? 'bg-gray-800/80 border-gray-700 hover:border-gray-600' 
    : 'bg-slate-50 border-slate-200 hover:border-slate-300';
  const titleTextClass = isDark ? 'text-gray-100' : 'text-[#0f172a]';
  const orgTextClass = isDark ? 'text-gray-300' : 'text-slate-800';
  const dateTextClass = isDark ? 'text-gray-400' : 'text-slate-600';
  const iconBgClass = isDark ? 'bg-emerald-900/40 text-emerald-400' : 'bg-emerald-100 text-emerald-700';

  return (
    <div className={`rounded-[32px] border shadow-md p-8 transition-colors duration-200 ${cardBgClass}`}>
      <h3 className={`text-2xl font-semibold mb-6 flex items-center gap-3 ${headingClass}`}>
        <Award className="h-6 w-6" />
        Certifications & Achievements
      </h3>

      {certifications.length === 0 ? (
        <p className={`text-base italic ${emptyTextClass}`}>No certifications added yet.</p>
      ) : (
        <div className="flex flex-wrap gap-3">
          {certifications.map((cert, idx) => (
            <div
              key={cert.id || idx}
              className={`inline-flex items-center gap-3 px-4 py-3 rounded-[14px] border transition ${certChipClass}`}
            >
              <div className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${iconBgClass}`}>
                <Award className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className={`font-semibold text-sm break-words ${titleTextClass}`}>{cert.name}</p>
                <p className={`text-xs font-semibold mt-0.5 ${orgTextClass}`}>{cert.organization}</p>
                {cert.issue_date && (
                  <p className={`text-xs font-medium mt-0.5 ${dateTextClass}`}>{formatCertDate(cert.issue_date)}</p>
                )}
              </div>
              {cert.credential_url && (
                <a
                  href={cert.credential_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-1 rounded-[6px] transition flex-shrink-0 ml-1 ${
                    isDark 
                      ? 'hover:bg-gray-700 text-gray-400 hover:text-white' 
                      : 'hover:bg-slate-200 text-slate-500 hover:text-slate-900'
                  }`}
                  aria-label="View credential"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}