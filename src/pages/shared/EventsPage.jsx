import { useState, useEffect, useCallback } from 'react';
import { Search, Calendar } from 'lucide-react';
import { eventService } from '../../services/eventService';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';
import EventCard from '../../components/events/EventCard';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';

export default function EventsPage({ basePath = '/events', isPublic = false }) {
  const { user } = useAuth();
  const [filters, setFilters] = useState({
    search: '',
    status: 'upcoming',
    mode: 'all',
  });
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await eventService.getEvents(filters, user?.id);
      setEvents(data);
    } finally {
      setLoading(false);
    }
  }, [filters, user?.id]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  return (
    <div className={isPublic ? 'mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8' : ''}>
      <PageHeader
        title="Department Events & Workshops"
        subtitle="Discover alumni meetups, technical workshops, career fairs, and seminars."
      />

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search events, speakers, or venues..."
              aria-label="Search events"
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-600/20"
            />
          </div>

          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            aria-label="Filter by event status"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-navy-700 focus:outline-none"
          >
            <option value="all">All Events</option>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past Events</option>
          </select>

          <select
            value={filters.mode}
            onChange={(e) => setFilters({ ...filters, mode: e.target.value })}
            aria-label="Filter by event mode"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-navy-700 focus:outline-none"
          >
            <option value="all">All Formats</option>
            <option value="In-Person">In-Person</option>
            <option value="Online">Online</option>
            <option value="Hybrid">Hybrid</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={Calendar}
            title="No events match your filter"
            description="Try viewing all events or clearing your search query."
            action={
              <Button
                variant="outline"
                onClick={() => setFilters({ search: '', status: 'all', mode: 'all' })}
              >
                Show All Events
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((evt) => (
            <EventCard key={evt.id} event={evt} detailPath={`${basePath}/${evt.id}`} />
          ))}
        </div>
      )}
    </div>
  );
}
