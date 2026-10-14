import React, { useState, useEffect, useRef } from 'react';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  Shield,
  ArrowRight,
  Globe,
  Sparkles,
  CheckCircle2,
  GraduationCap,
  ArrowLeft,
  KeyRound,
  Info,
  Clock,
  RotateCcw,
  AlertCircle,
  User as UserIcon,
  Phone,
  Check,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { LanguageCode } from '../../i18n/translations';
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
  const { lang, setLanguage, t } = useI18n();

  const [mode, setMode] = useState<AuthMode>('LOGIN');

  // Common UI State
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // 1. LOGIN STATE
  const [email, setEmail] = useState('admin@dlc.edu.my');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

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

  // Quick 1-click account demo switcher
  const [availableAccounts, setAvailableAccounts] = useState<StoredAccount[]>([]);
  const [showQuickPicker, setShowQuickPicker] = useState(false);

  useEffect(() => {
    setAvailableAccounts(getStoredAccounts());
  }, [mode]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const languages: { code: LanguageCode; label: string; flag: string }[] = [
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'zh-CN', label: '简体中文', flag: '🇨🇳' },
    { code: 'ms', label: 'Bahasa Melayu', flag: '🇲🇾' },
  ];

  const clearMessages = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleSelectAccount = (acc: StoredAccount) => {
    setEmail(acc.user.email);
    setPassword(acc.password);
    clearMessages();
    setShowQuickPicker(false);
  };

  // ---------------------------------------------------------------------------
  // HANDLERS
  // ---------------------------------------------------------------------------

  // Handle Login Submission
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setIsLoading(true);

    setTimeout(() => {
      const result = authenticateUser(email, password);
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

  // Handle Student Sign Up Submission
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

  // Handle Send Verification Code (Forgot Password)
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
        setSuccessMessage(`A 6-digit verification code has been dispatched to ${resetEmail}.`);
      } else {
        setErrorMessage(res.error || 'Email address not registered in system.');
      }
    }, 600);
  };

  // OTP Input Changes
  const handleOtpChange = (index: number, val: string) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const newDigits = [...otpDigits];
    newDigits[index] = digit;
    setOtpDigits(newDigits);

    // Auto-advance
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

  // Handle Verify Code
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
      setSuccessMessage('Code verified! Now create your new password.');
    } else {
      setErrorMessage(res.error || 'Invalid verification code.');
    }
  };

  // Handle Set New Password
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
        setSuccessMessage('Password updated successfully! You can now log in.');
      } else {
        setErrorMessage(res.error || 'Failed to update password.');
      }
    }, 500);
  };

  return (
    <div className="min-h-screen bg-white relative flex flex-col justify-between overflow-hidden font-sans selection:bg-[#FBC403] selection:text-[#0D2D63]">
      {/* Background Radial Tint (matching Figma subtle warm glow on right) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 85% 50%, rgba(251, 196, 3, 0.12) 0%, rgba(254, 243, 199, 0.08) 35%, transparent 70%)',
        }}
      />

      {/* =================================================================== */}
      {/* LEFT FIGMA ORGANIC YELLOW WAVES & LOGO BADGE                        */}
      {/* =================================================================== */}
      <div className="absolute top-0 left-0 w-[450px] sm:w-[520px] md:w-[620px] h-full pointer-events-none z-0 overflow-hidden">
        <svg
          className="absolute top-0 left-0 w-full h-full"
          viewBox="0 0 600 900"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          {/* Soft yellow backdrop wave */}
          <path
            d="M0 0H280C340 180 180 320 220 500C260 680 140 820 180 900H0V0Z"
            fill="#FBC403"
            fillOpacity="0.18"
          />
          {/* Main golden organic wave shape */}
          <path
            d="M0 0H210C270 140 120 260 170 420C210 560 110 720 150 900H0V0Z"
            fill="#FBC403"
            fillOpacity="0.45"
          />
          {/* Curvy yellow ribbon from Figma */}
          <path
            d="M170 0C140 60 160 140 195 200C235 270 215 360 180 430C145 500 115 570 125 640C135 710 170 780 150 850C140 880 110 900 80 900"
            stroke="#FBC403"
            strokeWidth="38"
            strokeLinecap="round"
            fill="none"
          />
        </svg>

        {/* Circular Logo Badge */}
        <div className="absolute top-10 left-8 sm:top-14 sm:left-14 z-10 pointer-events-auto">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white shadow-xl shadow-amber-500/15 border-4 border-white p-1.5 flex items-center justify-center transition hover:scale-105 duration-200">
            <img
              src="/logo.jpeg"
              alt="Dream Learning Centre"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
        </div>
      </div>

      {/* Simulated Email Verification Notification Banner */}
      {simulatedEmailNotification && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4 animate-in slide-in-from-top-4 duration-300">
          <div className="bg-[#0D2D63] border-2 border-[#FBC403] rounded-2xl p-4 shadow-2xl text-white flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FBC403] text-[#0D2D63] flex items-center justify-center flex-shrink-0 font-bold">
              <Mail className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#FBC403] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#FBC403] animate-ping" />
                  DLC Email Dispatch Simulator
                </span>
                <span className="text-[10px] text-slate-300">Just now</span>
              </div>
              <p className="text-xs text-slate-200 mt-1">
                Sent to: <span className="font-mono text-white">{simulatedEmailNotification.email}</span>
              </p>
              <div className="mt-2 p-2 bg-slate-900/60 rounded-lg flex items-center justify-between border border-slate-700">
                <span className="text-xs text-slate-300">Your 6-Digit Code:</span>
                <span className="text-base font-black tracking-widest text-[#FBC403] font-mono bg-[#FBC403]/10 px-2.5 py-0.5 rounded border border-[#FBC403]/40">
                  {simulatedEmailNotification.code}
                </span>
              </div>
              <p className="text-[10px] text-slate-300 mt-1.5 italic">
                (Click the code or type it into the 6 boxes below)
              </p>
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

      {/* Top Header: Quick Demo Selector & Language Switcher */}
      <header className="p-4 sm:p-6 flex items-center justify-end max-w-7xl w-full mx-auto relative z-20">
        <div className="flex items-center gap-2">
          {/* Quick Demo Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowQuickPicker(!showQuickPicker)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition border border-slate-200 shadow-2xs"
            >
              <Shield className="w-3.5 h-3.5 text-[#0D2D63]" />
              <span className="hidden sm:inline">1-Click Demo Accounts</span>
              <span className="sm:hidden">Accounts</span>
            </button>

            {showQuickPicker && (
              <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                <div className="text-[10px] uppercase font-bold text-slate-400 px-2 py-1 tracking-wider">
                  Select Quick Test Account:
                </div>
                {availableAccounts.slice(0, 3).map((acc) => (
                  <button
                    key={acc.user.id}
                    type="button"
                    onClick={() => handleSelectAccount(acc)}
                    className="w-full text-left p-2 rounded-xl hover:bg-amber-50/70 transition flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-xs">
                        {acc.user.role === 'SUPER_ADMIN' ? '🛡️' : acc.user.role === 'TUTOR' ? '👩‍🏫' : '👨‍🎓'}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#0D2D63]">
                          {acc.user.lastName} {acc.user.firstName}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {acc.user.email}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] text-[#0D2D63] font-bold group-hover:underline">
                      Use
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Language Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 p-1 rounded-xl">
            <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
            {languages.map((l) => (
              <button
                key={l.code}
                onClick={() => setLanguage(l.code)}
                className={`px-2 py-1 rounded-lg text-xs font-semibold transition ${
                  lang === l.code
                    ? 'bg-[#0D2D63] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{l.flag}</span> <span className="hidden sm:inline">{l.label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* =================================================================== */}
      {/* MAIN CENTER CONTAINER                                               */}
      {/* =================================================================== */}
      <main className="flex-1 flex items-center justify-center p-4 relative z-10 my-auto">
        <div className="w-full max-w-[390px] sm:max-w-[430px] space-y-4">
          {/* Alerts */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
          {successMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* ============================================================== */}
          {/* PAGE 1: LOGIN PAGE (FIGMA DESIGN)                             */}
          {/* ============================================================== */}
          {mode === 'LOGIN' && (
            <div>
              <div className="mb-6">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0D2D63] tracking-tight">
                  Login
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5 font-medium">
                  Login to access your account
                </p>
              </div>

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
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-2xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-2 focus:ring-[#0D2D63]/20 transition shadow-2xs"
                  />
                </div>

                {/* Password Input */}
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
                    className="w-full pl-11 pr-11 py-3 bg-white border border-slate-300 rounded-2xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-2 focus:ring-[#0D2D63]/20 transition shadow-2xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Controls: Remember Me + Forgot Password */}
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <div
                      onClick={() => setRememberMe(!rememberMe)}
                      className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors duration-200 ease-in-out cursor-pointer ${
                        rememberMe ? 'bg-[#0D2D63]' : 'bg-slate-300'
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

                {/* Vibrant Yellow LOGIN Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  style={{ backgroundColor: '#FBC403' }}
                  className="w-full py-3.5 rounded-2xl text-[#0D2D63] font-black text-sm uppercase tracking-wider shadow-md hover:brightness-95 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-3"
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

              {/* Sign Up Link */}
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

              {/* Social Login Divider & Buttons */}
              <div className="relative my-6 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <span className="relative px-3 bg-white text-[11px] font-medium text-slate-400">
                  Or login with
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEmail('tan.weilun@dlc.edu.my');
                    setPassword('student123');
                    setSuccessMessage('Student demo selected. Click LOGIN.');
                  }}
                  title="Login with Facebook / Student"
                  className="py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center transition shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer"
                >
                  <svg className="w-5 h-5 text-[#1877F2]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEmail('admin@dlc.edu.my');
                    setPassword('admin123');
                    setSuccessMessage('Admin demo selected. Click LOGIN.');
                  }}
                  title="Login with Google / Admin"
                  className="py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center transition shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer"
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

                <button
                  type="button"
                  onClick={() => {
                    setEmail('cindy.wong@dlc.edu.my');
                    setPassword('tutor123');
                    setSuccessMessage('Teacher Cindy demo selected. Click LOGIN.');
                  }}
                  title="Login with Apple / Teacher"
                  className="py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center transition shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer"
                >
                  <svg className="w-5 h-5 text-black" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.76 1.05-1.82.93-2.88-.91.04-2.02.61-2.67 1.37-.58.67-1.09 1.76-.95 2.8.03 0 .07.01.1.01.95 0 1.97-.54 2.59-1.3" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* PAGE 2: SIGN UP PAGE (STUDENTS ONLY)                           */}
          {/* ============================================================== */}
          {mode === 'SIGN_UP' && (
            <div>
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2">
                  <span
                    style={{ backgroundColor: '#FBC403' }}
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-black text-[#0D2D63]"
                  >
                    Student Account
                  </span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0D2D63] tracking-tight">
                  Sign Up
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
                  Create your student account to access classes & materials
                </p>
              </div>

              {/* Staff policy notice */}
              <div className="p-3 bg-amber-50/80 border border-[#FBC403]/70 rounded-2xl text-[11px] text-[#0D2D63] flex items-start gap-2 mb-4">
                <Info className="w-4 h-4 flex-shrink-0 text-amber-600 mt-0.5" />
                <span>
                  <strong>Staff Note:</strong> Tutor & Admin accounts cannot sign up here. Credentials are pre-set by DLC Administration.
                </span>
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
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-2xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-2 focus:ring-[#0D2D63]/20 transition shadow-2xs"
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
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-2xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-2 focus:ring-[#0D2D63]/20 transition shadow-2xs"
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
                      className="w-full pl-11 pr-3 py-3 bg-white border border-slate-300 rounded-2xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-2 focus:ring-[#0D2D63]/20 transition shadow-2xs"
                    />
                  </div>
                  <div className="relative">
                    <GraduationCap className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={regGrade}
                      onChange={(e) => setRegGrade(e.target.value)}
                      className="w-full pl-11 pr-3 py-3 bg-white border border-slate-300 rounded-2xl text-xs text-[#0D2D63] outline-none focus:border-[#0D2D63] focus:ring-2 focus:ring-[#0D2D63]/20 transition shadow-2xs appearance-none"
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
                      <option value="Cambridge Secondary">Cambridge Secondary</option>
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
                    className="w-full pl-11 pr-11 py-3 bg-white border border-slate-300 rounded-2xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-2 focus:ring-[#0D2D63]/20 transition shadow-2xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
                    className="w-full pl-11 pr-11 py-3 bg-white border border-slate-300 rounded-2xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-2 focus:ring-[#0D2D63]/20 transition shadow-2xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showRegConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* SIGN UP Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  style={{ backgroundColor: '#FBC403' }}
                  className="w-full py-3.5 rounded-2xl text-[#0D2D63] font-black text-sm uppercase tracking-wider shadow-md hover:brightness-95 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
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

          {/* ============================================================== */}
          {/* PAGE 3: FORGOT PASSWORD PAGE                                   */}
          {/* ============================================================== */}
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
                {/* Email Input */}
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
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-2xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-2 focus:ring-[#0D2D63]/20 transition shadow-2xs"
                  />
                </div>

                {/* SEND CODE Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  style={{ backgroundColor: '#FBC403' }}
                  className="w-full py-3.5 rounded-2xl text-[#0D2D63] font-black text-sm uppercase tracking-wider shadow-md hover:brightness-95 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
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

              {/* Back to Login */}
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

          {/* ============================================================== */}
          {/* PAGE 4: VERIFY CODE PAGE (AFTER GETTING EMAIL CODE)           */}
          {/* ============================================================== */}
          {mode === 'VERIFY_CODE' && (
            <div>
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span
                    style={{ backgroundColor: '#FBC403' }}
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-black text-[#0D2D63]"
                  >
                    Email Verification
                  </span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0D2D63] tracking-tight">
                  Verify Code
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5 font-medium leading-relaxed">
                  Enter the 6-digit code sent to{' '}
                  <span className="font-bold text-[#0D2D63]">{resetEmail}</span>
                </p>
              </div>

              <form onSubmit={handleVerifyCodeSubmit} className="space-y-5">
                {/* 6 Individual Digit Boxes */}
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
                      className={`w-11 sm:w-12 h-14 text-center font-mono text-xl sm:text-2xl font-black rounded-2xl border-2 transition outline-none ${
                        digit
                          ? 'border-[#0D2D63] bg-[#0D2D63]/5 text-[#0D2D63]'
                          : 'border-slate-300 bg-white text-[#0D2D63] focus:border-[#FBC403]'
                      }`}
                    />
                  ))}
                </div>

                {/* Resend Code Countdown */}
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

                {/* VERIFY CODE Button */}
                <button
                  type="submit"
                  style={{ backgroundColor: '#FBC403' }}
                  className="w-full py-3.5 rounded-2xl text-[#0D2D63] font-black text-sm uppercase tracking-wider shadow-md hover:brightness-95 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <span>VERIFY CODE</span>
                  <Check className="w-4 h-4 stroke-[3]" />
                </button>
              </form>

              {/* Back Link */}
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

          {/* ============================================================== */}
          {/* PAGE 5: SET A PASSWORD PAGE                                    */}
          {/* ============================================================== */}
          {mode === 'SET_NEW_PASSWORD' && (
            <div>
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span
                    style={{ backgroundColor: '#FBC403' }}
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-black text-[#0D2D63]"
                  >
                    Final Step
                  </span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0D2D63] tracking-tight">
                  Set a Password
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5 font-medium leading-relaxed">
                  Create a new secure password for{' '}
                  <span className="font-bold text-[#0D2D63]">{resetEmail}</span>
                </p>
              </div>

              <form onSubmit={handleSetNewPasswordSubmit} className="space-y-4">
                {/* New Password */}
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
                    className="w-full pl-11 pr-11 py-3 bg-white border border-slate-300 rounded-2xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-2 focus:ring-[#0D2D63]/20 transition shadow-2xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Confirm New Password */}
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
                    className="w-full pl-11 pr-11 py-3 bg-white border border-slate-300 rounded-2xl text-xs sm:text-sm text-[#0D2D63] placeholder-slate-400 outline-none focus:border-[#0D2D63] focus:ring-2 focus:ring-[#0D2D63]/20 transition shadow-2xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                  >
                    {showConfirmNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* SET PASSWORD Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  style={{ backgroundColor: '#FBC403' }}
                  className="w-full py-3.5 rounded-2xl text-[#0D2D63] font-black text-sm uppercase tracking-wider shadow-md hover:brightness-95 active:scale-[0.99] transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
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

              {/* Back to Login */}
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
      </main>

      {/* Footer */}
      <footer className="p-4 text-center text-xs text-slate-400 relative z-10">
        Dream Learning Centre (梦想补习中心) • All-in-One Cloud Management System 2026
      </footer>
    </div>
  );
};
