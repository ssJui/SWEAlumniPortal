import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FilePlus2, Pencil, Trash2, Briefcase } from 'lucide-react';
import { jobService } from '../../services/jobService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardContent } from '../../components/common/Card';
import Badge, { StatusBadge } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatDate } from '../../utils/formatters';

export default function MyJobPostsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadMyJobs = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await jobService.getMyJobs(user.id);
      setJobs(data);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadMyJobs();
  }, [loadMyJobs]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await jobService.deleteJob(deleteTarget.id, user.id);
      showToast('Job post deleted.', 'info');
      setDeleteTarget(null);
      loadMyJobs();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="My Job Posts"
        subtitle="Manage opportunities you have shared with the SWE community."
        action={
          <Link to="/alumni/jobs/new">
            <Button>
              <FilePlus2 className="h-4 w-4" />
              New Job Post
            </Button>
          </Link>
        }
      />

      {loading ? (
        <div className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white" />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="You haven't posted any jobs yet"
          description="Create your first job or internship listing to help SWE students launch their careers."
          action={
            <Link to="/alumni/jobs/new">
              <Button>Post an Opportunity</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <Card key={job.id}>
              <CardContent className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900">{job.title}</h3>
                    <StatusBadge status={job.status} />
                    <Badge color="navy">{job.type}</Badge>
                    <Badge color="slate">{job.workMode}</Badge>
                  </div>
                  <p className="text-sm text-slate-600">
                    {job.organization} • {job.location}
                  </p>
                  <p className="text-xs text-slate-400">
                    Posted {formatDate(job.postedAt)} • Deadline {formatDate(job.deadline)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/alumni/jobs/${job.id}/edit`)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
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
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete Post"
      />
    </div>
  );
}
