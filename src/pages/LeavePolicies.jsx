import React, { useEffect, useState } from 'react';
import api from '../utils/api';

const defaultForm = {
  name: '',
  role: '',
  annualEntitlement: 24,
  monthlyAccrual: 2,
  carryForwardLimit: 12,
  encashmentAllowed: false,
  applicableFrom: new Date().toISOString().slice(0, 10),
  isActive: true,
};

const LeavePolicies = () => {
  const [policies, setPolicies] = useState([]);
  const [formData, setFormData] = useState(defaultForm);
  const [editingId, setEditingId] = useState(null);

  const fetchPolicies = async () => {
    try {
      const res = await api.get('/leave-policies');
      setPolicies(res.data || []);
    } catch {
      setPolicies([]);
    }
  };

  useEffect(() => {
    let isMounted = true;
    api.get('/leave-policies')
      .then((res) => {
        if (isMounted) setPolicies(res.data || []);
      })
      .catch(() => {
        if (isMounted) setPolicies([]);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        role: formData.role || null,
      };
      if (editingId) {
        await api.put(`/leave-policies/${editingId}`, payload);
      } else {
        await api.post('/leave-policies', payload);
      }
      setFormData(defaultForm);
      setEditingId(null);
      fetchPolicies();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save leave policy');
    }
  };

  const startEdit = (policy) => {
    setEditingId(policy._id);
    setFormData({
      name: policy.name || '',
      role: policy.role || '',
      annualEntitlement: policy.annualEntitlement ?? 24,
      monthlyAccrual: policy.monthlyAccrual ?? 2,
      carryForwardLimit: policy.carryForwardLimit ?? 12,
      encashmentAllowed: Boolean(policy.encashmentAllowed),
      applicableFrom: policy.applicableFrom ? new Date(policy.applicableFrom).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
      isActive: Boolean(policy.isActive),
    });
  };

  const removePolicy = async (id) => {
    if (!window.confirm('Delete this leave policy?')) return;
    try {
      await api.delete(`/leave-policies/${id}`);
      fetchPolicies();
    } catch {
      alert('Failed to delete leave policy');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Leave Policies</h1>
      <form onSubmit={onSubmit} className="glass-card p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <input className="glass-input" placeholder="Policy Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
        <select className="glass-input" value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
          <option value="">All Roles</option>
          <option value="Admin">Admin</option>
          <option value="HR">HR</option>
          <option value="Manager">Manager</option>
          <option value="Employee">Employee</option>
        </select>
        <input type="date" className="glass-input" value={formData.applicableFrom} onChange={(e) => setFormData({ ...formData, applicableFrom: e.target.value })} required />
        <input type="number" className="glass-input" placeholder="Annual Entitlement" value={formData.annualEntitlement} onChange={(e) => setFormData({ ...formData, annualEntitlement: Number(e.target.value) })} min="0" />
        <input type="number" className="glass-input" placeholder="Monthly Accrual" value={formData.monthlyAccrual} onChange={(e) => setFormData({ ...formData, monthlyAccrual: Number(e.target.value) })} min="0" step="0.5" />
        <input type="number" className="glass-input" placeholder="Carry Forward Limit" value={formData.carryForwardLimit} onChange={(e) => setFormData({ ...formData, carryForwardLimit: Number(e.target.value) })} min="0" />
        <label className="text-sm text-gray-300 flex items-center gap-2">
          <input type="checkbox" checked={formData.encashmentAllowed} onChange={(e) => setFormData({ ...formData, encashmentAllowed: e.target.checked })} />
          Encashment Allowed
        </label>
        <label className="text-sm text-gray-300 flex items-center gap-2">
          <input type="checkbox" checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} />
          Active
        </label>
        <div className="flex items-center gap-2">
          <button type="submit" className="btn-primary">{editingId ? 'Update Policy' : 'Create Policy'}</button>
          {editingId && <button type="button" className="px-4 py-2 text-gray-300" onClick={() => { setEditingId(null); setFormData(defaultForm); }}>Cancel</button>}
        </div>
      </form>

      <div className="glass-card overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/10">
              <th className="px-4 py-3 text-gray-400">Name</th>
              <th className="px-4 py-3 text-gray-400">Role</th>
              <th className="px-4 py-3 text-gray-400">Entitlement</th>
              <th className="px-4 py-3 text-gray-400">Monthly</th>
              <th className="px-4 py-3 text-gray-400">Status</th>
              <th className="px-4 py-3 text-gray-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {policies.map((policy) => (
              <tr key={policy._id} className="border-b border-white/5">
                <td className="px-4 py-3 text-white">{policy.name}</td>
                <td className="px-4 py-3 text-gray-300">{policy.role || 'All'}</td>
                <td className="px-4 py-3 text-gray-300">{policy.annualEntitlement}</td>
                <td className="px-4 py-3 text-gray-300">{policy.monthlyAccrual}</td>
                <td className="px-4 py-3 text-gray-300">{policy.isActive ? 'Active' : 'Inactive'}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button className="text-blue-400" onClick={() => startEdit(policy)}>Edit</button>
                  <button className="text-rose-400" onClick={() => removePolicy(policy._id)}>Delete</button>
                </td>
              </tr>
            ))}
            {policies.length === 0 && (
              <tr>
                <td colSpan="6" className="px-4 py-6 text-center text-gray-500">No leave policies found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeavePolicies;
