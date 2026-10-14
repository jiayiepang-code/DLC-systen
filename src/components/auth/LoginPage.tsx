import React, { useState, useEffect, useRef } from 'react';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  GraduationCap,
  ArrowLeft,
  Info,
  Clock,
  RotateCcw,
  AlertCircle,
  User as UserIcon,
  Phone,
  Check,
} from 'lucide-react';
import type { User } from '../../types';
import confetti from 'canvas-confetti';
import {
  authenticateUser,
  registerStudentAccount,
  requestPasswordReset,
  verifyResetCode,
  completePasswordReset,
  getStoredAccounts,
  type StoredAccount,
} from '../../services/authService';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

export type AuthMode =
  | 'LOGIN'
  | 'SIGN_UP'
  | 'FORGOT_PASSWORD'
  | 'VERIFY_CODE'
  | 'SET_NEW_PASSWORD';

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<AuthMode>('LOGIN');

  // Common UI State
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 1. LOGIN STATE
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // 2. SIGN UP STATE (Student Only)
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regGrade, setRegGrade] = useState('Primary 6 (SJKC)');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);

  // 3. FORGOT PASSWORD & VERIFY CODE STATE
  const [resetEmail, setResetEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [simulatedEmailNotification, setSimulatedEmailNotification] = useState<{
    code: string;
    email: string;
  } | null>(null);
  const [countdown, setCountdown] = useState(0);

  // 4. SET NEW PASSWORD STATE
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const clearMessages = () => {
    setErrorMessage(null);
  };

  // ---------------------------------------------------------------------------
  // HANDLERS
  // ---------------------------------------------------------------------------

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setIsLoading(true);

    setTimeout(() => {
      // If user typed custom credentials or clicks quick login
      const result = authenticateUser(email || 'admin@dlc.edu.my', password || 'admin123');
      setIsLoading(false);

      if (result.success && result.user) {
        try {
          confetti({ particleCount: 75, spread: 80, origin: { y: 0.6 } });
        } catch {
          // ignore
        }
        onLogin(result.user);
      } else {
        setErrorMessage(result.error || 'Invalid credentials.');
      }
    }, 500);
  };

  const handleStudentSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (regPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const result = registerStudentAccount({
        fullName: regFullName,
        email: regEmail,
        phoneNumber: regPhone,
        gradeLevel: regGrade,
        password: regPassword,
      });

      setIsLoading(false);

      if (result.success && result.user) {
        try {
          confetti({ particleCount: 90, spread: 90, origin: { y: 0.5 } });
        } catch {
          // ignore
        }
        onLogin(result.user);
      } else {
        setErrorMessage(result.error || 'Registration failed.');
      }
    }, 600);
  };

  const handleSendResetCode = (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setIsLoading(true);

    setTimeout(() => {
      const res = requestPasswordReset(resetEmail);
      setIsLoading(false);

      if (res.success && res.code) {
        setSimulatedEmailNotification({ code: res.code, email: resetEmail });
        setCountdown(60);
        setOtpDigits(['', '', '', '', '', '']);
        setMode('VERIFY_CODE');
      } else {
        setErrorMessage(res.error || 'Email address not registered in system.');
      }
    }, 600);
  };

  const handleOtpChange = (index: number, val: string) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const newDigits = [...otpDigits];
    newDigits[index] = digit;
    setOtpDigits(newDigits);

    if (digit && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length > 0) {
      const newDigits = [...otpDigits];
      for (let i = 0; i < pasted.length; i++) {
        newDigits[i] = pasted[i];
      }
      setOtpDigits(newDigits);
      const nextFocus = Math.min(pasted.length, 5);
      otpInputRefs.current[nextFocus]?.focus();
    }
  };

  const handleVerifyCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    const fullCode = otpDigits.join('');
    if (fullCode.length < 6) {
      setErrorMessage('Please enter all 6 digits of the verification code.');
      return;
    }

    const res = verifyResetCode(resetEmail, fullCode);
    if (res.success) {
      setMode('SET_NEW_PASSWORD');
    } else {
      setErrorMessage(res.error || 'Invalid verification code.');
    }
  };

  const handleSetNewPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (newPassword.length < 6) {
      setErrorMessage('New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const res = completePasswordReset(resetEmail, newPassword);
      setIsLoading(false);

      if (res.success) {
        try {
          confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
        } catch {
          // ignore
        }
        setEmail(resetEmail);
        setPassword(newPassword);
        setMode('LOGIN');
        setSimulatedEmailNotification(null);
      } else {
        setErrorMessage(res.error || 'Failed to update password.');
      }
    }, 500);
  };

  return (
    <div
      className="min-h-screen w-full relative flex items-center justify-center overflow-hidden font-sans selection:bg-[#FBC403] selection:text-[#0D2D63]"
      style={{
        backgroundColor: '#FFFFFF',
        backgroundImage:
          'radial-gradient(circle at 90% 50%, rgba(251, 196, 3, 0.16) 0%, rgba(254, 243, 199, 0.08) 40%, #ffffff 80%)',
      }}
    >
      {/* =================================================================== */}
      {/* LEFT ORGANIC YELLOW WAVE ARTWORK (EXACT FIGMA REPLICA)             */}
      {/* =================================================================== */}
      <div className="absolute top-0 left-0 w-[42%] max-w-[580px] h-full pointer-events-none z-0">
        <svg
          className="w-full h-full"
          viewBox="0 0 600 900"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          {/* Top-left golden backdrop fill */}
          <path
            d="M0 0 H480 C360 80, 280 180, 240 280 C200 380, 180 500, 220 620 C260 740, 180 840, 80 900 H0 V0 Z"
            fill="#FBC403"
            fillOpacity="0.22"
          />

          {/* Secondary wave fill */}
          <path
            d="M0 0 H360 C290 80, 220 160, 180 260 C140 360, 120 480, 160 600 C200 720, 140 820, 0 900 V0 Z"
            fill="#FBC403"
            fillOpacity="0.38"
          />

          {/* Smooth flowing organic ribbon wave from Figma */}
          <path
            d="M210 0 C180 80, 190 140, 230 200 C280 270, 280 360, 220 440 C160 520, 140 600, 170 680 C200 760, 190 830, 120 900"
            stroke="#FBC403"
            strokeWidth="44"
            strokeLinecap="round"
            fill="none"
          />
        </svg>

        {/* Circular Logo Badge (Positioned exactly as in Figma) */}
        <div className="absolute top-12 left-10 sm:top-16 sm:left-14 z-10 pointer-events-auto">
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-white shadow-xl shadow-amber-500/10 border-4 border-white p-2 flex items-center justify-center transition hover:scale-105 duration-200">
            <img
              src="/logo.jpeg"
              alt="Dream Learning Centre"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
        </div>
      </div>

      {/* Simulated Email Verification Banner (Only during password reset) */}
      {simulatedEmailNotification && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4 animate-in slide-in-from-top-4 duration-300">
          <div className="bg-[#0D2D63] border-2 border-[#FBC403] rounded-2xl p-4 shadow-2xl text-white flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FBC403] text-[#0D2D63] flex items-center justify-center flex-shrink-0 font-bold">
              <Mail className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#FBC403]">DLC Email Dispatch</span>
                <span className="text-[10px] text-slate-300">Just now</span>
              </div>
              <p className="text-xs text-slate-200 mt-1">
                Sent to: <span className="font-mono text-white">{simulatedEmailNotification.email}</span>
              </p>
              <div className="mt-2 p-2 bg-slate-900/60 rounded-lg flex items-center justify-between border border-slate-700">
                <span className="text-xs text-slate-300">6-Digit Code:</span>
                <span className="text-base font-black tracking-widest text-[#FBC403] font-mono bg-[#FBC403]/10 px-2.5 py-0.5 rounded border border-[#FBC403]/40">
                  {simulatedEmailNotification.code}
                </span>
              </div>
            </div>
            <button
              onClick={() => setSimulatedEmailNotification(null)}
              className="text-slate-400 hover:text-white text-xs p-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MAIN CENTER CONTAINER (FIGMA 1:1 REPLICA)                          */}
      {/* =================================================================== */}
      <div className="w-full max-w-[390px] sm:max-w-[420px] px-4 py-8 relative z-10 mx-auto">
        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* ================================================================ */}
        {/* VIEW 1: LOGIN (EXACT FIGMA REPLICA)                              */}
        {/* ================================================================ */}
        {mode === 'LOGIN' && (
          <div>
            {/* Title & Subtitle */}
            <div className="mb-6">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0D2D63] tracking-tight">
                Login
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 font-medium">
                Login to access your account
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {/* Email Input */}
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="abc@email.com"
                  className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-1 focus:ring-[#0D2D63] transition"
                />
              </div>

              {/* Password Input with Eye Slash */}
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="w-full pl-11 pr-11 py-3 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-1 focus:ring-[#0D2D63] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                >
                  {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>

              {/* Controls: Remember Me Switch + Forgot Password? */}
              <div className="flex items-center justify-between pt-1">
                {/* Gray toggle switch from Figma */}
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <div
                    onClick={() => setRememberMe(!rememberMe)}
                    className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors duration-200 ease-in-out cursor-pointer ${
                      rememberMe ? 'bg-[#0D2D63]' : 'bg-slate-400'
                    }`}
                  >
                    <div
                      className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                        rememberMe ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </div>
                  <span className="text-xs font-bold text-[#0D2D63]">Remember Me</span>
                </label>

                {/* Forgot Password Link */}
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    clearMessages();
                    setMode('FORGOT_PASSWORD');
                  }}
                  className="text-xs font-bold text-[#0D2D63] hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Solid Yellow LOGIN Button (#FBC403) */}
              <button
                type="submit"
                disabled={isLoading}
                style={{ backgroundColor: '#FBC403' }}
                className="w-full py-3.5 rounded-xl text-[#0D2D63] font-black text-sm uppercase tracking-wider shadow-sm hover:brightness-95 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-[#0D2D63] border-t-transparent rounded-full animate-spin" />
                    <span>LOGGING IN...</span>
                  </>
                ) : (
                  <span>LOGIN</span>
                )}
              </button>
            </form>

            {/* Don't have an account ? Sign Up */}
            <div className="text-center mt-5">
              <span className="text-xs font-bold text-[#0D2D63]">
                Don't have an account ?{' '}
              </span>
              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setMode('SIGN_UP');
                }}
                style={{ color: '#FBC403' }}
                className="text-xs font-black hover:underline cursor-pointer"
              >
                Sign Up
              </button>
            </div>

            {/* "Or login with" Divider */}
            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <span className="relative px-3 bg-white text-[11px] font-medium text-slate-400">
                Or login with
              </span>
            </div>

            {/* 3 Social Login Cards from Figma (Facebook, Google, Apple) */}
            <div className="grid grid-cols-3 gap-3">
              {/* Facebook */}
              <button
                type="button"
                onClick={() => {
                  setEmail('xiaobai@dlc.edu.my');
                  setPassword('student123');
                }}
                title="Student Xiaobai Demo"
                className="py-3 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center transition shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer"
              >
                <svg className="w-5 h-5 text-[#1877F2]" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </button>

              {/* Google */}
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@dlc.edu.my');
                  setPassword('admin123');
                }}
                title="Admin Demo"
                className="py-3 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center transition shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              </button>

              {/* Apple */}
              <button
                type="button"
                onClick={() => {
                  setEmail('cindy.wong@dlc.edu.my');
                  setPassword('tutor123');
                }}
                title="Teacher Cindy Demo"
                className="py-3 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center transition shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer"
              >
                <svg className="w-5 h-5 text-black" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.76 1.05-1.82.93-2.88-.91.04-2.02.61-2.67 1.37-.58.67-1.09 1.76-.95 2.8.03 0 .07.01.1.01.95 0 1.97-.54 2.59-1.3" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* VIEW 2: SIGN UP PAGE                                             */}
        {/* ================================================================ */}
        {mode === 'SIGN_UP' && (
          <div>
            <div className="mb-5">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0D2D63] tracking-tight">
                Sign Up
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
                Create your student account to access classes & materials
              </p>
            </div>

            <form onSubmit={handleStudentSignUpSubmit} className="space-y-3.5">
              {/* Full Name */}
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={regFullName}
                  onChange={(e) => setRegFullName(e.target.value)}
                  placeholder="Student full name"
                  className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-1 focus:ring-[#0D2D63] transition"
                />
              </div>

              {/* Email */}
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="abc@email.com"
                  className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-1 focus:ring-[#0D2D63] transition"
                />
              </div>

              {/* Phone & Academic Level */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+60 12-345 6789"
                    className="w-full pl-11 pr-3 py-3 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-1 focus:ring-[#0D2D63] transition"
                  />
                </div>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={regGrade}
                    onChange={(e) => setRegGrade(e.target.value)}
                    className="w-full pl-11 pr-3 py-3 bg-white border border-slate-300 rounded-xl text-xs text-[#0D2D63] outline-none focus:border-[#0D2D63] focus:ring-1 focus:ring-[#0D2D63] transition appearance-none"
                  >
                    <option value="Primary 1 (SJKC)">Primary 1 (SJKC)</option>
                    <option value="Primary 2 (SJKC)">Primary 2 (SJKC)</option>
                    <option value="Primary 3 (SJKC)">Primary 3 (SJKC)</option>
                    <option value="Primary 4 (SJKC)">Primary 4 (SJKC)</option>
                    <option value="Primary 5 (SJKC)">Primary 5 (SJKC)</option>
                    <option value="Primary 6 (SJKC)">Primary 6 (SJKC)</option>
                    <option value="Form 1 (SMK / UEC)">Form 1 (SMK / UEC)</option>
                    <option value="Form 2 (SMK / UEC)">Form 2 (SMK / UEC)</option>
                    <option value="Form 3 (SMK / UEC)">Form 3 (SMK / UEC)</option>
                    <option value="Form 4 (SPM)">Form 4 (SPM)</option>
                    <option value="Form 5 (SPM)">Form 5 (SPM)</option>
                    <option value="Cambridge Primary">Cambridge Primary</option>
                  </select>
                </div>
              </div>

              {/* Password */}
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showRegPassword ? 'text' : 'password'}
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create password (min 6 chars)"
                  className="w-full pl-11 pr-11 py-3 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-1 focus:ring-[#0D2D63] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowRegPassword(!showRegPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showRegPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>

              {/* Confirm Password */}
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showRegConfirmPassword ? 'text' : 'password'}
                  required
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full pl-11 pr-11 py-3 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-1 focus:ring-[#0D2D63] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showRegConfirmPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>

              {/* SIGN UP Button */}
              <button
                type="submit"
                disabled={isLoading}
                style={{ backgroundColor: '#FBC403' }}
                className="w-full py-3.5 rounded-xl text-[#0D2D63] font-black text-sm uppercase tracking-wider shadow-sm hover:brightness-95 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-[#0D2D63] border-t-transparent rounded-full animate-spin" />
                    <span>CREATING ACCOUNT...</span>
                  </>
                ) : (
                  <span>SIGN UP</span>
                )}
              </button>
            </form>

            {/* Already have an account ? Login */}
            <div className="text-center mt-5">
              <span className="text-xs font-bold text-[#0D2D63]">
                Already have an account ?{' '}
              </span>
              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setMode('LOGIN');
                }}
                style={{ color: '#FBC403' }}
                className="text-xs font-black hover:underline cursor-pointer"
              >
                Login
              </button>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* VIEW 3: FORGOT PASSWORD PAGE                                     */}
        {/* ================================================================ */}
        {mode === 'FORGOT_PASSWORD' && (
          <div>
            <div className="mb-6">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0D2D63] tracking-tight">
                Forgot Password
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 font-medium leading-relaxed">
                Enter your registered email and we'll send you a 6-digit verification code to reset your password.
              </p>
            </div>

            <form onSubmit={handleSendResetCode} className="space-y-4">
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="abc@email.com"
                  className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-1 focus:ring-[#0D2D63] transition"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                style={{ backgroundColor: '#FBC403' }}
                className="w-full py-3.5 rounded-xl text-[#0D2D63] font-black text-sm uppercase tracking-wider shadow-sm hover:brightness-95 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-[#0D2D63] border-t-transparent rounded-full animate-spin" />
                    <span>SENDING CODE...</span>
                  </>
                ) : (
                  <span>SEND CODE</span>
                )}
              </button>
            </form>

            <div className="text-center mt-6">
              <span className="text-xs font-bold text-[#0D2D63]">
                Remember your password ?{' '}
              </span>
              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setMode('LOGIN');
                }}
                style={{ color: '#FBC403' }}
                className="text-xs font-black hover:underline cursor-pointer"
              >
                Login
              </button>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* VIEW 4: VERIFY CODE PAGE                                         */}
        {/* ================================================================ */}
        {mode === 'VERIFY_CODE' && (
          <div>
            <div className="mb-6">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0D2D63] tracking-tight">
                Verify Code
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 font-medium leading-relaxed">
                Enter the 6-digit verification code sent to{' '}
                <span className="font-bold text-[#0D2D63]">{resetEmail}</span>
              </p>
            </div>

            <form onSubmit={handleVerifyCodeSubmit} className="space-y-5">
              <div className="flex justify-between gap-2 sm:gap-2.5" onPaste={handleOtpPaste}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpInputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className={`w-11 sm:w-12 h-14 text-center font-mono text-xl sm:text-2xl font-black rounded-xl border-2 transition outline-none ${
                      digit
                        ? 'border-[#0D2D63] bg-[#0D2D63]/5 text-[#0D2D63]'
                        : 'border-slate-300 bg-white text-[#0D2D63] focus:border-[#FBC403]'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between text-xs font-medium">
                <button
                  type="button"
                  onClick={() => {
                    clearMessages();
                    setMode('FORGOT_PASSWORD');
                  }}
                  className="text-slate-500 hover:text-[#0D2D63] underline"
                >
                  Change email
                </button>

                {countdown > 0 ? (
                  <span className="text-slate-500 font-mono text-[11px] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    Resend in <strong className="text-[#0D2D63]">{countdown}s</strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => handleSendResetCode(e as any)}
                    className="text-[#0D2D63] font-black hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#FBC403]" />
                    <span>Resend code</span>
                  </button>
                )}
              </div>

              <button
                type="submit"
                style={{ backgroundColor: '#FBC403' }}
                className="w-full py-3.5 rounded-xl text-[#0D2D63] font-black text-sm uppercase tracking-wider shadow-sm hover:brightness-95 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                <span>VERIFY CODE</span>
                <Check className="w-4 h-4 stroke-[3]" />
              </button>
            </form>

            <div className="text-center mt-6">
              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setMode('FORGOT_PASSWORD');
                }}
                className="text-xs font-bold text-[#0D2D63] hover:underline flex items-center justify-center gap-1 mx-auto"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Forgot Password</span>
              </button>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* VIEW 5: SET A PASSWORD PAGE                                      */}
        {/* ================================================================ */}
        {mode === 'SET_NEW_PASSWORD' && (
          <div>
            <div className="mb-6">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0D2D63] tracking-tight">
                Set a Password
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 font-medium leading-relaxed">
                Create a new secure password for{' '}
                <span className="font-bold text-[#0D2D63]">{resetEmail}</span>
              </p>
            </div>

            <form onSubmit={handleSetNewPasswordSubmit} className="space-y-4">
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 6 characters)"
                  className="w-full pl-11 pr-11 py-3 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-1 focus:ring-[#0D2D63] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                >
                  {showNewPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>

              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showConfirmNewPassword ? 'text' : 'password'}
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full pl-11 pr-11 py-3 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-1 focus:ring-[#0D2D63] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                >
                  {showConfirmNewPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                style={{ backgroundColor: '#FBC403' }}
                className="w-full py-3.5 rounded-xl text-[#0D2D63] font-black text-sm uppercase tracking-wider shadow-sm hover:brightness-95 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-[#0D2D63] border-t-transparent rounded-full animate-spin" />
                    <span>UPDATING PASSWORD...</span>
                  </>
                ) : (
                  <span>SET PASSWORD</span>
                )}
              </button>
            </form>

            <div className="text-center mt-6">
              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setMode('LOGIN');
                }}
                className="text-xs font-bold text-[#0D2D63] hover:underline flex items-center justify-center gap-1 mx-auto"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Login</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
