import React, { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import AuthContext from '../context/AuthContextObject';
import { Plus, Edit2, Trash2, X, Star, CheckCircle, Clock } from 'lucide-react';

const Performance = () => {
  const { user } = useContext(AuthContext);
  const [reviews, setReviews] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    employeeId: '',
    period: '',
    goals: [],
    ratings: { communication: 3, qualityOfWork: 3, teamwork: 3, punctuality: 3 },
    overallScore: 3,
    feedback: '',
    status: 'Draft'
  });
  const [editingId, setEditingId] = useState(null);

  const isAdminOrHR = user?.role === 'Admin' || user?.role === 'HR';

  const fetchData = async () => {
    try {
      setLoading(true);
      const [reviewsRes, empRes] = await Promise.all([
        api.get('/performance'),
        isAdminOrHR ? api.get('/employees') : Promise.resolve({ data: [] })
      ]);
      setReviews(reviewsRes.data);
      setEmployees(empRes.data.filter(e => e.userId).map(e => ({ _id: e.userId._id, name: e.name })));
    } catch (err) {
      setError('Failed to load performance reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/performance/${editingId}`, formData);
      } else {
        await api.post('/performance', formData);
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await api.delete(`/performance/${id}`);
      fetchData();
    } catch (err) {
      setError('Failed to delete review');
    }
  };

  const renderStars = (score) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={14}
            className={star <= score ? "fill-primary-400 text-primary-400" : "text-gray-600"}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Star className="text-primary-400" />
            Performance Reviews
          </h1>
          <p className="text-gray-400 text-sm mt-1">Track goals, feedback, and performance appraisals.</p>
        </div>
        {isAdminOrHR && (
          <button
            onClick={() => {
              setEditingId(null);
              setFormData({
                employeeId: '',
                period: '',
                goals: [{ description: '', status: 'Pending' }],
                ratings: { communication: 3, qualityOfWork: 3, teamwork: 3, punctuality: 3 },
                overallScore: 3,
                feedback: '',
                status: 'Draft'
              });
              setShowModal(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={18} />
            <span>New Review</span>
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-10 text-gray-400">Loading reviews...</div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-10 glass-card">
          <Star className="mx-auto text-gray-500 mb-3" size={40} />
          <p className="text-gray-400">No performance reviews found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {reviews.map((review) => (
            <div key={review._id} className="glass-card p-6 flex flex-col group relative overflow-hidden">
              <div className={`absolute top-0 right-0 px-3 py-1 rounded-bl-xl text-xs font-bold uppercase tracking-wider ${
                review.status === 'Published' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
              }`}>
                {review.status}
              </div>

              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-lg font-bold text-white">{isAdminOrHR ? review.employeeId?.name : review.period}</h3>
                  <p className="text-sm text-gray-400">{isAdminOrHR ? `Period: ${review.period}` : `Reviewer: ${review.reviewerId?.name}`}</p>
                </div>
                {isAdminOrHR && (
                  <div className="flex gap-2 mt-6">
                    <button onClick={() => {
                      setEditingId(review._id);
                      setFormData({
                        employeeId: review.employeeId?._id,
                        period: review.period,
                        goals: review.goals,
                        ratings: review.ratings,
                        overallScore: review.overallScore,
                        feedback: review.feedback,
                        status: review.status
                      });
                      setShowModal(true);
                    }} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(review._id)} className="p-2 bg-white/5 hover:bg-red-500/20 rounded-lg text-gray-400 hover:text-red-400 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6 p-4 rounded-xl bg-white/5 border border-white/5">
                <div>
                  <span className="text-xs text-gray-400 block mb-1">Communication</span>
                  {renderStars(review.ratings?.communication || 0)}
                </div>
                <div>
                  <span className="text-xs text-gray-400 block mb-1">Quality of Work</span>
                  {renderStars(review.ratings?.qualityOfWork || 0)}
                </div>
                <div>
                  <span className="text-xs text-gray-400 block mb-1">Teamwork</span>
                  {renderStars(review.ratings?.teamwork || 0)}
                </div>
                <div>
                  <span className="text-xs text-gray-400 block mb-1">Punctuality</span>
                  {renderStars(review.ratings?.punctuality || 0)}
                </div>
              </div>

              <div className="mb-4 flex-1">
                <h4 className="text-sm font-bold text-white mb-2">Goals</h4>
                <div className="space-y-2">
                  {review.goals.map((goal, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-sm text-gray-300">
                      {goal.status === 'Completed' ? <CheckCircle size={16} className="text-emerald-400 mt-0.5 flex-shrink-0" /> : <Clock size={16} className="text-amber-400 mt-0.5 flex-shrink-0" />}
                      <span>{goal.description}</span>
                    </div>
                  ))}
                </div>
              </div>

              {review.feedback && (
                <div className="p-4 rounded-xl bg-primary-500/10 border border-primary-500/20 text-sm text-gray-300">
                  <span className="font-bold text-primary-400 block mb-1">Feedback:</span>
                  {review.feedback}
                </div>
              )}

              <div className="mt-4 flex items-center justify-between pt-4 border-t border-white/5">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-400">Overall Score:</span>
                  <span className="text-xl font-bold text-white bg-primary-500/20 px-3 py-1 rounded-lg border border-primary-500/30">
                    {review.overallScore}/5
                  </span>
                </div>
                <span className="text-xs text-gray-500">{new Date(review.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && isAdminOrHR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass-card w-full max-w-2xl p-6 relative my-8">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
            
            <h2 className="text-xl font-bold text-white mb-6">
              {editingId ? 'Edit Review' : 'New Performance Review'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Employee</label>
                  <select
                    value={formData.employeeId}
                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                    className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2.5 text-white outline-none"
                    required
                    disabled={!!editingId}
                  >
                    <option value="">Select Employee</option>
                    {employees.map(e => (
                      <option key={e._id} value={e._id}>{e.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Period (e.g., Q1 2026)</label>
                  <input
                    type="text"
                    value={formData.period}
                    onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                    className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2.5 text-white outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-3">Ratings (1-5)</h3>
                <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                  {Object.keys(formData.ratings).map((key) => (
                    <div key={key}>
                      <label className="block text-xs text-gray-400 mb-1 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</label>
                      <input
                        type="number"
                        min="1" max="5"
                        value={formData.ratings[key]}
                        onChange={(e) => setFormData({
                          ...formData,
                          ratings: { ...formData.ratings, [key]: Number(e.target.value) }
                        })}
                        className="w-full bg-surface border border-white/10 rounded-lg px-3 py-1.5 text-white outline-none"
                        required
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-sm font-bold text-white">Goals</h3>
                  <button
                    type="button"
                    onClick={() => setFormData({
                      ...formData,
                      goals: [...formData.goals, { description: '', status: 'Pending' }]
                    })}
                    className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1"
                  >
                    <Plus size={12} /> Add Goal
                  </button>
                </div>
                <div className="space-y-3">
                  {formData.goals.map((goal, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Goal description"
                        value={goal.description}
                        onChange={(e) => {
                          const newGoals = [...formData.goals];
                          newGoals[idx].description = e.target.value;
                          setFormData({ ...formData, goals: newGoals });
                        }}
                        className="flex-1 bg-surface border border-white/10 rounded-lg px-3 py-1.5 text-white outline-none"
                        required
                      />
                      <select
                        value={goal.status}
                        onChange={(e) => {
                          const newGoals = [...formData.goals];
                          newGoals[idx].status = e.target.value;
                          setFormData({ ...formData, goals: newGoals });
                        }}
                        className="bg-surface border border-white/10 rounded-lg px-3 py-1.5 text-white outline-none"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const newGoals = formData.goals.filter((_, i) => i !== idx);
                          setFormData({ ...formData, goals: newGoals });
                        }}
                        className="p-1.5 text-red-400 hover:bg-red-500/20 rounded-lg"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Overall Score (1-5)</label>
                  <input
                    type="number"
                    min="1" max="5" step="0.1"
                    value={formData.overallScore}
                    onChange={(e) => setFormData({ ...formData, overallScore: Number(e.target.value) })}
                    className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2.5 text-white outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2.5 text-white outline-none"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Feedback / Comments</label>
                <textarea
                  value={formData.feedback}
                  onChange={(e) => setFormData({ ...formData, feedback: e.target.value })}
                  className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2.5 text-white outline-none min-h-[100px]"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-white/10">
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
                  {editingId ? 'Update Review' : 'Create Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Performance;
