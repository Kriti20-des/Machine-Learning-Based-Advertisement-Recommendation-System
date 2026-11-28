import React from 'react';
import { ExternalLink, Tag, Github } from 'lucide-react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function ProjectsSection({ profile }) {
  const { isDark } = useApp();
  const projects = profile?.projects || [];

  // Dynamic Theme Styling Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const emptyTextClass = isDark ? 'text-gray-400' : 'text-slate-500';
  
  const projectCardClass = isDark 
    ? 'border-gray-700 bg-gray-800/60 hover:border-gray-600' 
    : 'border-slate-200 bg-slate-50 hover:border-slate-300';
    
  const bannerClass = isDark 
    ? 'bg-gradient-to-br from-gray-900 to-gray-800 group-hover:from-gray-800 group-hover:to-gray-700' 
    : 'bg-gradient-to-br from-slate-900 to-slate-700 group-hover:from-slate-800 group-hover:to-slate-600';
    
  const projectTitleClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const projectDescClass = isDark ? 'text-gray-300' : 'text-slate-800';
  
  const tagClass = isDark 
    ? 'bg-gray-800 border-gray-700 text-gray-200' 
    : 'bg-white border-slate-200 text-slate-800';
    
  const liveBtnClass = isDark 
    ? 'bg-blue-600 hover:bg-blue-500 text-white' 
    : 'bg-slate-900 hover:bg-slate-800 text-white';
    
  const sourceBtnClass = isDark 
    ? 'border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700' 
    : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50';

  return (
    <div className={`rounded-[32px] border shadow-md p-8 transition-colors duration-200 ${cardBgClass}`}>
      <h3 className={`text-2xl font-semibold mb-6 ${headingClass}`}>Featured Projects</h3>

      {projects.length === 0 ? (
        <p className={`text-base italic ${emptyTextClass}`}>No projects added yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, idx) => {
            const tags = project.technologies
              ? project.technologies.split(',').map((t) => t.trim()).filter(Boolean)
              : [];
            
            return (
              <div
                key={project.id || idx}
                className={`group overflow-hidden rounded-[20px] border transition shadow-sm hover:shadow-md flex flex-col h-full ${projectCardClass}`}
              >
                {/* Project Banner Decorator */}
                <div className={`h-32 transition ${bannerClass}`} />

                {/* Project Info */}
                <div className="p-6 flex-1 flex flex-col">
                  <h4 className={`text-lg font-semibold break-words ${projectTitleClass}`}>{project.title}</h4>
                  <p className={`text-sm mt-2 leading-relaxed break-words flex-grow ${projectDescClass}`}>{project.description}</p>

                  {/* Tags */}
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-xs font-semibold ${tagClass}`}
                        >
                          <Tag className="h-3 w-3" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="mt-4 flex gap-2">
                    {project.live_url && (
                      <a
                        href={project.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex-1 flex items-center justify-center gap-2 rounded-[12px] px-4 py-2 text-xs font-medium transition hover:shadow-sm ${liveBtnClass}`}
                      >
                        <span>Live Demo</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex-1 flex items-center justify-center gap-2 rounded-[12px] border px-4 py-2 text-xs font-medium transition hover:shadow-sm ${sourceBtnClass}`}
                      >
                        <Github className="h-3.5 w-3.5" />
                        <span>Source</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}