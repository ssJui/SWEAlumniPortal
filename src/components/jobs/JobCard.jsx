import { Building2, MapPin, CalendarClock, Briefcase } from 'lucide-react';
import Badge, { StatusBadge } from '../common/Badge';
import Button from '../common/Button';
import { formatDate } from '../../utils/formatters';

export default function JobCard({ job, onViewDetails, showStatus = false }) {
  const typeColor =
    job.type === 'Internship' ? 'blue' : job.type === 'Part-time' ? 'amber' : 'navy';

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge color={typeColor}>{job.type}</Badge>
            <Badge color="slate">{job.workMode}</Badge>
            {showStatus && <StatusBadge status={job.status} />}
          </div>
          <span className="text-xs text-slate-400">Posted {formatDate(job.postedAt)}</span>
        </div>

        <h3 className="mt-3 text-base font-semibold text-slate-900">{job.title}</h3>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-medium text-navy-700">
            <Building2 className="h-3.5 w-3.5 text-slate-400" />
            {job.organization}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {job.location}
          </span>
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-slate-600 leading-relaxed">
          {job.description}
        </p>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <CalendarClock className="h-3.5 w-3.5 text-slate-400" />
          <span>Deadline: {formatDate(job.deadline)}</span>
        </div>
        <Button variant="outline" size="sm" onClick={() => onViewDetails(job)}>
          <Briefcase className="h-3.5 w-3.5" />
          View Details
        </Button>
      </div>
    </div>
  );
}
