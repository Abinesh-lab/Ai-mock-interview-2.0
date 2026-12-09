import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../api/axios';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { ArrowRight } from 'lucide-react';

const CompanyResultsPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [results, setResults] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState(searchParams.get('templateId') || 'all');
  const [shortlistFilter, setShortlistFilter] = useState('all');

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const res = await api.get('/company/templates');
        if (res.data?.success) {
          setTemplates(res.data.data);
        }
      } catch (err) {
        console.warn('Failed to load templates:', err);
      }
    };
    fetchTemplates();
  }, []);

  const fetchResults = async () => {
    setLoading(true);
    try {
      const res = await api.get('/company/results', {
        params: {
          templateId: selectedTemplate !== 'all' ? selectedTemplate : undefined,
          shortlistStatus: shortlistFilter !== 'all' ? shortlistFilter : undefined,
        },
      });
      if (res.data?.success) {
        setResults(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to load candidate results:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, [selectedTemplate, shortlistFilter]);

  return (
    <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
      <Sidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto relative">
        <div className="absolute top-0 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
              Candidate <span className="text-gradient-brand">Evaluations & Results</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              Review AI debriefs, individual response breakdowns, and shortlist top talent.
            </p>
          </div>
          <Badge variant="lavender" size="lg" className="self-start sm:self-auto">
            {results.length} Completed Evaluations
          </Badge>
        </div>

        {/* Filter Bar */}
        <Card className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 text-xs relative z-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-textMuted">Assessment:</span>
            <select
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              className="px-3.5 py-2 border border-cardBorder rounded-xl bg-sectionBg text-textMain text-xs focus:outline-none focus:ring-2 focus:ring-brand"
            >
              <option value="all">All Templates</option>
              {templates.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-textMuted">Shortlist Status:</span>
            {['all', 'none', 'shortlisted', 'rejected'].map((st) => (
              <button
                key={st}
                onClick={() => setShortlistFilter(st)}
                className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-all ${
                  shortlistFilter === st
                    ? 'bg-brand text-[#0E0F12] shadow-[0_0_12px_rgba(232,255,71,0.4)]'
                    : 'bg-sectionBg text-textMuted hover:text-textMain border border-cardBorder/50'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </Card>

        {/* Results List */}
        <Card className="p-0 overflow-hidden relative z-10">
          {loading ? (
            <LoadingSpinner text="Loading candidate evaluations..." />
          ) : results.length === 0 ? (
            <div className="text-center py-12 text-xs text-textMuted">
              No completed candidate sessions found for this filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-sectionBg border-b border-cardBorder text-textMuted uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Candidate</th>
                    <th className="py-3 px-4 font-semibold">Role Assessment</th>
                    <th className="py-3 px-4 font-semibold">Overall Score</th>
                    <th className="py-3 px-4 font-semibold">Shortlist Status</th>
                    <th className="py-3 px-4 font-semibold">Completed Date</th>
                    <th className="py-3 px-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cardBorder">
                  {results.map((r) => (
                    <tr
                      key={r._id}
                      onClick={() => navigate(`/company/results/${r._id}`)}
                      className="hover:bg-sectionBg/70 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-textMain">{r.studentId?.name || 'Anonymous'}</p>
                        <p className="text-[11px] text-textMuted">{r.studentId?.email}</p>
                      </td>
                      <td className="py-3.5 px-4 text-textMuted">
                        <p className="font-medium text-textMain">{r.templateId?.title || 'Practice Round'}</p>
                        <p className="text-[11px] text-textMuted">{r.templateId?.role}</p>
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-sm text-lavender-deep">
                        {r.overallScore}/10
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={
                            r.shortlistStatus === 'shortlisted'
                              ? 'success'
                              : r.shortlistStatus === 'rejected'
                              ? 'danger'
                              : 'default'
                          }
                        >
                          {r.shortlistStatus}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-textMuted">
                        {new Date(r.completedAt || r.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="text-xs font-semibold text-lavender-deep hover:text-textMain inline-flex items-center gap-1 transition-colors">
                          Review answers <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
};

export default CompanyResultsPage;
