import { type FormEvent, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@/app/hooks';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Logo } from '@/components/Logo';
import { setCredentials } from '@/features/auth/authSlice';
import { useLoginMutation } from '@/services/authApi';
import { normalizeApiError } from '@/services/errorUtils';

interface LocationState {
  from?: { pathname?: string };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [login, { isLoading }] = useLoginMutation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const redirectTo = (location.state as LocationState | null)?.from?.pathname || '/dashboard';

  const validate = (): boolean => {
    const nextErrors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = 'Login ID / email is required.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;

    setSubmitError(null);
    if (!validate()) return;

    try {
      const response = await login({
        email: email.trim(),
        password,
      }).unwrap();

      dispatch(setCredentials({ token: response.token }));
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setSubmitError(normalizeApiError(error, 'Unable to sign in. Please check your credentials.'));
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#1b2226] px-6 py-10">
      {/* Desaturated architectural office corridor backdrop matching Figma */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
      >
        <defs>
          <linearGradient id="office-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="50%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id="office-ceiling" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#office-floor)" />
        <polygon points="0,0 1440,0 1080,330 360,330" fill="url(#office-ceiling)" opacity="0.7" />
        <polygon points="0,0 360,330 360,610 0,900" fill="#1e293b" opacity="0.75" />
        <polygon points="1440,0 1080,330 1080,610 1440,900" fill="#1e293b" opacity="0.75" />
        <rect x="440" y="345" width="560" height="240" fill="#334155" opacity="0.45" />
        <line x1="360" y1="330" x2="1080" y2="330" stroke="#64748b" strokeWidth="2" opacity="0.4" />
        <line
          x1="360"
          y1="610"
          x2="1080"
          y2="610"
          stroke="#64748b"
          strokeWidth="2"
          opacity="0.35"
        />
        <rect x="520" y="50" width="120" height="45" rx="4" fill="#cbd5e1" opacity="0.22" />
        <rect x="800" y="50" width="120" height="45" rx="4" fill="#cbd5e1" opacity="0.22" />
        <rect x="560" y="160" width="90" height="30" rx="3" fill="#cbd5e1" opacity="0.2" />
        <rect x="790" y="160" width="90" height="30" rx="3" fill="#cbd5e1" opacity="0.2" />
        <rect x="455" y="310" width="46" height="295" fill="#0d4a47" opacity="0.65" />
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/70 via-slate-900/55 to-slate-950/75"
      />

      <main className="relative z-10 flex w-full max-w-5xl flex-col items-center justify-between gap-12 lg:flex-row">
        <section className="max-w-lg text-center lg:text-left">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
            Welcome to the
            <br />
            Crowd Management System
          </h1>
        </section>

        <section
          aria-label="Sign in"
          className="w-full max-w-[380px] overflow-hidden rounded-lg bg-white shadow-2xl"
        >
          <div className="kloudspot-mesh-bg relative flex h-28 items-center justify-center overflow-hidden">
            <svg
              aria-hidden="true"
              viewBox="0 0 380 112"
              fill="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
            >
              <path
                d="M-10 90 L80 40 L170 95 L260 35 L390 85 M40 112 L130 65 L230 105 L330 50"
                stroke="#5EEAD4"
                strokeWidth="0.9"
              />
            </svg>
            <Logo className="relative z-10 scale-105" />
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5 px-6 pb-7 pt-7">
            <Input
              label="Log In"
              requiredMark
              type="email"
              name="email"
              autoComplete="username"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              error={fieldErrors.email}
            />

            <Input
              label="Password"
              requiredMark
              type={showPassword ? 'text' : 'password'}
              name="password"
              autoComplete="current-password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              error={fieldErrors.password}
              rightAdornment={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="rounded p-1 text-slate-400 transition-colors hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              }
            />

            {submitError && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
              >
                {submitError}
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              isLoading={isLoading}
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? 'Signing in...' : 'Login'}
            </Button>
          </form>
        </section>
      </main>
    </div>
  );
}
