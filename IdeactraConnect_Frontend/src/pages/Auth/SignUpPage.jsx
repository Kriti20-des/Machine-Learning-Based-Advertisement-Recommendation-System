import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Github, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import { useAuth } from '../../context/AuthContext';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

const BACKEND_URL = import.meta.env.VITE_API_URL;

export default function SignUpPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [fullName, setFullName]                 = useState('');
  const [email, setEmail]                       = useState('');
  const [password, setPassword]                 = useState('');
  const [confirmPassword, setConfirmPassword]   = useState('');
  const [localError, setLocalError]             = useState('');

  const [nameTouched, setNameTouched]                       = useState(false);
  const [emailTouched, setEmailTouched]                     = useState(false);
  const [passwordTouched, setPasswordTouched]               = useState(false);
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);

  const { register, loading, error, setError } = useAuth();
  // Consume global app context safely
  const { isDark } = useApp();

  const navigate = useNavigate();

  // Validations
  const isNameValid = fullName.trim().length > 0;
  
  const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const isEmailValid = EMAIL_REGEX.test(email);

  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>-_=+[\]\\';`,./~`]/.test(password);
  const isLengthValid = password.length >= 8 && password.length <= 64;
  const isPasswordValid = hasUpper && hasLower && hasDigit && hasSpecial && isLengthValid;

  const isConfirmPasswordValid = confirmPassword === password && confirmPassword.length > 0;

  const isFormValid = isNameValid && isEmailValid && isPasswordValid && isConfirmPasswordValid;

  const showNameError = nameTouched && !isNameValid;
  const showEmailError = emailTouched && email.length > 0 && !isEmailValid;
  const showPasswordError = passwordTouched && password.length > 0 && !isPasswordValid;
  const showConfirmPasswordError = confirmPasswordTouched && confirmPassword.length > 0 && !isConfirmPasswordValid;

  // Password strength logic
  const getPasswordStrengthScore = () => {
    if (password.length === 0) return 0;
    let score = 0;
    if (isLengthValid) score += 1;
    if (hasUpper && hasLower) score += 1;
    if (hasDigit) score += 1;
    if (hasSpecial) score += 1;
    return score;
  };
  const score = getPasswordStrengthScore();

  // Submission handler
  const handleSignUp = async (e) => {
    e.preventDefault();
    setLocalError('');
    setError(null);

    if (!isFormValid) {
      setLocalError('Please ensure all fields satisfy the validation criteria.');
      return;
    }

    const result = await register(fullName.trim(), email.trim(), password);
    if (result.success) {
      navigate('/login', { state: { signupSuccess: true } });
    }
  };

  const handleGitHubLogin = () => {
    window.location.href = `${BACKEND_URL}/auth/github/login`;
  };

  const handleGoogleLogin = () => {
    window.location.href = `${BACKEND_URL}/auth/google/login`;
  };

  const displayError = localError || error;

  // Dynamic Theme Styling
  const labelClass = `block text-[15px] font-semibold mb-1.5 ${isDark ? 'text-white' : 'text-slate-900'}`;
  const inputClass = `block w-full pl-11 rounded-xl border py-3 text-[15px] font-medium outline-none transition-all duration-200 ${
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
      {/* Error Banner */}
      {displayError && (
        <div className={`mb-5 flex items-start gap-3 rounded-xl border px-4 py-3 ${
          isDark ? 'border-red-800/60 bg-red-950/40 text-red-300' : 'border-red-200 bg-red-50 text-red-700'
        }`}>
          <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 shrink-0" />
          <p className="text-sm font-medium">{displayError}</p>
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSignUp}>
        {/* Full Name */}
        <div>
          <label htmlFor="name" className={labelClass}>
            Full Name
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <User className={`h-5 w-5 ${isDark ? 'text-gray-400' : 'text-slate-500'}`} />
            </div>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={fullName}
              onBlur={() => setNameTouched(true)}
              onChange={(e) => setFullName(e.target.value)}
              className={`${inputClass} pr-11`}
              placeholder="John Doe"
            />
            {isNameValid && (
              <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
            )}
          </div>
          {showNameError && (
            <p className="text-xs font-semibold text-red-500 mt-1.5 ml-1 animate-pulse">
              Full name is required
            </p>
          )}
        </div>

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
              className={`${inputClass} pr-11`}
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
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Lock className={`h-5 w-5 ${isDark ? 'text-gray-400' : 'text-slate-500'}`} />
            </div>
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={password}
              onBlur={() => setPasswordTouched(true)}
              onChange={(e) => setPassword(e.target.value)}
              className={`${inputClass} pr-20`}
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
            {isPasswordValid && (
              <div className="absolute inset-y-0 right-10 pr-3.5 flex items-center pointer-events-none">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
            )}
          </div>

          {/* Real-time Checklist */}
          <ul className={`text-[11px] font-medium mt-2 space-y-1 ml-1 grid grid-cols-2 p-2.5 rounded-xl border ${
            isDark ? 'bg-gray-800/80 border-gray-700 text-gray-400' : 'bg-slate-50 border-slate-200 text-slate-500'
          }`}>
            <li className={isLengthValid ? "text-emerald-500 flex items-center gap-1 font-semibold" : "flex items-center gap-1"}>
              {isLengthValid ? "✓" : "•"} 8-64 characters
            </li>
            <li className={hasUpper ? "text-emerald-500 flex items-center gap-1 font-semibold" : "flex items-center gap-1"}>
              {hasUpper ? "✓" : "•"} 1 Uppercase letter
            </li>
            <li className={hasLower ? "text-emerald-500 flex items-center gap-1 font-semibold" : "flex items-center gap-1"}>
              {hasLower ? "✓" : "•"} 1 Lowercase letter
            </li>
            <li className={hasDigit ? "text-emerald-500 flex items-center gap-1 font-semibold" : "flex items-center gap-1"}>
              {hasDigit ? "✓" : "•"} 1 Number
            </li>
            <li className={hasSpecial ? "text-emerald-500 flex items-center gap-1 font-semibold" : "flex items-center gap-1"}>
              {hasSpecial ? "✓" : "•"} 1 Special character
            </li>
          </ul>

          {/* Password strength bar */}
          <div className="mt-3 flex gap-1.5 h-[5px]">
            {[1, 2, 3, 4].map((level) => (
              <div
                key={level}
                className={`flex-1 rounded-full transition-colors duration-300 ${
                  score >= level
                    ? score < 2 ? 'bg-red-400' : score < 3 ? 'bg-amber-400' : score < 4 ? 'bg-emerald-400' : 'bg-emerald-500'
                    : (isDark ? 'bg-gray-700' : 'bg-slate-200')
                }`}
              />
            ))}
          </div>
          <p className={`text-[11px] font-semibold mt-1 ml-1 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>Password Strength Indicator</p>
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="confirmPassword" className={labelClass}>
            Confirm Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Lock className={`h-5 w-5 ${isDark ? 'text-gray-400' : 'text-slate-500'}`} />
            </div>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              required
              value={confirmPassword}
              onBlur={() => setConfirmPasswordTouched(true)}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`${inputClass} pr-20`}
              placeholder="••••••••"
            />
            <button
              type="button"
              className={`absolute inset-y-0 right-0 pr-3.5 flex items-center transition-colors ${
                isDark ? 'text-gray-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
            {isConfirmPasswordValid && (
              <div className="absolute inset-y-0 right-10 pr-3.5 flex items-center pointer-events-none">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
            )}
          </div>
          {showConfirmPasswordError && (
            <p className="text-xs font-semibold text-red-500 mt-1.5 ml-1 animate-pulse">
              Passwords do not match
            </p>
          )}
        </div>

        {/* Terms */}
        <div className="flex items-center pt-2">
          <input
            id="terms"
            name="terms"
            type="checkbox"
            required
            className="h-[18px] w-[18px] rounded border-slate-300 text-[#0B1736] focus:ring-[#0B1736] transition cursor-pointer"
          />
          <label htmlFor="terms" className={`ml-2 block text-[15px] font-medium cursor-pointer ${
            isDark ? 'text-gray-300' : 'text-slate-700'
          }`}>
            I agree to the{' '}
            <a href="#" className={`font-bold transition-colors ${
              isDark ? 'text-blue-400 hover:text-blue-300' : 'text-[#0B1736] hover:text-opacity-80'
            }`}>
              Terms &amp; Conditions
            </a>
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
            {loading ? 'Creating Account…' : 'Create Account'}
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
              OR SIGN UP WITH
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">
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
        Already have an account?{' '}
        <Link to="/login" className={`font-bold transition-colors ${
          isDark ? 'text-blue-400 hover:text-blue-300' : 'text-[#0B1736] hover:text-opacity-80'
        }`}>
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}