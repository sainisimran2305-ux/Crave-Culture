import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function SignInPage() {
  const [searchParams] = useSearchParams();
  const initialPortal = searchParams.get('portal') === 'admin' ? 'admin' : 'guest';
  const [role, setRole] = useState(initialPortal);
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetStep, setResetStep] = useState(1);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [myOrders, setMyOrders] = useState([]);

  const { user, isAdmin, login, register, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !isAdmin) {
      apiFetch('/orders/my')
        .then((data) => setMyOrders(data.orders || []))
        .catch(() => {});
    }
  }, [user, isAdmin]);

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setMode('login');
    setError('');
    setStatus('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('');

    if (mode === 'forgot') {
      setSubmitting(true);
      try {
        if (resetStep === 1) {
          const res = await apiFetch('/auth/forgot-password', {
            method: 'POST',
            body: JSON.stringify({ email: email.trim() }),
          });
          setStatus(
            res.devResetCode
              ? `${res.message} Verification code: ${res.devResetCode}`
              : res.message
          );
          setResetStep(2);
        } else {
          const res = await apiFetch('/auth/reset-password', {
            method: 'POST',
            body: JSON.stringify({
              email: email.trim(),
              code: resetCode.trim(),
              newPassword,
            }),
          });
          setStatus(res.message);
          setMode('login');
          setResetStep(1);
          setResetCode('');
          setNewPassword('');
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || password.length < 6) {
      setError('Please enter a valid email address and a password of at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register' && role === 'guest') {
        if (!fullName.trim()) {
          setError('Please enter your full name.');
          setSubmitting(false);
          return;
        }
        await register({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
        });
        navigate('/order-online');
      } else {
        const loggedUser = await login({
          email: email.trim(),
          password,
          portal: role,
        });
        if (loggedUser.role === 'admin' && role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/order-online');
        }
      }
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  // If already logged in, display account summary & orders cleanly
  if (user) {
    return (
      <div className="min-h-screen bg-light-surface-container-low flex flex-col items-center justify-center p-gutter-md lg:p-gutter-xl">
        <div className="w-full max-w-lg flex flex-col gap-gutter-lg">
          <Link
            to="/"
            className="self-start inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Crave Culture</span>
          </Link>

          <main className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
              <div className="flex items-center gap-gutter-sm">
                <span className="w-12 h-12 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    {isAdmin ? 'admin_panel_settings' : 'person'}
                  </span>
                </span>
                <div>
                  <h1 className="font-headline text-headline-md text-light-on-surface">
                    {user.fullName}
                  </h1>
                  <p className="text-body-md text-light-on-surface-variant">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                className="px-gutter-md py-2 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-high"
              >
                Sign Out
              </button>
            </div>

            <div className="flex flex-wrap gap-gutter-sm">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center justify-center h-11 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-on-primary-container"
                >
                  Open Admin Dashboard
                </Link>
              )}
              <Link
                to="/order-online"
                className="inline-flex items-center justify-center h-11 px-gutter-lg rounded-full bg-light-surface-container text-light-on-surface border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-high"
              >
                Order Online
              </Link>
            </div>

            {!isAdmin && (
              <div className="flex flex-col gap-gutter-sm">
                <h2 className="font-title text-title-lg text-light-on-surface">
                  Your Recent Orders
                </h2>
                {myOrders.length === 0 ? (
                  <p className="text-body-md text-light-on-surface-variant">
                    No orders placed yet under this account.
                  </p>
                ) : (
                  <div className="flex flex-col gap-gutter-sm max-h-72 overflow-y-auto">
                    {myOrders.map((ord) => (
                      <div
                        key={ord._id}
                        className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-sm"
                      >
                        <div>
                          <p className="font-mono text-mono-md font-semibold text-light-on-surface">
                            {ord.orderCode}
                          </p>
                          <p className="text-body-md text-light-on-surface-variant">
                            {ord.items.map((i) => `${i.nameSnapshot} x${i.quantity}`).join(', ')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-title text-title-md text-light-primary tabular-nums">
                            ₹{ord.grandTotalInr}
                          </p>
                          <span className="font-label text-label-sm text-light-secondary capitalize">
                            {ord.orderStatus}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-surface-container-low flex flex-col items-center justify-center p-gutter-md lg:p-gutter-xl">
      <div className="w-full max-w-md flex flex-col gap-gutter-lg">
        {/* Back Link */}
        <Link
          to="/"
          className="self-start inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_back
          </span>
          <span>Back to Crave Culture</span>
        </Link>

        {/* Centered Auth Card */}
        <main className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col items-center text-center gap-gutter-sm">
            <span className="w-12 h-12 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                local_cafe
              </span>
            </span>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              {mode === 'register'
                ? 'Create Account'
                : mode === 'forgot'
                  ? 'Reset Password'
                  : 'Welcome Back'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Sign in to track your café orders or manage operations.
            </p>
          </div>

          {/* Role Toggle */}
          <div className="grid grid-cols-2 gap-gutter-xs p-1 rounded-full bg-light-surface-container border border-light-outline-variant">
            <button
              type="button"
              onClick={() => handleRoleSwitch('guest')}
              className={
                role === 'guest'
                  ? 'py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm transition-colors duration-state-change'
                  : 'py-2 rounded-full text-light-on-surface font-label text-label-sm transition-colors duration-state-change'
              }
            >
              Guest Account
            </button>
            <button
              type="button"
              onClick={() => handleRoleSwitch('admin')}
              className={
                role === 'admin'
                  ? 'py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm transition-colors duration-state-change'
                  : 'py-2 rounded-full text-light-on-surface font-label text-label-sm transition-colors duration-state-change'
              }
            >
              Admin Console
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            {mode === 'register' && role === 'guest' && (
              <>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">Full name</span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">
                    Phone number (optional)
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
              </>
            )}

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">Email address</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-3 text-light-outline text-title-md"
                  aria-hidden="true"
                >
                  mail
                </span>
                <input
                  type="email"
                  required
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={role === 'admin' ? 'admin@craveculture.in' : 'you@example.com'}
                  className="w-full pl-10 pr-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </label>

            {mode === 'forgot' ? (
              resetStep === 2 && (
                <>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-light-on-surface">
                      6-Digit Code
                    </span>
                    <input
                      type="text"
                      required
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="123456"
                      className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md font-mono text-light-on-surface"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-light-on-surface">
                      New Password
                    </span>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface"
                    />
                  </label>
                </>
              )
            ) : (
              <label className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-lg text-light-on-surface">Password</span>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setResetStep(1);
                      setError('');
                      setStatus('');
                    }}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-3 text-light-outline text-title-md"
                    aria-hidden="true"
                  >
                    lock
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-12 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 text-light-outline hover:text-light-on-surface"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </label>
            )}

            {error && (
              <p className="text-body-md text-light-error font-label" role="alert">
                {error}
              </p>
            )}
            {status && (
              <p className="text-body-md text-success font-label" role="status">
                {status}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-on-primary-container transition-colors duration-state-change disabled:opacity-60"
            >
              <span>
                {submitting
                  ? 'Please wait...'
                  : mode === 'forgot'
                    ? resetStep === 1
                      ? 'Send Verification Code'
                      : 'Update Password'
                    : mode === 'register'
                      ? 'Create Guest Account'
                      : role === 'admin'
                        ? 'Sign In to Admin'
                        : 'Sign In as Guest'}
              </span>
            </button>
          </form>

          <div className="pt-gutter-md border-t border-light-outline-variant flex items-center justify-between text-body-md text-light-on-surface-variant">
            {role === 'guest' ? (
              mode === 'login' ? (
                <>
                  <span>New to Crave Culture?</span>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError('');
                      setStatus('');
                    }}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Create Guest Account
                  </button>
                </>
              ) : (
                <>
                  <span>Already have an account?</span>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                      setStatus('');
                    }}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Back to Sign In
                  </button>
                </>
              )
            ) : (
              <>
                <span>Quick links:</span>
                <div className="flex items-center gap-gutter-md">
                  <Link
                    to="/order-online"
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Order Online
                  </Link>
                  <Link
                    to="/menu"
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Our Menu
                  </Link>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
