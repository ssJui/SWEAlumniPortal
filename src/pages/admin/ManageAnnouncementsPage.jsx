import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Megaphone } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardContent } from '../../components/common/Card';
import Badge, { StatusBadge } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import { Input, Select, Textarea } from '../../components/common/FormFields';
import { formatDate } from '../../utils/formatters';

const EMPTY_FORM = {
  title: '',
  category: 'General',
  audience: 'All',
  priority: 'normal',
  status: 'published',
  summary: '',
  content: '',
};

export default function ManageAnnouncementsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getAllAnnouncements();
      setAnnouncements(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (ann) => {
    setEditingId(ann.id);
    setForm({
      title: ann.title,
      category: ann.category,
      audience: ann.audience,
      priority: ann.priority,
      status: ann.status,
      summary: ann.summary,
      content: ann.content,
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required.';
    if (!form.summary.trim()) next.summary = 'Short summary is required.';
    if (!form.content.trim()) next.content = 'Announcement body is required.';
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await adminService.updateAnnouncement(editingId, form);
        showToast('Announcement updated.', 'success');
      } else {
        await adminService.createAnnouncement(form, user?.name);
        showToast('Announcement created.', 'success');
      }
      setModalOpen(false);
      loadAnnouncements();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminService.deleteAnnouncement(deleteTarget.id);
      showToast('Announcement deleted.', 'info');
      setDeleteTarget(null);
      loadAnnouncements();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Manage Announcements"
        subtitle="Publish official department notices visible on the Home page and member dashboards."
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            New Announcement
          </Button>
        }
      />

      {loading ? (
        <div className="h-52 animate-pulse rounded-xl border border-slate-200 bg-white" />
      ) : announcements.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No announcements published"
          description="Create an announcement to notify students and alumni."
          action={<Button onClick={openCreate}>Create Announcement</Button>}
        />
      ) : (
        <div className="space-y-3">
          {announcements.map((ann) => (
            <Card key={ann.id}>
              <CardContent className="p-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900">{ann.title}</h3>
                    <StatusBadge status={ann.status} />
                    <Badge color={ann.priority === 'important' ? 'amber' : 'navy'}>
                      {ann.category}
                    </Badge>
                    <Badge color="slate">Audience: {ann.audience}</Badge>
                  </div>
                  <p className="text-sm text-slate-600">{ann.summary}</p>
                  <p className="text-xs text-slate-400">
                    Posted {formatDate(ann.createdAt)} by {ann.authorName}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="outline" size="sm" onClick={() => openEdit(ann)}>
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteTarget(ann)}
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
        title={editingId ? 'Edit Announcement' : 'Create Announcement'}
        maxWidth="max-w-xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="admin-ann-form" loading={saving}>
              {editingId ? 'Save Changes' : 'Publish Announcement'}
            </Button>
          </>
        }
      >
        <form id="admin-ann-form" onSubmit={handleSave} className="space-y-4">
          <Input
            id="ann-title"
            label="Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            error={errors.title}
          />

          <div className="grid gap-3 sm:grid-cols-4">
            <Select
              id="ann-cat"
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              options={[
                { value: 'General', label: 'General' },
                { value: 'Events', label: 'Events' },
                { value: 'Mentorship', label: 'Mentorship' },
                { value: 'Careers', label: 'Careers' },
              ]}
            />
            <Select
              id="ann-audience"
              label="Audience"
              value={form.audience}
              onChange={(e) => setForm({ ...form, audience: e.target.value })}
              options={[
                { value: 'All', label: 'All' },
                { value: 'Students', label: 'Students' },
                { value: 'Alumni', label: 'Alumni' },
              ]}
            />
            <Select
              id="ann-priority"
              label="Priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              options={[
                { value: 'normal', label: 'Normal' },
                { value: 'important', label: 'Important' },
              ]}
            />
            <Select
              id="ann-status"
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[
                { value: 'published', label: 'Published' },
                { value: 'draft', label: 'Draft' },
              ]}
            />
          </div>

          <Textarea
            id="ann-summary"
            label="Short Summary"
            required
            rows={2}
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            error={errors.summary}
          />
          <Textarea
            id="ann-content"
            label="Full Details"
            required
            rows={4}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            error={errors.content}
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Announcement"
        message={`Remove "${deleteTarget?.title}" permanently?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
