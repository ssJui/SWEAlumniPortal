import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCircle,
  Users,
  Handshake,
  Briefcase,
  FilePlus2,
  ClipboardList,
  Calendar,
  UserCog,
  UserCheck,
  Megaphone,
  ShieldAlert,
  GraduationCap,
  Home,
  X,
} from 'lucide-react';

const ROLE_NAV = {
  student: [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/profile', label: 'My Profile', icon: UserCircle },
    { to: '/student/directory', label: 'Alumni Directory', icon: Users },
    { to: '/student/mentorship', label: 'Mentorship Requests', icon: Handshake },
    { to: '/student/jobs', label: 'Jobs & Internships', icon: Briefcase },
    { to: '/student/events', label: 'Events', icon: Calendar },
  ],
  alumni: [
    { to: '/alumni/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/alumni/profile', label: 'My Profile', icon: UserCircle },
    { to: '/alumni/directory', label: 'Alumni Directory', icon: Users },
    { to: '/alumni/mentorship', label: 'Mentorship Requests', icon: Handshake },
    { to: '/alumni/jobs/new', label: 'Post a Job', icon: FilePlus2 },
    { to: '/alumni/jobs/my-posts', label: 'My Job Posts', icon: ClipboardList },
    { to: '/alumni/jobs', label: 'Browse Jobs', icon: Briefcase },
    { to: '/alumni/events', label: 'Events', icon: Calendar },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Manage Users', icon: UserCog },
    { to: '/admin/alumni', label: 'Manage Alumni', icon: UserCheck },
    { to: '/admin/jobs', label: 'Manage Jobs', icon: Briefcase },
    { to: '/admin/events', label: 'Manage Events', icon: Calendar },
    { to: '/admin/announcements', label: 'Manage Announcements', icon: Megaphone },
    { to: '/admin/content', label: 'Content Management', icon: ShieldAlert },
  ],
};

export default function Sidebar({ role, open, onClose }) {
  const links = ROLE_NAV[role] || [];

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-700 text-white">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div>
              <span className="block text-sm font-bold text-navy-900">SWE Portal</span>
              <span className="block text-[11px] font-medium capitalize text-slate-500">
                {role} Workspace
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Portal navigation">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to.endsWith('/dashboard') || item.to === '/alumni/jobs'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-navy-50 text-navy-800'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <Home className="h-4 w-4" />
            <span>Public Home Page</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
