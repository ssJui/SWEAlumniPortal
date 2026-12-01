import { useState, useEffect, useCallback } from 'react';
import { Handshake, Check, X } from 'lucide-react';
import { mentorshipService } from '../../services/mentorshipService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardContent } from '../../components/common/Card';
import Badge, { StatusBadge } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { Textarea } from '../../components/common/FormFields';
import { formatDate } from '../../utils/formatters';

export default function AlumniMentorshipPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [responseTarget, setResponseTarget] = useState(null); // { req, action: 'accepted' | 'rejected' }
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadRequests = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await mentorshipService.getAlumniRequests(user.id);
      setRequests(data);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const openDecisionModal = (req, action) => {
    setResponseTarget({ req, action });
    setNote(
      action === 'accepted'
        ? 'Happy to mentor you! Feel free to share your availability or project link.'
        : ''
    );
  };

  const handleConfirmDecision = async (e) => {
    e.preventDefault();
    if (!responseTarget) return;
    setSubmitting(true);
    try {
      await mentorshipService.respondToRequest(
        responseTarget.req.id,
        user.id,
        responseTarget.action,
        note
      );
      showToast(
        responseTarget.action === 'accepted'
          ? 'Mentorship request accepted!'
          : 'Mentorship request declined.',
        responseTarget.action === 'accepted' ? 'success' : 'info'
      );
      setResponseTarget(null);
      loadRequests();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered =
    filter === 'all' ? requests : requests.filter((r) => r.status === filter);

  return (
    <div>
      <PageHeader
        title="Mentorship Requests"
        subtitle="Review incoming student mentorship requests and respond with guidance."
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
          title="No mentorship requests here"
          description="Students can request mentorship when your Mentorship Availability is enabled in My Profile."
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
                    <p className="mt-1 text-sm text-slate-700">
                      <strong>{req.studentName}</strong> • {req.studentBatch}{' '}
                      {req.studentSemester ? `(${req.studentSemester})` : ''}
                    </p>
                    {req.studentSkills?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {req.studentSkills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">
                    Received {formatDate(req.createdAt)}
                  </span>
                </div>

                <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                  {req.message}
                </p>

                {req.alumniNote && (
                  <p className="mt-2.5 text-xs text-slate-600">
                    <strong>Your note:</strong> {req.alumniNote}
                  </p>
                )}

                {req.status === 'pending' && (
                  <div className="mt-4 flex flex-wrap justify-end gap-2.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openDecisionModal(req, 'rejected')}
                    >
                      <X className="h-4 w-4" />
                      Decline
                    </Button>
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => openDecisionModal(req, 'accepted')}
                    >
                      <Check className="h-4 w-4" />
                      Accept Request
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(responseTarget)}
        onClose={() => setResponseTarget(null)}
        title={
          responseTarget?.action === 'accepted'
            ? 'Accept Mentorship Request'
            : 'Decline Mentorship Request'
        }
        subtitle={`Student: ${responseTarget?.req.studentName}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setResponseTarget(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="mentorship-decision-form"
              variant={responseTarget?.action === 'accepted' ? 'success' : 'danger'}
              loading={submitting}
            >
              Confirm {responseTarget?.action === 'accepted' ? 'Acceptance' : 'Decline'}
            </Button>
          </>
        }
      >
        <form id="mentorship-decision-form" onSubmit={handleConfirmDecision}>
          <Textarea
            id="alumni-note"
            label="Response Note to Student (Optional)"
            rows={3}
            placeholder="Share scheduling instructions, email/Meet preferences, or feedback..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </form>
      </Modal>
    </div>
  );
}
