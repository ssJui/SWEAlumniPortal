import { Link } from 'react-router-dom';
import { Building2, MapPin, GraduationCap, Handshake, ArrowRight } from 'lucide-react';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';

export default function AlumniCard({ alumni, detailPath }) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar name={alumni.name} photo={alumni.photo} size="lg" />
            <div className="min-w-0">
              <h3 className="truncate text-base font-semibold text-slate-900">
                {alumni.name}
              </h3>
              <p className="truncate text-sm font-medium text-navy-700">
                {alumni.position || 'Software Engineer'}
              </p>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="truncate">{alumni.company || 'Independent'}</span>
              </div>
            </div>
          </div>
          {alumni.mentorshipAvailable && (
            <Badge color="green" className="shrink-0">
              <Handshake className="h-3 w-3" />
              Mentor
            </Badge>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
            {alumni.batch} {alumni.graduationYear ? `(${alumni.graduationYear})` : ''}
          </span>
          {alumni.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              {alumni.location}
            </span>
          )}
        </div>

        {alumni.bio && (
          <p className="mt-3 line-clamp-2 text-sm text-slate-600 leading-relaxed">
            {alumni.bio}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-1.5">
          {(alumni.skills || []).slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
            >
              {skill}
            </span>
          ))}
          {(alumni.skills || []).length > 4 && (
            <span className="rounded-md bg-slate-50 px-2 py-0.5 text-xs text-slate-500">
              +{alumni.skills.length - 4} more
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-3.5 flex items-center justify-between">
        <span className="text-xs text-slate-500">
          {alumni.mentorshipAvailable ? 'Accepting mentorship' : 'Networking profile'}
        </span>
        <Link
          to={detailPath}
          className="inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:text-navy-900"
        >
          View Profile
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
