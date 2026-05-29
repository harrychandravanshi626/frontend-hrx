import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Plus, Search, MoreVertical, X, User } from 'lucide-react';
import api from '../utils/api';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    email: '',
    department: '',
    designation: '',
    salary: '',
  });

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/employees');
      setEmployees(res.data);
    } catch {
      console.error('Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/employees', newEmployee);
      const createdEmployee = res.data?.employee || res.data;
      setEmployees([...employees, createdEmployee]);
      setIsModalOpen(false);
      setNewEmployee({ name: '', email: '', department: '', designation: '', salary: '' });

      if (res.data?.generatedCredentials) {
        const creds = res.data.generatedCredentials;
        alert(`Employee added.\nLogin Email: ${creds.email}\nTemporary Password: ${creds.tempPassword}`);
      }
    } catch {
      alert('Failed to add employee');
    }
  };

  const handleEditEmployee = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put(`/employees/${editingEmployee._id}`, {
        status: editingEmployee.status,
        role: editingEmployee.role,
        department: editingEmployee.department,
        designation: editingEmployee.designation,
        salary: editingEmployee.salary
      });
      const updated = res.data;
      setEmployees(employees.map(emp => emp._id === updated._id ? updated : emp));
      setIsEditModalOpen(false);
      setEditingEmployee(null);
    } catch {
      alert('Failed to update employee');
    }
  };

  const departments = React.useMemo(
    () => ['All', ...Array.from(new Set(employees.map((emp) => emp.department).filter(Boolean)))],
    [employees]
  );
  const statuses = React.useMemo(
    () => ['All', ...Array.from(new Set(employees.map((emp) => emp.status || 'Active').filter(Boolean)))],
    [employees]
  );
  const roles = React.useMemo(
    () => ['All', ...Array.from(new Set(employees.map((emp) => emp.userId?.role || 'Employee').filter(Boolean)))],
    [employees]
  );

  const filteredEmployees = employees.filter(emp => {
    const name = emp.userId?.name || emp.name || '';
    const dept = emp.department || '';
    const status = emp.status || 'Active';
    const role = emp.userId?.role || 'Employee';
    const searchMatch = name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.toLowerCase().includes(searchTerm.toLowerCase());
    const deptMatch = departmentFilter === 'All' || dept === departmentFilter;
    const statusMatch = statusFilter === 'All' || status === statusFilter;
    const roleMatch = roleFilter === 'All' || role === roleFilter;
    return searchMatch && deptMatch && statusMatch && roleMatch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Employees Directory</h1>
          <p className="text-gray-400 text-sm">Manage your workforce (Real-time DB)</p>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <Plus size={18} />
          <span>Add Employee</span>
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-white/10 flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-500" />
            <input 
              type="text"
              placeholder="Search employees..."
              className="glass-input w-full pl-10 bg-transparent border-white/10 focus:border-primary-500/50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full md:w-auto">
            <select
              className="glass-input bg-[#1e293b]"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              {departments.map((dept) => <option key={dept} value={dept}>{dept}</option>)}
            </select>
            <select
              className="glass-input bg-[#1e293b]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
            <select
              className="glass-input bg-[#1e293b]"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              {roles.map((role) => <option key={role} value={role}>{role}</option>)}
            </select>
          </div>
        </div>

        <div className="md:hidden p-4 space-y-3">
          {loading ? (
            <div className="p-6 text-center text-gray-400">Loading employees from MongoDB...</div>
          ) : filteredEmployees.length === 0 ? (
            <div className="p-6 text-center text-gray-500">No employees found in the database.</div>
          ) : (
            filteredEmployees.map((emp) => {
              const empName = emp.userId?.name || emp.name;
              return (
                <div key={emp._id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-2">
                  <p className="text-white font-semibold">{empName}</p>
                  <p className="text-xs text-gray-400">{emp.userId?.email || emp.email}</p>
                  <p className="text-sm text-gray-300">{emp.department} • {emp.designation}</p>
                  <p className="text-sm text-gray-300">Salary: ₹ {emp.salary?.toLocaleString('en-IN')}</p>
                </div>
              );
            })
          )}
        </div>

        <div className="hidden md:block overflow-x-auto">
          {loading ? (
            <div className="p-10 text-center text-gray-400">Loading employees from MongoDB...</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10">
                  <th className="px-6 py-4 text-sm tracking-wider text-gray-400 font-medium">Employee</th>
                  <th className="px-6 py-4 text-sm tracking-wider text-gray-400 font-medium">Department</th>
                  <th className="px-6 py-4 text-sm tracking-wider text-gray-400 font-medium">Designation</th>
                  <th className="px-6 py-4 text-sm tracking-wider text-gray-400 font-medium">Salary</th>
                  <th className="px-6 py-4 text-sm tracking-wider text-gray-400 font-medium">Status</th>
                  <th className="px-6 py-4 text-sm tracking-wider text-gray-400 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((emp) => {
                  const empName = emp.userId?.name || emp.name;
                  return (
                    <tr key={emp._id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary-400 to-secondary-500 flex items-center justify-center text-sm font-bold text-white">
                            {empName?.charAt(0)}
                          </div>
                          <div>
                            <span className="font-medium text-white block">{empName}</span>
                            <span className="text-[10px] text-gray-500">{emp.userId?.email || emp.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-300">{emp.department}</td>
                      <td className="px-6 py-4 text-gray-300">{emp.designation}</td>
                      <td className="px-6 py-4 text-gray-300 font-medium">
                        ₹ {emp.salary?.toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border
                          ${emp.status === 'Active' || !emp.status ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}
                        `}>
                          {emp.status || 'Active'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => {
                            setEditingEmployee({
                              _id: emp._id,
                              name: empName,
                              email: emp.userId?.email || emp.email,
                              department: emp.department,
                              designation: emp.designation,
                              salary: emp.salary,
                              status: emp.status || 'Active',
                              role: emp.userId?.role || 'Employee'
                            });
                            setIsEditModalOpen(true);
                          }}
                          className="text-gray-400 hover:text-white transition-colors p-1"
                        >
                          <MoreVertical size={18} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
                {filteredEmployees.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                      No employees found in the database.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add Employee Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
            <div className="glass-card w-full max-w-lg overflow-hidden flex flex-col border border-white/20 shadow-2xl">
              <form onSubmit={handleAddEmployee}>
                <div className="p-6 border-b border-white/10 flex flex-col items-center gap-4 bg-white/5 relative">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="absolute right-6 top-6 text-gray-400 hover:text-white transition-colors"
                  >
                    <X size={20} />
                  </button>
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-lg shadow-primary-500/30">
                    <User size={40} className="text-white" />
                  </div>
                  <div className="text-center">
                    <h2 className="text-2xl font-bold text-white">Add New Employee</h2>
                    <p className="text-sm text-gray-400">Onboard a member to MongoDB</p>
                  </div>
                </div>
                
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Full Name</label>
                    <input 
                      type="text" 
                      className="glass-input w-full" 
                      placeholder="e.g. Vikram Sharma" 
                      required
                      value={newEmployee.name}
                      onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Department</label>
                      <input 
                        type="text" 
                        className="glass-input w-full" 
                        placeholder="e.g. Engineering" 
                        required
                        value={newEmployee.department}
                        onChange={(e) => setNewEmployee({...newEmployee, department: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Designation</label>
                      <input 
                        type="text" 
                        className="glass-input w-full" 
                        placeholder="e.g. Developer" 
                        required
                        value={newEmployee.designation}
                        onChange={(e) => setNewEmployee({...newEmployee, designation: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
                      <input 
                        type="email" 
                        className="glass-input w-full" 
                        placeholder="john@example.com" 
                        required
                        value={newEmployee.email}
                        onChange={(e) => setNewEmployee({...newEmployee, email: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Salary (₹)</label>
                      <input 
                        type="number" 
                        className="glass-input w-full" 
                        placeholder="e.g. 50000" 
                        required
                        value={newEmployee.salary}
                        onChange={(e) => setNewEmployee({...newEmployee, salary: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                <div className="p-6 border-t border-white/10 flex justify-end gap-3 bg-white/5">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-lg text-gray-300 hover:bg-white/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="btn-primary"
                  >
                    Save to MongoDB
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {isEditModalOpen && editingEmployee && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
            <div className="glass-card w-full max-w-lg overflow-hidden flex flex-col border border-white/20 shadow-2xl">
              <form onSubmit={handleEditEmployee}>
                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5 relative">
                  <h2 className="text-xl font-bold text-white">Edit Employee: {editingEmployee.name}</h2>
                  <button 
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
                
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Status</label>
                      <select 
                        className="glass-input w-full bg-[#1e293b]"
                        value={editingEmployee.status}
                        onChange={(e) => setEditingEmployee({...editingEmployee, status: e.target.value})}
                      >
                        <option value="Active">Active</option>
                        <option value="Fired">Fired</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Resigned">Resigned</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Role</label>
                      <select 
                        className="glass-input w-full bg-[#1e293b]"
                        value={editingEmployee.role}
                        onChange={(e) => setEditingEmployee({...editingEmployee, role: e.target.value})}
                      >
                        <option value="Employee">Employee</option>
                        <option value="HR">HR</option>
                        <option value="Manager">Manager</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Department</label>
                      <input 
                        type="text" 
                        className="glass-input w-full" 
                        required
                        value={editingEmployee.department}
                        onChange={(e) => setEditingEmployee({...editingEmployee, department: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Designation</label>
                      <input 
                        type="text" 
                        className="glass-input w-full" 
                        required
                        value={editingEmployee.designation}
                        onChange={(e) => setEditingEmployee({...editingEmployee, designation: e.target.value})}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Salary (₹)</label>
                    <input 
                      type="number" 
                      className="glass-input w-full" 
                      required
                      value={editingEmployee.salary}
                      onChange={(e) => setEditingEmployee({...editingEmployee, salary: e.target.value})}
                    />
                  </div>
                </div>

                <div className="p-6 border-t border-white/10 flex justify-end gap-3 bg-white/5">
                  <button 
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="px-4 py-2 rounded-lg text-gray-300 hover:bg-white/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="btn-primary"
                  >
                    Update Employee
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Employees;
