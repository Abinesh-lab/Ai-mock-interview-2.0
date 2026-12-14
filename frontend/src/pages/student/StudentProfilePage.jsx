import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  User,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Save,
} from 'lucide-react';

const StudentProfilePage = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState({
    college: '',
    degree: '',
    graduationYear: '',
    targetRoles: '',
    skills: '',
  });

  const fetchProfile = async () => {
    try {
      const res = await api.get('/student/profile');
      if (res.data?.success && res.data.data) {
        const p = res.data.data;
        setProfile(p);
        setForm({
          college: p.college || '',
          degree: p.degree || '',
          graduationYear: p.graduationYear || '',
          targetRoles: Array.isArray(p.targetRoles) ? p.targetRoles.join(', ') : '',
          skills: Array.isArray(p.skills) ? p.skills.join(', ') : '',
        });
      }
    } catch (err) {
      console.warn('Failed to load student profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setNotice('');
    setErrorMsg('');

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await api.post('/student/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data?.success) {
        setNotice('Resume parsed successfully! Skills and project highlights have been extracted.');
        fetchProfile();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to upload or parse resume. Please ensure it is a PDF or Word file.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');
    setErrorMsg('');

    try {
      const res = await api.put('/student/profile', form);
      if (res.data?.success) {
        setNotice('Profile updated successfully.');
        fetchProfile();
      }
    } catch (err) {
      setErrorMsg('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
      <Sidebar />

      <main className="flex-1 w-full p-6 sm:p-8 lg:p-10 space-y-6 overflow-y-auto relative">
        <div className="absolute top-0 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
              Student <span className="text-gradient-brand">Profile & Resume</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              Keep your background current so AI interview questions reference your real accomplishments.
            </p>
          </div>
          <Badge variant="lavender" size="lg" className="self-start sm:self-auto">
            <Sparkles className="w-3.5 h-3.5 text-lavender-deep mr-1 inline" /> AI-Resume Anchored
          </Badge>
        </div>

        {notice && (
          <div className="p-3.5 bg-lavender-soft border border-lavender/45 rounded-xl text-xs text-lavender-deep flex items-center gap-2 shadow-sm relative z-10">
            <CheckCircle2 className="w-4 h-4 text-lavender-deep shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 rounded-xl text-xs text-status-danger flex items-center gap-2 relative z-10">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {loading ? (
          <LoadingSpinner text="Loading profile details..." />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
            {/* Left: Resume Upload & Detected Skills */}
            <div className="lg:col-span-5 space-y-6">
              {/* Resume Upload Card */}
              <Card className="p-6 space-y-4">
                <div className="flex items-center gap-2 border-b border-cardBorder pb-3">
                  <FileText className="w-5 h-5 text-lavender-deep" />
                  <h2 className="font-bold text-sm text-textMain">Upload Resume (PDF / DOCX)</h2>
                </div>

                <p className="text-xs text-textMuted leading-relaxed">
                  Upload your CV to unlock personalized interview questions that reference your real projects, technologies, and architecture decisions.
                </p>

                <div className="border-2 border-dashed border-lavender/50 hover:border-brand-bright rounded-2xl p-6 text-center bg-sectionBg/70 transition-all group cursor-pointer shadow-inner">
                  <UploadCloud className="w-10 h-10 text-lavender-deep mx-auto mb-2 group-hover:scale-110 transition-transform" />
                  <label htmlFor="resumeFile" className="cursor-pointer">
                    <span className="text-xs font-bold text-lavender-deep group-hover:text-textMain transition-colors">
                      {uploading ? 'Parsing with AI in memory...' : 'Click to upload your resume'}
                    </span>
                    <p className="text-[11px] text-textMuted mt-1">PDF or DOCX (max 5MB)</p>
                    <input
                      id="resumeFile"
                      type="file"
                      accept=".pdf,.docx,.doc"
                      disabled={uploading}
                      onChange={handleResumeUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="text-[11px] text-textMuted flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>Parsed purely in memory. Raw file deleted immediately.</span>
                </div>
              </Card>

              {/* Detected Projects Card */}
              {profile?.resumeData?.projects && profile.resumeData.projects.length > 0 && (
                <Card className="p-6 space-y-4">
                  <div className="flex items-center gap-2 border-b border-cardBorder pb-3">
                    <Sparkles className="w-4 h-4 text-lavender-deep" />
                    <h3 className="font-bold text-sm text-textMain">Extracted Projects</h3>
                  </div>

                  <div className="space-y-3">
                    {profile.resumeData.projects.map((proj, idx) => (
                      <div key={idx} className="p-3.5 bg-sectionBg rounded-xl border border-cardBorder space-y-1.5">
                        <p className="font-bold text-xs text-textMain">{proj.name}</p>
                        <p className="text-[11px] text-textMuted leading-relaxed">{proj.summary}</p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {proj.tech?.map((t, i) => (
                            <span key={i} className="text-[10px] bg-lavender-soft border border-lavender/35 px-2 py-0.5 rounded text-lavender-deep font-medium">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>

            {/* Right: Profile Details Form */}
            <div className="lg:col-span-7">
              <Card className="p-6 space-y-5">
                <div className="flex items-center gap-2 border-b border-cardBorder pb-3">
                  <User className="w-5 h-5 text-lavender-deep" />
                  <h2 className="font-bold text-sm text-textMain">Academic & Career Goals</h2>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-textMain mb-1.5">College / University</label>
                      <input
                        type="text"
                        value={form.college}
                        onChange={(e) => setForm({ ...form, college: e.target.value })}
                        placeholder="e.g. UC Berkeley"
                        className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-textMain mb-1.5">Degree Program</label>
                      <input
                        type="text"
                        value={form.degree}
                        onChange={(e) => setForm({ ...form, degree: e.target.value })}
                        placeholder="e.g. B.S. Computer Science"
                        className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-textMain mb-1.5">Graduation Year</label>
                    <input
                      type="number"
                      min={2020}
                      max={2030}
                      value={form.graduationYear}
                      onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                      placeholder="e.g. 2025"
                      className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-textMain mb-1.5">Target Engineering Roles (comma-separated)</label>
                    <input
                      type="text"
                      value={form.targetRoles}
                      onChange={(e) => setForm({ ...form, targetRoles: e.target.value })}
                      placeholder="e.g. Full Stack Engineer, Systems Architect, Cloud DevOps"
                      className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-textMain mb-1.5">Primary Skills & Frameworks (comma-separated)</label>
                    <input
                      type="text"
                      value={form.skills}
                      onChange={(e) => setForm({ ...form, skills: e.target.value })}
                      placeholder="e.g. React, Node.js, Express, MongoDB, TypeScript, Docker"
                      className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                    />
                  </div>

                  {/* Skills Chips Preview */}
                  {profile?.skills && profile.skills.length > 0 && (
                    <div className="pt-2">
                      <p className="font-semibold text-textMuted text-[11px] mb-2">Active Skills for AI Testing:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.skills.map((s, idx) => (
                          <Badge key={idx} variant="lavender" size="sm">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-cardBorder flex justify-end">
                    <Button type="submit" variant="primary" loading={saving} icon={Save}>
                      Save Profile Changes
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default StudentProfilePage;
