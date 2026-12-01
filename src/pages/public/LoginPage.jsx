import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getDashboardPath } from '../../utils/formatters';
import { Card, CardContent } from '../../components/common/Card';
import { Input } from '../../components/common/FormFields';
import Button from '../../components/common/Button';

export default function LoginPage() {
  const { login, loginAsDemoRole, loading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const next = {};
    if (!email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!password) {
      next.password = 'Password is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.name}!`, 'success');
      const target = location.state?.from || getDashboardPath(user.role);
      navigate(target, { replace: true });
    } catch (err) {
      setServerError(err.message);
    }
  };

  const handleDemoLogin = async (role) => {
    setServerError('');
    try {
      const user = await loginAsDemoRole(role);
      showToast(`Signed in as ${user.name} (${role})`, 'success');
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <Card>
      <CardContent className="p-6 sm:p-8">
        <h1 className="text-xl font-bold text-slate-900">Sign in to your account</h1>
        <p className="mt-1 text-sm text-slate-600">
          Access your Student, Alumni, or Administrator workspace.
        </p>

        {serverError && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <Input
            id="login-email"
            type="email"
            label="Email Address"
            required
            placeholder="name@swe.edu"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors({ ...errors, email: '' });
            }}
            error={errors.email}
          />

          <Input
            id="login-password"
            type="password"
            label="Password"
            required
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors({ ...errors, password: '' });
            }}
            error={errors.password}
          />

          <div className="flex items-center justify-end">
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-navy-700 hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <Button type="submit" className="w-full" loading={loading}>
            Sign In
          </Button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Quick Demo Access (Frontend Preview)
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Switch between the three PRD user roles instantly (password for all demo accounts: <code className="rounded bg-slate-100 px-1 py-0.5">password123</code>).
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={loading}
              onClick={() => handleDemoLogin('student')}
            >
              Student
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={loading}
              onClick={() => handleDemoLogin('alumni')}
            >
              Alumni
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={loading}
              onClick={() => handleDemoLogin('admin')}
            >
              Admin
            </Button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-navy-700 hover:underline">
            Register here
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
