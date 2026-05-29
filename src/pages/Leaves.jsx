import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Calendar, Plus, X, Check, Ban, Trash2 } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import api from '../utils/api';
import AuthContext from '../context/AuthContextObject';

const Leaves = () => {
  const { user } = useContext(AuthContext);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [leaveBalance, setLeaveBalance] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    type: 'Sick',
    startDate: '',
    endDate: '',
    reason: ''
  });

  const isAdmin = user?.role === 'Admin' || user?.role === 'HR';

  const fetchLeaves = useCallback(async () => {
    try {
      setLoading(true);
      const endpoint = isAdmin ? '/leaves/all' : '/leaves/my';
      const res = await api.get(endpoint);
      setLeaves(res.data);
    } catch {
      console.error('Failed to fetch leaves');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  const fetchLeaveBalance = useCallback(async () => {
    if (isAdmin) return;
    try {
      const res = await api.get('/leaves/balance');
      setLeaveBalance(res.data);
    } catch {
      setLeaveBalance(null);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchLeaves();
    fetchLeaveBalance();
  }, [fetchLeaves, fetchLeaveBalance]);

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    try {
      if (new Date(formData.startDate) > new Date(formData.endDate)) {
        alert('End date cannot be before start date');
        return;
      }
      await api.post('/leaves/apply', formData);
      setIsModalOpen(false);
      fetchLeaves();
      setFormData({ type: 'Sick', startDate: '', endDate: '', reason: '' });
      alert('Leave application submitted');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to apply for leave');
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/leaves/${id}/status`, { status });
      fetchLeaves();
    } catch {
      alert('Failed to update leave status');
    }
  };

  const handleDeleteLeave = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this leave request?')) return;
    try {
      await api.delete(`/leaves/${id}`);
      fetchLeaves();
      alert('Leave request cancelled');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel request');
    }
  };

  const stats = {
    total: leaves.length,
    pending: leaves.filter(l => l.status === 'Pending').length,
    approved: leaves.filter(l => l.status === 'Approved').length
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Leave Management</h1>
          <p className="text-gray-400 text-sm">
            {isAdmin ? 'Manage company-wide leave requests' : 'Apply and track your time off'}
          </p>
        </div>
        {!isAdmin && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="btn-primary flex gap-2 items-center justify-center w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 shadow-emerald-500/30"
          >
            <Plus size={16} />
            Apply Leave
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="glass-card p-6 border-l-4 border-l-blue-500">
          <p className="text-sm text-gray-400">{isAdmin ? 'Total Requests' : 'My Total Leaves'}</p>
          <p className="text-3xl font-bold text-white mt-1">{stats.total}</p>
        </div>
        <div className="glass-card p-6 border-l-4 border-l-amber-500">
          <p className="text-sm text-gray-400">Pending Approval</p>
          <p className="text-3xl font-bold text-white mt-1">{stats.pending}</p>
        </div>
        <div className="glass-card p-6 border-l-4 border-l-emerald-500">
          <p className="text-sm text-gray-400">Approved Leaves</p>
          <p className="text-3xl font-bold text-white mt-1">{stats.approved}</p>
        </div>
      </div>
      {!isAdmin && leaveBalance && (
        <div className="glass-card p-6 border-l-4 border-l-violet-500">
          <p className="text-sm text-gray-400">Leave Balance ({leaveBalance.year}) - {leaveBalance.policyName}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
            <p className="text-white">Entitlement: <span className="font-bold">{leaveBalance.entitlementDays}</span></p>
            <p className="text-white">Accrued: <span className="font-bold">{leaveBalance.accruedDays}</span></p>
            <p className="text-white">Used: <span className="font-bold">{leaveBalance.usedDays}</span></p>
            <p className="text-white">Remaining: <span className="font-bold text-violet-300">{leaveBalance.remainingDays}</span></p>
            <p className="text-white">Monthly Accrual: <span className="font-bold">{leaveBalance.monthlyAccrual}</span></p>
            <p className="text-white">Carry Forward: <span className="font-bold">{leaveBalance.carryForwardLimit}</span></p>
          </div>
        </div>
      )}

      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-400">Fetching records...</div>
        ) : (
          <>
            <div className="md:hidden p-4 space-y-3">
              {leaves.map((row) => (
                <div key={row._id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-2">
                  {isAdmin && <p className="text-white font-semibold">{row.employeeId?.name || 'Unknown'}</p>}
                  <p className="text-sm text-gray-300">{row.type}</p>
                  <p className="text-sm text-gray-400">{new Date(row.startDate).toLocaleDateString()} - {new Date(row.endDate).toLocaleDateString()}</p>
                  <p className="text-sm text-gray-300">{row.reason}</p>
                  <p className="text-sm text-gray-300">Status: {row.status}</p>
                </div>
              ))}
            </div>
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10">
                  {isAdmin && <th className="px-6 py-4 text-sm font-medium text-gray-400">Employee</th>}
                  <th className="px-6 py-4 text-sm font-medium text-gray-400">Leave Type</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-400">Duration</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-400">Reason</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-400">Status</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((row) => (
                  <tr key={row._id} className="border-b border-white/5 hover:bg-white/[0.02]">
                    {isAdmin && (
                      <td className="px-6 py-4 text-white font-medium">
                        <div className="flex flex-col">
                          <span>{row.employeeId?.name || 'Unknown'}</span>
                          <span className="text-[10px] text-gray-500">{row.employeeId?.email}</span>
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4 text-white font-medium flex gap-2 items-center">
                      <Calendar size={16} className="text-gray-400"/>
                      {row.type}
                    </td>
                    <td className="px-6 py-4 text-gray-300">
                      <div className="text-xs">
                        {new Date(row.startDate).toLocaleDateString()} - {new Date(row.endDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-400 max-w-xs truncate" title={row.reason}>
                      {row.reason}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 rounded text-xs font-semibold
                        ${row.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' : 
                          row.status === 'Rejected' ? 'bg-red-500/10 text-red-400' : 
                          'bg-amber-500/10 text-amber-400'}
                      `}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {isAdmin && row.status === 'Pending' ? (
                          <>
                            <button 
                              onClick={() => handleStatusUpdate(row._id, 'Approved')}
                              className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg hover:bg-emerald-500/20 transition-colors"
                              title="Approve"
                            >
                              <Check size={16} />
                            </button>
                            <button 
                              onClick={() => handleStatusUpdate(row._id, 'Rejected')}
                              className="p-1.5 bg-rose-500/10 text-rose-400 rounded-lg hover:bg-rose-500/20 transition-colors"
                              title="Reject"
                            >
                              <Ban size={16} />
                            </button>
                          </>
                        ) : !isAdmin && row.status === 'Pending' ? (
                          <button 
                            onClick={() => handleDeleteLeave(row._id)}
                            className="p-1.5 bg-rose-500/10 text-rose-400 rounded-lg hover:bg-rose-500/20 transition-colors"
                            title="Cancel Request"
                          >
                            <Trash2 size={16} />
                          </button>
                        ) : (
                          <div className="text-gray-600 text-[10px]">No Actions</div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {leaves.length === 0 && (
                  <tr>
                    <td colSpan={isAdmin ? "6" : "5"} className="px-6 py-8 text-center text-gray-500">
                      No leave requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
            <div className="glass-card w-full max-w-lg max-h-[90vh] overflow-y-auto flex flex-col border border-white/20 shadow-2xl">
              <form onSubmit={handleApplyLeave}>
                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                  <h2 className="text-xl font-bold text-white">Apply for Leave</h2>
                  <button type="button" onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white"><X size={20}/></button>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Leave Type</label>
                    <select 
                      className="glass-input w-full bg-[#1e293b]"
                      value={formData.type}
                      onChange={(e) => setFormData({...formData, type: e.target.value})}
                    >
                      <option value="Sick">Sick Leave</option>
                      <option value="Casual">Casual Leave</option>
                      <option value="Paid">Paid Leave</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Start Date</label>
                      <input 
                        type="date" 
                        className="glass-input w-full" 
                        required
                        value={formData.startDate}
                        onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">End Date</label>
                      <input 
                        type="date" 
                        className="glass-input w-full" 
                        required
                        value={formData.endDate}
                        onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Reason</label>
                    <textarea 
                      className="glass-input w-full min-h-[100px]" 
                      placeholder="Reason for leave..."
                      required
                      value={formData.reason}
                      onChange={(e) => setFormData({...formData, reason: e.target.value})}
                    />
                  </div>
                </div>
                <div className="p-6 border-t border-white/10 flex justify-end gap-3 bg-white/5">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-300">Cancel</button>
                  <button type="submit" className="btn-primary">Submit Application</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Leaves;
