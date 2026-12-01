import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, ArrowRight, CheckCircle2 } from 'lucide-react';
import Badge, { StatusBadge } from '../common/Badge';
import { formatDateTime } from '../../utils/formatters';

export default function EventCard({ event, detailPath }) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge color="navy">{event.category}</Badge>
            <Badge color="slate">{event.mode}</Badge>
          </div>
          <div className="flex items-center gap-1.5">
            {event.isRegistered && (
              <Badge color="green">
                <CheckCircle2 className="h-3 w-3" />
                Registered
              </Badge>
            )}
            <StatusBadge status={event.status} />
          </div>
        </div>

        <h3 className="mt-3 text-base font-semibold text-slate-900">{event.title}</h3>

        <div className="mt-2.5 space-y-1.5 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span>{formatDateTime(event.dateTime)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{event.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span>
              {event.registrationCount} / {event.capacity} registered
            </span>
          </div>
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-slate-600 leading-relaxed">
          {event.description}
        </p>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3.5 flex items-center justify-between">
        <span className="truncate text-xs text-slate-500 max-w-[60%]">
          By {event.organizer}
        </span>
        <Link
          to={detailPath}
          className="inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:text-navy-900"
        >
          Event Details
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
