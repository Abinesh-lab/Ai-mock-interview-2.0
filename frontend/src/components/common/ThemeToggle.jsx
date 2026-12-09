import React from 'react';
import { motion } from 'motion/react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const ThemeToggle = ({ className = '' }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      whileTap={{ scale: 0.92 }}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`p-2 rounded-btn border border-cardBorder bg-cardSurface text-textMain hover:border-lavender hover:bg-lavender-soft transition-colors focus:outline-none focus:ring-2 focus:ring-lavender/60 ${className}`}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-brand" />
      ) : (
        <Moon className="w-4 h-4 text-lavender-deep" />
      )}
    </motion.button>
  );
};

export default ThemeToggle;
