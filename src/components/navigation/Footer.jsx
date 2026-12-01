import { Link } from 'react-router-dom';
import { GraduationCap, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-700 text-white">
                <GraduationCap className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold text-navy-900">SWE Alumni Portal</span>
            </div>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed max-w-xs">
              Connecting Software Engineering students, graduates, and faculty in a unified academic and career network.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Portal Links
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/about" className="text-slate-600 hover:text-navy-700">
                  About the Department
                </Link>
              </li>
              <li>
                <Link to="/directory" className="text-slate-600 hover:text-navy-700">
                  Alumni Directory
                </Link>
              </li>
              <li>
                <Link to="/jobs" className="text-slate-600 hover:text-navy-700">
                  Jobs & Internships
                </Link>
              </li>
              <li>
                <Link to="/events" className="text-slate-600 hover:text-navy-700">
                  Upcoming Events
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Department Contact
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
                <span>Department of Software Engineering</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                <span>alumni@swe.university.edu</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Software Engineering Alumni Portal. All rights reserved.</p>
          <p>Shahajalal University of Science and Technology</p>
        </div>
      </div>
    </footer>
  );
}
