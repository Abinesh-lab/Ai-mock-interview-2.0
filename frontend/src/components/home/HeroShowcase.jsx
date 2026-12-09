import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Mic,
  Video,
  Sparkles,
  PhoneOff,
  Eye,
  Cpu,
  Database,
  Network,
  CheckCircle2,
} from 'lucide-react';
import TiltCard from '../common/TiltCard';

const eqBars = [14, 24, 18, 30, 20, 28, 12, 22, 26, 16, 22, 14];

const HeroShowcase = () => {
  const shouldReduceMotion = useReducedMotion();

  const floatAnim = (yOffset = 8, duration = 5, delay = 0) =>
    shouldReduceMotion
      ? undefined
      : {
          y: [0, -yOffset, 0],
          transition: { duration, repeat: Infinity, ease: 'easeInOut', delay },
        };

  return (
    <div className="relative w-full max-w-[560px] mx-auto py-8 sm:py-10 px-2 sm:px-6 select-none">
      {/* Subtle Ambient Glow Behind Showcase (Lavender & Lemon) */}
      <div className="absolute -inset-6 bg-gradient-to-tr from-lavender/25 via-brand/20 to-lavender-mid/25 rounded-[40px] blur-3xl opacity-75 dark:opacity-55 pointer-events-none" />

      {/* Connected System-Design / Workflow Nodes (Floating Top-Right) */}
      <motion.div
        animate={floatAnim(6, 6.5, 0.2)}
        className="hidden sm:flex items-center gap-3 absolute -top-2 right-4 z-30 pointer-events-none"
      >
        <div className="relative flex items-center gap-3 px-3 py-2 rounded-2xl bg-white/80 dark:bg-[#1A1D24]/85 backdrop-blur-md border border-lavender/40 shadow-glow-sm">
          <div className="w-7 h-7 rounded-lg bg-lavender-soft border border-lavender/45 flex items-center justify-center text-lavender-deep">
            <Database className="w-3.5 h-3.5" />
          </div>
          <span className="w-4 h-[1.5px] bg-gradient-to-r from-lavender to-brand" />
          <div className="w-7 h-7 rounded-lg bg-brand/85 border border-charcoal/15 flex items-center justify-center text-charcoal">
            <Cpu className="w-3.5 h-3.5" />
          </div>
          <span className="w-4 h-[1.5px] bg-gradient-to-r from-brand to-lavender" />
          <div className="w-7 h-7 rounded-lg bg-lavender-soft border border-lavender/45 flex items-center justify-center text-lavender-deep">
            <Network className="w-3.5 h-3.5" />
          </div>
        </div>
      </motion.div>

      {/* Main Angled Glassmorphic Interview Frame / Laptop Display */}
      <TiltCard maxTilt={6} glow={false}>
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 lg:[transform:perspective(1200px)_rotateY(-6deg)_rotateX(3deg)] transition-transform duration-500"
        >
          {/* Outer Frosted Glass Chassis */}
          <div className="p-2 sm:p-2.5 rounded-2xl bg-white/75 dark:bg-[#1A1D24]/80 backdrop-blur-xl border border-lavender/45 dark:border-lavender/35 shadow-[0_24px_60px_-14px_rgba(17,18,21,0.22),0_12px_32px_-8px_rgba(181,140,255,0.25)]">
            {/* Inner Charcoal Screen Bezel */}
            <div className="rounded-xl bg-[#111215] border border-[#282C36] overflow-hidden text-white">
              {/* Screen Top Bar */}
              <div className="px-3.5 py-2.5 bg-[#16181E] border-b border-[#282C36] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-brand animate-pulse shadow-[0_0_8px_rgba(232,255,71,0.85)]" />
                  <span className="text-[11px] font-bold tracking-tight text-white">
                    Live Mock Interview
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-lavender/15 border border-lavender/35 text-[10px] font-semibold text-[#D3BAFF]">
                  L4 • System Design
                </span>
              </div>

              {/* Split-Screen Interview Tiles */}
              <div className="p-3 sm:p-3.5 grid grid-cols-2 gap-2.5">
                {/* Left Tile: Candidate Video */}
                <div className="relative rounded-xl bg-gradient-to-b from-[#1E2028] to-[#14161A] border border-[#2A2E39] p-3 flex flex-col justify-between min-h-[145px] sm:min-h-[165px] overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-full bg-black/50 text-[9px] font-medium text-slate-300 border border-white/10">
                      Candidate
                    </span>
                    <span className="w-5 h-5 rounded-full bg-brand/20 border border-brand/40 flex items-center justify-center">
                      <Mic className="w-2.5 h-2.5 text-brand" />
                    </span>
                  </div>

                  {/* Stylized Candidate Silhouette */}
                  <div className="my-auto flex flex-col items-center justify-center py-2">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-[#2A2E39] to-[#3A3F4D] border border-lavender/35 flex items-center justify-center shadow-inner">
                      <svg className="w-7 h-7 text-slate-300" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v1.2c0 .7.5 1.2 1.2 1.2h16.8c.7 0 1.2-.5 1.2-1.2v-1.2c0-3.2-6.4-4.8-9.6-4.8z" />
                      </svg>
                    </div>
                  </div>

                  {/* Live Caption Snippet */}
                  <div className="bg-black/45 rounded-lg px-2 py-1.5 border border-white/10">
                    <p className="text-[9px] text-slate-300 leading-tight line-clamp-2 italic">
                      "Consistent hashing + local Redis cache prevents stampedes..."
                    </p>
                  </div>
                </div>

                {/* Right Tile: Glowing AI Interviewer Avatar & Equalizer */}
                <div className="relative rounded-xl bg-gradient-to-b from-[#1A1625] to-[#111215] border border-lavender/35 p-3 flex flex-col justify-between min-h-[145px] sm:min-h-[165px] overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-full bg-lavender/15 text-[9px] font-semibold text-[#D3BAFF] border border-lavender/35">
                      AI Interviewer
                    </span>
                    <Sparkles className="w-3.5 h-3.5 text-brand" />
                  </div>

                  {/* Glowing Neural AI Orb */}
                  <div className="my-auto flex flex-col items-center justify-center py-2 relative">
                    <motion.div
                      animate={
                        shouldReduceMotion
                          ? undefined
                          : { scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }
                      }
                      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-lavender to-brand p-[2px] shadow-[0_0_24px_rgba(181,140,255,0.55)]"
                    >
                      <div className="w-full h-full rounded-full bg-[#111215] flex items-center justify-center">
                        <Sparkles className="w-6 h-6 text-brand" />
                      </div>
                    </motion.div>
                  </div>

                  {/* Live Speech Analytics Equalizer Bars */}
                  <div className="flex items-end justify-center gap-1 h-6 pt-1">
                    {eqBars.map((h, i) => (
                      <motion.span
                        key={i}
                        style={{ height: `${Math.round(h * 0.65)}px` }}
                        animate={
                          shouldReduceMotion
                            ? undefined
                            : { scaleY: [0.45, 1.1, 0.55, 1, 0.45] }
                        }
                        transition={{
                          duration: 1.4 + (i % 3) * 0.25,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: i * 0.09,
                        }}
                        className={`w-1 rounded-full origin-bottom ${
                          i % 3 === 0 ? 'bg-brand' : 'bg-lavender'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Subtle Session Controls Bar */}
              <div className="px-3.5 py-2.5 bg-[#16181E] border-t border-[#282C36] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#22252E] border border-[#323644] flex items-center justify-center text-slate-300">
                    <Mic className="w-3 h-3" />
                  </span>
                  <span className="w-6 h-6 rounded-lg bg-[#22252E] border border-[#323644] flex items-center justify-center text-slate-300">
                    <Video className="w-3 h-3" />
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-brand text-charcoal text-[10px] font-bold">
                    Done Answering
                  </span>
                  <span className="w-6 h-6 rounded-lg bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400">
                    <PhoneOff className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Sleek Glass Laptop Base Lip */}
          <div className="mx-4 sm:mx-6 h-3 rounded-b-2xl bg-gradient-to-b from-white/80 to-lavender/20 dark:from-[#252833] dark:to-[#14161A] border-x border-b border-lavender/35 shadow-lg flex items-center justify-center">
            <div className="w-16 h-1 rounded-full bg-charcoal/20 dark:bg-white/20" />
          </div>
        </motion.div>
      </TiltCard>

      {/* FLOATING HUD CARD 1 (Top-Left): Circular Speech Pace & Clarity Progress Ring */}
      <motion.div
        animate={floatAnim(7, 5.2, 0)}
        whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
        className="hidden sm:flex items-center gap-2.5 absolute top-3 -left-2 lg:-left-6 z-20 px-3 py-2.5 rounded-2xl bg-white/88 dark:bg-[#1A1D24]/90 backdrop-blur-xl border border-lavender/45 shadow-editorial"
      >
        <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
          <svg className="w-11 h-11 -rotate-90" viewBox="0 0 44 44">
            <defs>
              <linearGradient id="paceRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#B58CFF" />
                <stop offset="100%" stopColor="#E8FF47" />
              </linearGradient>
            </defs>
            <circle
              cx="22"
              cy="22"
              r="17"
              fill="none"
              stroke="currentColor"
              className="text-cardBorder"
              strokeWidth="4"
            />
            <circle
              cx="22"
              cy="22"
              r="17"
              fill="none"
              stroke="url(#paceRingGrad)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="106.8"
              strokeDashoffset="11"
            />
          </svg>
          <span className="absolute text-[10px] font-extrabold text-textMain">92%</span>
        </div>
        <div>
          <p className="text-[10px] font-bold text-textMain leading-tight">Speech Pace</p>
          <p className="text-[9px] text-lavender-deep font-semibold">134 WPM • Clear</p>
        </div>
      </motion.div>

      {/* FLOATING HUD CARD 2 (Bottom-Left): Translucent Live Audio Voice-Waveform Visualizer */}
      <motion.div
        animate={floatAnim(8, 5.8, 0.6)}
        whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
        className="hidden sm:block absolute bottom-6 -left-3 lg:-left-8 z-20 w-44 p-3 rounded-2xl bg-white/88 dark:bg-[#1A1D24]/90 backdrop-blur-xl border border-lavender/45 shadow-editorial"
      >
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[9px] font-bold uppercase tracking-wider text-lavender-deep">
            Live Voice Wave
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-brand border border-charcoal/20" />
        </div>
        <svg viewBox="0 0 140 36" className="w-full h-8 overflow-visible">
          <defs>
            <linearGradient id="hudWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B58CFF" />
              <stop offset="50%" stopColor="#E8FF47" />
              <stop offset="100%" stopColor="#9E72FF" />
            </linearGradient>
          </defs>
          <path
            d="M2 18 Q 16 4, 30 18 T 58 18 T 86 18 T 114 18 T 138 18"
            fill="none"
            stroke="url(#hudWaveGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M2 18 Q 16 30, 30 18 T 58 18 T 86 18 T 114 18 T 138 18"
            fill="none"
            stroke="#B58CFF"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>

      {/* FLOATING HUD CARD 3 (Top-Right): AI Performance Score Badge */}
      <motion.div
        animate={floatAnim(7, 5.4, 0.4)}
        whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
        className="flex items-center gap-2.5 absolute top-14 -right-1 sm:-right-5 z-20 px-3 py-2 rounded-2xl bg-white/90 dark:bg-[#1A1D24]/92 backdrop-blur-xl border border-lavender/50 shadow-editorial"
      >
        <div className="w-9 h-9 rounded-xl bg-brand text-charcoal border border-charcoal/15 flex items-center justify-center font-black text-xs shadow-glow-lemon">
          8.8
        </div>
        <div>
          <p className="text-[10px] font-bold text-textMain leading-tight">AI Score</p>
          <p className="text-[9px] font-semibold text-lavender-deep">Top 5% • L4 Bar</p>
        </div>
      </motion.div>

      {/* FLOATING HUD CARD 4 (Bottom-Right): Compact Eye-Tracking / Confidence Indicator */}
      <motion.div
        animate={floatAnim(6, 6.2, 0.9)}
        whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
        className="hidden sm:flex items-center gap-2 absolute bottom-8 -right-2 sm:-right-5 z-20 px-3 py-2 rounded-2xl bg-white/90 dark:bg-[#1A1D24]/92 backdrop-blur-xl border border-lavender/45 shadow-editorial"
      >
        <div className="w-7 h-7 rounded-lg bg-lavender-soft border border-lavender/45 flex items-center justify-center text-lavender-deep">
          <Eye className="w-3.5 h-3.5" />
        </div>
        <div>
          <p className="text-[10px] font-bold text-textMain flex items-center gap-1">
            94% Focus <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
          </p>
          <p className="text-[9px] text-textMuted">Eye-Tracking</p>
        </div>
      </motion.div>
    </div>
  );
};

export default HeroShowcase;
