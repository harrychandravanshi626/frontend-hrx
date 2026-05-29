import React, { useContext, useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import AuthContext from '../context/AuthContextObject';
import { 
  LayoutDashboard, 
  Users, 
  Clock, 
  Calendar, 
  DollarSign, 
  FileText, 
  LogOut,
  Settings,
  Bell,
  Check,
  Menu,
  X,
  ShieldCheck,
  MessageSquare,
  Star,
  Briefcase,
  UserCircle,
  Zap,
  GraduationCap
} from 'lucide-react';
import api, { resolveBackendAssetUrl } from '../utils/api';

const Sidebar = ({ onNavigate }) => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'My Profile', path: '/dashboard/my-profile', icon: UserCircle },
    { name: 'Employees', path: '/dashboard/employees', icon: Users, roles: ['Admin', 'HR'] },
    { name: 'Attendance', path: '/dashboard/attendance', icon: Clock },
    { name: 'Leaves', path: '/dashboard/leaves', icon: Calendar },
    { name: 'Leave Policies', path: '/dashboard/leave-policies', icon: Calendar, roles: ['Admin', 'HR'] },
    { name: 'Payroll', path: '/dashboard/payroll', icon: DollarSign },
    { name: 'Documents', path: '/dashboard/documents', icon: FileText },
    { name: 'Announcements', path: '/dashboard/announcements', icon: MessageSquare },
    { name: 'Performance', path: '/dashboard/performance', icon: Star },
    { name: 'Recruitment', path: '/dashboard/recruitment', icon: Briefcase, roles: ['Admin', 'HR'] },
    { name: 'Onboarding', path: '/dashboard/onboarding', icon: Zap },
    { name: 'Training', path: '/dashboard/training', icon: GraduationCap },
    { name: 'Audit Logs', path: '/dashboard/audit-logs', icon: ShieldCheck, roles: ['Admin', 'HR'] },
    { name: 'Settings', path: '/dashboard/settings', icon: Settings },
  ];

  const profileImageUrl = resolveBackendAssetUrl(user?.profileImage || '', user?._id);

  return (
    <div className="w-64 h-full bg-surface border-r border-white/10 flex flex-col pt-6">
      <div className="px-6 mb-8 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
          <span className="font-bold text-white">S</span>
        </div>
        <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">SmartHRX</h2>
      </div>

      <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          if (item.roles && !item.roles.includes(user?.role)) return null;

          const isActive = location.pathname === item.path;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              to={item.path}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive 
                  ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30 shadow-[0_0_15px_rgba(99,102,241,0.15)]' 
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto border-t border-white/10">
        <div className="flex items-center gap-3 px-4 py-3 mb-2 rounded-xl bg-white/5 border border-white/5">
          {profileImageUrl ? (
            <img
              src={profileImageUrl}
              alt="Profile"
              className="w-10 h-10 rounded-full object-cover border border-white/20"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary-400 to-secondary-500 flex items-center justify-center text-sm font-bold">
              {user?.name?.charAt(0) || 'U'}
            </div>
          )}
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 truncate">{user?.role}</p>
          </div>
        </div>
        <button 
          onClick={logout}
          className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
        >
          <LogOut size={18} />
          <span className="font-medium text-sm">Logout</span>
        </button>
      </div>
    </div>
  );
};

const DashboardLayout = () => {
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch {
      console.error('Failed to fetch notifications');
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNotifications();
    }, 0);
    const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch {
      console.error('Failed to mark notification as read');
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/mark-all-read');
      fetchNotifications();
    } catch {
      console.error('Failed to mark all as read');
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="flex min-h-screen w-full bg-background overflow-hidden relative">
      {/* Subtle Background Glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary-900/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-secondary-900/20 blur-[120px] pointer-events-none" />

      {/* Desktop Sidebar */}
      <div className="hidden md:block flex-shrink-0 z-10 relative backdrop-blur-xl">
        <Sidebar onNavigate={() => {}} />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative z-0 overflow-y-auto overflow-x-hidden">
        {/* Header Bar */}
        <header className="h-16 md:h-20 px-4 md:px-8 flex items-center justify-between md:justify-end relative z-20">
          <button
            className="md:hidden p-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-all relative"
            >
              <Bell size={22} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center border-2 border-background">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-3 w-[90vw] max-w-80 glass-card border border-white/15 shadow-2xl p-0 overflow-hidden flex flex-col max-h-[65vh] z-50">
                <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
                  <h3 className="text-sm font-bold text-white">Notifications</h3>
                  {unreadCount > 0 && (
                    <button onClick={markAllRead} className="text-[10px] text-primary-400 hover:text-primary-300 font-medium">Mark all as read</button>
                  )}
                </div>
                <div className="flex-1 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 text-sm">No notifications yet</div>
                  ) : (
                    notifications.map((n) => (
                      <div 
                        key={n._id} 
                        className={`p-4 border-b border-white/5 hover:bg-white/[0.03] transition-colors relative group ${!n.isRead ? 'bg-primary-500/[0.03]' : ''}`}
                      >
                        {!n.isRead && <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary-500" />}
                        <div className="flex justify-between items-start gap-2">
                          <p className="text-xs font-bold text-white mb-1">{n.title}</p>
                          {!n.isRead && (
                            <button onClick={() => markRead(n._id)} className="text-gray-500 hover:text-primary-400 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Check size={14} />
                            </button>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-400 leading-relaxed mb-2">{n.message}</p>
                        <p className="text-[9px] text-gray-600">{new Date(n.createdAt).toLocaleString()}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <div className="p-4 md:p-8 md:pt-0 flex-1">
          <Outlet />
        </div>
      </main>

      {/* Mobile Sidebar Drawer */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setIsSidebarOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 max-w-[85vw] bg-surface border-r border-white/10">
            <div className="flex justify-end p-3">
              <button
                className="p-2 rounded-lg text-gray-300 hover:bg-white/10"
                onClick={() => setIsSidebarOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="h-[calc(100%-52px)]">
              <Sidebar onNavigate={() => setIsSidebarOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardLayout;
