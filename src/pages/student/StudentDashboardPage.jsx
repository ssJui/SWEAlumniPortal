import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Handshake,
  Briefcase,
  Calendar,
  UserCheck,
  Megaphone,
  ArrowRight,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { profileService } from '../../services/profileService';
import { mentorshipService } from '../../services/mentorshipService';
import { jobService } from '../../services/jobService';
import { eventService } from '../../services/eventService';
import { announcementService } from '../../services/announcementService';
import { PageHeader } from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import Badge, { StatusBadge } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { formatDate, formatDateTime } from '../../utils/formatters';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [completeness, setCompleteness] = useState(0);
  const [mentorships, setMentorships] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    if (!user?.id) return;
    Promise.all([
      profileService.getProfileByUserId(user.id),
      mentorshipService.getStudentRequests(user.id),
      jobService.getActiveJobs(),
      eventService.getEvents({ status: 'upcoming' }, user.id),
      announcementService.getPublishedAnnouncements('Students'),
    ]).then(([prof, mentList, jobList, evtList, annList]) => {
      setCompleteness(profileService.computeCompleteness(prof));
      setMentorships(mentList);
      setJobs(jobList.slice(0, 3));
      setEvents(evtList.slice(0, 3));
      setAnnouncements(annList.slice(0, 3));
    });
  }, [user?.id]);

  const acceptedCount = mentorships.filter((m) => m.status === 'accepted').length;
  const registeredEventsCount = events.filter((e) => e.isRegistered).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user?.name}`}
        subtitle="Track your mentorship requests, discover internships, and stay updated with SWE department events."
        action={
          <Link to="/student/directory">
            <Button>
              <Users className="h-4 w-4" />
              Find an Alumni Mentor
            </Button>
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Profile Completion"
          value={`${completeness}%`}
          subtitle={completeness < 100 ? 'Complete your skills & links' : 'Profile looking great'}
          icon={UserCheck}
          tone="navy"
        />
        <StatCard
          label="Mentorship Requests"
          value={mentorships.length}
          subtitle={`${acceptedCount} accepted by alumni`}
          icon={Handshake}
          tone="green"
        />
        <StatCard
          label="Active Jobs & Internships"
          value={jobs.length}
          subtitle="Open opportunities"
          icon={Briefcase}
          tone="blue"
        />
        <StatCard
          label="Upcoming Events"
          value={events.length}
          subtitle={`${registeredEventsCount} registered`}
          icon={Calendar}
          tone="amber"
        />
      </div>

      {announcements.length > 0 && (
        <Card>
          <CardHeader
            title="Department Announcements"
            action={<Megaphone className="h-4 w-4 text-slate-400" />}
          />
          <CardContent className="divide-y divide-slate-100 p-0">
            {announcements.map((ann) => (
              <div key={ann.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge color={ann.priority === 'important' ? 'amber' : 'navy'}>
                      {ann.category}
                    </Badge>
                    <h4 className="text-sm font-semibold text-slate-900">{ann.title}</h4>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{ann.summary}</p>
                </div>
                <span className="text-xs text-slate-400 shrink-0">{formatDate(ann.createdAt)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="My Mentorship Requests"
            action={
              <Link
                to="/student/mentorship"
                className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:underline"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <CardContent className="divide-y divide-slate-100 p-0">
            {mentorships.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">
                No mentorship requests yet. Browse the Alumni Directory to connect with a mentor.
              </div>
            ) : (
              mentorships.slice(0, 4).map((req) => (
                <div key={req.id} className="px-5 py-3.5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{req.topic}</p>
                    <p className="text-xs text-slate-500">
                      Mentor: {req.alumniName} ({req.alumniCompany || 'SWE Alumni'})
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Upcoming Events"
            action={
              <Link
                to="/student/events"
                className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:underline"
              >
                Browse Events <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <CardContent className="divide-y divide-slate-100 p-0">
            {events.map((evt) => (
              <Link
                key={evt.id}
                to={`/student/events/${evt.id}`}
                className="block px-5 py-3.5 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{evt.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatDateTime(evt.dateTime)} • {evt.mode}
                    </p>
                  </div>
                  {evt.isRegistered && <Badge color="green">Registered</Badge>}
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
