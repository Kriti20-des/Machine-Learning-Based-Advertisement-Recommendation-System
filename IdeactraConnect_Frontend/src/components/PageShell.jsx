import React from 'react';
import Navbar from './Navbar';
// 🌐 Import Global App Context safely
import { useApp } from '../context/AppContext';

export default function PageShell({ children }) {
  // Consume global app context safely
  const { isDark } = useApp();

  return (
    <div className={`min-h-screen transition-colors duration-200 ${
      isDark ? 'bg-[#121212] text-white' : 'bg-[#f0f1f5] text-slate-900'
    }`}>
      <Navbar />
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">{children}</div>
    </div>
  );
}