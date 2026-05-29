import React, { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import AuthContext from '../context/AuthContextObject';
import { CheckSquare, Square, Trash2, ShieldCheck, Monitor, GraduationCap, FileText, UserPlus, Zap } from 'lucide-react';

const Onboarding = () => {
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [error, setError] = useState('');
  
  const isAdminOrHR = user?.role === 'Admin' || user?.role === 'HR';

  const fetchData = async () => {
    try {
      setLoading(true);
      const url = isAdminOrHR && selectedEmployeeId 
        ? `/onboarding?employeeId=${selectedEmployeeId}` 
        : '/onboarding';
        
      const res = await api.get(url);
      setTasks(res.data);
      
      if (isAdminOrHR && employees.length === 0) {
        const empRes = await api.get('/employees');
        setEmployees(empRes.data.filter(e => e.userId).map(e => ({ _id: e.userId._id, name: e.name })));
      }
    } catch (err) {
      setError('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedEmployeeId]);

  const toggleTask = async (task) => {
    try {
      await api.put(`/onboarding/${task._id}`, { isCompleted: !task.isCompleted });
      // Optimistic update
      setTasks(tasks.map(t => t._id === task._id ? { ...t, isCompleted: !task.isCompleted } : t));
    } catch (err) {
      setError('Failed to update task');
    }
  };

  const generateTasks = async () => {
    if (!selectedEmployeeId) {
      setError('Please select an employee first');
      return;
    }
    try {
      await api.post('/onboarding/generate', { employeeId: selectedEmployeeId });
      fetchData();
    } catch (err) {
      setError('Failed to generate tasks');
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.delete(`/onboarding/${id}`);
      setTasks(tasks.filter(t => t._id !== id));
    } catch (err) {
      setError('Failed to delete task');
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'IT Setup': return <Monitor size={18} className="text-blue-400" />;
      case 'HR': return <UserPlus size={18} className="text-purple-400" />;
      case 'Training': return <GraduationCap size={18} className="text-emerald-400" />;
      case 'Compliance': return <ShieldCheck size={18} className="text-amber-400" />;
      default: return <FileText size={18} className="text-gray-400" />;
    }
  };

  const completedCount = tasks.filter(t => t.isCompleted).length;
  const progress = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Zap className="text-primary-400" />
            Onboarding Checklist
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            {isAdminOrHR ? 'Manage new employee onboarding tasks.' : 'Complete your required onboarding steps.'}
          </p>
        </div>
        
        {isAdminOrHR && (
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="bg-surface border border-white/10 rounded-xl px-4 py-2 text-white outline-none min-w-[200px]"
            >
              <option value="">Select Employee...</option>
              {employees.map(e => (
                <option key={e._id} value={e._id}>{e.name}</option>
              ))}
            </select>
            <button
              onClick={generateTasks}
              disabled={!selectedEmployeeId}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              Auto-Generate Tasks
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-10 text-gray-400">Loading tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-10 glass-card">
          <CheckSquare className="mx-auto text-gray-500 mb-3" size={40} />
          <p className="text-gray-400">No onboarding tasks found.</p>
          {isAdminOrHR && selectedEmployeeId && (
            <button onClick={generateTasks} className="mt-4 btn-primary mx-auto">Generate Default Tasks</button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Progress Bar */}
          <div className="glass-card p-6 relative overflow-hidden">
            <div className="flex justify-between text-sm text-gray-300 mb-2">
              <span className="font-bold">Overall Progress</span>
              <span>{completedCount} of {tasks.length} tasks completed ({progress}%)</span>
            </div>
            <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Task List */}
          <div className="glass-card overflow-hidden">
            <div className="divide-y divide-white/5">
              {tasks.map(task => (
                <div key={task._id} className="p-4 md:p-6 flex items-start gap-4 hover:bg-white/[0.02] transition-colors group">
                  <button 
                    onClick={() => toggleTask(task)}
                    className="mt-1 flex-shrink-0 text-gray-400 hover:text-primary-400 transition-colors"
                  >
                    {task.isCompleted ? (
                      <CheckSquare size={24} className="text-primary-500" />
                    ) : (
                      <Square size={24} />
                    )}
                  </button>
                  
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className={`text-lg font-bold transition-colors ${task.isCompleted ? 'text-gray-500 line-through' : 'text-white'}`}>
                        {task.title}
                      </h3>
                      {isAdminOrHR && (
                        <button 
                          onClick={() => deleteTask(task._id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 bg-white/5 hover:bg-red-500/20 rounded-lg text-gray-400 hover:text-red-400 transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                    
                    {task.description && (
                      <p className={`text-sm mb-3 ${task.isCompleted ? 'text-gray-600' : 'text-gray-400'}`}>
                        {task.description}
                      </p>
                    )}
                    
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/5 text-xs text-gray-300">
                        {getCategoryIcon(task.category)}
                        <span>{task.category}</span>
                      </div>
                      
                      {task.dueDate && (
                        <div className={`text-xs px-2.5 py-1 rounded-full border ${
                          new Date(task.dueDate) < new Date() && !task.isCompleted
                            ? 'bg-red-500/10 border-red-500/20 text-red-400'
                            : 'bg-white/5 border-white/5 text-gray-400'
                        }`}>
                          Due: {new Date(task.dueDate).toLocaleDateString()}
                        </div>
                      )}
                      
                      {isAdminOrHR && !selectedEmployeeId && task.employeeId && (
                        <div className="text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/5 text-gray-400">
                          For: {task.employeeId.name}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Onboarding;
