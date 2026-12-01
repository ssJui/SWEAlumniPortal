import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Handshake, Trash2, Users } from 'lucide-react';
import { mentorshipService } from '../../services/mentorshipService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardContent } from '../../components/common/Card';
import Badge, { StatusBadge } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatDate } from '../../utils/formatters';

export default function StudentMentorshipPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);

  const loadRequests = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await mentorshipService.getStudentRequests(user.id);
      setRequests(data);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleWithdraw = async () => {
    if (!cancelTarget) return;
    try {
      await mentorshipService.cancelStudentRequest(cancelTarget.id, user.id);
      showToast('Mentorship request withdrawn.', 'info');
      setCancelTarget(null);
      loadRequests();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filtered =
    filter === 'all' ? requests : requests.filter((r) => r.status === filter);

  return (
    <div>
      <PageHeader
        title="Mentorship Requests"
        subtitle="Track your mentorship requests and view alumni responses."
        action={
          <Link to="/student/directory">
            <Button>
              <Users className="h-4 w-4" />
              Browse Alumni Mentors
            </Button>
          </Link>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {['all', 'pending', 'accepted', 'rejected'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
              filter === tab
                ? 'bg-navy-700 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab} (
            {tab === 'all'
              ? requests.length
              : requests.filter((r) => r.status === tab).length}
            )
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Handshake}
          title="No mentorship requests in this view"
          description="Find an alumnus accepting mentorship in the directory and send your first request."
          action={
            <Link to="/student/directory">
              <Button variant="outline">Open Alumni Directory</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => (
            <Card key={req.id}>
              <CardContent className="p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-slate-900">{req.topic}</h3>
                      <StatusBadge status={req.status} />
                      <Badge color="slate">{req.preferredMode}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-navy-700 font-medium">
                      Mentor:{' '}
                      <Link
                        to={`/student/directory/${req.alumniId}`}
                        className="hover:underline"
                      >
                        {req.alumniName}
                      </Link>{' '}
                      • {req.alumniPosition} {req.alumniCompany ? `at ${req.alumniCompany}` : ''}
                    </p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">
                    Sent {formatDate(req.createdAt)}
                  </span>
                </div>

                <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                  {req.message}
                </p>

                {req.alumniNote && (
                  <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-sm text-emerald-950">
                    <span className="block text-xs font-semibold uppercase tracking-wider text-emerald-700">
                      Mentor Response
                    </span>
                    <p className="mt-1">{req.alumniNote}</p>
                  </div>
                )}

                {req.status === 'pending' && (
                  <div className="mt-4 flex justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCancelTarget(req)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Withdraw Request
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleWithdraw}
        title="Withdraw Mentorship Request"
        message={`Are you sure you want to withdraw your mentorship request to ${cancelTarget?.alumniName}?`}
        confirmLabel="Withdraw Request"
      />
    </div>
  );
}
