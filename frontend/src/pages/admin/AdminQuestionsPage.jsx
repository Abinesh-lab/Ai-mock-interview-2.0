import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import api from '../../api/axios';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Plus, Edit2, Trash2, CheckCircle2, Search, X } from 'lucide-react';
import { scaleIn } from '../../utils/motion';

const AdminQuestionsPage = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const [form, setForm] = useState({
    text: '',
    category: 'technical',
    skill: '',
    difficulty: 'medium',
    type: 'technical',
  });

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/questions', {
        params: {
          difficulty: difficultyFilter !== 'all' ? difficultyFilter : undefined,
          type: typeFilter !== 'all' ? typeFilter : undefined,
          q: search ? search.trim() : undefined,
        },
      });
      if (res.data?.success) {
        setQuestions(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to load questions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [difficultyFilter, typeFilter]);

  const openCreateModal = () => {
    setEditingQuestion(null);
    setForm({
      text: '',
      category: 'technical',
      skill: '',
      difficulty: 'medium',
      type: 'technical',
    });
    setModalOpen(true);
  };

  const openEditModal = (q) => {
    setEditingQuestion(q);
    setForm({
      text: q.text,
      category: q.category,
      skill: q.skill,
      difficulty: q.difficulty,
      type: q.type,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');

    try {
      if (editingQuestion) {
        await api.put(`/admin/questions/${editingQuestion._id}`, form);
        setNotice('Question updated in bank.');
      } else {
        await api.post('/admin/questions', form);
        setNotice('New question added to bank.');
      }
      setModalOpen(false);
      fetchQuestions();
    } catch (err) {
      setNotice('Failed to save question.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this question from bank?')) return;
    try {
      await api.delete(`/admin/questions/${id}`);
      setNotice('Question removed.');
      fetchQuestions();
    } catch (err) {
      setNotice('Failed to delete question.');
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
              Question <span className="text-gradient-brand">Bank Repository</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              Centralized repository of verified interview prompts used by tests & templates.
            </p>
          </div>
          <Button variant="primary" icon={Plus} onClick={openCreateModal} className="self-start sm:self-auto">
            Add Question
          </Button>
        </div>

        {notice && (
          <div className="p-3.5 bg-lavender-soft border border-lavender/45 rounded-xl text-xs text-lavender-deep flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-lavender-deep shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* Filters */}
        <Card className="p-4 sm:p-5 space-y-3 relative z-10">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchQuestions();
            }}
            className="flex gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search question text or skill..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand shadow-inner"
              />
            </div>
            <Button type="submit" variant="primary" size="sm">
              Search
            </Button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-cardBorder/60 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-textMuted">Difficulty:</span>
              {['all', 'easy', 'medium', 'hard'].map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficultyFilter(d)}
                  className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-all ${
                    difficultyFilter === d
                      ? 'bg-brand text-[#0E0F12] shadow-[0_0_12px_rgba(232,255,71,0.4)]'
                      : 'bg-sectionBg text-textMuted hover:text-textMain border border-cardBorder/50'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-semibold text-textMuted">Type:</span>
              {['all', 'technical', 'behavioral', 'hr', 'situational'].map((t) => (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-all ${
                    typeFilter === t
                      ? 'bg-brand text-[#0E0F12] shadow-[0_0_12px_rgba(232,255,71,0.4)]'
                      : 'bg-sectionBg text-textMuted hover:text-textMain border border-cardBorder/50'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Questions list */}
        <Card className="p-0 overflow-hidden relative z-10">
          {loading ? (
            <LoadingSpinner text="Loading question bank..." />
          ) : questions.length === 0 ? (
            <div className="text-center py-12 text-xs text-textMuted">No questions found matching criteria.</div>
          ) : (
            <div className="divide-y divide-cardBorder">
              {questions.map((q) => (
                <div key={q._id} className="p-4 hover:bg-sectionBg/70 transition-colors flex items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="lavender">{q.skill}</Badge>
                      <Badge variant={q.difficulty}>{q.difficulty}</Badge>
                      <Badge variant="default">{q.type}</Badge>
                    </div>
                    <p className="text-xs font-medium text-textMain leading-relaxed">{q.text}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => openEditModal(q)}
                      className="p-1.5 text-textMuted hover:text-lavender-deep hover:bg-lavender-soft rounded-lg transition-colors"
                      title="Edit question"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(q._id)}
                      className="p-1.5 text-textMuted hover:text-status-danger hover:bg-red-50 dark:bg-red-950/400/10 rounded-lg transition-colors"
                      title="Delete question"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Modal with Motion scaleIn */}
        <AnimatePresence>
          {modalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 backdrop-blur-sm p-4">
              <motion.div
                variants={scaleIn}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="bg-cardSurface rounded-2xl border border-cardBorder shadow-[0_16px_48px_rgba(0,0,0,0.8)] max-w-lg w-full p-6 space-y-4 text-textMain"
              >
                <div className="flex items-center justify-between border-b border-cardBorder pb-3">
                  <h3 className="font-bold text-base text-textMain">
                    {editingQuestion ? 'Edit Question' : 'Add Bank Question'}
                  </h3>
                  <button onClick={() => setModalOpen(false)} className="p-1 text-textMuted hover:text-textMain transition-colors rounded-lg">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSave} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-semibold text-textMain mb-1">Question Prompt</label>
                    <textarea
                      rows={4}
                      required
                      value={form.text}
                      onChange={(e) => setForm({ ...form, text: e.target.value })}
                      placeholder="Enter the complete question prompt..."
                      className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand resize-y"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-textMain mb-1">Target Skill</label>
                      <input
                        type="text"
                        required
                        value={form.skill}
                        onChange={(e) => setForm({ ...form, skill: e.target.value })}
                        placeholder="e.g. React, MongoDB, System Design"
                        className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-textMain mb-1">Difficulty</label>
                      <select
                        value={form.difficulty}
                        onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain focus:outline-none focus:ring-2 focus:ring-brand"
                      >
                        <option value="easy">easy</option>
                        <option value="medium">medium</option>
                        <option value="hard">hard</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-textMain mb-1">Category</label>
                      <select
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain focus:outline-none focus:ring-2 focus:ring-brand"
                      >
                        <option value="technical">technical</option>
                        <option value="core-cs">core-cs</option>
                        <option value="soft-skills">soft-skills</option>
                        <option value="hr">hr</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-textMain mb-1">Type</label>
                      <select
                        value={form.type}
                        onChange={(e) => setForm({ ...form, type: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain focus:outline-none focus:ring-2 focus:ring-brand"
                      >
                        <option value="technical">technical</option>
                        <option value="behavioral">behavioral</option>
                        <option value="hr">hr</option>
                        <option value="situational">situational</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-cardBorder flex justify-end gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" variant="primary" size="sm" loading={saving}>
                      {editingQuestion ? 'Update' : 'Save to Bank'}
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

export default AdminQuestionsPage;
