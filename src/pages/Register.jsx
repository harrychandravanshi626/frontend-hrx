import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContextObject';
import { User, Lock, Mail, Shield, Users, UserCircle, Briefcase } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Employee'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    const result = await register(formData);
    setLoading(false);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  const roles = [
    { id: 'Admin', icon: Shield, color: 'text-red-400', bg: 'bg-red-500/10' },
    { id: 'HR', icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { id: 'Manager', icon: Briefcase, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { id: 'Employee', icon: UserCircle, color: 'text-purple-400', bg: 'bg-purple-500/10' }
  ];

  return (
    <div className="min-h-screen w-full flex relative overflow-hidden bg-background">
      {/* Left Branding Sidebar (Matching Login) */}
      <div className="hidden lg:flex flex-col justify-between w-1/3 bg-surface border-r border-white/10 p-12 relative z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[100%] h-[50%] rounded-full bg-secondary-600/20 blur-[150px]" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-16">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-lg shadow-primary-500/30">
              <span className="text-2xl font-black text-white">S</span>
            </div>
            <h1 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              SmartHRX
            </h1>
          </div>
          
          <h2 className="text-3xl font-bold text-white leading-tight mb-6 mt-20">
            Join the <br/> <span className="text-secondary-400">Future of HR</span>
          </h2>
          <p className="text-gray-400 text-lg leading-relaxed">
            Create your account and experience the most advanced HR management ecosystem.
          </p>
        </div>

        <div className="relative z-10 text-sm text-gray-500">
          © 2026 SmartHRX Systems.
        </div>
      </div>

      {/* Right Content Area */}
      <div className="flex-1 flex flex-col justify-center items-center p-4 sm:p-8 relative">
        <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] rounded-full bg-primary-600/20 blur-[120px]" />
        
        <div className="max-w-md w-full glass-card p-6 sm:p-10 z-10 shadow-2xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">Create Account</h2>
            <p className="text-gray-400 text-sm">Join SmartHRX today</p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-2 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="relative">
              <User className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
              <input 
                type="text" 
                placeholder="Full Name"
                className="glass-input w-full pl-10"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
              />
            </div>

            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
              <input 
                type="email" 
                placeholder="Email address"
                className="glass-input w-full pl-10"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                required
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
              <input 
                type="password" 
                placeholder="Password (min 6 characters)"
                className="glass-input w-full pl-10"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                minLength={6}
                required
              />
            </div>

            {/* Role Selection Icons */}
            <div className="pt-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Select Your Role</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {roles.map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setFormData({...formData, role: role.id})}
                    className={`flex flex-col items-center gap-2 p-2 rounded-xl border transition-all ${
                      formData.role === role.id 
                        ? `${role.bg} border-${role.color.split('-')[1]}-500/50 scale-105 shadow-lg font-bold text-white` 
                        : 'border-white/5 bg-white/5 hover:bg-white/10 text-gray-500'
                    }`}
                  >
                    <role.icon size={20} className={formData.role === role.id ? role.color : 'text-gray-500'} />
                    <span className="text-[10px] uppercase font-bold tracking-wider">
                      {role.id}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn-primary w-full py-3 mt-4" disabled={loading}>
              {loading ? 'Creating account...' : 'Get Started'}
            </button>
            <p className="text-xs text-gray-500 text-center mt-2">
              Backend must be running: <code className="text-primary-400">cd backend</code> then <code className="text-primary-400">npm run dev</code>
            </p>
          </form>

          <p className="mt-6 text-center text-gray-400 text-sm">
            Already have an account? <Link to="/login" className="text-primary-400 hover:text-primary-300 transition-colors font-medium">Sign in here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
