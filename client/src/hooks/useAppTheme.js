import { useState, useEffect } from 'react';

export function useAppTheme() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('wasla_ui_theme') || 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('wasla_ui_theme', theme);
  }, [theme]);

  const toggle = () => setTheme(t => (t === 'light' ? 'dark' : 'light'));

  return { theme, toggle };
}
