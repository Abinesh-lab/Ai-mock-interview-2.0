import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';

const waveformBars = [16, 30, 22, 40, 26, 36, 18, 28, 34, 20];

/**
 * Refined, GPU-friendly MockPrep AI ambient background:
 * 1) Soft ambient radial glow pools (lavender behind AI Debrief card, warm lemon near CTA)
 * 2) Flowing AI voice & speech Bezier waveform ribbons
 * 3) Connected system-design & neural node canvas with gentle pulsing highlights
 * Adapts cleanly to Dark Mode (#0E0F12) & Light Mode (#FFFFFF) and respects prefers-reduced-motion.
 */
const InterviewAmbientBg = ({ variant = 'full' }) => {
  const shouldReduceMotion = useReducedMotion();
  const { isDark } = useTheme();
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = null;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize, { passive: true });

    const nodeCount = width < 768 ? 12 : 20;
    const nodes = Array.from({ length: nodeCount }, (_, i) => ({
      x: ((i * 197) % 100) * (width / 100),
      y: ((i * 131 + 40) % 100) * (height / 100),
      vx: ((i % 2 === 0 ? 1 : -1) * (0.14 + (i % 4) * 0.05)),
      vy: ((i % 3 === 0 ? 1 : -1) * (0.12 + (i % 3) * 0.05)),
      r: i % 4 === 0 ? 3.2 : 2.2,
      isLemon: i % 3 === 0,
      phase: i * 0.7,
    }));

    const maxDist = width < 768 ? 150 : 210;

    const drawFrame = (timeMs) => {
      ctx.clearRect(0, 0, width, height);
      const t = timeMs * 0.001;

      // Update positions if motion is enabled
      if (!shouldReduceMotion) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < -20) n.x = width + 20;
          if (n.x > width + 20) n.x = -20;
          if (n.y < -20) n.y = height + 20;
          if (n.y > height + 20) n.y = -20;
        }
      }

      // Draw thin connecting lines between nearby system-design nodes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (isDark ? 0.16 : 0.10);
            ctx.strokeStyle = isDark
              ? `rgba(181, 140, 255, ${alpha})`
              : `rgba(17, 18, 21, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes with soft lemon & electric lavender pulse highlights
      for (const n of nodes) {
        const pulse = shouldReduceMotion ? 0.65 : 0.45 + 0.55 * Math.sin(t * 1.4 + n.phase);

        // Outer soft pulse ring
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * (2.2 + pulse * 0.9), 0, Math.PI * 2);
        if (n.isLemon) {
          ctx.fillStyle = isDark
            ? `rgba(232, 255, 71, ${0.10 * pulse})`
            : `rgba(217, 249, 56, ${0.22 * pulse})`;
        } else {
          ctx.fillStyle = isDark
            ? `rgba(181, 140, 255, ${0.12 * pulse})`
            : `rgba(158, 114, 255, ${0.14 * pulse})`;
        }
        ctx.fill();

        // Core node dot
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        if (n.isLemon) {
          ctx.fillStyle = isDark
            ? `rgba(232, 255, 71, ${0.45 + 0.35 * pulse})`
            : `rgba(17, 18, 21, ${0.28 + 0.22 * pulse})`;
        } else {
          ctx.fillStyle = isDark
            ? `rgba(181, 140, 255, ${0.45 + 0.35 * pulse})`
            : `rgba(158, 114, 255, ${0.38 + 0.25 * pulse})`;
        }
        ctx.fill();
      }

      if (!shouldReduceMotion) {
        animationId = requestAnimationFrame(drawFrame);
      }
    };

    if (shouldReduceMotion) {
      drawFrame(0);
    } else {
      animationId = requestAnimationFrame(drawFrame);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [isDark, shouldReduceMotion]);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none" aria-hidden="true">
      {/* 1. Soft Ambient Depth Pools (Lemon near CTA, Lavender behind AI Debrief card) */}
      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : { x: [0, 24, -12, 0], y: [0, -18, 14, 0] }
        }
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute -top-20 right-[4%] w-[520px] h-[520px] rounded-full blur-[130px] will-change-transform ${
          isDark ? 'bg-lavender/14' : 'bg-lavender/20'
        }`}
      />
      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : { x: [0, -20, 18, 0], y: [0, 20, -12, 0] }
        }
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute top-[28%] left-[4%] w-[460px] h-[460px] rounded-full blur-[130px] will-change-transform ${
          isDark ? 'bg-brand/[0.07]' : 'bg-brand/25'
        }`}
      />
      <div
        className={`absolute bottom-[-8%] left-[38%] w-[540px] h-[400px] rounded-full blur-[140px] ${
          isDark ? 'bg-lavender-mid/10' : 'bg-lavender-soft'
        }`}
      />

      {/* 2. Flowing AI Voice & Speech Waveform Ribbons */}
      <svg
        className={`absolute inset-0 w-full h-full ${isDark ? 'opacity-[0.26]' : 'opacity-[0.34]'}`}
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="waveLavenderRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#B58CFF" stopOpacity="0" />
            <stop offset="35%" stopColor="#B58CFF" stopOpacity={isDark ? '0.45' : '0.32'} />
            <stop offset="70%" stopColor="#9E72FF" stopOpacity={isDark ? '0.35' : '0.26'} />
            <stop offset="100%" stopColor="#9E72FF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="waveLemonRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E8FF47" stopOpacity="0" />
            <stop offset="40%" stopColor="#E8FF47" stopOpacity={isDark ? '0.32' : '0.45'} />
            <stop offset="75%" stopColor="#D9F938" stopOpacity={isDark ? '0.22' : '0.35'} />
            <stop offset="100%" stopColor="#D9F938" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Primary Lavender Voice Wave */}
        <motion.g
          animate={
            shouldReduceMotion
              ? undefined
              : { x: [-30, 30, -30], y: [0, -14, 0] }
          }
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          className="will-change-transform"
        >
          <path
            d="M-120 340 C 220 220, 480 460, 780 330 C 1080 200, 1280 420, 1560 300"
            fill="none"
            stroke="url(#waveLavenderRibbon)"
            strokeWidth="2.5"
          />
          <path
            d="M-120 365 C 240 250, 500 485, 800 355 C 1100 225, 1300 445, 1560 325"
            fill="none"
            stroke="url(#waveLavenderRibbon)"
            strokeWidth="1.2"
          />
        </motion.g>

        {/* Secondary Lemon Cadence Wave */}
        <motion.g
          animate={
            shouldReduceMotion
              ? undefined
              : { x: [28, -28, 28], y: [0, 16, 0] }
          }
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="will-change-transform"
        >
          <path
            d="M-120 560 C 260 660, 520 430, 840 560 C 1140 680, 1320 460, 1560 560"
            fill="none"
            stroke="url(#waveLemonRibbon)"
            strokeWidth="2.2"
          />
          <path
            d="M-120 582 C 280 680, 540 455, 860 582 C 1160 700, 1340 480, 1560 582"
            fill="none"
            stroke="url(#waveLavenderRibbon)"
            strokeWidth="1"
          />
        </motion.g>
      </svg>

      {/* 3. Connected System-Design & Neural Nodes Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* 4. Subtle Speech Waveform Indicator (Bottom-Left) */}
      {variant === 'full' && (
        <div className={`hidden lg:flex items-end gap-1.5 absolute bottom-10 left-10 ${isDark ? 'opacity-20' : 'opacity-25'}`}>
          {waveformBars.map((h, i) => (
            <motion.span
              key={i}
              style={{ height: `${h}px` }}
              animate={
                shouldReduceMotion
                  ? undefined
                  : { scaleY: [0.5, 1.15, 0.65, 1, 0.5] }
              }
              transition={{
                duration: 2.4 + (i % 4) * 0.4,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.15,
              }}
              className="w-1 rounded-full bg-gradient-to-t from-lavender-mid to-brand origin-bottom will-change-transform"
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default InterviewAmbientBg;
