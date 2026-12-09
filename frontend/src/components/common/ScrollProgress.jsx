import React from 'react';
import { motion, useScroll, useSpring } from 'motion/react';

const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 350,
    damping: 35,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-brand via-lavender to-lavender-deep z-50 origin-left shadow-[0_0_12px_rgba(232,255,71,0.55)] pointer-events-none"
    />
  );
};

export default ScrollProgress;
