import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Download, FileText, Mail, Plus, X, Trash2 } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import api from '../utils/api';
import AuthContext from '../context/AuthContextObject';

const Payroll = () => {
  const { user } = useContext(AuthContext);
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [formData, setFormData] = useState({
    employeeId: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    baseSalary: '',
    bonus: '',
    deductions: ''
  });

  const isAdmin = user?.role === 'Admin' || user?.role === 'HR';
  const isDebugProfile = (name = '', email = '') =>
    /debug|tester|teater|test|dummy|sample|qa|trial|temp/i.test(String(name)) ||
    /debug|tester|teater|test|dummy|sample|qa|trial|temp/i.test(String(email));

  const fetchPayroll = useCallback(async () => {
    try {
      setLoading(true);
      const endpoint = isAdmin ? '/payroll/all' : '/payroll/my';
      const res = await api.get(endpoint);
      setPayrolls(res.data);
    } catch {
      console.error('Failed to fetch payroll');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  const fetchEmployees = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [empRes, userRes] = await Promise.all([
        api.get('/employees'),
        api.get('/auth/users-lite')
      ]);
      setEmployees(empRes.data || []);
      setAllUsers(userRes.data || []);
    } catch {
      console.error('Failed to fetch employees');
    }
  }, [isAdmin]);

  const payrollCandidates = React.useMemo(() => {
    const map = new Map();

    allUsers.forEach((u) => {
      if (isDebugProfile(u.name, u.email)) return;
      map.set(String(u._id), {
        id: String(u._id),
        name: u.name,
        email: u.email,
      });
    });

    employees.forEach((emp) => {
      const userObj = emp.userId && typeof emp.userId === 'object' ? emp.userId : null;
      const id = userObj?._id ? String(userObj._id) : null;
      if (!id) return;
      if (isDebugProfile(userObj?.name || emp.name, userObj?.email || emp.email)) return;
      map.set(id, {
        id,
        name: userObj.name || emp.name || 'Unknown',
        email: userObj.email || emp.email || '',
      });
    });

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [allUsers, employees]);

  useEffect(() => {
    fetchPayroll();
    if (isAdmin) fetchEmployees();
  }, [isAdmin, fetchEmployees, fetchPayroll]);

  const handleGeneratePayroll = async (e) => {
    e.preventDefault();
    try {
      await api.post('/payroll/generate', formData);
      setIsModalOpen(false);
      fetchPayroll();
      setFormData({
        employeeId: '',
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        baseSalary: '',
        bonus: '',
        deductions: ''
      });
      alert('Payroll generated successfully');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate payroll');
    }
  };

  const handleDeletePayroll = async (id) => {
    if (!window.confirm('Are you sure you want to delete this payroll record?')) return;
    try {
      await api.delete(`/payroll/${id}`);
      fetchPayroll();
    } catch {
      alert('Failed to delete payroll record');
    }
  };

  const handleMarkAsPaid = async (id) => {
    if (!window.confirm('Mark this payroll record as paid?')) return;
    try {
      await api.patch(`/payroll/${id}/mark-paid`);
      fetchPayroll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to mark payroll as paid');
    }
  };

  const handleDownload = async (payroll) => {
    try {
      const res = await api.get(`/payroll/${payroll._id}/payslip`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `payslip-${payroll.month}-${payroll.year}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to download payslip');
    }
  };

  const handleSendPayslip = async (id) => {
    try {
      await api.post(`/payroll/${id}/send-payslip`);
      alert('Payslip emailed successfully');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to email payslip');
    }
  };

  const handleExportCsv = () => {
    if (!payrolls.length) {
      alert('No payroll records available to export');
      return;
    }
    const headers = ['Employee Name', 'Employee Email', 'Month', 'Year', 'Base Salary', 'Bonus', 'Deductions', 'Net Salary', 'Status'];
    const rows = payrolls.map((row) => [
      row.employeeId?.name || user.name || '',
      row.employeeId?.email || user.email || '',
      row.month,
      row.year,
      row.baseSalary || 0,
      row.bonus || 0,
      row.deductions || 0,
      row.netSalary || 0,
      row.status || '',
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `payroll-export-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Payroll & Payslips</h1>
          <p className="text-gray-400 text-sm">
            {isAdmin ? 'Manage all employee payrolls' : 'View and download your monthly salary slips'}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <button
            onClick={handleExportCsv}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white flex gap-2 items-center justify-center"
          >
            <Download size={16} />
            Export CSV
          </button>
          {isAdmin && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="btn-primary flex gap-2 items-center justify-center w-full sm:w-auto"
            >
              <Plus size={16} />
              Generate Payroll
            </button>
          )}
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-400">Loading payroll data...</div>
        ) : (
          <>
            <div className="md:hidden p-4 space-y-3">
              {payrolls.map((row) => (
                <div key={row._id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-2">
                  {isAdmin && <p className="text-white font-semibold">{row.employeeId?.name || 'Unknown'}</p>}
                  <p className="text-sm text-gray-300">Period: {row.month}/{row.year}</p>
                  <p className="text-sm text-gray-300">Net: ₹ {row.netSalary?.toLocaleString('en-IN')}</p>
                  <p className="text-sm text-gray-300">Status: {row.status}</p>
                  <div className="flex gap-2 pt-1">
                    <button onClick={() => handleDownload(row)} className="text-primary-400 text-xs">Download</button>
                    {isAdmin && (
                      <button onClick={() => handleSendPayslip(row._id)} className="text-blue-400 text-xs">Email Payslip</button>
                    )}
                    {isAdmin && row.status !== 'Paid' && (
                      <button onClick={() => handleMarkAsPaid(row._id)} className="text-emerald-400 text-xs">Mark Paid</button>
                    )}
                    {isAdmin && <button onClick={() => handleDeletePayroll(row._id)} className="text-rose-400 text-xs">Delete</button>}
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10">
                  {isAdmin && <th className="px-6 py-4 text-sm font-medium text-gray-400">Employee</th>}
                  <th className="px-6 py-4 text-sm font-medium text-gray-400">Month / Year</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-400">Base Salary</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-400">Bonus</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-400">Deductions</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-400 text-emerald-400">Net Salary</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-400">Status</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {payrolls.map((row) => (
                  <tr key={row._id} className="border-b border-white/5 hover:bg-white/[0.02]">
                    {isAdmin && (
                      <td className="px-6 py-4 text-white font-medium">
                        <div className="flex flex-col">
                          <span>{row.employeeId?.name || 'Unknown'}</span>
                          <span className="text-xs text-gray-500">{row.employeeId?.email}</span>
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4 text-white font-medium flex gap-2 items-center">
                      <FileText size={16} className="text-gray-400"/>
                      {row.month}/{row.year}
                    </td>
                    <td className="px-6 py-4 text-gray-300">₹ {row.baseSalary?.toLocaleString('en-IN')}</td>
                    <td className="px-6 py-4 text-emerald-400">+ ₹ {row.bonus?.toLocaleString('en-IN')}</td>
                    <td className="px-6 py-4 text-rose-400">- ₹ {row.deductions?.toLocaleString('en-IN')}</td>
                    <td className="px-6 py-4 text-emerald-400 font-bold">₹ {row.netSalary?.toLocaleString('en-IN')}</td>
                    <td className="px-6 py-4">
                      <span className="bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded text-xs font-semibold">
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleDownload(row)}
                          className="text-primary-400 hover:text-white transition-colors p-2 bg-primary-500/10 rounded-lg"
                          title="Download Payslip"
                        >
                          <Download size={16} />
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => handleSendPayslip(row._id)}
                            className="text-blue-400 hover:text-white transition-colors p-2 bg-blue-500/10 rounded-lg"
                            title="Email Payslip"
                          >
                            <Mail size={16} />
                          </button>
                        )}
                        {isAdmin && (
                          row.status !== 'Paid' && (
                            <button
                              onClick={() => handleMarkAsPaid(row._id)}
                              className="text-emerald-400 hover:text-white transition-colors p-2 bg-emerald-500/10 rounded-lg"
                              title="Mark as Paid"
                            >
                              Paid
                            </button>
                          )
                        )}
                        {isAdmin && (
                          <button 
                            onClick={() => handleDeletePayroll(row._id)}
                            className="text-rose-400 hover:text-white transition-colors p-2 bg-rose-500/10 rounded-lg"
                            title="Delete Record"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {payrolls.length === 0 && (
                  <tr>
                    <td colSpan={isAdmin ? "8" : "7"} className="px-6 py-8 text-center text-gray-500">
                      No payroll records found in the system.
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
              <form onSubmit={handleGeneratePayroll}>
                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                  <h2 className="text-xl font-bold text-white">Generate Monthly Salary</h2>
                  <button type="button" onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white"><X size={20}/></button>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Select Employee</label>
                    <select 
                      className="glass-input w-full bg-[#1e293b]"
                      required
                      value={formData.employeeId}
                      onChange={(e) => setFormData({...formData, employeeId: e.target.value})}
                    >
                      <option value="">Choose Employee...</option>
                      {payrollCandidates.map((candidate) => (
                        <option key={candidate.id} value={candidate.id}>
                          {candidate.name} ({candidate.email})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Month (1-12)</label>
                      <input 
                        type="number" min="1" max="12" className="glass-input w-full" 
                        required
                        value={formData.month}
                        onChange={(e) => setFormData({...formData, month: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Year</label>
                      <input 
                        type="number" className="glass-input w-full" 
                        required
                        value={formData.year}
                        onChange={(e) => setFormData({...formData, year: e.target.value})}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Base Salary (₹)</label>
                    <input 
                      type="number" className="glass-input w-full" 
                      required
                      value={formData.baseSalary}
                      onChange={(e) => setFormData({...formData, baseSalary: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Bonus (₹)</label>
                      <input 
                        type="number" className="glass-input w-full" 
                        value={formData.bonus}
                        onChange={(e) => setFormData({...formData, bonus: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">Deductions (₹)</label>
                      <input 
                        type="number" className="glass-input w-full" 
                        value={formData.deductions}
                        onChange={(e) => setFormData({...formData, deductions: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
                <div className="p-6 border-t border-white/10 flex justify-end gap-3 bg-white/5">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-300">Cancel</button>
                  <button type="submit" className="btn-primary">Generate & Save</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Payroll;
