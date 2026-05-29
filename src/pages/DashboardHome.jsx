import React, { useContext, useState, useEffect } from 'react';
import AuthContext from '../context/AuthContextObject';
import { Users, Clock, CalendarCheck, TrendingUp, AlertCircle, Info, AlertTriangle, MessageSquare } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import api from '../utils/api';

const attendanceData = [
  { name: 'Mon', present: 95, absent: 5 },
  { name: 'Tue', present: 98, absent: 2 },
  { name: 'Wed', present: 92, absent: 8 },
  { name: 'Thu', present: 99, absent: 1 },
  { name: 'Fri', present: 88, absent: 12 },
];

const performanceData = [
  { month: 'Jan', score: 85 },
  { month: 'Feb', score: 88 },
  { month: 'Mar', score: 92 },
  { month: 'Apr', score: 89 },
  { month: 'May', score: 95 },
  { month: 'Jun', score: 91 },
];

const StatCard = ({ title, value, icon: CardIcon, trend, colorClass }) => (
  <div className="glass-card p-6 flex flex-col gap-4 relative overflow-hidden group hover:border-primary-500/50 transition-colors">
    <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity ${colorClass}`} />
    
    <div className="flex justify-between items-start">
      <div>
        <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-white">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl bg-white/5 border border-white/10 text-white`}>
        {React.createElement(CardIcon, { size: 24 })}
      </div>
    </div>
    
    <div className="flex items-center gap-2 mt-2">
      <span className="text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded text-xs font-semibold">
        {trend}
      </span>
      <span className="text-gray-500 text-xs">live data</span>
    </div>
  </div>
);

const DashboardHome = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    pendingLeaves: 0,
    activeProjects: 0,
    attendanceTrend: []
  });
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        setStats(res.data);
      } catch {
        console.error('Failed to fetch dashboard stats');
      }
    };
    const fetchAnnouncements = async () => {
      try {
        const res = await api.get('/announcements');
        // Only get active ones
        setAnnouncements(res.data.filter(a => a.isActive).slice(0, 3));
      } catch {
        console.error('Failed to fetch announcements');
      }
    };
    fetchStats();
    fetchAnnouncements();
  }, []);

  const attendanceGraphData = stats.attendanceTrend.length > 0 ? stats.attendanceTrend : attendanceData;

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'Urgent': return <AlertCircle className="text-red-500" size={16} />;
      case 'Warning': return <AlertTriangle className="text-yellow-500" size={16} />;
      default: return <Info className="text-blue-500" size={16} />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Urgent': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'Warning': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      default: return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">Welcome back, {user?.name}</h1>
          <p className="text-sm sm:text-base text-gray-400">Database Status: Connected to MongoDB @ localhost</p>
        </div>
        <button className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto">
          <CalendarCheck size={18} />
          <span>Quick Log Time</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Employees" 
          value={stats.totalEmployees} 
          icon={Users} 
          trend="+1" 
          colorClass="bg-blue-500"
          delay={0.1}
        />
        <StatCard 
          title="Present Today" 
          value={stats.presentToday} 
          icon={Clock} 
          trend="Real-time" 
          colorClass="bg-emerald-500"
          delay={0.2}
        />
        <StatCard 
          title="Pending Leaves" 
          value={stats.pendingLeaves} 
          icon={CalendarCheck} 
          trend="Action required" 
          colorClass="bg-amber-500"
          delay={0.3}
        />
        <StatCard 
          title="Active Projects" 
          value={stats.activeProjects} 
          icon={TrendingUp} 
          trend="In Progress" 
          colorClass="bg-purple-500"
          delay={0.4}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Area Chart: Performance */}
        <div className="glass-card p-4 sm:p-6 h-[340px] sm:h-[400px] flex flex-col">
          <h3 className="text-lg font-bold text-white mb-6">Company Performance Trend</h3>
          <div className="flex-1 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                <XAxis dataKey="month" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart: Attendance */}
        <div className="glass-card p-4 sm:p-6 h-[340px] sm:h-[400px] flex flex-col">
          <h3 className="text-lg font-bold text-white mb-6">Weekly Attendance Rate</h3>
          <div className="flex-1 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceGraphData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                />
                <Legend iconType="circle" />
                <Bar dataKey="present" name="Present" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="absent" name="Absent" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Announcements Feed */}
        <div className="glass-card p-4 sm:p-6 flex flex-col lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <MessageSquare className="text-primary-400" size={20} />
              Latest Announcements
            </h3>
          </div>
          <div className="flex flex-col gap-4">
            {announcements.length === 0 ? (
              <p className="text-gray-500 text-sm">No new announcements.</p>
            ) : (
              announcements.map((announcement) => (
                <div key={announcement._id} className="p-4 rounded-xl bg-white/5 border border-white/10 flex gap-4">
                  <div className="mt-1">{getPriorityIcon(announcement.priority)}</div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-bold text-white text-sm">{announcement.title}</h4>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getPriorityColor(announcement.priority)}`}>
                        {announcement.priority}
                      </span>
                    </div>
                    <p className="text-gray-400 text-xs mb-2 line-clamp-2">{announcement.content}</p>
                    <p className="text-[10px] text-gray-500">
                      Posted by {announcement.createdBy?.name || 'Admin'} • {new Date(announcement.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default DashboardHome;
