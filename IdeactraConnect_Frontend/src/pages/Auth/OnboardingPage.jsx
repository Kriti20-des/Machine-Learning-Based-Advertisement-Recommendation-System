import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Calendar, MapPin, Phone, Info, Camera, ArrowRight, ArrowLeft, Check, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function OnboardingPage() {
  const { user, fetchUserProfile, logout } = useAuth();
  const navigate = useNavigate();

  // Consume global app context safely
  const { isDark } = useApp();

  // Step 1: Personal Details
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [username, setUsername] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [location, setLocation] = useState('');

  // Step 2: Profile Picture & Bio
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);

  // Flow State
  const [step, setStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [globalError, setGlobalError] = useState('');

  // Username validation states
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState(null);
  const [usernameError, setUsernameError] = useState('');

  // Touched states for validation
  const [fullNameTouched, setFullNameTouched] = useState(false);
  const [dobTouched, setDobTouched] = useState(false);
  const [genderTouched, setGenderTouched] = useState(false);
  const [locationTouched, setLocationTouched] = useState(false);

  const fileInputRef = useRef(null);

  // Sync full name if user profile loads after mount
  useEffect(() => {
    if (user?.full_name && !fullName) {
      setFullName(user.full_name);
    }
  }, [user, fullName]);

  // Debounced username availability check
  useEffect(() => {
    if (!username) {
      setUsernameAvailable(null);
      setUsernameError('');
      return;
    }
    if (username.length < 3) {
      setUsernameAvailable(null);
      setUsernameError('Username must be at least 3 characters long');
      return;
    }
    if (username.length > 30) {
      setUsernameAvailable(null);
      setUsernameError('Username must be at most 30 characters long');
      return;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setUsernameAvailable(null);
      setUsernameError('Only letters, numbers, and underscores are allowed');
      return;
    }

    setUsernameError('');
    const timer = setTimeout(async () => {
      setUsernameChecking(true);
      try {
        const response = await api.get(`/profile/check-username?username=${encodeURIComponent(username)}`);
        setUsernameAvailable(response.data.available);
        if (!response.data.available) {
          setUsernameError('Username is already taken');
        }
      } catch (err) {
        console.error('Error checking username:', err);
        setUsernameAvailable(null);
        setUsernameError('Could not verify username availability');
      } finally {
        setUsernameChecking(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [username]);

  // DOB validation helper
  const getDobError = () => {
    if (!dob) return 'Date of birth is required';
    const selectedDate = new Date(dob);
    const today = new Date();
    if (selectedDate > today) {
      return 'Date of birth cannot be in the future';
    }
    
    let age = today.getFullYear() - selectedDate.getFullYear();
    const monthDiff = today.getMonth() - selectedDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < selectedDate.getDate())) {
      age--;
    }
    if (age < 16) {
      return 'You must be at least 16 years old to continue';
    }
    return '';
  };

  const isStep1Valid = 
    fullName.trim().length > 0 &&
    username.trim().length >= 3 &&
    usernameAvailable === true &&
    !usernameError &&
    dob &&
    !getDobError() &&
    gender &&
    location.trim().length > 0;

  const isStep2Valid = avatarFile !== null;

  // Compression helper
  const compressImage = (file) => {
    return new Promise((resolve) => {
      if (file.size < 300 * 1024) {
        return resolve(file);
      }
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob((blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name.replace(/\.\w+$/, '.jpg'), {
                type: 'image/jpeg',
                lastModified: Date.now()
              });
              resolve(compressedFile);
            } else {
              resolve(file);
            }
          }, 'image/jpeg', 0.8);
        };
        img.onerror = () => resolve(file);
      };
      reader.onerror = () => resolve(file);
    });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setGlobalError('');

    if (!file.type.startsWith('image/')) {
      setGlobalError('Please select a valid image file');
      return;
    }

    setIsUploading(true);
    try {
      console.log(`[Onboarding] Original size: ${(file.size / 1024).toFixed(1)} KB`);
      const processed = await compressImage(file);
      console.log(`[Onboarding] Compressed size: ${(processed.size / 1024).toFixed(1)} KB`);
      
      setAvatarFile(processed);
      setAvatarPreview(URL.createObjectURL(processed));
    } catch (err) {
      console.error(err);
      setGlobalError('Failed to process image');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isStep1Valid || !isStep2Valid) {
      setGlobalError('Please fill out all required fields and upload a profile picture.');
      return;
    }

    setIsSaving(true);
    setGlobalError('');

    try {
      // 1. Upload Profile Picture
      const formData = new FormData();
      formData.append('file', avatarFile);
      const uploadRes = await api.post('/profile/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const uploadedPath = uploadRes.data.url;

      // 2. Save Profile Details & Mark Completed
      const payload = {
        name: fullName.trim(),
        full_name: fullName.trim(),
        username: username.trim().toLowerCase(),
        date_of_birth: dob,
        gender: gender,
        location: location.trim(),
        phone: phone.trim() || null,
        bio: bio.trim() || null,
        profile_picture: uploadedPath,
        is_profile_completed: true
      };

      await api.put('/profile/me', payload);

      // 3. Hydrate User state in Auth Context
      await fetchUserProfile();

      // 4. Redirect to home/dashboard
      navigate('/', { replace: true });
    } catch (err) {
      console.error('Onboarding submission failed:', err);
      const msg = err.response?.data?.detail || 'An error occurred while saving your profile. Please try again.';
      setGlobalError(typeof msg === 'string' ? msg : 'Validation failed. Check your input details.');
    } finally {
      setIsSaving(false);
    }
  };

  // Dynamic Theme Styling Classes
  const pageBgClass = isDark ? 'bg-[#121212] text-white' : 'bg-[#f3f4f6] text-slate-900';
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white shadow-2xl' : 'bg-white border-slate-100 text-slate-900 shadow-xl';
  const inputBgClass = isDark 
    ? 'border-gray-700 bg-gray-800 text-white placeholder:text-gray-500 focus:bg-gray-900 focus:border-white' 
    : 'border-slate-300 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0B1736]';
  const labelClass = `block text-sm font-bold mb-1.5 ${isDark ? 'text-gray-200' : 'text-slate-800'}`;
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-600';
  const dividerClass = isDark ? 'border-gray-700' : 'border-slate-100';

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8 transition-colors duration-200 ${pageBgClass}`}>
      {/* Header Info */}
      <div className="w-full max-w-2xl text-center mb-8">
        <div className="flex justify-center mb-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B1736] text-xl font-extrabold text-white shadow-lg">
            I
          </div>
        </div>
        <h1 className={`text-3xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>Let's set up your profile</h1>
        <p className={`mt-2 font-medium ${subTextClass}`}>To join the IdeactraConnect community, please complete your basic details.</p>
      </div>

      {/* Main Form Box */}
      <div className={`w-full max-w-2xl rounded-3xl border p-8 sm:p-10 relative overflow-hidden transition-all duration-300 ${cardBgClass}`}>
        
        {/* Progress indicator */}
        <div className={`flex items-center justify-between mb-8 pb-6 border-b ${dividerClass}`}>
          <div className="flex items-center gap-2">
            <span className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
              step === 1 ? 'bg-[#0B1736] text-white shadow-md' : 'bg-emerald-100 text-emerald-700'
            }`}>
              {step > 1 ? <Check className="h-4 w-4" /> : '1'}
            </span>
            <span className={`text-sm font-bold ${step === 1 ? (isDark ? 'text-white' : 'text-slate-900') : (isDark ? 'text-gray-400' : 'text-slate-500')}`}>Personal Details</span>
          </div>
          <div className={`flex-1 h-0.5 mx-4 rounded-full overflow-hidden ${isDark ? 'bg-gray-800' : 'bg-slate-100'}`}>
            <div className="h-full bg-[#0B1736] transition-all duration-300" style={{ width: step === 1 ? '50%' : '100%' }} />
          </div>
          <div className="flex items-center gap-2">
            <span className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
              step === 2 ? 'bg-[#0B1736] text-white shadow-md' : (isDark ? 'bg-gray-800 text-gray-500' : 'bg-slate-100 text-slate-400')
            }`}>
              2
            </span>
            <span className={`text-sm font-bold ${step === 2 ? (isDark ? 'text-white' : 'text-slate-900') : (isDark ? 'text-gray-500' : 'text-slate-400')}`}>Photo &amp; Bio</span>
          </div>
        </div>

        {/* Global Error Banner */}
        {globalError && (
          <div className={`mb-6 flex items-start gap-3 rounded-2xl border p-4 animate-fade-in ${
            isDark ? 'border-red-800/60 bg-red-950/40 text-red-300' : 'border-red-200 bg-red-50 text-red-700'
          }`}>
            <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 shrink-0" />
            <p className="text-sm font-semibold leading-normal">{globalError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* STEP 1: PERSONAL DETAILS */}
          {step === 1 && (
            <div className="space-y-5">
              {/* Full Name */}
              <div>
                <label className={labelClass}>Full Name <span className="text-red-500">*</span></label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <User className={`h-5 w-5 ${isDark ? 'text-gray-500' : 'text-slate-400'}`} />
                  </div>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onBlur={() => setFullNameTouched(true)}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className={`block w-full pl-11 pr-4 rounded-2xl border py-3.5 text-[15px] font-medium outline-none focus:ring-4 focus:ring-[#0B1736]/10 transition-all duration-200 ${inputBgClass}`}
                  />
                </div>
                {fullNameTouched && !fullName.trim() && (
                  <p className="text-xs font-semibold text-red-500 mt-1.5 ml-1 animate-pulse">Full name is required</p>
                )}
              </div>

              {/* Username (Unique, alphanumeric/underscore) */}
              <div>
                <label className={labelClass}>Username <span className="text-red-500">*</span></label>
                <div className="relative">
                  <span className={`absolute inset-y-0 left-0 pl-3.5 flex items-center font-semibold text-[15px] pointer-events-none ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>@</span>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="choose-a-username"
                    className={`block w-full pl-8 pr-12 rounded-2xl border py-3.5 text-[15px] font-medium outline-none focus:ring-4 focus:ring-[#0B1736]/10 transition-all duration-200 ${inputBgClass} ${
                      usernameError ? 'border-red-300 focus:border-red-500' :
                      usernameAvailable ? 'border-emerald-300 focus:border-emerald-500' : ''
                    }`}
                  />
                  
                  {/* Status Indicator */}
                  <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center">
                    {usernameChecking && <Loader2 className="h-5 w-5 text-slate-400 animate-spin" />}
                    {!usernameChecking && usernameAvailable === true && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
                    {!usernameChecking && usernameAvailable === false && <AlertCircle className="h-5 w-5 text-red-500" />}
                  </div>
                </div>

                {usernameError ? (
                  <p className="text-xs font-semibold text-red-500 mt-1.5 ml-1">{usernameError}</p>
                ) : usernameAvailable === true ? (
                  <p className="text-xs font-semibold text-emerald-600 mt-1.5 ml-1">Username is available</p>
                ) : (
                  <p className={`text-xs font-medium mt-1.5 ml-1 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>Must be unique, 3-30 chars, letters, numbers, or underscores.</p>
                )}
              </div>

              {/* DOB (Must be >= 16 years, not future) */}
              <div>
                <label className={labelClass}>Date of Birth <span className="text-red-500">*</span></label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Calendar className={`h-5 w-5 ${isDark ? 'text-gray-500' : 'text-slate-400'}`} />
                  </div>
                  <input
                    type="date"
                    required
                    value={dob}
                    onBlur={() => setDobTouched(true)}
                    onChange={(e) => setDob(e.target.value)}
                    className={`block w-full pl-11 pr-4 rounded-2xl border py-3.5 text-[15px] font-medium outline-none focus:ring-4 focus:ring-[#0B1736]/10 transition-all duration-200 ${inputBgClass}`}
                  />
                </div>
                {dobTouched && getDobError() && (
                  <p className="text-xs font-semibold text-red-500 mt-1.5 ml-1">{getDobError()}</p>
                )}
              </div>

              {/* Gender */}
              <div>
                <label className={labelClass}>Gender <span className="text-red-500">*</span></label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {['Male', 'Female', 'Non-Binary', 'Other', 'Prefer not to say'].map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setGender(option);
                        setGenderTouched(true);
                      }}
                      className={`py-3 px-4 rounded-2xl border text-sm font-semibold transition-all duration-200 ${
                        gender === option
                          ? 'border-[#0B1736] bg-[#0B1736] text-white shadow-md shadow-[#0B1736]/20'
                          : (isDark ? 'border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50')
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
                {genderTouched && !gender && (
                  <p className="text-xs font-semibold text-red-500 mt-1.5 ml-1">Gender selection is required</p>
                )}
              </div>

              {/* Location (City / Country) */}
              <div>
                <label className={labelClass}>City / Location <span className="text-red-500">*</span></label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <MapPin className={`h-5 w-5 ${isDark ? 'text-gray-500' : 'text-slate-400'}`} />
                  </div>
                  <input
                    type="text"
                    required
                    value={location}
                    onBlur={() => setLocationTouched(true)}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. San Francisco, CA"
                    className={`block w-full pl-11 pr-4 rounded-2xl border py-3.5 text-[15px] font-medium outline-none focus:ring-4 focus:ring-[#0B1736]/10 transition-all duration-200 ${inputBgClass}`}
                  />
                </div>
                {locationTouched && !location.trim() && (
                  <p className="text-xs font-semibold text-red-500 mt-1.5 ml-1 animate-pulse">Location is required</p>
                )}
              </div>

              {/* Next Button */}
              <div className="pt-4">
                <button
                  type="button"
                  disabled={!isStep1Valid}
                  onClick={() => setStep(2)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0B1736] py-4 px-6 text-[15px] font-bold text-white shadow-lg shadow-[#0B1736]/20 hover:bg-[#152349] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: PROFILE PICTURE, BIO & PHONE */}
          {step === 2 && (
            <div className="space-y-6">
              {/* Profile Photo Uploader */}
              <div className="flex flex-col items-center">
                <label className={`block text-sm font-bold mb-3 text-center ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>
                  Profile Picture <span className="text-red-500">*</span>
                </label>
                
                <div className="relative group">
                  <div className={`h-32 w-32 rounded-full overflow-hidden border-4 flex items-center justify-center shadow-md relative ${
                    isDark ? 'bg-gray-800' : 'bg-slate-100'
                  } ${
                    avatarPreview ? (isDark ? 'border-gray-700' : 'border-slate-200') : 'border-[#0B1736] border-dashed'
                  }`}>
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="Avatar Preview" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center text-slate-400 p-4 text-center">
                        <Camera className="h-8 w-8 mb-1" />
                        <span className="text-[10px] font-bold">SELECT PHOTO</span>
                      </div>
                    )}
                    
                    {isUploading && (
                      <div className={`absolute inset-0 flex items-center justify-center ${isDark ? 'bg-black/70' : 'bg-white/70'}`}>
                        <Loader2 className="h-8 w-8 text-[#0B1736] animate-spin" />
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 h-10 w-10 bg-[#0B1736] hover:bg-[#152349] text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white transition-transform active:scale-95 duration-200"
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />

                {!avatarFile && (
                  <p className={`text-xs font-semibold mt-3 text-center ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                    Please upload a professional profile picture to proceed.
                  </p>
                )}
                {avatarFile && (
                  <p className="text-xs font-bold text-emerald-600 mt-3 flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4 shrink-0" /> Image processed successfully!
                  </p>
                )}
              </div>

              {/* Optional Phone Number */}
              <div>
                <label className={labelClass}>
                  Phone Number <span className={`text-[11px] font-semibold ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>(Optional)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Phone className={`h-5 w-5 ${isDark ? 'text-gray-500' : 'text-slate-400'}`} />
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +1 555-0199"
                    className={`block w-full pl-11 pr-4 rounded-2xl border py-3.5 text-[15px] font-medium outline-none focus:ring-4 focus:ring-[#0B1736]/10 transition-all duration-200 ${inputBgClass}`}
                  />
                </div>
              </div>

              {/* Optional Bio */}
              <div>
                <label className={labelClass}>
                  Bio / Summary <span className={`text-[11px] font-semibold ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>(Optional)</span>
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share a short bio about what you do, your interests, or career aspirations..."
                  className={`block w-full px-4 rounded-2xl border py-3.5 text-[15px] font-medium outline-none focus:ring-4 focus:ring-[#0B1736]/10 transition-all duration-200 resize-none ${inputBgClass}`}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className={`flex items-center justify-center gap-2 rounded-2xl border py-4 px-6 text-[15px] font-bold transition-all duration-200 w-1/3 ${
                    isDark 
                      ? 'border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700' 
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isSaving || !isStep2Valid}
                  className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-[#0B1736] py-4 px-6 text-[15px] font-bold text-white shadow-lg shadow-[#0B1736]/20 hover:bg-[#152349] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
                  {isSaving ? 'Completing profile…' : 'Save and Continue'}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Logout option at bottom */}
      <button
        type="button"
        onClick={() => logout()}
        className={`mt-6 text-sm font-semibold transition ${isDark ? 'text-gray-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
      >
        Sign out and continue later
      </button>
    </div>
  );
}