import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Handshake,
  Briefcase,
  Calendar,
  FilePlus2,
  Megaphone,
  ArrowRight,
  AlertTriangle,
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

export default function AlumniDashboardPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    if (!user?.id) return;
    Promise.all([
      profileService.getProfileByUserId(user.id),
      mentorshipService.getAlumniRequests(user.id),
      jobService.getMyJobs(user.id),
      eventService.getEvents({ status: 'upcoming' }, user.id),
      announcementService.getPublishedAnnouncements('Alumni'),
    ]).then(([prof, reqList, jobList, evtList, annList]) => {
      setProfile(prof);
      setRequests(reqList);
      setMyJobs(jobList);
      setEvents(evtList.slice(0, 3));
      setAnnouncements(annList.slice(0, 3));
    });
  }, [user?.id]);

  const pendingReqs = requests.filter((r) => r.status === 'pending').length;
  const activeJobs = myJobs.filter((j) => j.status === 'active').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user?.name}`}
        subtitle="Manage mentorship requests, share job opportunities, and stay connected with the SWE community."
        action={
          <Link to="/alumni/jobs/new">
            <Button>
              <FilePlus2 className="h-4 w-4" />
              Post Job / Internship
            </Button>
          </Link>
        }
      />

      {user?.accountStatus === 'pending' && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Alumni Verification Pending</p>
            <p className="mt-0.5 text-xs text-amber-800">
              Your profile is awaiting administrator approval before appearing in the public Alumni Directory. You can still complete your profile and browse events.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Mentorship Status"
          value={profile?.mentorshipAvailable ? 'Available' : 'Paused'}
          subtitle="Update anytime in My Profile"
          icon={Handshake}
          tone={profile?.mentorshipAvailable ? 'green' : 'amber'}
        />
        <StatCard
          label="Pending Requests"
          value={pendingReqs}
          subtitle={`${requests.length} total mentorship requests`}
          icon={Handshake}
          tone="navy"
        />
        <StatCard
          label="My Job Posts"
          value={myJobs.length}
          subtitle={`${activeJobs} currently active`}
          icon={Briefcase}
          tone="blue"
        />
        <StatCard
          label="Upcoming Events"
          value={events.length}
          subtitle="Department & alumni gatherings"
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
            title="Incoming Mentorship Requests"
            action={
              <Link
                to="/alumni/mentorship"
                className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:underline"
              >
                Manage Requests <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <CardContent className="divide-y divide-slate-100 p-0">
            {requests.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">
                No mentorship requests received yet.
              </div>
            ) : (
              requests.slice(0, 4).map((req) => (
                <div key={req.id} className="px-5 py-3.5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{req.topic}</p>
                    <p className="text-xs text-slate-500">
                      From: {req.studentName} ({req.studentBatch || 'SWE Student'})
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
                to="/alumni/events"
                className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:underline"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <CardContent className="divide-y divide-slate-100 p-0">
            {events.map((evt) => (
              <Link
                key={evt.id}
                to={`/alumni/events/${evt.id}`}
                className="block px-5 py-3.5 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{evt.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatDateTime(evt.dateTime)} • {evt.location}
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
