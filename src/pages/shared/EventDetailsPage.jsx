import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  UserCheck,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { eventService } from '../../services/eventService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Card, CardContent, CardHeader } from '../../components/common/Card';
import Badge, { StatusBadge } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { formatDateTime } from '../../utils/formatters';

export default function EventDetailsPage({ backPath = '/events', isPublic = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const loadEvent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await eventService.getEventById(id, user?.id);
      setEvent(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, user?.id]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  const handleRegister = async () => {
    if (!user) return;
    setActionLoading(true);
    try {
      const updated = await eventService.registerForEvent(event.id, user.id);
      setEvent(updated);
      showToast(`Registered for "${event.title}"!`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!user) return;
    setActionLoading(true);
    try {
      const updated = await eventService.cancelRegistration(event.id, user.id);
      setEvent(updated);
      showToast('Your event registration has been cancelled.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const wrapperClass = isPublic ? 'mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8' : '';

  if (loading) {
    return (
      <div className={wrapperClass}>
        <div className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className={wrapperClass}>
        <Card>
          <CardContent className="py-12 text-center">
            <h2 className="text-lg font-semibold text-slate-900">Event Not Found</h2>
            <p className="mt-1 text-sm text-slate-500">{error}</p>
            <Button className="mt-4" variant="outline" onClick={() => navigate(backPath)}>
              Back to Events
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isClosed = event.status === 'past' || event.status === 'cancelled';

  return (
    <div className={wrapperClass}>
      <button
        type="button"
        onClick={() => navigate(backPath)}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Events
      </button>

      <Card>
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge color="navy">{event.category}</Badge>
            <Badge color="slate">{event.mode}</Badge>
            <StatusBadge status={event.status} />
            {event.isRegistered && (
              <Badge color="green">
                <CheckCircle2 className="h-3.5 w-3.5" />
                You are registered
              </Badge>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">{event.title}</h1>

          <div className="mt-5 grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 text-sm">
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 text-navy-700 shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Date & Time</p>
                <p className="mt-0.5 font-medium text-slate-900">
                  {formatDateTime(event.dateTime)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 text-navy-700 shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Location</p>
                <p className="mt-0.5 font-medium text-slate-900">{event.location}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Users className="mt-0.5 h-4 w-4 text-navy-700 shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Capacity</p>
                <p className="mt-0.5 font-medium text-slate-900 tabular-nums">
                  {event.registrationCount} / {event.capacity} seats filled
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="space-y-5 lg:col-span-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Event Description</h2>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {event.description}
                </p>
              </div>

              {event.registrationDetails && (
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Registration & Participation Notes
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {event.registrationDetails}
                  </p>
                </div>
              )}
            </div>

            <Card className="h-fit">
              <CardHeader title="Event Registration" />
              <CardContent className="space-y-4">
                <div className="text-sm text-slate-600">
                  <p>
                    <strong className="text-slate-800">Organizer:</strong> {event.organizer}
                  </p>
                </div>

                {!isAuthenticated ? (
                  <div className="space-y-3 rounded-lg bg-slate-50 p-3.5">
                    <div className="flex items-start gap-2 text-xs text-slate-600">
                      <Lock className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                      <span>Sign in with your Student or Alumni account to register for this event.</span>
                    </div>
                    <Link to="/login" className="block">
                      <Button className="w-full">Log in to Register</Button>
                    </Link>
                  </div>
                ) : isClosed ? (
                  <Button disabled className="w-full">
                    Registration Closed
                  </Button>
                ) : event.isRegistered ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                      <UserCheck className="h-4 w-4 shrink-0" />
                      <span>Your seat is confirmed for this event.</span>
                    </div>
                    <Button
                      variant="outline"
                      className="w-full"
                      loading={actionLoading}
                      onClick={handleCancel}
                    >
                      Cancel Registration
                    </Button>
                  </div>
                ) : (
                  <Button
                    className="w-full"
                    loading={actionLoading}
                    disabled={event.registrationCount >= event.capacity}
                    onClick={handleRegister}
                  >
                    {event.registrationCount >= event.capacity
                      ? 'Event Full'
                      : 'Register for Event'}
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
