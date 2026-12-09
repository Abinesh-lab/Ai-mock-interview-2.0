import React from 'react';
import { motion } from 'motion/react';

const Card = ({ children, className = '', hover = false, onClick, glow = false }) => {
  const Component = hover ? motion.div : 'div';
  const hoverProps = hover
    ? {
        whileHover: { y: -4, transition: { type: 'spring', stiffness: 350, damping: 25 } },
      }
    : {};

  return (
    <Component
      onClick={onClick}
      {...hoverProps}
      className={`bg-cardSurface border border-cardBorder rounded-card p-6 shadow-sm transition-colors text-textMain ${
        hover
          ? 'hover:border-lavender/50 hover:shadow-[0_0_26px_rgba(181,140,255,0.16)] cursor-pointer'
          : ''
      } ${glow ? 'shadow-[0_0_25px_rgba(181,140,255,0.16)] border-lavender/40' : ''} ${className}`}
    >
      {children}
    </Component>
  );
};

export default Card;
