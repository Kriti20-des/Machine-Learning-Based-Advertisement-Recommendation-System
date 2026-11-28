import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import ProfileHeader from '../../components/profile/ProfileHeader';
import AboutSection from '../../components/profile/AboutSection';
import SkillsSection from '../../components/profile/SkillsSection';
import ExperienceSection from '../../components/profile/ExperienceSection';
import EducationSection from '../../components/profile/EducationSection';
import CertificationsSection from '../../components/profile/CertificationsSection';
import ProjectsSection from '../../components/profile/ProjectsSection';
import ActivityFeed from '../../components/profile/ActivityFeed';
import ProfileCompletion from '../../components/profile/ProfileCompletion';
import ProfileSidebar from '../../components/profile/ProfileSidebar';
import EditProfileModal from '../../components/profile/EditProfileModal';

// ✅ Premium & Module Components
import CareerInsights from '../../components/profile/CareerInsights';
const NetworkingScore = () => <div className="border border-slate-200 bg-white p-6 shadow-md rounded-[32px] font-outfit mb-6"><h4 className="font-bold text-sm text-slate-800 mb-1">Networking Score 📊</h4><p className="text-xs text-slate-500">Premium networking stats are currently loading.</p></div>;
const SkillQuiz = () => <div className="border border-slate-200 bg-white p-6 shadow-md rounded-[32px] font-outfit mb-6"><h4 className="font-bold text-sm text-slate-800 mb-1">Skill Quiz 📝</h4><p className="text-xs text-slate-500">Take a quick quiz to verify your python skills.</p></div>;
const AdvancedSearch = () => <div className="border border-slate-200 bg-white p-6 shadow-md rounded-[32px] font-outfit mb-6"><h4 className="font-bold text-sm text-slate-800 mb-1">Advanced Search 🔍</h4><p className="text-xs text-slate-500">Search connections with premium filters.</p></div>;
const ProfileStrengthMeter = ({ score }) => <div className="border border-slate-200 bg-white p-6 shadow-md rounded-[32px] font-outfit mb-6"><h4 className="font-bold text-sm text-slate-800 mb-1">Profile Strength: {score || 0}%</h4><div className="w-full bg-slate-100 h-2 rounded-full mt-2 overflow-hidden"><div className="bg-blue-600 h-full transition-all duration-300" style={{ width: `${score || 0}%` }}></div></div></div>;
const ProfileVisibilitySettings = () => <div className="border border-slate-200 bg-white p-6 shadow-md rounded-[32px] font-outfit mb-6"><h4 className="font-bold text-sm text-slate-800 mb-1">Visibility Settings 👁️</h4><p className="text-xs text-slate-500">Manage who can view your profile on the web.</p></div>;

