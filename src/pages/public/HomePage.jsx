import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Handshake,
  Briefcase,
  Calendar,
  Megaphone,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';
import { alumniService } from '../../services/alumniService';
import { jobService } from '../../services/jobService';
import { eventService } from '../../services/eventService';
import { announcementService } from '../../services/announcementService';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPath, formatDate } from '../../utils/formatters';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import AlumniCard from '../../components/directory/AlumniCard';
import EventCard from '../../components/events/EventCard';
import JobCard from '../../components/jobs/JobCard';
import JobDetailModal from '../../components/jobs/JobDetailModal';

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const [content, setContent] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [alumni, setAlumni] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [events, setEvents] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    Promise.all([
      announcementService.getPortalContent(),
      announcementService.getPublishedAnnouncements('All'),
      alumniService.getApprovedAlumni(),
      jobService.getActiveJobs(),
      eventService.getEvents({ status: 'upcoming' }, user?.id),
    ]).then(([portalContent, anns, alumList, jobList, evtList]) => {
      setContent(portalContent);
      setAnnouncements(anns.slice(0, 3));
      setAlumni(alumList.slice(0, 3));
      setJobs(jobList.slice(0, 2));
      setEvents(evtList.slice(0, 3));
    });
  }, [user?.id]);

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-navy-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-slate-100">
                <GraduationCap className="h-3.5 w-3.5" />
                {content?.heroTagline || 'Department of Software Engineering • Official Alumni Network'}
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {content?.heroTitle ||
                  'Connect Students, Alumni, and Industry Opportunities in One Place.'}
              </h1>
              <p className="mt-4 max-w-2xl text-base text-slate-300 leading-relaxed">
                {content?.heroDescription ||
                  'Discover verified Software Engineering graduates, request 1-on-1 career mentorship, explore curated jobs and internships, and stay engaged with department events.'}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                {isAuthenticated && user ? (
                  <Link to={getDashboardPath(user.role)}>
                      <Button size="lg" variant="heroPrimary">
                        Open {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Dashboard
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/register">
                        <Button size="lg" variant="heroPrimary">
                          Join the Portal
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                    </Link>
                    <Link to="/login">
                        <Button size="lg" variant="heroOutline">
                          Member Sign In
                        </Button>
                    </Link>
                  </>
                )}
                <Link to="/directory">
                    <Button size="lg" variant="heroSecondary">
                      Browse Alumni
                    </Button>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-5">
              <div className="rounded-xl border border-white/15 bg-white/5 p-5">
                <Users className="h-6 w-6 text-sky-300" />
                <p className="mt-3 text-2xl font-bold tabular-nums">{alumni.length}+</p>
                <p className="mt-1 text-xs text-slate-300">Verified Alumni Mentors & Professionals</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 p-5">
                <Handshake className="h-6 w-6 text-emerald-300" />
                <p className="mt-3 text-2xl font-bold">1-on-1</p>
                <p className="mt-1 text-xs text-slate-300">Structured Student-Alumni Mentorship</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 p-5">
                <Briefcase className="h-6 w-6 text-amber-300" />
                <p className="mt-3 text-2xl font-bold tabular-nums">{jobs.length}+</p>
                <p className="mt-1 text-xs text-slate-300">Active Internships & Software Roles</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 p-5">
                <Calendar className="h-6 w-6 text-sky-300" />
                <p className="mt-3 text-2xl font-bold tabular-nums">{events.length}+</p>
                <p className="mt-1 text-xs text-slate-300">Upcoming Workshops & Alumni Events</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Announcements */}
      {announcements.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-navy-700" />
              <h2 className="text-xl font-bold text-slate-900">Department Announcements</h2>
            </div>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {announcements.map((ann) => (
              <div
                key={ann.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge color={ann.priority === 'important' ? 'amber' : 'navy'}>
                    {ann.category}
                  </Badge>
                  <span className="text-xs text-slate-400">{formatDate(ann.createdAt)}</span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-slate-900">{ann.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{ann.summary}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Alumni */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Featured Software Engineering Alumni</h2>
            <p className="mt-1 text-sm text-slate-600">
              Explore graduates working across software engineering, cloud, ML, and QA roles.
            </p>
          </div>
          <Link
            to="/directory"
            className="inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:text-navy-900 shrink-0"
          >
            Full Directory
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {alumni.map((item) => (
            <AlumniCard
              key={item.id}
              alumni={item}
              detailPath={`/directory/${item.id}`}
            />
          ))}
        </div>
      </section>

      {/* Active Jobs */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Latest Jobs & Internships</h2>
            <p className="mt-1 text-sm text-slate-600">
              Curated career openings shared directly by SWE alumni.
            </p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:text-navy-900 shrink-0"
          >
            All Opportunities
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} onViewDetails={setSelectedJob} />
          ))}
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Upcoming Department Events</h2>
            <p className="mt-1 text-sm text-slate-600">
              Workshops, networking nights, and career readiness bootcamps.
            </p>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1 text-sm font-semibold text-navy-700 hover:text-navy-900 shrink-0"
          >
            All Events
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((evt) => (
            <EventCard key={evt.id} event={evt} detailPath={`/events/${evt.id}`} />
          ))}
        </div>
      </section>

      <JobDetailModal
        job={selectedJob}
        isOpen={Boolean(selectedJob)}
        onClose={() => setSelectedJob(null)}
        isAuthenticated={isAuthenticated}
      />
    </div>
  );
}
