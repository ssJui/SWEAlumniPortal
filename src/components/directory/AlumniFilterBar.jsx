import { Search, RotateCcw } from 'lucide-react';
import Button from '../common/Button';

export default function AlumniFilterBar({ filters, options, onChange, onReset }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative sm:col-span-2 lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search by name, company, role, or skill..."
            aria-label="Search alumni"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-600/20"
          />
        </div>

        <select
          value={filters.graduationYear}
          onChange={(e) => onChange({ ...filters, graduationYear: e.target.value })}
          aria-label="Filter by graduation year"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-600/20"
        >
          <option value="all">All Graduation Years</option>
          {(options.graduationYears || []).map((yr) => (
            <option key={yr} value={yr}>
              Class of {yr}
            </option>
          ))}
        </select>

        <select
          value={filters.company}
          onChange={(e) => onChange({ ...filters, company: e.target.value })}
          aria-label="Filter by company"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-600/20"
        >
          <option value="all">All Companies</option>
          {(options.companies || []).map((company) => (
            <option key={company} value={company}>
              {company}
            </option>
          ))}
        </select>

        <select
          value={filters.skill}
          onChange={(e) => onChange({ ...filters, skill: e.target.value })}
          aria-label="Filter by skill"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-600/20"
        >
          <option value="all">All Skills</option>
          {(options.skills || []).map((skill) => (
            <option key={skill} value={skill}>
              {skill}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center gap-4">
          <select
            value={filters.role}
            onChange={(e) => onChange({ ...filters, role: e.target.value })}
            aria-label="Filter by job role"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-navy-700 focus:outline-none"
          >
            <option value="all">All Job Roles</option>
            {(options.roles || []).map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(filters.mentorshipOnly)}
              onChange={(e) =>
                onChange({ ...filters, mentorshipOnly: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-navy-700 focus:ring-navy-600"
            />
            Mentorship available only
          </label>
        </div>

        <Button variant="ghost" size="sm" onClick={onReset}>
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Filters
        </Button>
      </div>
    </div>
  );
}