import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function ProfilePage() {
  const { userId } = useParams();
  const { user: currentUser, fetchUserProfile } = useAuth();

  const [profile, setProfile] = useState(null);
  const [isOwnProfile, setIsOwnProfile] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('not_connected');
  const [connectionRequestId, setConnectionRequestId] = useState(null);

  useEffect(() => {
    if (currentUser?.id) {
      console.log('🔄 Refreshing auth state to check premium status...');
      fetchUserProfile();
    }
  }, []);

  useEffect(() => {
    console.log(' PREMIUM STATUS CHECK:', {
      isPremium: currentUser?.is_premium,
      tier: currentUser?.subscription_tier,
      userId: currentUser?.id,
      isOwnProfile
    });
  }, [currentUser, isOwnProfile]);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const isOwn = !userId || String(userId) === String(currentUser?.id) || userId === 'me';
      setIsOwnProfile(isOwn);

      const endpoint = isOwn ? '/profile/me' : `/profile/${userId}`;
      const response = await api.get(endpoint);
      const backendData = response?.data || {};

      const activeId = backendData?.id || userId;

      const savedHeadline = localStorage.getItem(`profile_headline_${activeId}`) || '';
      const savedCover = localStorage.getItem(`profile_cover_${activeId}`) || '';
      const savedProjects = JSON.parse(localStorage.getItem(`profile_projects_${activeId}`) || '[]');
      const savedCerts = JSON.parse(localStorage.getItem(`profile_certs_${activeId}`) || '[]');

      const mergedProfile = {
        ...backendData,
        headline: backendData?.headline || savedHeadline || '',
        cover_banner: backendData?.cover_banner || savedCover || '',
        projects: backendData?.projects && backendData.projects.length > 0 ? backendData.projects : savedProjects,
        certifications: backendData?.certifications && backendData.certifications.length > 0 ? backendData.certifications : savedCerts,
        connections_count: backendData?.connections_count || 0,
        followers_count: backendData?.followers_count || 0,
        following_count: backendData?.following_count || 0,
        profile_views: backendData?.profile_views || 0
      };

      mergedProfile.profile_completion = calculateCompletion(mergedProfile);
      setProfile(mergedProfile);

      if (!isOwn) {
        try {
          const statusResponse = await api.get(`/follow/status/${activeId}`);
          setIsFollowing(statusResponse?.data?.is_following);
        } catch (followErr) {
          console.error("Failed to check follow status:", followErr);
        }
        try {
          const connResponse = await api.get(`/connections/status/${activeId}`);
          setConnectionStatus(connResponse?.data?.status);
          setConnectionRequestId(connResponse?.data?.request_id);
        } catch (connErr) {
          console.error("Failed to check connection status:", connErr);
        }
      }
    } catch (err) {
      console.error("Failed to fetch profile details:", err);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.id || userId) {
      fetchProfile();
    }
  }, [userId, currentUser?.id]);

  const handleAvatarUpload = async (newUrl) => {
    setProfile(p => ({ ...p, profile_picture: newUrl, profile_image: newUrl }));
    await fetchUserProfile();
    await fetchProfile();
  };

  const handleSaveProfile = async (updatedData) => {
    try {
      setIsLoading(true);

      const payload = {
        name: updatedData?.name?.trim() || null,
        full_name: updatedData?.name?.trim() || null,
        username: updatedData?.username?.trim() || null,
        bio: updatedData?.bio?.trim() || null,
        location: updatedData?.location?.trim() || null,
        profile_picture: updatedData?.profile_image?.trim() || null,
        profile_image: updatedData?.profile_image?.trim() || null
      };

      console.log("Saving basic profile details to API...", payload);
      await api.put('/profile/me', payload);

      // Sync Skills
      const existingSkills = profile?.skills || [];
      const newSkills = updatedData?.skills || [];

      const skillsToAdd = newSkills.filter(
        ns => !existingSkills.some(es => es?.name?.toLowerCase() === ns?.toLowerCase())
      );
      const skillsToDelete = existingSkills.filter(
        es => !newSkills.some(ns => ns?.toLowerCase() === es?.name?.toLowerCase())
      );

      for (const skillName of skillsToAdd) {
        await api.post('/profile/skills', { name: skillName });
      }
      for (const skill of skillsToDelete) {
        await api.delete(`/profile/skills/${skill?.id}`);
      }

      // Sync Education
      const existingEducation = profile?.education || [];
      const newEducation = updatedData?.education || [];

      const eduToDelete = existingEducation.filter(
        ee => !newEducation.some(ne => ne?.id === ee?.id)
      );
      const eduToAdd = newEducation.filter(ne => !ne?.id);
      const eduToUpdate = newEducation.filter(ne => ne?.id);

      for (const edu of eduToDelete) {
        await api.delete(`/profile/education/${edu?.id}`);
      }
      for (const edu of eduToAdd) {
        await api.post('/profile/education', {
          school_or_college: edu?.college || edu?.school_or_college || '',
          degree: edu?.degree || '',
          university: edu?.university || '',
          start_date: `${edu?.start_year || new Date().getFullYear()}-01-01`,
          end_date: edu?.end_year ? `${edu?.end_year}-01-01` : null,
          description: edu?.description || ''
        });
      }
      for (const edu of eduToUpdate) {
        await api.put(`/profile/education/${edu?.id}`, {
          school_or_college: edu?.college || edu?.school_or_college || '',
          degree: edu?.degree || '',
          university: edu?.university || '',
          start_date: `${edu?.start_year || new Date().getFullYear()}-01-01`,
          end_date: edu?.end_year ? `${edu?.end_year}-01-01` : null,
          description: edu?.description || ''
        });
      }

      // Sync Experience
      const existingExperience = profile?.experience || [];
      const newExperience = updatedData?.experience || [];

      const expToDelete = existingExperience.filter(
        ee => !newExperience.some(ne => ne?.id === ee?.id)
      );
      const expToAdd = newExperience.filter(ne => !ne?.id);
      const expToUpdate = newExperience.filter(ne => ne?.id);

      for (const exp of expToDelete) {
        await api.delete(`/profile/experience/${exp?.id}`);
      }
      for (const exp of expToAdd) {
        await api.post('/profile/experience', {
          company: exp?.company || '',
          position: exp?.role || exp?.position || '',
          description: exp?.description || '',
          start_date: exp?.start_date || new Date().toISOString().split('T')[0],
          end_date: exp?.end_date || null,
          currently_working: exp?.current || exp?.currently_working || false
        });
      }
      for (const exp of expToUpdate) {
        await api.put(`/profile/experience/${exp?.id}`, {
          company: exp?.company || '',
          position: exp?.role || exp?.position || '',
          description: exp?.description || '',
          start_date: exp?.start_date || new Date().toISOString().split('T')[0],
          end_date: exp?.end_date || null,
          currently_working: exp?.current || exp?.currently_working || false
        });
      }

      // Save custom fields locally
      const activeId = profile?.id || currentUser?.id;
      localStorage.setItem(`profile_headline_${activeId}`, updatedData?.headline || '');
      localStorage.setItem(`profile_cover_${activeId}`, updatedData?.cover_image || '');
      localStorage.setItem(`profile_projects_${activeId}`, JSON.stringify(updatedData?.projects || []));
      localStorage.setItem(`profile_certs_${activeId}`, JSON.stringify(updatedData?.certifications || []));

      await fetchProfile();
    } catch (err) {
      console.error("Failed to update profile details:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateCompletion = (prof) => {
    const checks = [
      !!(prof?.profile_picture || prof?.profile_image),
      !!prof?.headline,
      !!prof?.bio,
      !!(prof?.skills && prof.skills.length > 0),
      !!(prof?.projects && prof.projects.length > 0),
      !!(prof?.experience && prof.experience.length > 0)
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  };

  const handleFollowToggle = async () => {
    if (isOwnProfile || !profile) return;
    const targetUserId = profile?.id;
    try {
      const url = `/follow/${targetUserId}`;
      if (isFollowing) {
        await api.delete(url);
        setIsFollowing(false);
        setProfile(p => ({ ...p, followers_count: Math.max(0, p?.followers_count - 1) }));
      } else {
        await api.post(url);
        setIsFollowing(true);
        setProfile(p => ({ ...p, followers_count: p?.followers_count + 1 }));
      }
    } catch (err) {
      console.error("Failed to toggle follow status:", err);
    }
  };

  const handleConnectToggle = async (action) => {
    if (!profile) return;
    const targetUserId = profile?.id;
    try {
      if (action === 'connect') {
        const response = await api.post(`/connections/request/${targetUserId}`);
        setConnectionStatus('pending_sent');
        setConnectionRequestId(response?.data?.request_id);
      } else if (action === 'cancel' || action === 'remove') {
        await api.delete(`/connections/remove/${targetUserId}`);
        setConnectionStatus('not_connected');
        setConnectionRequestId(null);
        if (action === 'remove') {
          setProfile(p => ({ ...p, connections_count: Math.max(0, p?.connections_count - 1) }));
        }
      } else if (action === 'accept') {
        if (connectionRequestId) {
          await api.post(`/connections/accept/${connectionRequestId}`);
          setConnectionStatus('connected');
          setProfile(p => ({ ...p, connections_count: p?.connections_count + 1 }));
        }
      }
    } catch (err) {
      console.error(`Failed to perform connection action ${action}:`, err);
    }
  };

  const handleBlockToggle = async () => {
    if (isOwnProfile || !profile) return;
    const targetUserId = profile?.id;
    try {
      if (profile?.is_blocked) {
        await api.post(`/blocks/unblock/${targetUserId}`);
      } else {
        await api.post(`/blocks/block/${targetUserId}`);
      }
      await fetchProfile();
    } catch (err) {
      console.error("Failed to toggle block status:", err);
    }
  };

  if (isLoading && !profile) {
    return (
      <div className="min-h-screen bg-[#f0f1f5]">
        <Navbar />
        <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8 text-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-300 border-t-[#0B1736] mx-auto" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#f0f1f5]">
        <Navbar />
        <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8 text-center text-slate-500 font-medium">
          Profile could not be loaded. Please try logging in again.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f1f5]">
      <Navbar />
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <main className="min-w-0 flex-1 space-y-6 lg:w-[68%] xl:w-[70%]">
            <ProfileHeader
              profile={profile}
              onStartEdit={() => setIsEditModalOpen(true)}
              isOwnProfile={isOwnProfile}
              isFollowing={isFollowing}
              onFollowToggle={handleFollowToggle}
              connectionStatus={connectionStatus}
              onConnectToggle={handleConnectToggle}
              onAvatarUpload={handleAvatarUpload}
              onBlockToggle={handleBlockToggle}
            />
            {isOwnProfile && <ProfileCompletion profile={profile} />}
            {isOwnProfile && <ProfileStrengthMeter score={profile?.profile_completion} />}
            {!profile?.is_blocked ? (
              profile?.is_private && !isOwnProfile && connectionStatus !== 'connected' ? (
                <div className="rounded-[32px] border border-slate-200 bg-white shadow-md p-10 text-center font-outfit mt-6">
                  <div className="text-5xl mb-4 select-none">🔒</div>
                  <h3 className="text-xl text-slate-800 font-extrabold mb-2 tracking-tight">This Profile is Private</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6 leading-relaxed">
                    Connect with {profile?.full_name || 'this member'} to view their background, ideas, education, projects, and work experience.
                  </p>
                  <div className="flex justify-center">
                    {connectionStatus === 'not_connected' && (
                      <button
                        onClick={() => handleConnectToggle('connect')}
                        className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-full shadow-md transition-all duration-200 active:scale-95"
                      >
                        Connect
                      </button>
                    )}
                    {connectionStatus === 'pending_sent' && (
                      <button
                        onClick={() => handleConnectToggle('cancel')}
                        className="px-6 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold rounded-full shadow-sm transition-all duration-200 active:scale-95"
                      >
                        Request Pending (Cancel)
                      </button>
                    )}
                    {connectionStatus === 'pending_received' && (
                      <button
                        onClick={() => handleConnectToggle('accept')}
                        className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-full shadow-md transition-all duration-200 active:scale-95"
                      >
                        Accept Connection Request
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <AboutSection profile={profile} />
                  {currentUser?.is_premium && isOwnProfile && <CareerInsights jobId="JOB-001" />}
                  {currentUser?.is_premium && isOwnProfile && (
                    <div className="my-6">
                      <SkillQuiz skillName="Python" onComplete={(res) => console.log('Quiz result:', res)} />
                    </div>
                  )}
                  <ActivityFeed userName={profile?.full_name} profileId={profile?.id} />
                  <ExperienceSection profile={profile} isEditing={false} />
                  <EducationSection profile={profile} isEditing={false} />
                  <ProjectsSection profile={profile} />
                  <CertificationsSection profile={profile} />
                  <SkillsSection profile={profile} isEditing={false} />
                </>
              )
            ) : (
              <div className="rounded-[32px] border border-slate-200 bg-white shadow-md p-8 text-center text-slate-500 font-medium font-outfit">
                <p className="text-lg text-slate-800 font-bold mb-2">You blocked this member</p>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  You will no longer see their posts, updates, or details. Unblock them to restore connection and visibility.
                </p>
              </div>
            )}
          </main>
          <aside className="w-full lg:w-[32%] lg:flex-shrink-0 xl:w-[30%] lg:sticky lg:top-[88px] lg:self-start lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto lg:overscroll-contain">
            <ProfileSidebar />
            {isOwnProfile && <ProfileVisibilitySettings />}
            {currentUser?.is_premium && isOwnProfile && (
              <div className="mt-6">
                <NetworkingScore connectionId={profile?.id} />
              </div>
            )}
            {currentUser?.is_premium && (
              <div className="mt-6">
                <AdvancedSearch />
              </div>
            )}
          </aside>
        </div>
      </div>
      {isOwnProfile && (
        <EditProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          profile={profile}
          onSave={handleSaveProfile}
          onAvatarUpload={handleAvatarUpload}
        />
      )}
    </div>
  );
}