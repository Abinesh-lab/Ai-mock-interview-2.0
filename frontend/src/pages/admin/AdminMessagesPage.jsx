import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import Sidebar from '../../components/common/Sidebar';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Trash2, Mail, CheckCircle2 } from 'lucide-react';

const AdminMessagesPage = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/messages');
      if (res.data?.success) {
        setMessages(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to load contact inquiries:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this inquiry?')) return;
    try {
      await api.delete(`/admin/messages/${id}`);
      setNotice('Message removed.');
      fetchMessages();
    } catch (err) {
      setNotice('Failed to delete message.');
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
              Public <span className="text-gradient-brand">Inquiries & Messages</span>
            </h1>
            <p className="text-xs sm:text-sm text-textMuted mt-1">
              Submissions received from the public candidate and enterprise contact portal.
            </p>
          </div>
          <Badge variant="lavender" size="lg" className="self-start sm:self-auto">
            {messages.length} Total Messages
          </Badge>
        </div>

        {notice && (
          <div className="p-3.5 bg-lavender-soft border border-lavender/45 rounded-xl text-xs text-lavender-deep flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-lavender-deep shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        <Card className="p-0 overflow-hidden relative z-10">
          {loading ? (
            <LoadingSpinner text="Loading messages..." />
          ) : messages.length === 0 ? (
            <div className="text-center py-12 text-xs text-textMuted">No contact messages received yet.</div>
          ) : (
            <div className="divide-y divide-cardBorder">
              {messages.map((m) => (
                <div key={m._id} className="p-5 hover:bg-sectionBg/70 transition-colors flex items-start justify-between gap-4">
                  <div className="space-y-2.5 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-bold text-sm text-textMain">{m.name}</span>
                      <a href={`mailto:${m.email}`} className="text-xs text-lavender-deep hover:underline flex items-center gap-1 font-medium">
                        <Mail className="w-3.5 h-3.5 text-lavender-deep" /> {m.email}
                      </a>
                      <span className="text-[11px] text-textMuted">
                        {new Date(m.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-textMuted leading-relaxed whitespace-pre-wrap bg-sectionBg p-3.5 rounded-xl border border-cardBorder">
                      {m.message}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(m._id)}
                    className="p-2 text-textMuted hover:text-status-danger hover:bg-red-50 dark:bg-red-950/400/10 rounded-lg transition-colors"
                    title="Delete message"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </main>
    </div>
  );
};

export default AdminMessagesPage;
