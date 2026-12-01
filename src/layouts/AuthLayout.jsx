import { Link, Outlet } from 'react-router-dom';
import { GraduationCap, ArrowLeft } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-700 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold text-navy-900">SWE Alumni Portal</span>
              <span className="block text-[11px] text-slate-500">Department Network</span>
            </div>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-navy-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>

        <Outlet />
      </div>
    </div>
  );
}
