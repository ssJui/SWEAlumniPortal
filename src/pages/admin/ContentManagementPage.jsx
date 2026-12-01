import { useState, useEffect, useCallback } from 'react';
import { ShieldAlert, Check, Trash2, XCircle } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import Badge, { StatusBadge } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import { Input, Textarea } from '../../components/common/FormFields';
import { formatDate } from '../../utils/formatters';

export default function ContentManagementPage() {
  const { showToast } = useToast();
  const [queue, setQueue] = useState([]);
  const [portalForm, setPortalForm] = useState({
    heroTagline: '',
    heroTitle: '',
    heroDescription: '',
    aboutMission: '',
    departmentEmail: '',
    departmentLocation: '',
    officeHours: '',
  });
  const [loading, setLoading] = useState(true);
  const [savingPortal, setSavingPortal] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const { queue: modQueue, portalContent } = await adminService.getModerationData();
      setQueue(modQueue);
      setPortalForm({
        heroTagline: portalContent.heroTagline || '',
        heroTitle: portalContent.heroTitle || '',
        heroDescription: portalContent.heroDescription || '',
        aboutMission: portalContent.aboutMission || '',
        departmentEmail: portalContent.departmentEmail || '',
        departmentLocation: portalContent.departmentLocation || '',
        officeHours: portalContent.officeHours || '',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleModerate = async (modId, action) => {
    try {
      await adminService.resolveModerationItem(modId, action);
      showToast(
        action === 'approve'
          ? 'Content approved.'
          : action === 'remove'
          ? 'Flagged content removed.'
          : 'Report dismissed.',
        action === 'remove' ? 'info' : 'success'
      );
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSavePortalContent = async (e) => {
    e.preventDefault();
    setSavingPortal(true);
    try {
      await adminService.updatePortalContent(portalForm);
      showToast('Public portal content updated successfully.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingPortal(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Content Management & Moderation"
        subtitle="Moderate flagged user-generated content and update public Home & About page copy."
      />

      <Card>
        <CardHeader
          title="Content Moderation Queue"
          subtitle="Approve valid submissions or remove inappropriate/invalid user-generated content."
        />
        <CardContent>
          {loading ? (
            <div className="h-36 animate-pulse rounded-lg bg-slate-100" />
          ) : queue.length === 0 ? (
            <EmptyState
              icon={ShieldAlert}
              title="Moderation queue is clear"
              description="There are no flagged or pending content items."
            />
          ) : (
            <div className="space-y-3">
              {queue.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge color="navy">{item.contentType}</Badge>
                      <StatusBadge status={item.status} />
                      <span className="text-xs text-slate-400">
                        {formatDate(item.flaggedAt)}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900">{item.title}</h4>
                    <p className="text-xs text-slate-600">
                      Author: {item.authorName} • {item.reason}
                    </p>
                  </div>

                  {item.status === 'pending' && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => handleModerate(item.id, 'approve')}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleModerate(item.id, 'remove')}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove Content
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleModerate(item.id, 'dismiss')}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Dismiss
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader
          title="Portal Public Copy (Home & About Pages)"
          subtitle="Changes saved here reflect immediately on the public Home and About pages."
        />
        <CardContent>
          <form onSubmit={handleSavePortalContent} className="space-y-4">
            <Input
              id="portal-tagline"
              label="Hero Tagline"
              value={portalForm.heroTagline}
              onChange={(e) => setPortalForm({ ...portalForm, heroTagline: e.target.value })}
            />
            <Input
              id="portal-title"
              label="Hero Headline"
              value={portalForm.heroTitle}
              onChange={(e) => setPortalForm({ ...portalForm, heroTitle: e.target.value })}
            />
            <Textarea
              id="portal-desc"
              label="Hero Description"
              rows={2}
              value={portalForm.heroDescription}
              onChange={(e) => setPortalForm({ ...portalForm, heroDescription: e.target.value })}
            />
            <Textarea
              id="portal-mission"
              label="About Page Mission Statement"
              rows={3}
              value={portalForm.aboutMission}
              onChange={(e) => setPortalForm({ ...portalForm, aboutMission: e.target.value })}
            />
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                id="portal-email"
                label="Department Contact Email"
                value={portalForm.departmentEmail}
                onChange={(e) =>
                  setPortalForm({ ...portalForm, departmentEmail: e.target.value })
                }
              />
              <Input
                id="portal-location"
                label="Office Location"
                value={portalForm.departmentLocation}
                onChange={(e) =>
                  setPortalForm({ ...portalForm, departmentLocation: e.target.value })
                }
              />
              <Input
                id="portal-hours"
                label="Office Hours"
                value={portalForm.officeHours}
                onChange={(e) => setPortalForm({ ...portalForm, officeHours: e.target.value })}
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" loading={savingPortal}>
                Save Portal Content
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
