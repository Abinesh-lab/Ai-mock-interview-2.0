import React from 'react';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';

const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  onClick,
  className = '',
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-semibold rounded-btn transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-lavender-mid/70 focus:ring-offset-2 focus:ring-offset-pageBg disabled:opacity-50 disabled:cursor-not-allowed select-none';

  const variants = {
    primary:
      'bg-brand text-charcoal font-bold hover:bg-brand-bright shadow-[0_6px_20px_rgba(232,255,71,0.40)] hover:shadow-[0_8px_26px_rgba(232,255,71,0.58)] border border-charcoal/15',
    dark:
      'bg-charcoal text-white dark:bg-brand dark:text-charcoal font-semibold hover:bg-charcoal-soft dark:hover:bg-brand-bright shadow-sm border border-charcoal dark:border-brand-light/40',
    secondary:
      'bg-cardSurface text-textMain border border-cardBorder hover:border-lavender hover:bg-lavender-soft shadow-xs hover:shadow-[0_6px_18px_rgba(181,140,255,0.20)]',
    outline:
      'bg-transparent text-textMain border border-lavender/70 hover:bg-lavender-soft hover:border-lavender-deep',
    danger:
      'bg-status-danger text-white hover:bg-red-700 shadow-sm border border-red-600/30',
    ghost:
      'bg-transparent text-textMuted hover:bg-sectionBg hover:text-textMain',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2 gap-2',
    lg: 'text-base px-6 py-2.5 gap-2.5',
  };

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      whileTap={{ scale: disabled || loading ? 1 : 0.97 }}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className={`w-4 h-4 animate-spin ${variant === 'danger' ? 'text-white' : 'text-current'}`} />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      {children}
    </motion.button>
  );
};

export default Button;
