import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  Briefcase,
  Calendar,
  Handshake,
  ShieldAlert,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { resetStore } from '../../services/mockStore';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import Button from '../../components/common/Button';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function AdminDashboardPage() {
  const { refreshSession } = useAuth();
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const loadStats = () => {
    adminService.getDashboardStats().then(setStats);
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleResetDemo = () => {
    resetStore();
    refreshSession();
    loadStats();
    setResetConfirmOpen(false);
    showToast('Demo data has been restored to initial seed state.', 'info');
  };

  const quickQueues = [
    {
      title: 'Pending Alumni Verifications',
      count: stats?.pendingAlumni ?? 0,
      desc: 'Review newly registered graduates before publishing to the directory.',
      to: '/admin/alumni',
      cta: 'Review Alumni',
    },
    {
      title: 'Pending Job Approvals',
      count: stats?.pendingJobs ?? 0,
      desc: 'Verify job links and approve alumni-submitted opportunities.',
      to: '/admin/jobs',
      cta: 'Review Jobs',
    },
    {
      title: 'Content Moderation Queue',
      count: stats?.pendingModeration ?? 0,
      desc: 'Inspect flagged content or invalid user-generated submissions.',
      to: '/admin/content',
      cta: 'Moderate Content',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Administrator Dashboard"
        subtitle="Monitor platform metrics, verify users, and manage events, announcements, and content."
        action={
          <Button variant="outline" size="sm" onClick={() => setResetConfirmOpen(true)}>
            <RotateCcw className="h-4 w-4" />
            Reset Demo Data
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Portal Users"
          value={stats?.totalUsers ?? '—'}
          subtitle={`${stats?.totalStudents ?? 0} students • ${stats?.totalAlumni ?? 0} alumni`}
          icon={Users}
          tone="navy"
        />
        <StatCard
          label="Pending Alumni"
          value={stats?.pendingAlumni ?? '—'}
          subtitle="Awaiting profile verification"
          icon={UserCheck}
          tone="amber"
        />
        <StatCard
          label="Active Jobs"
          value={stats?.activeJobs ?? '—'}
          subtitle={`${stats?.pendingJobs ?? 0} pending approval`}
          icon={Briefcase}
          tone="blue"
        />
        <StatCard
          label="Upcoming Events"
          value={stats?.upcomingEvents ?? '—'}
          subtitle={`${stats?.totalRegistrations ?? 0} total registrations`}
          icon={Calendar}
          tone="green"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          label="Mentorship Connections"
          value={stats?.acceptedMentorships ?? '—'}
          subtitle={`${stats?.pendingMentorships ?? 0} requests awaiting alumni reply`}
          icon={Handshake}
          tone="green"
        />
        <StatCard
          label="Moderation Alerts"
          value={stats?.pendingModeration ?? '—'}
          subtitle="Items awaiting admin review"
          icon={ShieldAlert}
          tone="amber"
        />
      </div>

      <Card>
        <CardHeader
          title="Action Queues"
          subtitle="Prioritize items requiring administrator review."
        />
        <CardContent className="divide-y divide-slate-100 p-0">
          {quickQueues.map((q) => (
            <div
              key={q.to}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <h4 className="text-sm font-semibold text-slate-900">{q.title}</h4>
                  <span className="rounded-full bg-navy-100 px-2 py-0.5 text-xs font-bold text-navy-800 tabular-nums">
                    {q.count}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">{q.desc}</p>
              </div>
              <Link to={q.to} className="shrink-0">
                <Button variant="outline" size="sm">
                  {q.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          ))}
        </CardContent>
      </Card>

      <ConfirmDialog
        isOpen={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleResetDemo}
        title="Reset Demo Data"
        message="This restores all mock users, jobs, events, announcements, and mentorship requests back to the original sample dataset."
        confirmLabel="Reset Data"
        confirmVariant="primary"
      />
    </div>
  );
}
