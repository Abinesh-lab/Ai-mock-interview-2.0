import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Save, CheckCircle2, Globe } from 'lucide-react';

const CompanyProfilePage = () => {
  const [profile, setProfile] = useState({
    companyName: '',
    industry: '',
    description: '',
    website: '',
    logoUrl: '',
    hiringFocus: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/company/profile');
        if (res.data?.success && res.data.data) {
          const p = res.data.data;
          setProfile({
            companyName: p.companyName || '',
            industry: p.industry || '',
            description: p.description || '',
            website: p.website || '',
            logoUrl: p.logoUrl || '',
            hiringFocus: Array.isArray(p.hiringFocus) ? p.hiringFocus.join(', ') : '',
          });
        }
      } catch (err) {
        console.warn('Failed to load company profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      const res = await api.put('/company/profile', profile);
      if (res.data?.success) {
        setNotice('Company profile updated successfully.');
      }
    } catch (err) {
      setNotice('Failed to update company profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
      <Sidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto max-w-4xl relative">
        <div className="absolute top-0 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        <div className="relative z-10">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
            Organization <span className="text-gradient-brand">Profile & Branding</span>
          </h1>
          <p className="text-xs sm:text-sm text-textMuted mt-1">
            This rubric directly guides AI prompts and technical depth for candidate mock interviews.
          </p>
        </div>

        {notice && (
          <div className="p-3.5 bg-lavender-soft border border-lavender/45 rounded-xl text-xs text-lavender-deep flex items-center gap-2 shadow-sm relative z-10">
            <CheckCircle2 className="w-4 h-4 text-lavender-deep shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {loading ? (
          <LoadingSpinner text="Loading profile..." />
        ) : (
          <Card className="p-6 sm:p-8 relative z-10">
            <form onSubmit={handleSave} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-textMain mb-1.5">Company Display Name</label>
                  <input
                    type="text"
                    required
                    value={profile.companyName}
                    onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs bg-sectionBg border border-cardBorder rounded-xl text-textMain focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-textMain mb-1.5">Industry Sector</label>
                  <input
                    type="text"
                    value={profile.industry}
                    onChange={(e) => setProfile({ ...profile, industry: e.target.value })}
                    placeholder="e.g. Cloud Infrastructure & Distributed Systems"
                    className="w-full px-3.5 py-2.5 text-xs bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-textMain mb-1.5">Company Website</label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={profile.website}
                    onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                    placeholder="https://company.com/careers"
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-textMain mb-1.5">Organization Overview & Mission</label>
                <textarea
                  rows={4}
                  value={profile.description}
                  onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                  placeholder="Explain your engineering mission, culture, and what your teams build..."
                  className="w-full px-3.5 py-2.5 text-xs bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand leading-relaxed resize-y"
                />
              </div>

              <div>
                <label className="block font-semibold text-textMain mb-1.5">Hiring Focus Areas & Tech Stacks (comma-separated)</label>
                <input
                  type="text"
                  value={profile.hiringFocus}
                  onChange={(e) => setProfile({ ...profile, hiringFocus: e.target.value })}
                  placeholder="e.g. Distributed Systems, React, AWS, Golang, High Concurrency"
                  className="w-full px-3.5 py-2.5 text-xs bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                />
                <p className="text-[11px] text-textMuted mt-1.5">
                  Our AI incorporates these keywords into company-specific interview prompts.
                </p>
              </div>

              <div className="pt-4 border-t border-cardBorder flex justify-end">
                <Button type="submit" variant="primary" loading={saving} icon={Save}>
                  Save Profile Settings
                </Button>
              </div>
            </form>
          </Card>
        )}
      </main>
    </div>
  );
};

export default CompanyProfilePage;
