import React, { useState } from 'react';
import { X, Plus, Trash2, ShieldAlert, Camera } from 'lucide-react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';
import { resolveMediaUrl } from '../../services/api';
import { uploadProfileImage } from '../../services/profileImageUpload';

export default function EditProfileModal({ isOpen, onClose, profile, onSave, onAvatarUpload }) {
  const { isDark } = useApp();
  const [activeTab, setActiveTab] = useState('basic');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarStatus, setAvatarStatus] = useState({ type: '', message: '' });
  const [formData, setFormData] = useState({
    name: profile?.name || profile?.full_name || '',
    username: profile?.username || '',
    headline: profile?.headline || '',
    location: profile?.location || '',
    bio: profile?.bio || '',
    verificationStatus: profile?.verificationStatus || profile?.verification_status || 'Verified Standard Professional',
    profile_image: profile?.profile_picture || profile?.profile_image || '',
    cover_image: profile?.cover_banner || profile?.cover_image || '',
    skills: profile?.skills ? profile.skills.map(s => s.name || s) : [],
    experience: profile?.experience || [],
    education: profile?.education || [],
    certifications: profile?.certifications || [],
    projects: profile?.projects || []
  });

  const [newSkill, setNewSkill] = useState('');

  if (!isOpen) return null;

  const handleTabChange = (tab) => setActiveTab(tab);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // List additions
  const handleAddExperience = () => {
    setFormData(prev => ({
      ...prev,
      experience: [
        ...prev.experience,
        { company: '', role: '', start_date: '', end_date: '', description: '', current: false }
      ]
    }));
  };

  const handleAddEducation = () => {
    setFormData(prev => ({
      ...prev,
      education: [
        ...prev.education,
        { college: '', degree: '', start_year: '', end_year: '' }
      ]
    }));
  };

  const handleAddCertification = () => {
    setFormData(prev => ({
      ...prev,
      certifications: [
        ...prev.certifications,
        { name: '', organization: '', issue_date: '', credential_url: '' }
      ]
    }));
  };

  const handleAddProject = () => {
    setFormData(prev => ({
      ...prev,
      projects: [
        ...prev.projects,
        { title: '', description: '', technologies: '', github_url: '', live_url: '' }
      ]
    }));
  };

  const handleAvatarFileChange = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file || isUploadingAvatar) return;

    setIsUploadingAvatar(true);
    setAvatarStatus({ type: '', message: '' });

    try {
      const url = await uploadProfileImage(file);
      handleInputChange('profile_image', url);
      setAvatarStatus({ type: 'success', message: 'Profile photo updated successfully.' });
      if (onAvatarUpload) {
        onAvatarUpload(`${url}?t=${Date.now()}`);
      }
    } catch (err) {
      console.error('Failed to upload profile photo:', err);
      setAvatarStatus({ type: 'error', message: 'Failed to upload profile photo. Please try again.' });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    if (!formData.skills.includes(newSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }));
    }
    setNewSkill('');
  };

  // List updates
  const handleUpdateItem = (type, index, field, value) => {
    setFormData(prev => {
      const updatedList = prev[type].map((item, idx) => {
        if (idx === index) {
          return { ...item, [field]: value };
        }
        return item;
      });
      return { ...prev, [type]: updatedList };
    });
  };

  // List deletions
  const handleRemoveItem = (type, index) => {
    setFormData(prev => ({
      ...prev,
      [type]: prev[type].filter((_, idx) => idx !== index)
    }));
  };

  const handleRemoveSkill = (skill) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill)
    }));
  };

  const handleFormSubmit = (e) => {
    if (e) e.preventDefault();
    onSave(formData);
    onClose();
  };

  const tabs = [
    { id: 'basic', label: 'Basic Info' },
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience' },
    { id: 'education', label: 'Education' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'certifications', label: 'Certifications' }
  ];

  // Dynamic Theme Classes
  const modalBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const sidebarTabClass = isDark ? 'bg-gray-900/60 border-gray-800' : 'bg-slate-50/50 border-slate-100';
  const headerBorderClass = isDark ? 'border-gray-700' : 'border-slate-100';
  const inputBgClass = isDark ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:bg-gray-700' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white';
  const labelClass = isDark ? 'text-gray-300' : 'text-slate-700';
  const headingClass = isDark ? 'text-white border-gray-700' : 'text-[#0f172a] border-slate-100';
  const cardItemClass = isDark ? 'bg-gray-800/60 border-gray-700' : 'bg-slate-50 border-slate-200';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 overflow-y-auto backdrop-blur-xs">
      <div className={`relative w-full max-w-4xl rounded-[28px] border shadow-2xl flex flex-col max-h-[90vh] transition-colors duration-200 ${modalBgClass}`}>
        {/* Header */}
        <div className={`flex items-center justify-between border-b p-5.5 ${headerBorderClass}`}>
          <h3 className={`text-xl font-bold ${headingClass}`}>Edit Profile</h3>
          <button
            type="button"
            onClick={onClose}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
              isDark ? 'text-gray-400 hover:bg-gray-800 hover:text-white' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Navigation & Content Grid */}
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
          {/* Sidebar Tabs */}
          <div className={`w-full md:w-[200px] border-r p-3 flex flex-row md:flex-col gap-1 overflow-x-auto md:overflow-x-visible shrink-0 select-none ${sidebarTabClass}`}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`whitespace-nowrap text-left px-4 py-2.5 rounded-[12px] text-xs font-bold transition ${
                  activeTab === tab.id
                    ? (isDark ? 'bg-slate-100 text-slate-900' : 'bg-[#0B1736] text-white')
                    : (isDark ? 'text-gray-400 hover:bg-gray-800 hover:text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900')
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Form Content scroll panel */}
          <div className="flex-1 overflow-y-auto p-6.5 custom-scrollbar">
            <form onSubmit={handleFormSubmit} className="space-y-6">
              
              {/* BASIC INFORMATION */}
              {activeTab === 'basic' && (
                <div className="space-y-4">
                  <h4 className={`text-base font-bold border-b pb-2 ${headingClass}`}>Profile & Cover Media</h4>

                  <div>
                    <label className={`block text-xs font-bold mb-2 ${labelClass}`}>Profile Photo</label>
                    <div className="flex items-center gap-4">
                      <div className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-full border ${isDark ? 'border-gray-700 bg-gray-800' : 'border-slate-200 bg-slate-100'}`}>
                        {formData.profile_image ? (
                          <img
                            src={resolveMediaUrl(formData.profile_image)}
                            alt="Profile"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 to-cyan-700 text-sm font-bold text-white select-none">
                            {(formData.name || 'U').split(' ').filter(Boolean).map((p) => p[0]).join('').slice(0, 2).toUpperCase() || 'U'}
                          </div>
                        )}
                        {isUploadingAvatar && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                            <span className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className={`inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-[10px] border px-3.5 py-2 text-xs font-semibold transition ${
                          isDark ? 'border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700' : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
                        } ${isUploadingAvatar ? 'pointer-events-none opacity-60' : ''}`}>
                          <Camera className="h-3.5 w-3.5" />
                          <span>{formData.profile_image ? 'Change Photo' : 'Upload Photo'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarFileChange}
                            disabled={isUploadingAvatar}
                            className="hidden"
                          />
                        </label>
                        <span className={`text-[11px] ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>JPG, PNG or GIF. Uploaded directly from your device.</span>
                      </div>
                    </div>
                    {avatarStatus.message && (
                      <p className={`mt-2 text-xs font-semibold ${avatarStatus.type === 'success' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {avatarStatus.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Cover Photo URL</label>
                    <input
                      type="text"
                      value={formData.cover_image}
                      onChange={(e) => handleInputChange('cover_image', e.target.value)}
                      className={`w-full border rounded-[12px] p-2.5 text-sm outline-none ${inputBgClass}`}
                      placeholder="Banner Image Link"
                    />
                  </div>

                  <h4 className={`text-base font-bold border-b pb-2 mt-6 ${headingClass}`}>Basic Info</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Full Name *</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        className={`w-full border rounded-[12px] p-2.5 text-sm outline-none ${inputBgClass}`}
                        placeholder="e.g. Jane Doe"
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Username *</label>
                      <input
                        type="text"
                        required
                        value={formData.username}
                        onChange={(e) => handleInputChange('username', e.target.value)}
                        className={`w-full border rounded-[12px] p-2.5 text-sm outline-none ${inputBgClass}`}
                        placeholder="e.g. janedoe"
                      />
                    </div>
                  </div>

                  <div>
                    <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Professional Headline *</label>
                    <input
                      type="text"
                      required
                      value={formData.headline}
                      onChange={(e) => handleInputChange('headline', e.target.value)}
                      className={`w-full border rounded-[12px] p-2.5 text-sm outline-none ${inputBgClass}`}
                      placeholder="e.g. Full Stack Engineer | Open to Opportunities"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Location *</label>
                      <input
                        type="text"
                        required
                        value={formData.location}
                        onChange={(e) => handleInputChange('location', e.target.value)}
                        className={`w-full border rounded-[12px] p-2.5 text-sm outline-none ${inputBgClass}`}
                        placeholder="e.g. San Francisco, CA"
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Verification Status Tier</label>
                      <select
                        value={formData.verificationStatus}
                        onChange={(e) => handleInputChange('verificationStatus', e.target.value)}
                        className={`w-full border rounded-[12px] p-2.5 text-sm outline-none ${inputBgClass}`}
                      >
                        <option value="Verified Standard Professional">Verified Standard Professional</option>
                        <option value="Verified Premium Executive">Verified Premium Executive</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* ABOUT */}
              {activeTab === 'about' && (
                <div>
                  <h4 className={`text-base font-bold border-b pb-2 mb-4 ${headingClass}`}>Professional Summary</h4>
                  <label className={`block text-xs font-bold mb-1.5 ${labelClass}`}>About You</label>
                  <textarea
                    value={formData.bio}
                    onChange={(e) => handleInputChange('bio', e.target.value)}
                    className={`w-full border rounded-[16px] p-3.5 text-sm h-48 resize-none outline-none ${inputBgClass}`}
                    placeholder="Write a professional summary detailing your career goals, accomplishments, and tech stack..."
                  />
                </div>
              )}

              {/* EXPERIENCE */}
              {activeTab === 'experience' && (
                <div className="space-y-4">
                  <div className={`flex items-center justify-between border-b pb-2 mb-2 ${headingClass}`}>
                    <h4 className="text-base font-bold">Work Experience</h4>
                    <button
                      type="button"
                      onClick={handleAddExperience}
                      className="flex items-center gap-1 bg-slate-900 text-white rounded-[10px] px-3.5 py-1.5 text-xs font-semibold hover:bg-slate-800 transition shadow-sm"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Work
                    </button>
                  </div>

                  {formData.experience.length === 0 ? (
                    <p className={`text-sm italic py-4 text-center ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>No experience added yet.</p>
                  ) : (
                    formData.experience.map((exp, idx) => (
                      <div key={idx} className={`p-4 border rounded-2xl relative space-y-4 ${cardItemClass}`}>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem('experience', idx)}
                          className="absolute top-4 right-4 p-1.5 text-rose-600 hover:bg-rose-50 rounded-[8px] transition"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mr-8">
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Company</label>
                            <input
                              type="text"
                              value={exp.company}
                              onChange={(e) => handleUpdateItem('experience', idx, 'company', e.target.value)}
                              className={`w-full border rounded-[10px] p-2 text-xs outline-none ${inputBgClass}`}
                              placeholder="e.g. Google"
                            />
                          </div>
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Role</label>
                            <input
                              type="text"
                              value={exp.role}
                              onChange={(e) => handleUpdateItem('experience', idx, 'role', e.target.value)}
                              className={`w-full border rounded-[10px] p-2 text-xs outline-none ${inputBgClass}`}
                              placeholder="e.g. Software Engineer"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Start Date</label>
                            <input
                              type="date"
                              value={exp.start_date || ''}
                              onChange={(e) => handleUpdateItem('experience', idx, 'start_date', e.target.value)}
                              className={`w-full border rounded-[10px] p-2 text-xs outline-none ${inputBgClass}`}
                            />
                          </div>
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${labelClass}`}>End Date</label>
                            <input
                              type="date"
                              value={exp.end_date || ''}
                              onChange={(e) => handleUpdateItem('experience', idx, 'end_date', e.target.value)}
                              disabled={exp.current}
                              className={`w-full border rounded-[10px] p-2 text-xs outline-none disabled:opacity-50 ${inputBgClass}`}
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={`exp-curr-${idx}`}
                            checked={exp.current}
                            onChange={(e) => {
                              handleUpdateItem('experience', idx, 'current', e.target.checked);
                              if (e.target.checked) {
                                handleUpdateItem('experience', idx, 'end_date', '');
                              }
                            }}
                            className="rounded border-slate-300 h-3.5 w-3.5"
                          />
                          <label htmlFor={`exp-curr-${idx}`} className={`text-xs font-semibold ${labelClass}`}>
                            I currently work here
                          </label>
                        </div>
                        <div>
                          <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Description</label>
                          <textarea
                            value={exp.description || ''}
                            onChange={(e) => handleUpdateItem('experience', idx, 'description', e.target.value)}
                            className={`w-full border rounded-[10px] p-2 text-xs h-16 resize-none outline-none ${inputBgClass}`}
                            placeholder="Describe your role achievements..."
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* EDUCATION */}
              {activeTab === 'education' && (
                <div className="space-y-4">
                  <div className={`flex items-center justify-between border-b pb-2 mb-2 ${headingClass}`}>
                    <h4 className="text-base font-bold">Education Details</h4>
                    <button
                      type="button"
                      onClick={handleAddEducation}
                      className="flex items-center gap-1 bg-slate-900 text-white rounded-[10px] px-3.5 py-1.5 text-xs font-semibold hover:bg-slate-800 transition shadow-sm"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add School
                    </button>
                  </div>

                  {formData.education.length === 0 ? (
                    <p className={`text-sm italic py-4 text-center ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>No education records added yet.</p>
                  ) : (
                    formData.education.map((edu, idx) => (
                      <div key={idx} className={`p-4 border rounded-2xl relative space-y-4 ${cardItemClass}`}>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem('education', idx)}
                          className="absolute top-4 right-4 p-1.5 text-rose-600 hover:bg-rose-50 rounded-[8px] transition"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mr-8">
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${labelClass}`}>College/School</label>
                            <input
                              type="text"
                              value={edu.college}
                              onChange={(e) => handleUpdateItem('education', idx, 'college', e.target.value)}
                              className={`w-full border rounded-[10px] p-2 text-xs outline-none ${inputBgClass}`}
                              placeholder="e.g. Stanford University"
                            />
                          </div>
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Degree/Course</label>
                            <input
                              type="text"
                              value={edu.degree}
                              onChange={(e) => handleUpdateItem('education', idx, 'degree', e.target.value)}
                              className={`w-full border rounded-[10px] p-2 text-xs outline-none ${inputBgClass}`}
                              placeholder="e.g. Bachelor of Science in CS"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Start Year</label>
                            <input
                              type="text"
                              value={edu.start_year || ''}
                              onChange={(e) => handleUpdateItem('education', idx, 'start_year', e.target.value)}
                              className={`w-full border rounded-[10px] p-2 text-xs outline-none ${inputBgClass}`}
                              placeholder="e.g. 2022"
                            />
                          </div>
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${labelClass}`}>End Year (or Expected)</label>
                            <input
                              type="text"
                              value={edu.end_year || ''}
                              onChange={(e) => handleUpdateItem('education', idx, 'end_year', e.target.value)}
                              className={`w-full border rounded-[10px] p-2 text-xs outline-none ${inputBgClass}`}
                              placeholder="e.g. 2026"
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* SKILLS */}
              {activeTab === 'skills' && (
                <div className="space-y-4">
                  <h4 className={`text-base font-bold border-b pb-2 mb-2 ${headingClass}`}>Skills Inventory</h4>
                  
                  {/* Skill Form Input */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      placeholder="Add a skill (e.g. React, FastAPI)"
                      className={`flex-1 border rounded-[12px] px-3.5 py-2 text-xs outline-none ${inputBgClass}`}
                    />
                    <button
                      type="button"
                      onClick={handleAddSkill}
                      className="bg-slate-900 text-white rounded-[12px] px-4.5 py-2 text-xs font-semibold hover:bg-slate-800 transition shadow-sm shrink-0"
                    >
                      Add Skill
                    </button>
                  </div>

                  {/* Skills List chips */}
                  <div className="flex flex-wrap gap-2 pt-2">
                    {formData.skills.length === 0 ? (
                      <p className={`text-sm italic py-2 w-full text-center ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>No skills added yet.</p>
                    ) : (
                      formData.skills.map((skill) => (
                        <span
                          key={skill}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold ${
                            isDark ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-slate-100 border-slate-200 text-slate-800'
                          }`}
                        >
                          <span>{skill}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill)}
                            className="text-slate-400 hover:text-rose-600 transition focus:outline-none"
                            title={`Remove ${skill}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* PROJECTS */}
              {activeTab === 'projects' && (
                <div className="space-y-4">
                  <div className={`flex items-center justify-between border-b pb-2 mb-2 ${headingClass}`}>
                    <h4 className="text-base font-bold">Featured Projects</h4>
                    <button
                      type="button"
                      onClick={handleAddProject}
                      className="flex items-center gap-1 bg-slate-900 text-white rounded-[10px] px-3.5 py-1.5 text-xs font-semibold hover:bg-slate-800 transition shadow-sm"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Project
                    </button>
                  </div>

                  {formData.projects.length === 0 ? (
                    <p className={`text-sm italic py-4 text-center ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>No projects added yet.</p>
                  ) : (
                    formData.projects.map((proj, idx) => (
                      <div key={idx} className={`p-4 border rounded-2xl relative space-y-4 ${cardItemClass}`}>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem('projects', idx)}
                          className="absolute top-4 right-4 p-1.5 text-rose-600 hover:bg-rose-50 rounded-[8px] transition"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mr-8">
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Project Title</label>
                            <input
                              type="text"
                              value={proj.title}
                              onChange={(e) => handleUpdateItem('projects', idx, 'title', e.target.value)}
                              className={`w-full border rounded-[10px] p-2 text-xs outline-none ${inputBgClass}`}
                              placeholder="e.g. Analytics Platform"
                            />
                          </div>
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Technologies (Comma separated)</label>
                            <input
                              type="text"
                              value={proj.technologies}
                              onChange={(e) => handleUpdateItem('projects', idx, 'technologies', e.target.value)}
                              className={`w-full border rounded-[10px] p-2 text-xs outline-none ${inputBgClass}`}
                              placeholder="e.g. React, Python, PostgreSQL"
                            />
                          </div>
                        </div>
                        <div>
                          <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Project Description</label>
                          <textarea
                            value={proj.description || ''}
                            onChange={(e) => handleUpdateItem('projects', idx, 'description', e.target.value)}
                            className={`w-full border rounded-[10px] p-2 text-xs h-16 resize-none outline-none ${inputBgClass}`}
                            placeholder="Describe what the project does..."
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${labelClass}`}>GitHub Link (optional)</label>
                            <input
                              type="text"
                              value={proj.github_url || ''}
                              onChange={(e) => handleUpdateItem('projects', idx, 'github_url', e.target.value)}
                              className={`w-full border rounded-[10px] p-2 text-xs outline-none ${inputBgClass}`}
                              placeholder="e.g. https://github.com/..."
                            />
                          </div>
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Live Demo Link (optional)</label>
                            <input
                              type="text"
                              value={proj.live_url || ''}
                              onChange={(e) => handleUpdateItem('projects', idx, 'live_url', e.target.value)}
                              className={`w-full border rounded-[10px] p-2 text-xs outline-none ${inputBgClass}`}
                              placeholder="e.g. https://..."
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* CERTIFICATIONS */}
              {activeTab === 'certifications' && (
                <div className="space-y-4">
                  <div className={`flex items-center justify-between border-b pb-2 mb-2 ${headingClass}`}>
                    <h4 className="text-base font-bold">Certifications & Achievements</h4>
                    <button
                      type="button"
                      onClick={handleAddCertification}
                      className="flex items-center gap-1 bg-slate-900 text-white rounded-[10px] px-3.5 py-1.5 text-xs font-semibold hover:bg-slate-800 transition shadow-sm"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Certificate
                    </button>
                  </div>

                  {formData.certifications.length === 0 ? (
                    <p className={`text-sm italic py-4 text-center ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>No certifications added yet.</p>
                  ) : (
                    formData.certifications.map((cert, idx) => (
                      <div key={idx} className={`p-4 border rounded-2xl relative space-y-4 ${cardItemClass}`}>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem('certifications', idx)}
                          className="absolute top-4 right-4 p-1.5 text-rose-600 hover:bg-rose-50 rounded-[8px] transition"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mr-8">
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Certificate Name</label>
                            <input
                              type="text"
                              value={cert.name}
                              onChange={(e) => handleUpdateItem('certifications', idx, 'name', e.target.value)}
                              className={`w-full border rounded-[10px] p-2 text-xs outline-none ${inputBgClass}`}
                              placeholder="e.g. AWS Certified Developer"
                            />
                          </div>
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Issuing Organization</label>
                            <input
                              type="text"
                              value={cert.organization}
                              onChange={(e) => handleUpdateItem('certifications', idx, 'organization', e.target.value)}
                              className={`w-full border rounded-[10px] p-2 text-xs outline-none ${inputBgClass}`}
                              placeholder="e.g. Amazon Web Services"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Issue Date</label>
                            <input
                              type="date"
                              value={cert.issue_date || ''}
                              onChange={(e) => handleUpdateItem('certifications', idx, 'issue_date', e.target.value)}
                              className={`w-full border rounded-[10px] p-2 text-xs outline-none ${inputBgClass}`}
                            />
                          </div>
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${labelClass}`}>Credential Link (optional)</label>
                            <input
                              type="text"
                              value={cert.credential_url || ''}
                              onChange={(e) => handleUpdateItem('certifications', idx, 'credential_url', e.target.value)}
                              className={`w-full border rounded-[10px] p-2 text-xs outline-none ${inputBgClass}`}
                              placeholder="e.g. Credential URL"
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

            </form>
          </div>
        </div>

        {/* Footer */}
        <div className={`flex items-center justify-end gap-3 border-t p-5 rounded-b-[28px] ${
          isDark ? 'border-gray-700 bg-gray-900/60' : 'border-slate-100 bg-slate-50/50'
        }`}>
          <button
            type="button"
            onClick={onClose}
            className={`rounded-[12px] border px-5 py-2.5 text-xs font-bold transition ${
              isDark ? 'border-gray-700 bg-gray-800 text-gray-300 hover:bg-gray-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleFormSubmit}
            className="rounded-[12px] bg-[#0B1736] text-white px-6 py-2.5 text-xs font-bold hover:bg-slate-800 transition hover:shadow-md"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}