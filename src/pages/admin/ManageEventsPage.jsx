import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Users, Calendar } from 'lucide-react';
import { eventService } from '../../services/eventService';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardContent } from '../../components/common/Card';
import Badge, { StatusBadge } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import { Input, Select, Textarea } from '../../components/common/FormFields';
import { formatDateTime } from '../../utils/formatters';

const EMPTY_FORM = {
  title: '',
  category: 'Workshop',
  mode: 'In-Person',
  status: 'upcoming',
  dateTime: '',
  endTime: '',
  location: '',
  organizer: 'Department of Software Engineering',
  capacity: 100,
  description: '',
  registrationDetails: '',
};

export default function ManageEventsPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [attendeesModal, setAttendeesModal] = useState({ event: null, list: [] });

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await eventService.getEvents({ status: 'all' });
      setEvents(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (evt) => {
    setEditingId(evt.id);
    setForm({
      title: evt.title,
      category: evt.category,
      mode: evt.mode,
      status: evt.status,
      dateTime: evt.dateTime,
      endTime: evt.endTime || evt.dateTime,
      location: evt.location,
      organizer: evt.organizer,
      capacity: evt.capacity,
      description: evt.description,
      registrationDetails: evt.registrationDetails || '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const openAttendees = async (evt) => {
    const list = await eventService.getEventAttendees(evt.id);
    setAttendeesModal({ event: evt, list });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = 'Event title is required.';
    if (!form.dateTime) next.dateTime = 'Start date & time is required.';
    if (!form.location.trim()) next.location = 'Location or meeting link is required.';
    if (!form.description.trim()) next.description = 'Description is required.';
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await adminService.updateEvent(editingId, form);
        showToast('Event updated successfully.', 'success');
      } else {
        await adminService.createEvent(form);
        showToast('New event created.', 'success');
      }
      setModalOpen(false);
      loadEvents();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminService.deleteEvent(deleteTarget.id);
      showToast('Event deleted.', 'info');
      setDeleteTarget(null);
      loadEvents();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Manage Events"
        subtitle="Create, edit, and remove department workshops, alumni meetups, and career fairs."
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Create Event
          </Button>
        }
      />

      {loading ? (
        <div className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white" />
      ) : events.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No events scheduled"
          description="Create your first department event to open registrations."
          action={<Button onClick={openCreate}>Create Event</Button>}
        />
      ) : (
        <div className="space-y-3">
          {events.map((evt) => (
            <Card key={evt.id}>
              <CardContent className="p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900">{evt.title}</h3>
                    <StatusBadge status={evt.status} />
                    <Badge color="navy">{evt.category}</Badge>
                    <Badge color="slate">{evt.mode}</Badge>
                  </div>
                  <p className="text-sm text-slate-600">
                    {formatDateTime(evt.dateTime)} • {evt.location}
                  </p>
                  <p className="text-xs text-slate-500">
                    Organizer: {evt.organizer} • {evt.registrationCount}/{evt.capacity} registered
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button variant="outline" size="sm" onClick={() => openAttendees(evt)}>
                    <Users className="h-3.5 w-3.5" />
                    Attendees ({evt.registrationCount})
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => openEdit(evt)}>
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteTarget(evt)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Event' : 'Create New Event'}
        maxWidth="max-w-2xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="admin-event-form" loading={saving}>
              {editingId ? 'Save Changes' : 'Create Event'}
            </Button>
          </>
        }
      >
        <form id="admin-event-form" onSubmit={handleSave} className="space-y-4">
          <Input
            id="evt-title"
            label="Event Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            error={errors.title}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              id="evt-category"
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              options={[
                { value: 'Workshop', label: 'Workshop' },
                { value: 'Networking', label: 'Networking' },
                { value: 'Career Fair', label: 'Career Fair' },
                { value: 'Career Clinic', label: 'Career Clinic' },
                { value: 'Panel Talk', label: 'Panel Talk' },
              ]}
            />
            <Select
              id="evt-mode"
              label="Format"
              value={form.mode}
              onChange={(e) => setForm({ ...form, mode: e.target.value })}
              options={[
                { value: 'In-Person', label: 'In-Person' },
                { value: 'Online', label: 'Online' },
                { value: 'Hybrid', label: 'Hybrid' },
              ]}
            />
            <Select
              id="evt-status"
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[
                { value: 'upcoming', label: 'Upcoming' },
                { value: 'past', label: 'Past' },
                { value: 'cancelled', label: 'Cancelled' },
              ]}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="evt-start"
              type="datetime-local"
              label="Start Date & Time"
              required
              value={form.dateTime}
              onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
              error={errors.dateTime}
            />
            <Input
              id="evt-capacity"
              type="number"
              label="Capacity"
              min={1}
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="evt-location"
              label="Location / Link"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              error={errors.location}
            />
            <Input
              id="evt-organizer"
              label="Organizer"
              value={form.organizer}
              onChange={(e) => setForm({ ...form, organizer: e.target.value })}
            />
          </div>
          <Textarea
            id="evt-desc"
            label="Description"
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            error={errors.description}
          />
          <Textarea
            id="evt-reg"
            label="Registration Notes"
            rows={2}
            value={form.registrationDetails}
            onChange={(e) => setForm({ ...form, registrationDetails: e.target.value })}
          />
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(attendeesModal.event)}
        onClose={() => setAttendeesModal({ event: null, list: [] })}
        title={`Registered Attendees`}
        subtitle={attendeesModal.event?.title}
      >
        {attendeesModal.list.length === 0 ? (
          <p className="text-sm text-slate-500 py-4 text-center">
            No attendees have registered for this event yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {attendeesModal.list.map((att) => (
              <div key={att.registrationId} className="py-2.5 flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-slate-900">{att.name}</p>
                  <p className="text-xs text-slate-500">
                    {att.email} {att.batch ? `• ${att.batch}` : ''}
                  </p>
                </div>
                <Badge color="navy" className="capitalize">
                  {att.role}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Event"
        message={`Delete "${deleteTarget?.title}" and all associated registration records?`}
        confirmLabel="Delete Event"
      />
    </div>
  );
}
