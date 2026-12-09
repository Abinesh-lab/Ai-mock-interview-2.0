import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import api from '../../api/axios';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { Mail, Send, CheckCircle2, AlertCircle, Sparkles, Building2, MapPin } from 'lucide-react';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setSubmitting(true);

    try {
      const res = await api.post('/public/contact', formData);
      if (res.data?.success) {
        setSuccessMsg(res.data.message || 'Your message has been sent successfully.');
        setFormData({ name: '', email: '', message: '' });
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit contact message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-textMain selection:bg-brand selection:text-charcoal">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 pb-16 space-y-12 relative">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-64 bg-lavender/12 blur-[120px] pointer-events-none rounded-full" />

        <div className="text-center max-w-2xl mx-auto space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lavender-soft border border-lavender/45 text-lavender-deep text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-lavender-mid" /> Get in Touch
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-textMain tracking-tight">
            We’d love to <span className="text-gradient-brand">hear from you</span>
          </h1>
          <p className="text-sm text-textMuted leading-relaxed">
            Have questions about university partnerships, enterprise company onboarding, or technical feedback on the AI evaluation models? Reach out directly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 relative z-10">
          {/* Contact Details Card */}
          <div className="md:col-span-5 space-y-6">
            <Card className="p-6 sm:p-8 space-y-6">
              <h3 className="font-bold text-lg text-textMain">Contact Information</h3>

              <div className="space-y-4 text-xs text-textMuted">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-brand/15 border border-brand/30 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-brand-bright" />
                  </div>
                  <div>
                    <p className="font-semibold text-textMain">Email Us</p>
                    <p className="text-slate-300">support@mockprep.ai</p>
                    <p className="text-slate-300">partners@mockprep.ai</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-brand/15 border border-brand/30 flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4 text-brand-bright" />
                  </div>
                  <div>
                    <p className="font-semibold text-textMain">University & Enterprise</p>
                    <p className="text-slate-300 leading-relaxed">Custom LMS & recruitment integrations available upon request.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-brand/15 border border-brand/30 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-brand-bright" />
                  </div>
                  <div>
                    <p className="font-semibold text-textMain">Global Remote</p>
                    <p className="text-slate-300">San Francisco • London • Bengaluru</p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-sectionBg rounded-xl border border-cardBorder text-xs text-textMuted space-y-1">
                <p className="font-semibold text-textMain">Fast Response Promise</p>
                <p className="text-slate-300">We review every student and enterprise inquiry within 24 business hours.</p>
              </div>
            </Card>
          </div>

          {/* Form Card */}
          <div className="md:col-span-7">
            <Card className="p-6 sm:p-8">
              <AnimatePresence>
                {successMsg && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="mb-6 p-4 bg-emerald-950/40 border border-emerald-800/80 rounded-xl flex items-start gap-3 text-sm text-emerald-200"
                  >
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <p>{successMsg}</p>
                  </motion.div>
                )}
                {errorMsg && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="mb-6 p-4 bg-red-950/40 border border-red-800/80 rounded-xl flex items-start gap-3 text-sm text-status-danger"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <p>{errorMsg}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="name" className="block text-xs font-semibold text-textMain mb-1.5">
                    Your Full Name <span className="text-status-danger">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Alex Chen"
                    className="w-full px-3.5 py-2.5 text-sm bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all shadow-inner"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs font-semibold text-textMain mb-1.5">
                    Email Address <span className="text-status-danger">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="alex@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all shadow-inner"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-xs font-semibold text-textMain mb-1.5">
                    Message <span className="text-status-danger">*</span>
                  </label>
                  <textarea
                    id="message"
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Tell us what you'd like to ask or share (minimum 10 characters)..."
                    className="w-full px-3.5 py-2.5 text-sm bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand transition-all shadow-inner resize-y"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  loading={submitting}
                  icon={Send}
                  className="w-full justify-center"
                >
                  Send message
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ContactPage;
