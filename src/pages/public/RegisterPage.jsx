import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getDashboardPath } from '../../utils/formatters';
import { Card, CardContent } from '../../components/common/Card';
import { Input, Select } from '../../components/common/FormFields';
import Button from '../../components/common/Button';

export default function RegisterPage() {
  const { register, loading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState('student');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    studentId: '',
    batch: '',
    graduationYear: '',
    semester: '5th Semester',
    company: '',
    position: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Full name is required.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Valid email address is required.';
    }
    if (!form.password || form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (form.password !== form.confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }
    if (!form.batch.trim()) next.batch = 'Batch is required (e.g., Batch 32).';
    if (!form.graduationYear) {
      next.graduationYear = 'Graduation year is required.';
    }
    if (role === 'alumni' && !form.company.trim()) {
      next.company = 'Current company is required for alumni registration.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    try {
      const created = await register({ ...form, role });
      showToast(
        role === 'alumni'
          ? 'Account created! Your alumni profile is pending admin verification.'
          : 'Registration successful! Welcome to the SWE Alumni Portal.',
        'success'
      );
      navigate(getDashboardPath(created.role), { replace: true });
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <Card>
      <CardContent className="p-6 sm:p-8">
        <h1 className="text-xl font-bold text-slate-900">Create your portal account</h1>
        <p className="mt-1 text-sm text-slate-600">
          Register as a Software Engineering Student or Alumnus.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setRole('student')}
            className={`rounded-md py-2 text-xs font-semibold transition-colors ${
              role === 'student'
                ? 'bg-white text-navy-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Current Student
          </button>
          <button
            type="button"
            onClick={() => setRole('alumni')}
            className={`rounded-md py-2 text-xs font-semibold transition-colors ${
              role === 'alumni'
                ? 'bg-white text-navy-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Alumnus / Graduate
          </button>
        </div>

        {serverError && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <Input
            id="reg-name"
            label="Full Name"
            required
            placeholder="e.g., Ayesha Siddika"
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            error={errors.name}
          />

          <Input
            id="reg-email"
            type="email"
            label="Email Address"
            required
            placeholder="name@swe.edu"
            value={form.email}
            onChange={(e) => setField('email', e.target.value)}
            error={errors.email}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              id="reg-batch"
              label="SWE Batch"
              required
              placeholder="e.g., Batch 32"
              value={form.batch}
              onChange={(e) => setField('batch', e.target.value)}
              error={errors.batch}
            />
            <Input
              id="reg-gradYear"
              type="number"
              label={role === 'alumni' ? 'Graduation Year' : 'Expected Graduation'}
              required
              placeholder={role === 'alumni' ? '2022' : '2027'}
              value={form.graduationYear}
              onChange={(e) => setField('graduationYear', e.target.value)}
              error={errors.graduationYear}
            />
          </div>

          {role === 'student' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                id="reg-studentId"
                label="Student ID"
                placeholder="SWE-2023-021"
                value={form.studentId}
                onChange={(e) => setField('studentId', e.target.value)}
              />
              <Select
                id="reg-semester"
                label="Current Semester"
                value={form.semester}
                onChange={(e) => setField('semester', e.target.value)}
                options={[
                  { value: '1st Semester', label: '1st Semester' },
                  { value: '2nd Semester', label: '2nd Semester' },
                  { value: '3rd Semester', label: '3rd Semester' },
                  { value: '4th Semester', label: '4th Semester' },
                  { value: '5th Semester', label: '5th Semester' },
                  { value: '6th Semester', label: '6th Semester' },
                  { value: '7th Semester', label: '7th Semester' },
                  { value: '8th Semester', label: '8th Semester' },
                ]}
              />
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                id="reg-company"
                label="Current Company"
                required
                placeholder="e.g., Brain Station 23"
                value={form.company}
                onChange={(e) => setField('company', e.target.value)}
                error={errors.company}
              />
              <Input
                id="reg-position"
                label="Job Position"
                placeholder="e.g., Software Engineer"
                value={form.position}
                onChange={(e) => setField('position', e.target.value)}
              />
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              id="reg-password"
              type="password"
              label="Password"
              required
              placeholder="Min 6 characters"
              value={form.password}
              onChange={(e) => setField('password', e.target.value)}
              error={errors.password}
            />
            <Input
              id="reg-confirm"
              type="password"
              label="Confirm Password"
              required
              placeholder="Repeat password"
              value={form.confirmPassword}
              onChange={(e) => setField('confirmPassword', e.target.value)}
              error={errors.confirmPassword}
            />
          </div>

          {role === 'alumni' && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Note: Alumni accounts are reviewed by a department administrator before appearing in the public Alumni Directory.
            </p>
          )}

          <Button type="submit" className="w-full" loading={loading}>
            Create {role === 'alumni' ? 'Alumni' : 'Student'} Account
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-navy-700 hover:underline">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
