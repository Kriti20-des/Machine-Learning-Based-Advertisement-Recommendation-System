import React, { useState, useRef, useEffect } from 'react';
// Import ALL compliance content keys safely from legalData
import { 
  privacyPolicyContent, 
  userAgreementContent, 
  pagesTermsContent, 
  cookiePolicyContent, 
  copyrightPolicyContent,
  businessServicesContent
} from '../pages/legalData';
// 🌐 Import Global App Context safely
import { useApp } from '../context/AppContext';

export default function SidebarWidget({ isDark: isDarkProp, openGlobalModal }) {
  const [activeDropdown, setActiveDropdown] = useState(null);
  
  // Consume global app context safely, fallback to prop if present
  const appContext = useApp();
  const isDark = isDarkProp !== undefined ? isDarkProp : (appContext?.isDark ?? false);

  const privacyRef = useRef(null);
  const businessRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        (privacyRef.current && !privacyRef.current.contains(event.target)) &&
        (businessRef.current && !businessRef.current.contains(event.target))
      ) {
        setActiveDropdown(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Custom placeholder data for links that don't have separate objects in legalData
  const fallbackModalContent = (titleName, introText) => ({
    title: titleName,
    lastUpdated: "Effective: July 20, 2026",
    introduction: introText,
    sections: [
      { heading: "Information Overview", body: `Welcome to the official ${titleName} documentation portal. For localized inquiries, please drop an open ticket within the system interface workspace core.` }
    ]
  });

  const menuBg = isDark ? 'bg-[#1b1f23] border-gray-700 text-gray-300' : 'bg-white border-slate-200 text-slate-700';
  const textMuted = isDark ? 'text-gray-400' : 'text-slate-500';
  const hoverText = isDark ? 'hover:text-blue-400 hover:underline' : 'hover:text-blue-600 hover:underline';
  const hoverItem = isDark ? 'hover:bg-gray-800 hover:text-white text-gray-300' : 'hover:bg-slate-50 hover:text-slate-900 text-slate-700 font-medium';

  return (
    <div className="w-full flex flex-col gap-4 font-sans select-none pb-4 transition-colors duration-200">
      
      {/* Footer Menu Links Layout Grid Container */}
      <div className={`px-1 text-[11px] leading-relaxed flex flex-wrap gap-x-2 gap-y-1.5 justify-start relative max-w-full ${textMuted}`}>
        
        <span 
          onClick={() => openGlobalModal?.(fallbackModalContent("About IdeactraConnect", "Discover our platform architecture pipeline missions."))}
          className={`cursor-pointer ${hoverText}`}
        >
          About
        </span>
        
        <span 
          onClick={() => openGlobalModal?.(fallbackModalContent("Accessibility statement", "We optimize interface controls continuously for comprehensive usability criteria."))}
          className={`cursor-pointer ${hoverText}`}
        >
          Accessibility
        </span>
        
        <span 
          onClick={() => openGlobalModal?.(fallbackModalContent("Help Center support", "Find documentation answers or open a tech resolution ticket point."))}
          className={`cursor-pointer ${hoverText}`}
        >
          Help Center
        </span>
        
        {/* Dropdown 1: Privacy & Terms */}
        <div className="relative inline-block" ref={privacyRef}>
          <button 
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setActiveDropdown(activeDropdown === 'privacy' ? null : 'privacy');
            }}
            className={`cursor-pointer flex items-center gap-0.5 font-medium transition-colors border-none bg-transparent p-0 text-[11px] ${textMuted} ${hoverText} ${activeDropdown === 'privacy' ? (isDark ? 'text-blue-400' : 'text-blue-600') : ''}`}
          >
            Privacy & Terms <span className="text-[7px]">▼</span>
          </button>
          
          {activeDropdown === 'privacy' && (
            <div className={`absolute left-0 top-full mt-1 z-50 w-44 rounded-[16px] border shadow-xl py-1.5 text-left transition-all ${menuBg}`}>
              <button type="button" onClick={() => { openGlobalModal?.(privacyPolicyContent); setActiveDropdown(null); }} className={`w-full text-left px-3 py-2 text-xs ${hoverItem}`}>Privacy Policy</button>
              <button type="button" onClick={() => { openGlobalModal?.(userAgreementContent); setActiveDropdown(null); }} className={`w-full text-left px-3 py-2 text-xs ${hoverItem}`}>User Agreement</button>
              <button type="button" onClick={() => { openGlobalModal?.(pagesTermsContent); setActiveDropdown(null); }} className={`w-full text-left px-3 py-2 text-xs ${hoverItem}`}>Pages Terms</button>
              <button type="button" onClick={() => { openGlobalModal?.(cookiePolicyContent); setActiveDropdown(null); }} className={`w-full text-left px-3 py-2 text-xs ${hoverItem}`}>Cookie Policy</button>
              <button type="button" onClick={() => { openGlobalModal?.(copyrightPolicyContent); setActiveDropdown(null); }} className={`w-full text-left px-3 py-2 text-xs ${hoverItem}`}>Copyright Policy</button>
            </div>
          )}
        </div>

        <span 
          onClick={() => openGlobalModal?.(fallbackModalContent("Advertising Choices", "Control personalized targeted advertising pipeline rules."))}
          className={`cursor-pointer ${hoverText}`}
        >
          Ad Choices
        </span>
        
        <span 
          onClick={() => openGlobalModal?.(fallbackModalContent("Advertising Solutions", "Launch global monetization spaces across the platform ecosystem."))}
          className={`cursor-pointer ${hoverText}`}
        >
          Advertising
        </span>

        {/* Dropdown 2: Business Services */}
        <div className="relative inline-block" ref={businessRef}>
          <button 
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setActiveDropdown(activeDropdown === 'business' ? null : 'business');
            }}
            className={`cursor-pointer flex items-center gap-0.5 font-medium transition-colors border-none bg-transparent p-0 text-[11px] ${textMuted} ${hoverText} ${activeDropdown === 'business' ? (isDark ? 'text-blue-400' : 'text-blue-600') : ''}`}
          >
            Business Services <span className="text-[7px]">▼</span>
          </button>
          
          {activeDropdown === 'business' && (
            <div className={`absolute left-0 top-full mt-1 z-50 w-52 rounded-[16px] border shadow-xl py-2 text-left transition-all ${menuBg}`}>
              <div className="px-3 py-1 text-[9px] uppercase tracking-wider font-extrabold text-gray-400/85">Solutions</div>
              <button type="button" onClick={() => { openGlobalModal?.(businessServicesContent); setActiveDropdown(null); }} className={`w-full text-left px-3 py-2 text-xs ${hoverItem} font-bold leading-tight`}>Hire on IdeactraConnect<br/><span className={`text-[10px] font-normal ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>Find & recruit talent</span></button>
              <button type="button" onClick={() => { openGlobalModal?.(businessServicesContent); setActiveDropdown(null); }} className={`w-full text-left px-3 py-2 text-xs ${hoverItem} font-bold leading-tight`}>Sell with IdeactraConnect<br/><span className={`text-[10px] font-normal ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>Unlock sales pipelines</span></button>
              <button type="button" onClick={() => { openGlobalModal?.(businessServicesContent); setActiveDropdown(null); }} className={`w-full text-left px-3 py-2 text-xs ${hoverItem} font-bold leading-tight`}>Learn with IdeactraConnect<br/><span className={`text-[10px] font-normal ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>Courses for employees</span></button>
            </div>
          )}
        </div>

        <span 
          onClick={() => openGlobalModal?.(fallbackModalContent("Get the IdeactraConnect App", "Download native components for mobile and desktop systems."))}
          className={`cursor-pointer ${hoverText}`}
        >
          Get the IdeactraConnect app
        </span>
        
        <span 
          onClick={() => openGlobalModal?.(fallbackModalContent("More Options Workspace", "Explore additional hidden tools and platform optimization maps."))}
          className={`cursor-pointer ${hoverText}`}
        >
          More
        </span>

        {/* Copyright Attribution Block with App Logo matching Settings footer */}
        <div className="w-full text-left mt-3 flex items-center gap-1.5 font-normal text-[10px] tracking-wide">
          <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>IdeactraConnect</span> 
          <span className="px-1.5 py-0.5 rounded-[6px] text-[9px] font-mono text-white bg-[#0B1736]">App</span>
          <span className={isDark ? 'text-gray-400' : 'text-slate-500'}>Corporation © 2026</span>
        </div>
      </div>

    </div>
  );
}