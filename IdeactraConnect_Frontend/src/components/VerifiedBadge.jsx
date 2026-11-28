import React from 'react';

export default function VerifiedBadge({ status = "", className = "w-4 h-4" }) {
  if (!status) return null;

  const normalizedStatus = String(status).toLowerCase();
  const isVerified = normalizedStatus.includes("verified") || normalizedStatus.includes("premium") || normalizedStatus.includes("executive");
  
  if (!isVerified) return null;

  const isPremium = normalizedStatus.includes("premium") || normalizedStatus.includes("executive") || normalizedStatus.includes("star");

  return (
    <span className="inline-flex items-center justify-center select-none group relative cursor-help" title={status}>
      <svg 
        className={`${className} transition-transform duration-200 group-hover:scale-110 ${
          isPremium ? "text-blue-500 fill-current" : "text-slate-500 fill-current"
        }`} 
        viewBox="0 0 24 24"
      >
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
      </svg>
      <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-md z-20 whitespace-nowrap">
        {isPremium ? "★ Premium Verified" : "Verified Professional"}
      </span>
    </span>
  );
}