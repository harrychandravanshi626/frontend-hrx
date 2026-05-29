import React, { useState, useEffect, useContext } from 'react';
import api, { resolveBackendAssetUrl } from '../utils/api';
import AuthContext from '../context/AuthContextObject';
import { User, Mail, Calendar, DollarSign, Clock, Download, CheckCircle, AlertCircle, X } from 'lucide-react';

const MyProfile = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('overview');
  const [leaveBalance, setLeaveBalance] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [payroll, setPayroll] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [leaveRes, attRes, payRes] = await Promise.all([
          api.get('/leaves/balance').catch(() => ({ data: null })),
          api.get('/attendance/my').catch(() => ({ data: [] })),
          api.get('/payroll/my').catch(() => ({ data: [] }))
        ]);
        
        setLeaveBalance(leaveRes.data);
        setAttendance(attRes.data);
        setPayroll(payRes.data);
      } catch (err) {
        console.error('Failed to load profile data', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const profileImageUrl = resolveBackendAssetUrl(user?.profileImage || '', user?.profileImage);

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'attendance', label: 'My Attendance' },
    { id: 'leaves', label: 'Leave Balance' },
    { id: 'payroll', label: 'Payslips' }
  ];

  if (loading) {
    return <div className="text-center py-10 text-gray-400">Loading your profile...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="glass-card p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-64 h-64 rounded-full bg-primary-500/10 blur-3xl" />
        
        {profileImageUrl ? (
          <img src={profileImageUrl} alt="Profile" className="w-24 h-24 rounded-full object-cover border-4 border-white/10" />
        ) : (
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center border-4 border-white/10">
            <span className="text-3xl font-bold text-white">{user?.name?.charAt(0) || 'U'}</span>
          </div>
        )}
        
        <div className="text-center md:text-left z-10">
          <h1 className="text-2xl font-bold text-white mb-1">{user?.name}</h1>
          <p className="text-primary-400 font-medium mb-3">{user?.role}</p>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-gray-400">
            <span className="flex items-center gap-1.5"><Mail size={16} /> {user?.email}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold uppercase tracking-wide">
              {user?.status || 'Active'}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-2 p-1 bg-white/5 rounded-xl border border-white/10 hide-scrollbar">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">
        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <User className="text-primary-400" /> Account Details
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Full Name</p>
                  <p className="text-white font-medium">{user?.name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Email Address</p>
                  <p className="text-white font-medium">{user?.email}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Role & Permissions</p>
                  <p className="text-white font-medium">{user?.role}</p>
                </div>
              </div>
            </div>
            
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <AlertCircle className="text-amber-400" /> Recent Activity
              </h3>
              <div className="space-y-3">
                {payroll.length > 0 && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                    <DollarSign size={16} className="text-primary-400" />
                    <div className="flex-1">
                      <p className="text-sm text-white">New payslip available</p>
                      <p className="text-xs text-gray-500">{payroll[0].month} {payroll[0].year}</p>
                    </div>
                  </div>
                )}
                {attendance.length > 0 && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                    <Clock size={16} className="text-emerald-400" />
                    <div className="flex-1">
                      <p className="text-sm text-white">Last Check-in</p>
                      <p className="text-xs text-gray-500">{new Date(attendance[0].checkIn).toLocaleString()}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ATTENDANCE */}
        {activeTab === 'attendance' && (
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-6">Recent Attendance</h3>
            {attendance.length === 0 ? (
              <p className="text-gray-500 text-sm">No attendance records found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-gray-400 border-b border-white/10">
                    <tr>
                      <th className="pb-3 font-medium">Date</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium">Check In</th>
                      <th className="pb-3 font-medium">Check Out</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {attendance.slice(0, 10).map((record) => (
                      <tr key={record._id} className="text-gray-300">
                        <td className="py-4">{record.date}</td>
                        <td className="py-4">
                          <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                            record.status === 'Present' ? 'bg-emerald-500/10 text-emerald-400' :
                            record.status === 'Absent' ? 'bg-red-500/10 text-red-400' :
                            'bg-yellow-500/10 text-yellow-400'
                          }`}>
                            {record.status}
                          </span>
                        </td>
                        <td className="py-4">{new Date(record.checkIn).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                        <td className="py-4">{record.checkOut ? new Date(record.checkOut).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* LEAVES */}
        {activeTab === 'leaves' && (
          <div className="space-y-6">
            {leaveBalance ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-card p-6 text-center">
                  <p className="text-gray-400 text-sm mb-2">Annual Entitlement</p>
                  <p className="text-3xl font-bold text-white">{leaveBalance.entitlementDays}</p>
                </div>
                <div className="glass-card p-6 text-center border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                  <p className="text-gray-400 text-sm mb-2">Remaining Leaves</p>
                  <p className="text-3xl font-bold text-emerald-400">{leaveBalance.remainingDays}</p>
                </div>
                <div className="glass-card p-6 text-center">
                  <p className="text-gray-400 text-sm mb-2">Used Leaves</p>
                  <p className="text-3xl font-bold text-amber-400">{leaveBalance.usedDays}</p>
                </div>
              </div>
            ) : (
              <div className="glass-card p-6 text-center text-gray-400">Leave balance data not available.</div>
            )}
            
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-2">Leave Policy Details</h3>
              <p className="text-sm text-gray-400 mb-4">You are currently assigned to: <span className="text-primary-400">{leaveBalance?.policyName || 'Default Policy'}</span></p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-white/5 border border-white/5">
                <div>
                  <p className="text-xs text-gray-500">Accrued so far</p>
                  <p className="text-white font-medium">{leaveBalance?.accruedDays || 0} days</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Monthly Accrual</p>
                  <p className="text-white font-medium">{leaveBalance?.monthlyAccrual || 0} days</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Carry Forward Limit</p>
                  <p className="text-white font-medium">{leaveBalance?.carryForwardLimit || 0} days</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Encashment</p>
                  <p className="text-white font-medium flex items-center gap-1">
                    {leaveBalance?.encashmentAllowed ? <CheckCircle size={14} className="text-emerald-400"/> : <X size={14} className="text-red-400"/>}
                    {leaveBalance?.encashmentAllowed ? 'Allowed' : 'Not Allowed'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PAYROLL */}
        {activeTab === 'payroll' && (
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-6">My Payslips</h3>
            {payroll.length === 0 ? (
              <p className="text-gray-500 text-sm">No payroll records found.</p>
            ) : (
              <div className="space-y-4">
                {payroll.map(slip => (
                  <div key={slip._id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-primary-500/20 text-primary-400 flex items-center justify-center">
                        <DollarSign size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-white">{slip.month} {slip.year}</h4>
                        <div className="flex gap-3 text-xs mt-1">
                          <span className={`px-2 py-0.5 rounded font-bold uppercase ${slip.status === 'Paid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                            {slip.status}
                          </span>
                          <span className="text-gray-400 flex items-center gap-1">
                            Net Pay: <span className="text-white">${slip.netPay.toLocaleString()}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <a
                      href={`${api.defaults.baseURL}/payroll/${slip._id}/payslip`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary py-2 flex items-center gap-2 w-full sm:w-auto justify-center"
                    >
                      <Download size={16} /> Download PDF
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyProfile;
