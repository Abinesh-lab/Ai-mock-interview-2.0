import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import api from '../../api/axios';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Plus, Edit2, Trash2, CheckCircle2, Sparkles, X, AlertCircle } from 'lucide-react';
import { scaleIn } from '../../utils/motion';

const CompanyTemplatesPage = () => {
  const [searchParams] = useSearchParams();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState({
    title: '',
    role: '',
    skills: '',
    difficulty: 'medium',
    questionCount: 5,
    durationMinutes: 30,
    isActive: true,
    customQuestions: [],
  });

  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionSkill, setNewQuestionSkill] = useState('');
  const [newQuestionType, setNewQuestionType] = useState('technical');

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const res = await api.get('/company/templates');
      if (res.data?.success) {
        setTemplates(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to load templates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
    if (searchParams.get('new') === 'true') {
      openCreateModal();
    }
  }, [searchParams]);

  const openCreateModal = () => {
    setEditingTemplate(null);
    setForm({
      title: '',
      role: '',
      skills: '',
      difficulty: 'medium',
      questionCount: 5,
      durationMinutes: 30,
      isActive: true,
      customQuestions: [],
    });
    setModalOpen(true);
  };

  const openEditModal = (tpl) => {
    setEditingTemplate(tpl);
    setForm({
      title: tpl.title,
      role: tpl.role,
      skills: Array.isArray(tpl.skills) ? tpl.skills.join(', ') : '',
      difficulty: tpl.difficulty,
      questionCount: tpl.questionCount || 5,
      durationMinutes: tpl.durationMinutes || 30,
      isActive: tpl.isActive,
      customQuestions: tpl.customQuestions || [],
    });
    setModalOpen(true);
  };

  const handleGenerateAiQuestions = async () => {
    if (!form.role) {
      setErrorMsg('Please specify a target role before generating AI questions (e.g. Backend Engineer).');
      return;
    }
    setErrorMsg('');
    setGeneratingAi(true);
    try {
      const res = await api.post('/company/templates/generate-questions', {
        role: form.role,
        skills: form.skills,
        difficulty: form.difficulty,
        count: form.questionCount || 5,
      });

      if (res.data?.success && Array.isArray(res.data.data)) {
        setForm((prev) => ({
          ...prev,
          customQuestions: res.data.data,
        }));
        setNotice('AI generated tailored interview questions for this template.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to generate AI questions.');
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleAddCustomQuestion = () => {
    if (!newQuestionText.trim()) return;
    setForm((prev) => ({
      ...prev,
      customQuestions: [
        ...prev.customQuestions,
        {
          question: newQuestionText.trim(),
          skill: newQuestionSkill.trim() || 'General Technical',
          type: newQuestionType,
        },
      ],
    }));
    setNewQuestionText('');
    setNewQuestionSkill('');
  };

  const handleRemoveQuestion = (idx) => {
    setForm((prev) => ({
      ...prev,
      customQuestions: prev.customQuestions.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setNotice('');

    try {
      if (editingTemplate) {
        await api.put(`/company/templates/${editingTemplate._id}`, form);
        setNotice('Template updated successfully.');
      } else {
        await api.post('/company/templates', form);
        setNotice('New template created.');
      }
      setModalOpen(false);
      fetchTemplates();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to save template.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this interview template?')) return;
    try {
      await api.delete(`/company/templates/${id}`);
      setNotice('Template deleted.');
      fetchTemplates();
    } catch (err) {
      setNotice('Failed to delete template.');
    }
  };

  return (
    <div className="flex min-h-screen bg-pageBg text-textMain selection:bg-brand selection:text-textMain">
      <Sidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto relative">
        <div className="absolute top-0 right-10 w-96 h-96 bg-lavender-soft blur-[120px] pointer-events-none rounded-full" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-textMain tracking-tight">
              Interview <span className="text-gradient-brand">Assessment Templates</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              Design tailored interview rounds with customized prompts or instantaneous AI generation.
            </p>
          </div>
          <Button variant="primary" icon={Plus} onClick={openCreateModal} className="self-start sm:self-auto">
            + New Template
          </Button>
        </div>

        {notice && (
          <div className="p-3.5 bg-lavender-soft border border-lavender/45 rounded-xl text-xs text-lavender-deep flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-lavender-deep shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        <Card className="p-0 overflow-hidden relative z-10">
          {loading ? (
            <LoadingSpinner text="Loading templates..." />
          ) : templates.length === 0 ? (
            <div className="text-center py-12 text-xs text-textMuted">No interview templates found. Create one now!</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-sectionBg border-b border-cardBorder text-textMuted uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Assessment Title</th>
                    <th className="py-3 px-4 font-semibold">Target Role</th>
                    <th className="py-3 px-4 font-semibold">Difficulty</th>
                    <th className="py-3 px-4 font-semibold">Questions</th>
                    <th className="py-3 px-4 font-semibold">Duration</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cardBorder">
                  {templates.map((tpl) => (
                    <tr key={tpl._id} className="hover:bg-sectionBg/70 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-textMain">{tpl.title}</td>
                      <td className="py-3.5 px-4 text-textMuted">{tpl.role}</td>
                      <td className="py-3.5 px-4">
                        <Badge variant={tpl.difficulty}>{tpl.difficulty}</Badge>
                      </td>
                      <td className="py-3.5 px-4 text-textMuted">
                        {tpl.customQuestions?.length || tpl.questionCount || 5} questions
                      </td>
                      <td className="py-3.5 px-4 text-textMuted">{tpl.durationMinutes} mins</td>
                      <td className="py-3.5 px-4">
                        <Badge variant={tpl.isActive ? 'active' : 'blocked'}>
                          {tpl.isActive ? 'Active' : 'Paused'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={() => openEditModal(tpl)}
                          className="p-1.5 text-textMuted hover:text-lavender-deep hover:bg-lavender-soft rounded-lg transition-colors"
                          title="Edit template"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(tpl._id)}
                          className="p-1.5 text-textMuted hover:text-status-danger hover:bg-red-50 dark:bg-red-950/400/10 rounded-lg transition-colors"
                          title="Delete template"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Create / Edit Template Modal with Motion scaleIn */}
        <AnimatePresence>
          {modalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 backdrop-blur-sm p-4 overflow-y-auto">
              <motion.div
                variants={scaleIn}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="bg-cardSurface rounded-2xl border border-cardBorder shadow-[0_16px_48px_rgba(0,0,0,0.8)] max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto text-textMain"
              >
                <div className="flex items-center justify-between border-b border-cardBorder pb-3">
                  <h3 className="font-bold text-base text-textMain">
                    {editingTemplate ? 'Edit Assessment Template' : 'Create Assessment Template'}
                  </h3>
                  <button onClick={() => setModalOpen(false)} className="p-1 text-textMuted hover:text-textMain transition-colors rounded-lg">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {errorMsg && (
                  <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 rounded-xl text-xs text-status-danger flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleSave} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-textMain mb-1">Assessment Title</label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="e.g. Google SDE II Cloud Infrastructure Assessment"
                      className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-textMain mb-1">Target Engineering Role</label>
                      <input
                        type="text"
                        required
                        value={form.role}
                        onChange={(e) => setForm({ ...form, role: e.target.value })}
                        placeholder="e.g. Backend Software Engineer"
                        className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-textMain mb-1">Difficulty Bar</label>
                      <select
                        value={form.difficulty}
                        onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain focus:outline-none focus:ring-2 focus:ring-brand"
                      >
                        <option value="easy">Easy (Foundations)</option>
                        <option value="medium">Medium (Standard L4)</option>
                        <option value="hard">Hard (Senior / Principal L5+)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-textMain mb-1">Question Count</label>
                      <input
                        type="number"
                        min={1}
                        max={15}
                        value={form.questionCount}
                        onChange={(e) => setForm({ ...form, questionCount: parseInt(e.target.value, 10) || 5 })}
                        className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain focus:outline-none focus:ring-2 focus:ring-brand"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-textMain mb-1">Time Limit (Minutes)</label>
                      <input
                        type="number"
                        min={5}
                        max={120}
                        value={form.durationMinutes}
                        onChange={(e) => setForm({ ...form, durationMinutes: parseInt(e.target.value, 10) || 30 })}
                        className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain focus:outline-none focus:ring-2 focus:ring-brand"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-textMain mb-1">Tech Stack & Focus Skills (comma-separated)</label>
                    <input
                      type="text"
                      value={form.skills}
                      onChange={(e) => setForm({ ...form, skills: e.target.value })}
                      placeholder="e.g. React, Node.js, Distributed Systems, Redis, System Design"
                      className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand"
                    />
                  </div>

                  {/* AI Question Generation Action Bar */}
                  <div className="p-4 bg-gradient-to-r from-lavender/15 to-brand/10 border border-lavender/35 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_0_20px_rgba(181,140,255,0.14)]">
                    <div>
                      <p className="font-bold text-white flex items-center gap-1.5 text-xs">
                        <Sparkles className="w-4 h-4 text-lavender-deep" /> Instant AI Question Generation
                      </p>
                      <p className="text-[11px] text-textMuted mt-0.5">
                        Automatically craft {form.questionCount} questions matching this exact role and difficulty bar.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      loading={generatingAi}
                      onClick={handleGenerateAiQuestions}
                      className="shrink-0"
                    >
                      Generate AI Questions
                    </Button>
                  </div>

                  {/* Questions List */}
                  <div className="space-y-2 pt-2 border-t border-cardBorder">
                    <p className="font-semibold text-textMain text-xs">
                      Questions Included ({form.customQuestions.length})
                    </p>

                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {form.customQuestions.map((q, idx) => (
                        <div key={idx} className="p-3 bg-sectionBg border border-cardBorder rounded-xl flex items-start justify-between gap-2">
                          <div className="space-y-1 flex-1">
                            <p className="font-medium text-textMain text-xs">{idx + 1}. {q.question}</p>
                            <div className="flex gap-2">
                              <span className="text-[10px] text-textMuted bg-cardSurface px-2 py-0.5 rounded border border-cardBorder">
                                {q.skill}
                              </span>
                              <span className="text-[10px] text-lavender-deep bg-brand/15 px-2 py-0.5 rounded">
                                {q.type}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveQuestion(idx)}
                            className="text-textMuted hover:text-status-danger p-1 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add manual custom question */}
                    <div className="p-3.5 bg-sectionBg/60 border border-cardBorder rounded-xl space-y-2 mt-2">
                      <p className="font-semibold text-textMain text-[11px]">Add Manual Question:</p>
                      <textarea
                        rows={2}
                        value={newQuestionText}
                        onChange={(e) => setNewQuestionText(e.target.value)}
                        placeholder="Type a custom question..."
                        className="w-full px-3 py-2 text-xs bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand"
                      />
                      <div className="flex flex-col sm:flex-row gap-2 items-center">
                        <input
                          type="text"
                          value={newQuestionSkill}
                          onChange={(e) => setNewQuestionSkill(e.target.value)}
                          placeholder="Skill (e.g. System Design)"
                          className="px-3 py-1.5 text-xs bg-sectionBg border border-cardBorder rounded-xl text-textMain flex-1 focus:outline-none focus:ring-2 focus:ring-brand w-full sm:w-auto"
                        />
                        <select
                          value={newQuestionType}
                          onChange={(e) => setNewQuestionType(e.target.value)}
                          className="px-3 py-1.5 text-xs bg-sectionBg border border-cardBorder rounded-xl text-textMain focus:outline-none focus:ring-2 focus:ring-brand w-full sm:w-auto"
                        >
                          <option value="technical">technical</option>
                          <option value="behavioral">behavioral</option>
                          <option value="hr">hr</option>
                          <option value="situational">situational</option>
                        </select>
                        <Button type="button" variant="secondary" size="sm" onClick={handleAddCustomQuestion} className="w-full sm:w-auto">
                          Add
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      id="tplActive"
                      checked={form.isActive}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                      className="w-4 h-4 text-brand bg-sectionBg border-cardBorder rounded focus:ring-brand"
                    />
                    <label htmlFor="tplActive" className="font-medium text-textMain cursor-pointer select-none">
                      Active (Open for student candidate practice)
                    </label>
                  </div>

                  <div className="pt-3 border-t border-cardBorder flex justify-end gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" variant="primary" size="sm" loading={saving}>
                      {editingTemplate ? 'Update Assessment' : 'Save & Publish Template'}
                    </Button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default CompanyTemplatesPage;
