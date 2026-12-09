import React from 'react';
import { motion } from 'motion/react';
import { fadeUp } from '../../utils/motion';

const Section = ({
  id,
  children,
  className = '',
  bg = 'default',
  glow = false,
}) => {
  const bgColors = {
    default: 'bg-pageBg',
    alt: 'bg-sectionBg',
    transparent: 'bg-transparent',
  };

  return (
    <section
      id={id}
      className={`relative py-20 px-4 sm:px-6 lg:px-8 w-full overflow-hidden ${bgColors[bg] || bgColors.default} ${className}`}
    >
      {/* Optional radial lavender ambient glow */}
      {glow && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-lavender/10 rounded-full blur-[120px] pointer-events-none -z-0" />
      )}

      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="max-w-7xl mx-auto w-full relative z-10"
      >
        {children}
      </motion.div>
    </section>
  );
};

export default Section;
