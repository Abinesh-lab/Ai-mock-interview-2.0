import React from 'react';
import { motion } from 'motion/react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Card from '../../components/common/Card';
import { Sparkles, Shield, Target, Award, Quote } from 'lucide-react';

const AboutPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-transparent text-textMain selection:bg-brand selection:text-charcoal">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 pb-16 space-y-16 relative">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-64 bg-lavender/12 blur-[120px] pointer-events-none rounded-full" />

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto space-y-4 relative z-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lavender-soft border border-lavender/45 text-lavender-deep text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-lavender-mid" /> Our Mission & Principles
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-textMain tracking-tight">
            Democratizing world-class <span className="text-gradient-brand">technical interview prep</span>
          </h1>
          <p className="text-sm sm:text-base text-textMuted leading-relaxed">
            We believe preparation should be transparent, accessible to every engineer, and grounded in authentic software architecture.
          </p>
        </motion.div>

        {/* Story Section */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative z-10"
        >
          <Card className="p-8 sm:p-10 space-y-6">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-brand to-lavender flex items-center justify-center text-[#0E0F12] shadow-[0_0_20px_rgba(232,255,71,0.35)]">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-textMain">The Story Behind MockPrep AI</h2>
                <p className="text-xs text-brand-light">Open-source intelligence paired with real production hiring insight</p>
              </div>
            </div>

            <div className="prose text-sm text-textMuted leading-relaxed space-y-4">
              <p>
                Landing an engineering offer at top tech companies shouldn’t depend on paying $300/hour to private coaches or hoping someone in your network gives you proprietary sample interview prompts. We built MockPrep AI to provide an always-available, objective sparring partner.
              </p>
              <p>
                Unlike generic chatbots, MockPrep AI rigorously evaluates code design, concurrency bottlenecks, boundary edge cases, and trade-off justifications. During conversational video interviews, we track speaking pace, filler words, and eye contact to help you build confident, articulate delivery.
              </p>

              {/* Team Reflection Quote Box */}
              <div className="p-6 bg-sectionBg border border-cardBorder rounded-2xl text-xs space-y-2 text-textMain relative overflow-hidden">
                <Quote className="w-16 h-16 text-brand/10 absolute -top-2 -left-2 pointer-events-none" />
                <p className="font-bold text-brand-light uppercase tracking-wider text-[11px] relative z-10 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-brand-bright" /> Engineering Team Reflection
                </p>
                <p className="italic text-slate-300 leading-relaxed relative z-10">
                  "As software engineers ourselves, we saw countless talented peers freeze up during interviews simply because they had never practiced verbalizing their system designs under a countdown timer. MockPrep AI was born out of our desire to build a zero-cost, privacy-first platform where candidates can iterate until interview day feels like just another practice run."
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* 3 Core Values with Staggered Slide In */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card hover className="h-full p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-brand/15 text-brand-light border border-brand/30 flex items-center justify-center">
                <Target className="w-5 h-5 text-brand-bright" />
              </div>
              <h3 className="font-bold text-base text-textMain">Company-Specific Focus</h3>
              <p className="text-xs text-textMuted leading-relaxed">
                Tuned against real corporate hiring rubrics: Google’s algorithmic precision, Amazon’s STAR-based leadership principles, and high-velocity full-stack engineering standards.
              </p>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card hover className="h-full p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/400/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                <Award className="w-5 h-5 text-emerald-400" />
              </div>
              <h3 className="font-bold text-base text-textMain">Honest & Rigorous AI</h3>
              <p className="text-xs text-textMuted leading-relaxed">
                We never flatter candidates with artificial scores. The AI engine delivers clear breakdowns of technical strengths, missing edge cases, and polished senior-level sample answers.
              </p>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Card hover className="h-full p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-brand-bright/15 text-brand-light border border-brand-bright/30 flex items-center justify-center">
                <Shield className="w-5 h-5 text-brand-light" />
              </div>
              <h3 className="font-bold text-base text-textMain">Private by Default</h3>
              <p className="text-xs text-textMuted leading-relaxed">
                Uploaded resumes are parsed in memory and never persisted unencrypted. Video sessions remain local in your browser and are never shared unless you explicitly opt in.
              </p>
            </Card>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AboutPage;
