import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Clock, CheckCircle, AlertCircle, Calendar, Timer, Settings, X } from 'lucide-react';
import api from '../utils/api';
import AuthContext from '../context/AuthContextObject';

const Attendance = () => {
  const { user } = useContext(AuthContext);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [todayStatus, setTodayStatus] = useState(null);
  
  // Late Threshold Config State
  const [showSettings, setShowSettings] = useState(false);
  const [lateThreshold, setLateThreshold] = useState(localStorage.getItem('lateThreshold') || '10:00');

  const isAdmin = user?.role === 'Admin' || user?.role === 'HR';

  const fetchAttendance = useCallback(async () => {
    try {
      setLoading(true);
      const endpoint = isAdmin ? '/attendance/all' : '/attendance/my';
      const res = await api.get(endpoint);
      setAttendanceRecords(res.data);
      
      // Find today's record for the current user
      const today = new Date().toISOString().split('T')[0];
      const myMatch = res.data.find(r => 
        (isAdmin ? (r.employeeId?._id === user._id || r.employeeId === user._id) : true) && 
        r.date === today
      );
      setTodayStatus(myMatch || null);
    } catch {
      console.error('Failed to fetch attendance');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, user?._id]);

  useEffect(() => {
    if (user?._id) {
      fetchAttendance();
    }
  }, [fetchAttendance, user?._id]);

  const handleCheckIn = async () => {
    try {
      await api.post('/attendance/check-in', { lateThreshold });
      fetchAttendance();
    } catch (err) {
      alert(err.response?.data?.message || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    try {
      await api.post('/attendance/check-out');
      fetchAttendance();
    } catch (err) {
      alert(err.response?.data?.message || 'Check-out failed');
    }
  };

  const saveSettings = () => {
    localStorage.setItem('lateThreshold', lateThreshold);
    setShowSettings(false);
  };

  const stats = {
    present: attendanceRecords.filter(r => r.status === 'Present').length,
    late: attendanceRecords.filter(r => r.status === 'Late').length,
    total: attendanceRecords.length
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">Attendance System</h1>
            {isAdmin && (
              <button onClick={() => setShowSettings(true)} className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                <Settings size={18} />
              </button>
            )}
          </div>
          <p className="text-gray-400 text-sm">
            {isAdmin ? 'Monitoring all employee attendance' : 'Track your daily check-ins and check-outs'}
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full md:w-auto">
          <button 
            onClick={handleCheckIn} 
            disabled={!!todayStatus}
            className={`flex gap-2 items-center justify-center px-4 py-2 rounded-lg font-medium transition-all ${
              todayStatus 
                ? 'bg-gray-500/10 text-gray-500 border border-gray-500/20 cursor-not-allowed' 
                : 'btn-primary'
            }`}
          >
            <Clock size={16} />
            {todayStatus ? 'Checked In' : 'Check In'}
          </button>
          <button 
            onClick={handleCheckOut} 
            disabled={!todayStatus || !!todayStatus.checkOut}
            className={`flex gap-2 items-center justify-center px-4 py-2 rounded-lg font-medium transition-all ${
              (!todayStatus || todayStatus.checkOut)
                ? 'bg-gray-500/10 text-gray-500 border border-gray-500/20 cursor-not-allowed' 
                : 'bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500/30'
            }`}
          >
            <Clock size={16} />
            {todayStatus?.checkOut ? 'Checked Out' : 'Check Out'}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Total Present</p>
            <h3 className="text-2xl font-bold text-white">{stats.present}</h3>
          </div>
        </div>
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
            <Timer size={24} />
          </div>
          <div>
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Total Late</p>
            <h3 className="text-2xl font-bold text-white">{stats.late}</h3>
          </div>
        </div>
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-400">
            <Calendar size={24} />
          </div>
          <div>
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Total Records</p>
            <h3 className="text-2xl font-bold text-white">{stats.total}</h3>
          </div>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-400">Loading records...</div>
        ) : (
          <>
            <div className="md:hidden p-4 space-y-3">
              {attendanceRecords.map((row) => (
                <div key={row._id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-2">
                  {isAdmin && <p className="text-white font-semibold">{row.employeeId?.name || 'Unknown'}</p>}
                  <p className="text-sm text-gray-300">Date: {row.date}</p>
                  <p className="text-sm text-gray-300">In: {row.checkIn ? new Date(row.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</p>
                  <p className="text-sm text-gray-300">Out: {row.checkOut ? new Date(row.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</p>
                  <p className="text-sm text-gray-300">Total Hours: {row.workingHours || '--'}</p>
                  <p className="text-sm text-gray-300">Status: {row.status}</p>
                </div>
              ))}
            </div>
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10">
                  {isAdmin && <th className="px-6 py-4 text-sm font-medium text-gray-400">Employee</th>}
                  <th className="px-6 py-4 text-sm font-medium text-gray-400">Date</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-400">Check In</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-400">Check Out</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-400">Log Time</th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {attendanceRecords.map((row) => (
                  <tr key={row._id} className="border-b border-white/5 hover:bg-white/[0.02]">
                    {isAdmin && (
                      <td className="px-6 py-4 text-white font-medium">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 text-xs">
                            {row.employeeId?.name ? row.employeeId.name.charAt(0) : '?'}
                          </div>
                          <div className="flex flex-col">
                            <span>{row.employeeId?.name || 'Unknown'}</span>
                            <span className="text-[10px] text-gray-500 lowercase">{row.employeeId?.email}</span>
                          </div>
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4 text-white font-medium">{row.date}</td>
                    <td className="px-6 py-4 text-gray-300">
                      {row.checkIn ? new Date(row.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                    </td>
                    <td className="px-6 py-4 text-gray-300">
                      {row.checkOut ? new Date(row.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                    </td>
                    <td className="px-6 py-4 text-emerald-400 font-medium">
                      {row.workingHours || '--'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
                        ${row.status === 'Present' ? 'bg-emerald-500/10 text-emerald-400' : 
                          row.status === 'Late' ? 'bg-amber-500/10 text-amber-400' : 
                          'bg-rose-500/10 text-rose-400'}
                      `}>
                        {row.status === 'Present' ? <CheckCircle size={14}/> : <AlertCircle size={14}/>}
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {attendanceRecords.length === 0 && (
                  <tr>
                    <td colSpan={isAdmin ? "5" : "4"} className="px-6 py-8 text-center text-gray-500">
                      No attendance records found yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>

      {/* Late Config Settings Modal */}
      {showSettings && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="glass-card w-full max-w-sm p-6 relative">
            <button onClick={() => setShowSettings(false)} className="absolute right-4 top-4 text-gray-400 hover:text-white">
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold text-white mb-4">Attendance Settings</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Late Mark Threshold</label>
                <input 
                  type="time" 
                  className="glass-input w-full"
                  value={lateThreshold}
                  onChange={(e) => setLateThreshold(e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">Employees checking in after this time will be marked as 'Late'.</p>
              </div>
              <button onClick={saveSettings} className="btn-primary w-full mt-4">Save Configuration</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Attendance;
