import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '@/components/ui/GlassCard';
import { Mail, Lock, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';

const Login = () => {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Forgot password states
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSuccess, setResetSuccess] = useState(null);
  const [resetError, setResetError] = useState(null);
  const [resetLoading, setResetLoading] = useState(false);

  const { resetPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      navigate('/home');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    try {
      await loginWithGoogle();
      navigate('/home');
    } catch (err) {
      setError(err.message || 'Google Sign-In failed.');
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setResetError(null);
    setResetSuccess(null);
    setResetLoading(true);

    try {
      await resetPassword(resetEmail);
      setResetSuccess('Password reset link sent to your email. Check your inbox.');
      setResetEmail('');
    } catch (err) {
      setResetError(err.message || 'Failed to send reset link.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-12 relative">
      <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full glow-overlay-pink filter blur-3xl opacity-20 animate-float-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full glow-overlay-purple filter blur-3xl opacity-20 animate-float-slow" style={{ animationDelay: '3s' }}></div>


      <GlassCard className="w-full max-w-md border border-white/10" hover={false}>
        <div className="flex flex-col gap-2 items-center text-center mb-8">
          <h2 className="text-2xl font-black text-white tracking-wide">Welcome Back</h2>
          <p className="text-sm text-brand-muted">Sign in to save history and bookmarks</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-brand-error/10 border border-brand-error/20 text-brand-error text-sm flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Email input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-white uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted w-4.5 h-4.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-11 pr-4 py-3 bg-black/30 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white"
              />
            </div>
          </div>

          {/* Password input */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white uppercase tracking-wider">Password</label>
              <button
                type="button"
                onClick={() => {
                  setResetSuccess(null);
                  setResetError(null);
                  setShowResetModal(true);
                }}
                className="text-xs font-semibold text-brand-primary hover:underline"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted w-4.5 h-4.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 bg-black/30 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white"
              />
            </div>
          </div>

          {/* Remember Me — large tap target for mobile */}
          <div
            role="checkbox"
            aria-checked={rememberMe}
            tabIndex={0}
            onClick={() => setRememberMe(prev => !prev)}
            onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') setRememberMe(prev => !prev); }}
            className="flex items-center gap-3 mt-2 cursor-pointer select-none py-2 px-1 rounded-xl"
            style={{ minHeight: 44, WebkitTapHighlightColor: 'transparent' }}
          >
            {/* Custom checkbox box */}
            <div
              className={`
                flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center
                transition-all duration-200
                ${rememberMe
                  ? 'bg-brand-primary border-brand-primary'
                  : 'bg-black/40 border-white/20'
                }
              `}
            >
              {rememberMe && (
                <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </div>
            <span className="text-sm font-semibold text-brand-muted">
              Remember me on this device
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary py-3.5 mt-4 text-sm"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Separator */}
        <div className="relative flex items-center justify-center my-6">
          <div className="absolute w-full border-t border-white/5"></div>
          <span className="relative px-3 bg-brand-bg text-xs font-bold text-brand-muted uppercase tracking-wider">
            Or continue with
          </span>
        </div>

        {/* Google SSO */}
        <button
          onClick={handleGoogleLogin}
          className="btn-secondary w-full py-3.5 text-sm flex items-center justify-center gap-2.5"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="#currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              className="fill-[#4285F4]"
            />
            <path
              fill="#currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              className="fill-[#34A853]"
            />
            <path
              fill="#currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              className="fill-[#FBBC05]"
            />
            <path
              fill="#currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              className="fill-[#EA4335]"
            />
          </svg>
          <span>Google Sign In</span>
        </button>

        <p className="text-center text-xs text-brand-muted mt-8 font-semibold">
          Don't have an account?{' '}
          <Link to="/register" className="text-brand-primary hover:underline">
            Register now
          </Link>
        </p>
      </GlassCard>

      {/* Forgot Password Reset modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-xs">
          <GlassCard className="w-full max-w-sm border border-white/10" hover={false}>
            <div className="flex flex-col gap-2 items-center text-center mb-6">
              <h3 className="text-xl font-bold text-white">Reset Password</h3>
              <p className="text-xs text-brand-muted">Enter your email to receive a password reset link</p>
            </div>

            {resetSuccess ? (
              <div className="flex flex-col items-center gap-4 text-center my-6">
                <CheckCircle2 className="w-12 h-12 text-brand-success" />
                <p className="text-sm text-brand-success font-medium">{resetSuccess}</p>
                <button
                  onClick={() => setShowResetModal(false)}
                  className="btn-primary w-full py-2.5 mt-4 text-sm"
                >
                  Close Window
                </button>
              </div>
            ) : (
              <form onSubmit={handlePasswordReset} className="flex flex-col gap-4">
                {resetError && (
                  <div className="p-3.5 rounded-lg bg-brand-error/10 border border-brand-error/20 text-brand-error text-xs">
                    {resetError}
                  </div>
                )}
                
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-white uppercase tracking-wider">Email Address</label>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 mt-4">
                  <button
                    type="button"
                    onClick={() => setShowResetModal(false)}
                    className="text-xs text-brand-muted hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="btn-primary py-2.5 px-4 text-xs"
                  >
                    {resetLoading ? 'Sending...' : 'Send Link'}
                  </button>
                </div>
              </form>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export default Login;
