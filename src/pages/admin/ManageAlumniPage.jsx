import { useState, useEffect, useCallback } from 'react';
import { Check, X, Eye, UserCheck } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardContent } from '../../components/common/Card';
import Avatar from '../../components/common/Avatar';
import Badge, { StatusBadge } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';

export default function ManageAlumniPage() {
  const { showToast } = useToast();
  const [alumni, setAlumni] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const loadAlumni = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getAllAlumniForAdmin();
      setAlumni(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlumni();
  }, [loadAlumni]);

  const handleVerify = async (userId, status) => {
    try {
      await adminService.setAlumniVerification(userId, status);
      showToast(`Alumni profile marked as ${status}.`, 'success');
      setSelected(null);
      loadAlumni();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filtered =
    filter === 'all'
      ? alumni
      : alumni.filter((a) => (a.approvalStatus || 'pending') === filter);

  return (
    <div>
      <PageHeader
        title="Manage Alumni"
        subtitle="Verify graduate credentials and approve alumni profiles for the public directory."
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {['all', 'pending', 'approved', 'rejected'].map((tab) => (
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
              ? alumni.length
              : alumni.filter((a) => (a.approvalStatus || 'pending') === tab).length}
            )
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-52 animate-pulse rounded-xl border border-slate-200 bg-white" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title="No alumni profiles in this category"
          description="Check another status tab to review alumni records."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <Card key={item.id}>
              <CardContent className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <Avatar name={item.name} photo={item.photo} size="md" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-slate-900">{item.name}</h3>
                      <StatusBadge status={item.approvalStatus || 'pending'} />
                      {item.mentorshipAvailable && <Badge color="green">Mentor</Badge>}
                    </div>
                    <p className="text-sm text-slate-600">
                      {item.position || 'Graduate'} {item.company ? `• ${item.company}` : ''}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.batch} ({item.graduationYear || 'N/A'}) • ID: {item.studentId || 'N/A'} • {item.email}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button variant="outline" size="sm" onClick={() => setSelected(item)}>
                    <Eye className="h-3.5 w-3.5" />
                    Inspect
                  </Button>
                  {item.approvalStatus !== 'approved' && (
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => handleVerify(item.id, 'approved')}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </Button>
                  )}
                  {item.approvalStatus !== 'rejected' && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleVerify(item.id, 'rejected')}
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || 'Alumni Verification'}
        subtitle={`${selected?.batch || ''} • ${selected?.email || ''}`}
        footer={
          selected && (
            <>
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
              {selected.approvalStatus !== 'approved' && (
                <Button
                  variant="success"
                  onClick={() => handleVerify(selected.id, 'approved')}
                >
                  Approve Profile
                </Button>
              )}
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-3 text-sm text-slate-700">
            <p>
              <strong>Student/Graduate ID:</strong> {selected.studentId || 'Not provided'}
            </p>
            <p>
              <strong>Company & Role:</strong> {selected.position} at {selected.company || 'N/A'}
            </p>
            <p>
              <strong>Location:</strong> {selected.location || 'Not specified'}
            </p>
            <p>
              <strong>Bio:</strong> {selected.bio || 'No bio provided yet.'}
            </p>
            {selected.skills?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {selected.skills.map((s) => (
                  <Badge key={s} color="navy">
                    {s}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
