import React, { useState, useContext, useEffect } from 'react';
import { User, Bell, Shield, Key, Save, Loader2, Send, Trash2 } from 'lucide-react';
import AuthContext from '../context/AuthContextObject';
import api, { resolveBackendAssetUrl } from '../utils/api';

const resizeImageToLimit = (file, maxSizeBytes = 800 * 1024) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = () => {
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Failed to read image'));

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas not supported'));
        return;
      }

      const maxDimension = 1024;
      const ratio = Math.min(maxDimension / img.width, maxDimension / img.height, 1);
      const width = Math.round(img.width * ratio);
      const height = Math.round(img.height * ratio);
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      const qualitySteps = [0.9, 0.8, 0.7, 0.6, 0.5];
      const mimeType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';

      const tryNext = (index) => {
        if (index >= qualitySteps.length) {
          reject(new Error('Unable to compress image below 800KB'));
          return;
        }
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Image compression failed'));
              return;
            }
            if (blob.size <= maxSizeBytes) {
              const ext = mimeType === 'image/png' ? 'png' : 'jpg';
              const compressed = new File([blob], `profile-${Date.now()}.${ext}`, { type: mimeType });
              resolve(compressed);
              return;
            }
            tryNext(index + 1);
          },
          mimeType,
          qualitySteps[index]
        );
      };

      tryNext(0);
    };

    img.onerror = () => reject(new Error('Failed to load image'));
    reader.readAsDataURL(file);
  });

