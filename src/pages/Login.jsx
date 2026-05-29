import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContextObject';
import { Mail, Lock } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, googleLogin } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleCredentialsLogin = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(email, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    const result = await googleLogin(credentialResponse.credential);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen w-full flex relative overflow-hidden bg-background">
      {/* Left Branding Sidebar */}
      <div className="hidden lg:flex flex-col justify-between w-1/3 bg-surface border-r border-white/10 p-12 relative z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[100%] h-[50%] rounded-full bg-primary-600/20 blur-[150px]" />
        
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
            A Secure & Intelligent <br/> <span className="text-primary-400">HRMS</span>
          </h2>
          <p className="text-gray-400 text-lg leading-relaxed">
            Centralized ecosystem to automate employee management, attendance, payroll, and more. 
          </p>
        </div>

        <div className="relative z-10 text-sm text-gray-500">
          © 2026 SmartHRX Systems.
        </div>
      </div>

      {/* Right Content Area (Login Form) */}
      <div className="flex-1 flex flex-col justify-center items-center p-4 sm:p-8 relative">
        <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] rounded-full bg-secondary-600/20 blur-[120px]" />
        
        <div className="max-w-md w-full glass-card p-6 sm:p-10 z-10 shadow-2xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">Sign In</h2>
            <p className="text-gray-400 text-sm">Enter your email and password to access</p>
            <p className="text-xs text-gray-500 mt-2">
              Demo: admin@smarthrx.com / admin123 (run <code className="text-primary-400">npm run seed</code> in backend first)
            </p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-2 rounded-lg mb-6 text-sm text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleCredentialsLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
                <input 
                  type="email" 
                  placeholder="admin@smarthrx.com"
                  className="glass-input w-full pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className="glass-input w-full pl-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div className="flex justify-end mt-2">
                <Link to="/forgot-password" size="sm" className="text-xs font-medium text-primary-400 hover:text-primary-300 transition-colors">
                  Forgot Password?
                </Link>
              </div>
            </div>

            <button type="submit" className="btn-primary w-full py-3 mt-4 text-lg">
              Sign In to SmartHRX
            </button>
          </form>

          <div className="mt-6 flex items-center justify-center gap-3">
            <div className="h-[1px] flex-1 bg-white/10"></div>
            <span className="text-xs text-gray-500 font-medium">OR CONTINUE WITH</span>
            <div className="h-[1px] flex-1 bg-white/10"></div>
          </div>

          <div className="mt-6 flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError('Google Login Failed')}
              useOneTap
              theme="filled_black"
              shape="pill"
              width="100%"
            />
          </div>

          <p className="mt-8 text-center text-gray-400 text-sm">
            Don't have an account? <Link to="/register" className="text-secondary-400 hover:text-secondary-300 transition-colors font-medium">Create one now</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
