import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, Github, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import { useAuth } from '../../context/AuthContext';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

const BACKEND_URL = import.meta.env.VITE_API_URL;

const handleGoogleLogin = () => {
  window.location.href = `${BACKEND_URL}/auth/google/login`;
};

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail]               = useState('');
  const [password, setPassword]         = useState('');
  const [localError, setLocalError]     = useState('');
  const [emailTouched, setEmailTouched] = useState(false);

  const { login, loading, error, setError, isAuthenticated } = useAuth();
  // Consume global app context safely
  const { isDark } = useApp();

  const navigate  = useNavigate();
  const location  = useLocation();

  // Email strict verification
  const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const isEmailValid = EMAIL_REGEX.test(email);
  const isPasswordValid = password.length > 0;
  const isFormValid = isEmailValid && isPasswordValid;
  const showEmailError = emailTouched && email.length > 0 && !isEmailValid;

  // Redirect to where the user originally tried to go, or home
  const from = location.state?.from?.pathname || '/';

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      console.log('LoginPage: User is already authenticated. Redirecting to home...');
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLocalError('');
    setError(null);

    const result = await login(email, password);
    if (result.success) {
      navigate(from, { replace: true });
    }
  };

  const handleGitHubLogin = () => {
    // Full page redirect — lets the backend handle the OAuth flow via cookies/session
    window.location.href = `${BACKEND_URL}/auth/github/login`;
  };

  const handleGoogleLogin = () => {
  window.location.href = `${BACKEND_URL}/auth/google/login`;
};

  const displayError = localError || error;

  // Dynamic theme class names
  const labelClass = `block text-[15px] font-semibold mb-1.5 ${isDark ? 'text-white' : 'text-slate-900'}`;
  const inputClass = `block w-full pl-11 pr-11 rounded-xl border py-3 text-[15px] font-medium outline-none transition-all duration-200 ${
    isDark
      ? 'border-gray-700 bg-gray-800 text-white placeholder:text-gray-400 focus:bg-gray-900 focus:border-white focus:ring-2 focus:ring-white/30'
      : 'border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-500 focus:bg-white focus:border-[#0B1736] focus:ring-2 focus:ring-[#0B1736]/30'
  }`;
  const socialBtnClass = `flex w-full items-center justify-center gap-3 rounded-xl border px-4 py-3 text-[15px] font-bold shadow-sm transition-all duration-200 ${
    isDark
      ? 'border-gray-700 bg-gray-800 text-white hover:bg-gray-700 hover:border-gray-600'
      : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-400'
  }`;

  return (
    <AuthLayout>
      {/* Success Banner */}
      {location.state?.signupSuccess && (
        <div className={`mb-5 flex items-start gap-3 rounded-xl border px-4 py-3 ${
          isDark ? 'border-emerald-800/60 bg-emerald-950/40' : 'border-emerald-200 bg-emerald-50'
        }`}>
          <CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 shrink-0" />
          <p className={`text-sm font-medium ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
            Account created successfully! Please sign in below.
          </p>
        </div>
      )}

      {/* Error Banner */}
      {displayError && (
        <div className={`mb-5 flex items-start gap-3 rounded-xl border px-4 py-3 ${
          isDark ? 'border-red-800/60 bg-red-950/40' : 'border-red-200 bg-red-50'
        }`}>
          <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 shrink-0" />
          <p className={`text-sm font-medium ${isDark ? 'text-red-300' : 'text-red-700'}`}>{displayError}</p>
        </div>
      )}

      <form className="space-y-5" onSubmit={handleLogin}>
        {/* Email */}
        <div>
          <label htmlFor="email" className={labelClass}>
            Email address
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Mail className={`h-5 w-5 ${isDark ? 'text-gray-400' : 'text-slate-500'}`} />
            </div>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onBlur={() => setEmailTouched(true)}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="you@example.com"
            />
            {isEmailValid && (
              <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
            )}
          </div>
          {showEmailError && (
            <p className="text-xs font-semibold text-red-500 mt-1.5 ml-1 animate-pulse">
              Invalid email format
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="password" className={labelClass}>
              Password
            </label>
            <a href="#" className={`text-sm font-bold transition-colors ${
              isDark ? 'text-blue-400 hover:text-blue-300' : 'text-[#0B1736] hover:text-opacity-80'
            }`}>
              Forgot password?
            </a>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Lock className={`h-5 w-5 ${isDark ? 'text-gray-400' : 'text-slate-500'}`} />
            </div>
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="••••••••"
            />
            <button
              type="button"
              className={`absolute inset-y-0 right-0 pr-3.5 flex items-center transition-colors ${
                isDark ? 'text-gray-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Remember me */}
        <div className="flex items-center pt-1">
          <input
            id="remember-me"
            name="remember-me"
            type="checkbox"
            className="h-[18px] w-[18px] rounded border-slate-300 text-[#0B1736] focus:ring-[#0B1736] transition cursor-pointer"
          />
          <label htmlFor="remember-me" className={`ml-2 block text-[15px] font-medium cursor-pointer ${
            isDark ? 'text-gray-300' : 'text-slate-700'
          }`}>
            Keep me logged in
          </label>
        </div>

        {/* Submit */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={loading || !isFormValid}
            className={`flex w-full justify-center items-center gap-2 rounded-xl px-4 py-3.5 text-[15px] font-bold text-white shadow-md transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed ${
              isDark
                ? 'bg-blue-600 hover:bg-blue-500 focus:ring-2 focus:ring-blue-400'
                : 'bg-[#0B1736] shadow-[0_4px_14px_0_rgb(11,23,54,0.39)] hover:shadow-[0_6px_20px_rgba(11,23,54,0.3)] hover:bg-[#122245] focus:ring-2 focus:ring-[#0B1736]'
            }`}
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
            {loading ? 'Signing in…' : 'Continue'}
          </button>
        </div>
      </form>

      {/* Social Login */}
      <div className="mt-8">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className={`w-full border-t ${isDark ? 'border-gray-700' : 'border-slate-300'}`} />
          </div>
          <div className="relative flex justify-center text-[13px]">
            <span className={`px-4 font-bold tracking-wider ${
              isDark ? 'bg-[#121212] text-gray-400' : 'bg-white text-slate-600'
            }`}>
              OR CONTINUE WITH
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">
          {/* Google — triggers real OAuth */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className={socialBtnClass}
          >
            <svg className="h-5 w-5" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M12.0003 4.75C13.7703 4.75 15.3553 5.36002 16.6053 6.54998L20.0303 3.125C17.9502 1.19 15.2353 0 12.0003 0C7.31028 0 3.25527 2.69 1.28027 6.60998L5.27028 9.70498C6.21525 6.86002 8.87028 4.75 12.0003 4.75Z" fill="#EA4335" />
              <path d="M23.49 12.275C23.49 11.49 23.415 10.73 23.3 10H12V14.51H18.47C18.18 15.99 17.34 17.25 16.08 18.1L19.945 21.1C22.2 19.01 23.49 15.92 23.49 12.275Z" fill="#4285F4" />
              <path d="M5.26498 14.2949C5.02498 13.5699 4.88501 12.7999 4.88501 11.9999C4.88501 11.1999 5.01998 10.4299 5.26498 9.7049L1.275 6.60986C0.46 8.22986 0 10.0599 0 11.9999C0 13.9399 0.46 15.7699 1.28 17.3899L5.26498 14.2949Z" fill="#FBBC05" />
              <path d="M12.0004 24.0001C15.2404 24.0001 17.9654 22.935 19.9454 21.095L16.0804 18.095C15.0054 18.82 13.6204 19.245 12.0004 19.245C8.8704 19.245 6.21537 17.135 5.26538 14.29L1.27539 17.385C3.25539 21.31 7.3104 24.0001 12.0004 24.0001Z" fill="#34A853" />
            </svg>
            Google
          </button>

          {/* GitHub — triggers real OAuth */}
          <button
            type="button"
            onClick={handleGitHubLogin}
            className={socialBtnClass}
          >
            <Github className="h-5 w-5" />
            GitHub
          </button>
        </div>
      </div>

      <p className={`mt-10 text-center text-[15px] font-medium ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>
        Don't have an account?{' '}
        <Link to="/signup" className={`font-bold transition-colors ${
          isDark ? 'text-blue-400 hover:text-blue-300' : 'text-[#0B1736] hover:text-opacity-80'
        }`}>
          Sign up
        </Link>
      </p>
    </AuthLayout>
  );
}