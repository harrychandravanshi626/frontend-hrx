import React, { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import AuthContext from '../context/AuthContextObject';
import { Plus, Edit2, Trash2, X, Briefcase, MapPin, Users, UserPlus } from 'lucide-react';

const Recruitment = () => {
  const { user } = useContext(AuthContext);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showJobModal, setShowJobModal] = useState(false);
  const [showApplicantModal, setShowApplicantModal] = useState(false);
  const [error, setError] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);

  const [jobFormData, setJobFormData] = useState({
    title: '',
    department: '',
    location: '',
    type: 'Full-time',
    description: '',
    requirements: '',
    status: 'Open'
  });
  
  const [applicantFormData, setApplicantFormData] = useState({
    name: '',
    email: '',
    phone: '',
    resumeUrl: ''
  });

  const [editingJobId, setEditingJobId] = useState(null);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/recruitment');
      setJobs(res.data);
    } catch (err) {
      setError('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingJobId) {
        await api.put(`/recruitment/${editingJobId}`, jobFormData);
      } else {
        await api.post('/recruitment', jobFormData);
      }
      setShowJobModal(false);
      fetchJobs();
    } catch (err) {
      setError('Action failed');
    }
  };

  const handleApplicantSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/recruitment/${selectedJob._id}/applicants`, applicantFormData);
      setShowApplicantModal(false);
      setApplicantFormData({ name: '', email: '', phone: '', resumeUrl: '' });
      fetchJobs();
    } catch (err) {
      setError('Failed to add applicant');
    }
  };

  const handleApplicantStatusChange = async (jobId, applicantId, status) => {
    try {
      await api.put(`/recruitment/${jobId}/applicants/${applicantId}`, { status });
      fetchJobs();
    } catch (err) {
      setError('Failed to update applicant status');
    }
  };

  const deleteJob = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job posting?')) return;
    try {
      await api.delete(`/recruitment/${id}`);
      fetchJobs();
    } catch (err) {
      setError('Failed to delete');
    }
  };

  if (user?.role !== 'Admin' && user?.role !== 'HR') {
    return <div className="p-8 text-center text-red-400">Access Denied. You do not have permission to view this module.</div>;
  }

  const statusColors = {
    'Applied': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    'Interview': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    'Offer': 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    'Hired': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    'Rejected': 'bg-red-500/10 text-red-400 border-red-500/20',
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Briefcase className="text-primary-400" />
            Recruitment Tracker
          </h1>
          <p className="text-gray-400 text-sm mt-1">Manage job postings and applicant pipelines.</p>
        </div>
        <button
          onClick={() => {
            setEditingJobId(null);
            setJobFormData({
              title: '', department: '', location: '', type: 'Full-time',
              description: '', requirements: '', status: 'Open'
            });
            setShowJobModal(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={18} />
          <span>New Job Posting</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-10 text-gray-400">Loading recruitment data...</div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-10 glass-card">
          <Briefcase className="mx-auto text-gray-500 mb-3" size={40} />
          <p className="text-gray-400">No job postings found.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {jobs.map((job) => (
            <div key={job._id} className="glass-card p-6 overflow-hidden relative">
              <div className={`absolute top-0 right-0 px-3 py-1 rounded-bl-xl text-xs font-bold uppercase tracking-wider ${
                job.status === 'Open' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-500/20 text-gray-400'
              }`}>
                {job.status}
              </div>

              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">{job.title}</h3>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                    <span className="flex items-center gap-1"><Briefcase size={14}/> {job.department}</span>
                    <span className="flex items-center gap-1"><MapPin size={14}/> {job.location}</span>
                    <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-xs">{job.type}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => {
                    setEditingJobId(job._id);
                    setJobFormData(job);
                    setShowJobModal(true);
                  }} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => deleteJob(job._id)} className="p-2 bg-white/5 hover:bg-red-500/20 rounded-lg text-gray-400 hover:text-red-400 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Applicants Section */}
              <div className="mt-8">
                <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/10">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Users size={16} className="text-primary-400"/>
                    Applicants ({job.applicants?.length || 0})
                  </h4>
                  {job.status === 'Open' && (
                    <button
                      onClick={() => {
                        setSelectedJob(job);
                        setShowApplicantModal(true);
                      }}
                      className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1 bg-primary-500/10 px-2 py-1 rounded-lg"
                    >
                      <UserPlus size={14} /> Add Applicant
                    </button>
                  )}
                </div>

                {job.applicants?.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">No applicants yet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {job.applicants.map(applicant => (
                      <div key={applicant._id} className="p-4 rounded-xl bg-white/5 border border-white/5 relative group">
                        <div className="flex justify-between items-start mb-2">
                          <h5 className="font-bold text-white text-sm">{applicant.name}</h5>
                          <select
                            value={applicant.status}
                            onChange={(e) => handleApplicantStatusChange(job._id, applicant._id, e.target.value)}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider outline-none appearance-none cursor-pointer ${statusColors[applicant.status]}`}
                          >
                            <option value="Applied">Applied</option>
                            <option value="Interview">Interview</option>
                            <option value="Offer">Offer</option>
                            <option value="Hired">Hired</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </div>
                        <p className="text-xs text-gray-400 mb-1">{applicant.email}</p>
                        {applicant.phone && <p className="text-xs text-gray-500 mb-3">{applicant.phone}</p>}
                        {applicant.resumeUrl && (
                          <a href={applicant.resumeUrl} target="_blank" rel="noreferrer" className="text-xs text-primary-400 hover:underline">
                            View Resume
                          </a>
                        )}
                        <p className="text-[10px] text-gray-600 mt-3 border-t border-white/5 pt-2">Applied: {new Date(applicant.appliedAt).toLocaleDateString()}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Job Modal */}
      {showJobModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass-card w-full max-w-2xl p-6 relative my-8">
            <button onClick={() => setShowJobModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold text-white mb-6">{editingJobId ? 'Edit Job Posting' : 'New Job Posting'}</h2>
            <form onSubmit={handleJobSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Job Title</label>
                  <input type="text" value={jobFormData.title} onChange={e => setJobFormData({...jobFormData, title: e.target.value})} className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2 text-white outline-none" required />
                </div>
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Department</label>
                  <input type="text" value={jobFormData.department} onChange={e => setJobFormData({...jobFormData, department: e.target.value})} className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2 text-white outline-none" required />
                </div>
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Location</label>
                  <input type="text" value={jobFormData.location} onChange={e => setJobFormData({...jobFormData, location: e.target.value})} className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2 text-white outline-none" required />
                </div>
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Employment Type</label>
                  <select value={jobFormData.type} onChange={e => setJobFormData({...jobFormData, type: e.target.value})} className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2 text-white outline-none">
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Description</label>
                <textarea value={jobFormData.description} onChange={e => setJobFormData({...jobFormData, description: e.target.value})} className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2 text-white outline-none min-h-[100px]" required />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Requirements</label>
                <textarea value={jobFormData.requirements} onChange={e => setJobFormData({...jobFormData, requirements: e.target.value})} className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2 text-white outline-none min-h-[100px]" />
              </div>
              <div className="w-1/2">
                <label className="block text-sm text-gray-300 mb-1">Status</label>
                <select value={jobFormData.status} onChange={e => setJobFormData({...jobFormData, status: e.target.value})} className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2 text-white outline-none">
                  <option value="Open">Open</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowJobModal(false)} className="flex-1 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white transition-colors">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Applicant Modal */}
      {showApplicantModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md p-6 relative">
            <button onClick={() => setShowApplicantModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold text-white mb-2">Add Applicant</h2>
            <p className="text-sm text-gray-400 mb-6">For: {selectedJob?.title}</p>
            <form onSubmit={handleApplicantSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-300 mb-1">Name</label>
                <input type="text" value={applicantFormData.name} onChange={e => setApplicantFormData({...applicantFormData, name: e.target.value})} className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2 text-white outline-none" required />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Email</label>
                <input type="email" value={applicantFormData.email} onChange={e => setApplicantFormData({...applicantFormData, email: e.target.value})} className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2 text-white outline-none" required />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Phone</label>
                <input type="text" value={applicantFormData.phone} onChange={e => setApplicantFormData({...applicantFormData, phone: e.target.value})} className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2 text-white outline-none" />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-1">Resume Link</label>
                <input type="text" value={applicantFormData.resumeUrl} onChange={e => setApplicantFormData({...applicantFormData, resumeUrl: e.target.value})} className="w-full bg-surface border border-white/10 rounded-xl px-4 py-2 text-white outline-none" placeholder="https://" />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowApplicantModal(false)} className="flex-1 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-white transition-colors">Add</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Recruitment;
