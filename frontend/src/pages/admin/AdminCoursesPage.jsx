import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import api from '../../api/axios';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Plus, Edit2, Trash2, CheckCircle2, X } from 'lucide-react';
import { scaleIn } from '../../utils/motion';

const AdminCoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '',
    slug: '',
    category: 'technical',
    description: '',
    skills: '',
    difficulty: 'medium',
    isActive: true,
    order: 0,
  });

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/courses');
      if (res.data?.success) {
        setCourses(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to load courses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const openCreateModal = () => {
    setEditingCourse(null);
    setForm({
      title: '',
      slug: '',
      category: 'technical',
      description: '',
      skills: '',
      difficulty: 'medium',
      isActive: true,
      order: courses.length + 1,
    });
    setModalOpen(true);
  };

  const openEditModal = (course) => {
    setEditingCourse(course);
    setForm({
      title: course.title,
      slug: course.slug,
      category: course.category,
      description: course.description,
      skills: Array.isArray(course.skills) ? course.skills.join(', ') : '',
      difficulty: course.difficulty,
      isActive: course.isActive,
      order: course.order || 0,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');

    try {
      if (editingCourse) {
        const res = await api.put(`/admin/courses/${editingCourse._id}`, form);
        if (res.data?.success) {
          setNotice('Course track updated successfully.');
        }
      } else {
        const res = await api.post('/admin/courses', form);
        if (res.data?.success) {
          setNotice('New course track created successfully.');
        }
      }
      setModalOpen(false);
      fetchCourses();
    } catch (err) {
      setNotice(err.response?.data?.message || 'Failed to save course.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this course track?')) return;
    try {
      await api.delete(`/admin/courses/${id}`);
      setNotice('Course deleted successfully.');
      fetchCourses();
    } catch (err) {
      setNotice('Failed to delete course.');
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
              Curriculum & <span className="text-gradient-brand">Course Catalog</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              Design structured interview tracks for candidates and assign competency rubrics.
            </p>
          </div>
          <Button variant="primary" icon={Plus} onClick={openCreateModal} className="self-start sm:self-auto">
            New Course Track
          </Button>
        </div>

        {notice && (
          <div className="p-3.5 bg-lavender-soft border border-lavender/45 rounded-xl text-xs text-lavender-deep flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-lavender-deep shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* Courses Table */}
        <Card className="p-0 overflow-hidden relative z-10">
          {loading ? (
            <LoadingSpinner text="Loading courses..." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-sectionBg border-b border-cardBorder text-textMuted uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Track Title & Slug</th>
                    <th className="py-3 px-4 font-semibold">Category</th>
                    <th className="py-3 px-4 font-semibold">Difficulty</th>
                    <th className="py-3 px-4 font-semibold">Covered Skills</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cardBorder">
                  {courses.map((course) => (
                    <tr key={course._id} className="hover:bg-sectionBg/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-textMain">{course.title}</p>
                        <p className="text-[11px] text-textMuted font-mono">/{course.slug}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={course.category === 'video' ? 'lavender' : 'default'}>
                          {course.category}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={course.difficulty}>{course.difficulty}</Badge>
                      </td>
                      <td className="py-3.5 px-4 text-textMuted max-w-xs truncate">
                        {course.skills?.join(', ') || 'N/A'}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant={course.isActive ? 'active' : 'blocked'}>
                          {course.isActive ? 'Active' : 'Hidden'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={() => openEditModal(course)}
                          className="p-1.5 text-textMuted hover:text-lavender-deep hover:bg-lavender-soft rounded-lg transition-colors"
                          title="Edit course"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(course._id)}
                          className="p-1.5 text-textMuted hover:text-status-danger hover:bg-red-50 dark:bg-red-950/400/10 rounded-lg transition-colors"
                          title="Delete course"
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

        {/* Create / Edit Modal with Motion scaleIn */}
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
                    {editingCourse ? 'Edit Course Track' : 'Create New Course Track'}
                  </h3>
                  <button
                    onClick={() => setModalOpen(false)}
                    className="p-1 text-textMuted hover:text-textMain transition-colors rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSave} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-textMain mb-1">Course Title</label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => {
                        const t = e.target.value;
                        setForm({
                          ...form,
                          title: t,
                          slug: form.slug || t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
                        });
                      }}
                      placeholder="e.g. Distributed Systems Engineering"
                      className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-textMain mb-1">Slug (URL Path)</label>
                    <input
                      type="text"
                      required
                      value={form.slug}
                      onChange={(e) => setForm({ ...form, slug: e.target.value })}
                      placeholder="e.g. distributed-systems"
                      className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand"
                    />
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
                        <option value="video">video</option>
                      </select>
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

                  <div>
                    <label className="block font-semibold text-textMain mb-1">Course Description</label>
                    <textarea
                      rows={3}
                      required
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Describe what candidates learn and practice in this track..."
                      className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand resize-y"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-textMain mb-1">Covered Skills (comma-separated)</label>
                    <input
                      type="text"
                      value={form.skills}
                      onChange={(e) => setForm({ ...form, skills: e.target.value })}
                      placeholder="e.g. Microservices, Redis, Event Loops, Docker"
                      className="w-full px-3.5 py-2.5 bg-sectionBg border border-cardBorder rounded-xl text-textMain placeholder:text-textMuted/50 focus:outline-none focus:ring-2 focus:ring-brand"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      id="isActive"
                      checked={form.isActive}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                      className="w-4 h-4 text-brand bg-sectionBg border-cardBorder rounded focus:ring-brand"
                    />
                    <label htmlFor="isActive" className="font-medium text-textMain cursor-pointer select-none">
                      Publish Track (Visible to candidates in public course catalog)
                    </label>
                  </div>

                  <div className="pt-3 border-t border-cardBorder flex justify-end gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" variant="primary" size="sm" loading={saving}>
                      {editingCourse ? 'Save Changes' : 'Create Track'}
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

export default AdminCoursesPage;
