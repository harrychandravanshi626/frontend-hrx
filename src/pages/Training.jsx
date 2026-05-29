import React, { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import AuthContext from '../context/AuthContextObject';
import { Plus, Edit2, Trash2, X, GraduationCap, Award, BookOpen, Clock, AlertTriangle } from 'lucide-react';

const Training = () => {
  const { user } = useContext(AuthContext);
  const [trainings, setTrainings] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    employeeId: '',
    courseName: '',
    provider: '',
    expiryDate: '',
    status: 'Enrolled',
    certificateUrl: ''
  });
  
  const [editingId, setEditingId] = useState(null);
  const isAdminOrHR = user?.role === 'Admin' || user?.role === 'HR';

  const fetchData = async () => {
    try {
      setLoading(true);
      const [trainRes, empRes] = await Promise.all([
        api.get('/training'),
        isAdminOrHR ? api.get('/employees') : Promise.resolve({ data: [] })
      ]);
      setTrainings(trainRes.data);
      setEmployees(empRes.data.filter(e => e.userId).map(e => ({ _id: e.userId._id, name: e.name })));
    } catch (err) {
      setError('Failed to fetch data');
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
        await api.put(`/training/${editingId}`, formData);
      } else {
        await api.post('/training', formData);
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError('Action failed');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/training/${id}`, { status });
      fetchData();
    } catch (err) {
      setError('Failed to update status');
    }
  };

  const deleteTraining = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    try {
      await api.delete(`/training/${id}`);
      fetchData();
    } catch (err) {
      setError('Failed to delete');
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Completed': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'In Progress': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Expired': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Completed': return <Award size={16} className="text-emerald-400" />;
      case 'In Progress': return <Clock size={16} className="text-blue-400" />;
      case 'Expired': return <AlertTriangle size={16} className="text-red-400" />;
      default: return <BookOpen size={16} className="text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <GraduationCap className="text-primary-400" />
            Training & Certifications
          </h1>
          <p className="text-gray-400 text-sm mt-1">Track employee learning and certification expiries.</p>
        </div>
        {isAdminOrHR && (
          <button
            onClick={() => {
              setEditingId(null);
              setFormData({ employeeId: '', courseName: '', provider: '', expiryDate: '', status: 'Enrolled', certificateUrl: '' });
              setShowModal(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={18} />
            <span>Assign Training</span>
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-10 text-gray-400">Loading records...</div>
      ) : trainings.length === 0 ? (
        <div className="text-center py-10 glass-card">
          <GraduationCap className="mx-auto text-gray-500 mb-3" size={40} />
          <p className="text-gray-400">No training records found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trainings.map(training => (
            <div key={training._id} className="glass-card p-6 flex flex-col relative group">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-white/5 border border-white/10`}>
                    {getStatusIcon(training.status)}
                  </div>
                  <div>
                    <h3 className="font-bold text-white leading-tight">{training.courseName}</h3>
                    <p className="text-xs text-gray-400 mt-1">{training.provider || 'Internal'}</p>
                  </div>
                </div>
                {isAdminOrHR && (
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => {
                      setEditingId(training._id);
                      setFormData({
                        employeeId: training.employeeId?._id,
                        courseName: training.courseName,
                        provider: training.provider || '',
                        expiryDate: training.expiryDate ? training.expiryDate.split('T')[0] : '',
                        status: training.status,
                        certificateUrl: training.certificateUrl || ''
                      });
                      setShowModal(true);
                    }} className="text-gray-400 hover:text-white"><Edit2 size={14}/></button>
                    <button onClick={() => deleteTraining(training._id)} className="text-gray-400 hover:text-red-400"><Trash2 size={14}/></button>
                  </div>
                )}
              </div>

              <div className="space-y-3 flex-1 mb-4">
                {isAdminOrHR && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Employee:</span>
                    <span className="text-gray-300 font-medium">{training.employeeId?.name}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm items-center">
                  <span className="text-gray-500">Status:</span>
                  <select
                    value={training.status}
                    onChange={(e) => updateStatus(training._id, e.target.value)}
                    className={`text-xs font-bold px-2 py-1 rounded border uppercase tracking-wider outline-none appearance-none cursor-pointer ${getStatusColor(training.status)}`}
                  >
                    <option value="Enrolled">Enrolled</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Expired">Expired</option>
                  </select>
                </div>
                {training.completionDate && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Completed:</span>
                    <span className="text-emerald-400">{new Date(training.completionDate).toLocaleDateString()}</span>
                  </div>
                )}
                {training.expiryDate && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Expires:</span>
                    <span className={`font-medium ${new Date(training.expiryDate) < new Date() ? 'text-red-400' : 'text-amber-400'}`}>
                      {new Date(training.expiryDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>

              {training.certificateUrl && (
                <a href={training.certificateUrl} target="_blank" rel="noreferrer" className="btn-secondary py-2 flex items-center justify-center gap-2 mt-auto text-sm">
                  <Award size={16} /> View Certificate
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && isAdminOrHR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md p-6 relative">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold text-white mb-6">{editingId ? 'Edit Record' : 'Assign Training'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-300 mb-1">Employee</label>
                <select value={formData.employeeId} onChange={e => setFormData({...formData, employeeId: e.target.value})} className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2 text-white outline-none" required disabled={!!editingId}>
                  <option value="">Select Employee...</option>
                  {employees.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Course / Certification Name</label>
                <input type="text" value={formData.courseName} onChange={e => setFormData({...formData, courseName: e.target.value})} className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2 text-white outline-none" required />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Provider / Platform</label>
                <input type="text" value={formData.provider} onChange={e => setFormData({...formData, provider: e.target.value})} className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2 text-white outline-none" placeholder="e.g., Coursera, AWS" />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Expiry Date (Optional)</label>
                <input type="date" value={formData.expiryDate} onChange={e => setFormData({...formData, expiryDate: e.target.value})} className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2 text-white outline-none" />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white transition-colors">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Training;
