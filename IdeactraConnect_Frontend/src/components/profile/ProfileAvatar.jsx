import React, { useState } from 'react';
import { resolveMediaUrl } from '../../services/api';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

function getInitials(name = 'User') {
  if (!name) return 'U';
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';
}

const BASE_URL = "https://ideactraconnect-backend-anbygpgdaddecac9.southindia-01.azurewebsites.net"

export default function ProfileAvatar({
  name = 'User',
  src,
  className = 'h-10 w-10',
  roundedClass = 'rounded-full',
  verificationStatus = '', // Optional verification status prop
}) {
  const { isDark } = useApp();
  const { user } = useAuth();
  const [hasError, setHasError] = useState(false);
  
  const showImage = Boolean(src) && !hasError;
  const imageUrl = resolveMediaUrl(src);

  // Robust verification status check combining props, local, and global context
  const activeVerificationStatus = 
    verificationStatus || 
    user?.verificationStatus || 
    user?.verification_status || 
    '';

  const normalizedStatus = String(activeVerificationStatus).toLowerCase();
  const isVerified = normalizedStatus.includes("verified") || normalizedStatus.includes("premium") || normalizedStatus.includes("executive");
  const isPremiumVerified = normalizedStatus.includes("premium") || normalizedStatus.includes("executive") || normalizedStatus.includes("star");

  // Dynamic Theme Classes
  const containerBorderClass = isDark ? 'border-gray-700 bg-gray-800' : 'border-slate-200 bg-slate-100';
  const badgeRingClass = isDark ? 'bg-slate-900 ring-gray-800' : 'bg-white ring-white';

  return (
    <div className="relative inline-block flex-shrink-0">
      <div
        className={`relative flex-shrink-0 overflow-hidden border transition-colors duration-200 ${containerBorderClass} ${roundedClass} ${className}`}
      >
        {showImage ? (
          <img
            src={imageUrl}
            alt={`${name}'s avatar`}
            className="h-full w-full object-cover"
            onError={() => setHasError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 to-cyan-700 text-sm font-bold text-white select-none">
            {getInitials(name)}
          </div>
        )}
      </div>

      {/* Optional Badge Overlay on Avatar Corner */}
      {isVerified && (
        <span 
          className={`absolute -bottom-0.5 -right-0.5 rounded-full p-0.5 shadow-sm ring-1 flex items-center justify-center z-10 ${badgeRingClass}`}
          title={activeVerificationStatus}
        >
          <svg 
            className={`w-3 h-3 ${isPremiumVerified ? "text-blue-500 fill-current" : "text-slate-500 fill-current"}`} 
            viewBox="0 0 24 24"
          >
            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
          </svg>
        </span>
      )}
    </div>
  );
}