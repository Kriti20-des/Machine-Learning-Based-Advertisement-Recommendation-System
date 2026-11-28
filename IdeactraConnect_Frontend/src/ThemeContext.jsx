import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [themeMode, setThemeMode] = useState('off'); // Default configurations: 'off', 'on', 'device'
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (themeMode === 'on') {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    } else if (themeMode === 'off') {
      setIsDark(false);
      document.documentElement.classList.remove('dark');
    } else if (themeMode === 'device') {
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setIsDark(systemPrefersDark);
      if (systemPrefersDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, [themeMode]);

  return (
    <ThemeContext.Provider value={{ themeMode, setThemeMode, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}