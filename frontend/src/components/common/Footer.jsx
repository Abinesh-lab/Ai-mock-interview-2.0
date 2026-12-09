import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Sparkles, Shield, Cpu } from 'lucide-react';
import { fadeIn } from '../../utils/motion';

const Footer = () => {
  return (
    <motion.footer
      variants={fadeIn}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      className="bg-sectionBg/75 backdrop-blur-md border-t border-cardBorder pt-14 pb-10 relative overflow-hidden text-textMuted"
    >
      {/* Background glow blob */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-lavender/15 blur-[110px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-charcoal dark:bg-brand flex items-center justify-center text-brand dark:text-charcoal shadow-sm">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-bold text-lg text-textMain">
                MockPrep <span className="text-lavender-deep font-extrabold">AI</span>
              </span>
            </Link>
            <p className="text-xs text-textMuted leading-relaxed">
              Empowering engineers and candidates to ace technical & video rounds with realistic, real-time AI debriefs and personalized study plans.
            </p>
            <div className="flex items-center gap-2 text-xs text-lavender-deep font-medium">
              <Shield className="w-4 h-4 text-lavender-mid" />
              <span>Private & secure by default</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-textMain mb-4">Platform</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/courses" className="text-textMuted hover:text-textMain transition-colors">
                  Interview Courses
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-textMuted hover:text-textMain transition-colors">
                  Text Mock Practice
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-textMuted hover:text-textMain transition-colors">
                  AI Video Interview Room
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-textMuted hover:text-textMain transition-colors">
                  Weak Areas Radar
                </Link>
              </li>
            </ul>
          </div>

          {/* Roles */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-textMain mb-4">Portals</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/login" className="text-textMuted hover:text-lavender-deep transition-colors">
                  Student Portal
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-textMuted hover:text-lavender-deep transition-colors">
                  Hiring Company Console
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-textMuted hover:text-lavender-deep transition-colors">
                  Admin Command Center
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-textMuted hover:text-lavender-deep transition-colors">
                  Enterprise Pilots
                </Link>
              </li>
            </ul>
          </div>

          {/* Technology */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-textMain mb-4">AI Engine</h4>
            <ul className="space-y-2.5 text-xs">
              <li className="text-textMuted">Ollama Llama 3.1 Local (Free)</li>
              <li className="text-textMuted">Google Gemini Flash Cloud</li>
              <li className="text-textMuted">Groq Whisper Large v3</li>
              <li className="text-lavender-deep flex items-center gap-1.5 font-semibold">
                <Cpu className="w-3.5 h-3.5 text-textMain" /> High-Concurrency MERN
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-cardBorder flex flex-col sm:flex-row items-center justify-between text-xs text-textMuted gap-4">
          <p>© {new Date().getFullYear()} MockPrep AI. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Lemon, Charcoal & Electric Lavender</span>
            <span className="inline-flex items-center gap-1.5 text-textMain font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-brand border border-charcoal/25 animate-pulse" />
              Engine Online
            </span>
          </div>
        </div>
      </div>
    </motion.footer>
  );
};

export default Footer;
