import React, { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import AuthContext from '../context/AuthContextObject';
import { Plus, Edit2, Trash2, X, AlertCircle, Info, AlertTriangle, MessageSquare } from 'lucide-react';

const Announcements = () => {
  const { user } = useContext(AuthContext);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '', priority: 'Info', isActive: true });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const isAdminOrHR = user?.role === 'Admin' || user?.role === 'HR';

  const fetchAnnouncements = async () => {
    try {
      const { data } = await api.get('/announcements');
      setAnnouncements(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch announcements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/announcements/${editingId}`, formData);
      } else {
        await api.post('/announcements', formData);
      }
      setShowModal(false);
      fetchAnnouncements();
      setFormData({ title: '', content: '', priority: 'Info', isActive: true });
      setEditingId(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return;
    try {
      await api.delete(`/announcements/${id}`);
      fetchAnnouncements();
    } catch (err) {
      setError('Failed to delete');
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'Urgent': return <AlertCircle className="text-red-500" size={20} />;
      case 'Warning': return <AlertTriangle className="text-yellow-500" size={20} />;
      default: return <Info className="text-blue-500" size={20} />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Urgent': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'Warning': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      default: return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <MessageSquare className="text-primary-400" />
            Company Announcements
          </h1>
          <p className="text-gray-400 text-sm mt-1">Stay updated with the latest company news and notices.</p>
        </div>
        {isAdminOrHR && (
          <button
            onClick={() => {
              setEditingId(null);
              setFormData({ title: '', content: '', priority: 'Info', isActive: true });
              setShowModal(true);
            }}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2 rounded-xl transition-all shadow-lg shadow-primary-500/25"
          >
            <Plus size={18} />
            <span>New Announcement</span>
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
          {error}
        </div>
      )}

      <div className="grid gap-4">
        {loading ? (
          <div className="text-center py-10 text-gray-400">Loading announcements...</div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-10 glass-card">
            <MessageSquare className="mx-auto text-gray-500 mb-3" size={40} />
            <p className="text-gray-400">No announcements found.</p>
          </div>
        ) : (
          announcements.map((announcement) => (
            <div key={announcement._id} className="glass-card p-6 relative group overflow-hidden">
              <div className={`absolute top-0 left-0 w-1 h-full ${
                announcement.priority === 'Urgent' ? 'bg-red-500' :
                announcement.priority === 'Warning' ? 'bg-yellow-500' : 'bg-blue-500'
              }`} />
              
              <div className="flex justify-between items-start mb-4 pl-2">
                <div className="flex items-center gap-3">
                  {getPriorityIcon(announcement.priority)}
                  <h3 className="text-lg font-bold text-white">{announcement.title}</h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getPriorityColor(announcement.priority)}`}>
                    {announcement.priority}
                  </span>
                </div>

                {isAdminOrHR && (
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => {
                        setEditingId(announcement._id);
                        setFormData({
                          title: announcement.title,
                          content: announcement.content,
                          priority: announcement.priority,
                          isActive: announcement.isActive
                        });
                        setShowModal(true);
                      }}
                      className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(announcement._id)}
                      className="p-1.5 bg-white/5 hover:bg-red-500/20 rounded-lg text-gray-400 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>

              <div className="pl-2 text-gray-300 text-sm whitespace-pre-wrap leading-relaxed">
                {announcement.content}
              </div>

              <div className="mt-4 pl-2 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-gray-500">
                <span>Posted by {announcement.createdBy?.name || 'Admin'}</span>
                <span>{new Date(announcement.createdAt).toLocaleString()}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {showModal && isAdminOrHR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-lg p-6 relative animate-fade-in">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
            
            <h2 className="text-xl font-bold text-white mb-6">
              {editingId ? 'Edit Announcement' : 'New Announcement'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-primary-500 outline-none"
                >
                  <option value="Info">Info</option>
                  <option value="Warning">Warning</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Content</label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2.5 text-white focus:border-primary-500 outline-none min-h-[120px] resize-y"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded border-white/10 bg-surface text-primary-500 focus:ring-primary-500/20"
                />
                <label htmlFor="isActive" className="text-sm text-gray-300">Active (visible to employees)</label>
              </div>

              <div className="flex gap-3 pt-4 border-t border-white/10 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white transition-colors shadow-lg shadow-primary-500/25"
                >
                  {editingId ? 'Update' : 'Post Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Announcements;
