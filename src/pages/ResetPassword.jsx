import React, { useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContextObject';
import { Lock, Eye, EyeOff, CheckCircle, ArrowRight } from 'lucide-react';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return setStatus({ type: 'error', message: 'Passwords do not match' });
    }
    if (password.length < 6) {
      return setStatus({ type: 'error', message: 'Password must be at least 6 characters' });
    }

    setLoading(true);
    setStatus({ type: '', message: '' });

    const result = await resetPassword(token, password);
    if (result.success) {
      setStatus({ type: 'success', message: 'Your password has been reset successfully.' });
      setTimeout(() => navigate('/login'), 3000);
    } else {
      setStatus({ type: 'error', message: result.message });
    }
    setLoading(false);
  };

  if (status.type === 'success') {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
        <div className="max-w-md w-full glass-card p-10 text-center animate-in fade-in zoom-in duration-300">
          <div className="w-20 h-20 bg-primary-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="text-primary-500 w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Password Reset!</h2>
          <p className="text-gray-400 mb-8 leading-relaxed">
            Your password has been successfully updated. You will be redirected to the login page in a few seconds.
          </p>
          <Link to="/login" className="btn-primary w-full py-3 flex items-center justify-center gap-2">
            Login Now
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex relative overflow-hidden bg-background">
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-secondary-600/10 blur-[150px]" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary-600/10 blur-[150px]" />

      <div className="flex-1 flex flex-col justify-center items-center p-4 sm:p-8 relative z-10">
        <div className="max-w-md w-full glass-card p-8 sm:p-10 shadow-2xl transition-all duration-300">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">Set New Password</h2>
            <p className="text-gray-400 text-sm">Create a strong password to secure your account.</p>
          </div>

          {status.type === 'error' && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg mb-6 text-sm text-center">
              {status.message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-500" />
                <input 
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="glass-input w-full pl-10 py-3 pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-gray-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Confirm New Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-500" />
                <input 
                  type="password"
                  placeholder="••••••••"
                  className="glass-input w-full pl-10 py-3"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className={`btn-primary w-full py-3.5 text-lg font-bold shadow-lg shadow-primary-500/20 flex items-center justify-center transition-all ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:scale-[1.02]'}`}
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                'Update Password'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
