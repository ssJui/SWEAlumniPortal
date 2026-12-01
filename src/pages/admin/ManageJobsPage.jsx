import { useState, useEffect, useCallback } from 'react';
import { Check, X, Trash2, Briefcase } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardContent } from '../../components/common/Card';
import Badge, { StatusBadge } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatDate } from '../../utils/formatters';

export default function ManageJobsPage() {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getAllJobsForAdmin();
      setJobs(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleStatus = async (jobId, status) => {
    try {
      await adminService.updateJobStatus(jobId, status);
      showToast(`Job post status updated to ${status}.`, 'success');
      loadJobs();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminService.deleteJobAsAdmin(deleteTarget.id);
      showToast('Job post removed permanently.', 'info');
      setDeleteTarget(null);
      loadJobs();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filtered = filter === 'all' ? jobs : jobs.filter((j) => j.status === filter);

  return (
    <div>
      <PageHeader
        title="Manage Jobs & Internships"
        subtitle="Approve pending job submissions, close expired listings, or remove invalid posts."
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {['all', 'pending', 'active', 'closed', 'rejected'].map((tab) => (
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
            {tab} ({tab === 'all' ? jobs.length : jobs.filter((j) => j.status === tab).length})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-52 animate-pulse rounded-xl border border-slate-200 bg-white" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No job posts in this filter"
          description="Select another status filter to review job opportunities."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((job) => (
            <Card key={job.id}>
              <CardContent className="p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900">{job.title}</h3>
                    <StatusBadge status={job.status} />
                    <Badge color="navy">{job.type}</Badge>
                    <Badge color="slate">{job.workMode}</Badge>
                  </div>
                  <p className="text-sm text-slate-600">
                    {job.organization} • {job.location} • Posted by {job.postedByName}
                  </p>
                  <p className="text-xs text-slate-400">
                    Posted {formatDate(job.postedAt)} • Deadline {formatDate(job.deadline)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {job.status !== 'active' && (
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => handleStatus(job.id, 'active')}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </Button>
                  )}
                  {job.status === 'active' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleStatus(job.id, 'closed')}
                    >
                      Close
                    </Button>
                  )}
                  {job.status === 'pending' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleStatus(job.id, 'rejected')}
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  )}
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteTarget(job)}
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

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Job Post"
        message={`Permanently delete "${deleteTarget?.title}" by ${deleteTarget?.organization}?`}
        confirmLabel="Delete Job"
      />
    </div>
  );
}