const Settings = () => {
  const { user, updateUser } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [emailTestLoading, setEmailTestLoading] = useState(false);
  const [emailStatusLoading, setEmailStatusLoading] = useState(true);
  const [emailStatus, setEmailStatus] = useState({ configured: false, details: null });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [selectedPhotoInfo, setSelectedPhotoInfo] = useState('');
  const [previewImageUrl, setPreviewImageUrl] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        bio: user.bio || '',
        password: '',
        confirmPassword: ''
      });
    }
  }, [user]);

  useEffect(() => {
    const fetchEmailStatus = async () => {
      try {
        setEmailStatusLoading(true);
        const res = await api.get('/auth/email-status');
        setEmailStatus(res.data || { configured: false, details: null });
      } catch {
        setEmailStatus({ configured: false, details: null });
      } finally {
        setEmailStatusLoading(false);
      }
    };
    fetchEmailStatus();
  }, []);

  if (!user) {
    return (
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-2">Profile unavailable</h2>
        <p className="text-sm text-gray-400">
          Your profile data is not loaded. Please log in again and make sure backend server is running.
        </p>
      </div>
    );
  }

  const handleSave = async () => {
    if (formData.password && formData.password !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match!' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await api.put('/auth/profile', {
        name: formData.name,
        bio: formData.bio,
        password: formData.password || undefined
      });
      
      updateUser(res.data);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update profile' });
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      setMessage({ type: 'error', text: 'Only JPG, PNG, and WEBP images are allowed.' });
      event.target.value = '';
      return;
    }
    try {
      setPhotoLoading(true);
      let uploadFile = file;
      if (file.size > 800 * 1024) {
        uploadFile = await resizeImageToLimit(file);
      }
      setSelectedPhotoInfo(`${uploadFile.name} (${(uploadFile.size / 1024).toFixed(0)} KB)`);
      const localPreview = URL.createObjectURL(uploadFile);
      setPreviewImageUrl(localPreview);
      const payload = new FormData();
      payload.append('photo', uploadFile);
      const res = await api.put('/auth/profile/photo', payload);
      URL.revokeObjectURL(localPreview);
      setPreviewImageUrl('');
      updateUser(res.data);
      setMessage({
        type: 'success',
        text: uploadFile !== file
          ? 'Photo resized and uploaded successfully!'
          : 'Profile photo updated successfully!'
      });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to upload profile photo' });
    } finally {
      setPhotoLoading(false);
      event.target.value = '';
    }
  };

  const handleSendTestEmail = async () => {
    try {
      setEmailTestLoading(true);
      setMessage({ type: '', text: '' });
      const res = await api.post('/auth/test-email');
      setMessage({ type: 'success', text: res.data?.message || 'Test email sent successfully' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to send test email' });
    } finally {
      setEmailTestLoading(false);
    }
  };

  const handleRemovePhoto = async () => {
    if (!user?.profileImage) return;
    if (!window.confirm('Remove your profile photo?')) return;
    try {
      setPhotoLoading(true);
      const res = await api.delete('/auth/profile/photo');
      updateUser(res.data);
      setPreviewImageUrl('');
      setSelectedPhotoInfo('');
      setMessage({ type: 'success', text: 'Profile photo removed successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to remove profile photo' });
    } finally {
      setPhotoLoading(false);
    }
  };

  const profileImageUrl = previewImageUrl || resolveBackendAssetUrl(user?.profileImage || '', user?.profileImage);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Account Settings</h1>
          <p className="text-gray-400 text-sm">Manage your profile and preferences</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={loading}
          className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
          <span>{loading ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>

      {message.text && (
        <div className={`p-4 rounded-xl text-sm font-medium ${message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Settings Navigation */}
        <div className="col-span-1 space-y-2">
          {['Profile Information', 'Notifications', 'Security', 'Preferences'].map((tab, idx) => (
            <button key={tab} className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${idx === 0 ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
              {idx === 0 && <User size={18} />}
              {idx === 1 && <Bell size={18} />}
              {idx === 2 && <Shield size={18} />}
              {idx === 3 && <Key size={18} />}
              <span className="font-medium text-sm">{tab}</span>
            </button>
          ))}
        </div>

        {/* Settings Form Area */}
        <div className="col-span-1 md:col-span-3">
          <div className="glass-card p-5 sm:p-8">
            <h2 className="text-xl font-bold text-white mb-6 border-b border-white/10 pb-4">Profile Information</h2>
            
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                {profileImageUrl ? (
                  <img
                    src={profileImageUrl}
                    alt="Profile"
                    className="w-24 h-24 rounded-full object-cover border border-white/20 shadow-lg"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-4xl font-bold text-white shadow-lg">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                )}
                <div>
                  <label className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium transition-colors mb-2 inline-block cursor-pointer">
                    {photoLoading ? 'Uploading...' : 'Change Avatar'}
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      className="hidden"
                      onChange={handlePhotoUpload}
                      disabled={photoLoading}
                    />
                  </label>
                  {user?.profileImage && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      disabled={photoLoading}
                      className="ml-2 px-3 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 rounded-lg text-sm inline-flex items-center gap-2 disabled:opacity-60"
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  )}
                  <p className="text-xs text-gray-500">JPG, GIF or PNG. Max size of 800K</p>
                  {selectedPhotoInfo && <p className="text-xs text-primary-300 mt-1">Selected: {selectedPhotoInfo}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Full Name</label>
                <input 
                  type="text" 
                  className="glass-input w-full" 
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Email Address</label>
                <input 
                  type="email" 
                  className="glass-input w-full opacity-50 cursor-not-allowed" 
                  defaultValue={user?.email} 
                  disabled 
                />
                <p className="text-xs text-gray-500 mt-1">Contact HR to change your assigned email address.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Bio / Tagline</label>
                <textarea 
                  className="glass-input w-full min-h-[100px] resize-none" 
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Tell us about yourself..."
                />
              </div>

              <div className="pt-6 border-t border-white/10">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Shield size={20} className="text-primary-400" />
                  Update Password
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">New Password</label>
                    <input 
                      type="password" 
                      className="glass-input w-full" 
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Confirm Password</label>
                    <input 
                      type="password" 
                      className="glass-input w-full" 
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/10">
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <Bell size={20} className="text-primary-400" />
                  Email Alert Test
                </h3>
                <div className="mb-3">
                  {emailStatusLoading ? (
                    <span className="text-xs text-gray-400">Checking SMTP status...</span>
                  ) : (
                    <span className={`inline-flex px-2 py-1 rounded text-xs font-semibold ${
                      emailStatus.configured
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-amber-500/10 text-amber-400'
                    }`}>
                      {emailStatus.configured ? 'SMTP Configured' : 'SMTP Not Configured'}
                    </span>
                  )}
                </div>
                {!emailStatusLoading && !emailStatus.configured && emailStatus.details && (
                  <p className="text-xs text-amber-300 mb-3">
                    Missing: {[
                      !emailStatus.details.smtpHostSet ? 'SMTP_HOST' : null,
                      !emailStatus.details.emailFromSet ? 'EMAIL_FROM' : null,
                    ].filter(Boolean).join(', ') || 'Check SMTP_* values'}
                  </p>
                )}
                <p className="text-sm text-gray-400 mb-4">
                  Send a test email to your account to verify SMTP configuration.
                </p>
                <button
                  type="button"
                  onClick={handleSendTestEmail}
                  disabled={emailTestLoading}
                  className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white inline-flex items-center gap-2 disabled:opacity-60"
                >
                  {emailTestLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  {emailTestLoading ? 'Sending...' : 'Send Test Email'}
                </button>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
