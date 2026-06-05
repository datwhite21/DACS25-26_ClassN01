import React, { useState } from 'react';
import axios from 'axios';
import { useGoogleLogin } from '@react-oauth/google';
import { X, Mail, Lock, User, Phone, Eye, EyeOff, AlertCircle, CheckCircle2, LogIn, UserPlus, Plane } from 'lucide-react';

// This flag matches the one in App.jsx — Google login works only when a real Client ID is set
const GOOGLE_LOGIN_ENABLED = typeof window !== 'undefined' &&
  document.querySelector('meta[name="google-client-id"]')?.content !== 'YOUR_GOOGLE_CLIENT_ID';
// Simple check: if GoogleOAuthProvider was given a real client ID, the button will work.
// We'll control this via prop instead:


// Google "G" SVG icon
const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

export default function AuthModal({ onClose, onLoginSuccess, googleEnabled = false }) {
  const [tab, setTab] = useState('login'); // 'login' | 'register'

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLoginPwd, setShowLoginPwd] = useState(false);

  // Register state
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPwd, setRegConfirmPwd] = useState('');
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');
  const [regLoading, setRegLoading] = useState(false);
  const [showRegPwd, setShowRegPwd] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // --- Email Login ---
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/users/login`, {
        email: loginEmail.trim(),
        password: loginPassword,
      });
      onLoginSuccess(res.data);
    } catch (err) {
      setLoginError(err.response?.data?.error || 'Đăng nhập thất bại. Vui lòng thử lại.');
    } finally {
      setLoginLoading(false);
    }
  };

  // --- Email Register ---
  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');
    if (regPassword !== regConfirmPwd) {
      setRegError('Mật khẩu xác nhận không khớp.');
      return;
    }
    if (regPassword.length < 6) {
      setRegError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }
    setRegLoading(true);
    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/users/register`, {
        fullName: regFullName.trim(),
        email: regEmail.trim(),
        phone: regPhone.trim(),
        password: regPassword,
      });
      setRegSuccess('Đăng ký thành công! Đang đăng nhập...');
      // Auto login after register
      const loginRes = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/users/login`, {
        email: regEmail.trim(),
        password: regPassword,
      });
      setTimeout(() => onLoginSuccess(loginRes.data), 800);
    } catch (err) {
      setRegError(err.response?.data?.error || 'Đăng ký thất bại. Vui lòng thử lại.');
    } finally {
      setRegLoading(false);
    }
  };

  // --- Google Login ---
  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setGoogleLoading(true);
      try {
        // Get user info from Google using access token
        const userInfo = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });
        const { sub: googleId, email, name: fullName } = userInfo.data;
        // Send to our backend
        const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/users/google-login`, {
          googleId,
          email,
          fullName,
        });
        onLoginSuccess(res.data);
      } catch (err) {
        setLoginError('Đăng nhập Google thất bại. Vui lòng thử lại.');
      } finally {
        setGoogleLoading(false);
      }
    },
    onError: () => {
      setLoginError('Đăng nhập Google bị hủy hoặc thất bại.');
      setGoogleLoading(false);
    },
  });

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-md bg-[#0f1628] border border-slate-700/60 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Top accent glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-500 rounded-full" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-0">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600/20 p-2 rounded-xl text-indigo-400 border border-indigo-500/20">
              <Plane className="h-4 w-4 rotate-45" />
            </div>
            <span className="font-extrabold text-white text-sm">VibeFlight</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mx-6 mt-5 p-1 bg-slate-900/80 rounded-xl border border-slate-800">
          <button
            onClick={() => { setTab('login'); setLoginError(''); setRegError(''); }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
              tab === 'login'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            Đăng nhập
          </button>
          <button
            onClick={() => { setTab('register'); setLoginError(''); setRegError(''); }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
              tab === 'register'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Đăng ký
          </button>
        </div>

        <div className="px-6 pb-6 pt-4 space-y-4">
          {/* Google Login Button */}
          {googleEnabled ? (
            <button
              onClick={() => googleLogin()}
              disabled={googleLoading}
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-100 text-slate-900 font-semibold py-3 px-4 rounded-xl transition-all duration-200 shadow-sm disabled:opacity-60 cursor-pointer text-sm"
            >
              {googleLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-slate-600" />
              ) : (
                <GoogleIcon />
              )}
              <span>Tiếp tục với Google</span>
            </button>
          ) : (
            <div
              title="Cần cấu hình Google Client ID để sử dụng"
              className="w-full flex items-center justify-center gap-3 bg-slate-800/50 border border-slate-700/40 text-slate-600 font-semibold py-3 px-4 rounded-xl text-sm cursor-not-allowed select-none"
            >
              <GoogleIcon />
              <span>Tiếp tục với Google <span className="text-slate-700 font-normal">(chưa cấu hình)</span></span>
            </div>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-800" />
            <span className="text-slate-500 text-xs font-semibold">hoặc</span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>

          {/* ===== LOGIN TAB ===== */}
          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-3">
              {loginError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    placeholder="ten@email.com"
                    className="glass-input w-full pl-10 pr-4 py-2.5 text-sm focus:ring-1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Mật khẩu</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
                  <input
                    type={showLoginPwd ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="glass-input w-full pl-10 pr-10 py-2.5 text-sm focus:ring-1"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPwd(!showLoginPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {showLoginPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer text-sm mt-1"
              >
                {loginLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    Đăng nhập
                  </>
                )}
              </button>

              <p className="text-center text-xs text-slate-500 pt-1">
                Chưa có tài khoản?{' '}
                <button type="button" onClick={() => setTab('register')} className="text-indigo-400 hover:text-indigo-300 font-semibold underline-offset-2 hover:underline">
                  Đăng ký ngay
                </button>
              </p>
            </form>
          )}

          {/* ===== REGISTER TAB ===== */}
          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              {regError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{regError}</span>
                </div>
              )}
              {regSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{regSuccess}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Họ và tên</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={regFullName}
                    onChange={e => setRegFullName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="glass-input w-full pl-10 pr-4 py-2.5 text-sm focus:ring-1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                    placeholder="ten@email.com"
                    className="glass-input w-full pl-10 pr-4 py-2.5 text-sm focus:ring-1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Số điện thoại</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={e => setRegPhone(e.target.value)}
                    placeholder="0912 345 678"
                    className="glass-input w-full pl-10 pr-4 py-2.5 text-sm focus:ring-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Mật khẩu</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
                    <input
                      type={showRegPwd ? 'text' : 'password'}
                      required
                      value={regPassword}
                      onChange={e => setRegPassword(e.target.value)}
                      placeholder="≥ 6 ký tự"
                      className="glass-input w-full pl-10 pr-8 py-2.5 text-sm focus:ring-1"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPwd(!showRegPwd)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                    >
                      {showRegPwd ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Xác nhận</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
                    <input
                      type="password"
                      required
                      value={regConfirmPwd}
                      onChange={e => setRegConfirmPwd(e.target.value)}
                      placeholder="••••••"
                      className="glass-input w-full pl-10 pr-4 py-2.5 text-sm focus:ring-1"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={regLoading}
                className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer text-sm mt-1"
              >
                {regLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    Tạo tài khoản
                  </>
                )}
              </button>

              <p className="text-center text-xs text-slate-500 pt-1">
                Đã có tài khoản?{' '}
                <button type="button" onClick={() => setTab('login')} className="text-indigo-400 hover:text-indigo-300 font-semibold underline-offset-2 hover:underline">
                  Đăng nhập
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
