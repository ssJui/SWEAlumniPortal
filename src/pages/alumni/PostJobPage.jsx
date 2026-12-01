import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobService } from '../../services/jobService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import { Card, CardContent } from '../../components/common/Card';
import JobForm from '../../components/jobs/JobForm';

export default function PostJobPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [initialValues, setInitialValues] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    jobService
      .getJobById(id)
      .then((job) => {
        if (job.alumniId !== user.id) {
          showToast('You can only edit your own job posts.', 'error');
          navigate('/alumni/jobs/my-posts');
          return;
        }
        setInitialValues(job);
      })
      .catch((err) => {
        showToast(err.message, 'error');
        navigate('/alumni/jobs/my-posts');
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, user?.id, navigate, showToast]);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      if (isEdit) {
        await jobService.updateJob(id, user.id, formData);
        showToast('Job post updated successfully.', 'success');
      } else {
        await jobService.createJob(user.id, formData);
        showToast(
          'Job post submitted! It is now awaiting administrator approval.',
          'success'
        );
      }
      navigate('/alumni/jobs/my-posts');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title={isEdit ? 'Edit Job / Internship Post' : 'Post a Job or Internship'}
        subtitle={
          isEdit
            ? 'Update opportunity details or mark the listing as closed.'
            : 'Share career opportunities with current Software Engineering students and fellow graduates.'
        }
      />

      <Card>
        <CardContent className="p-6">
          {loading ? (
            <div className="h-64 animate-pulse rounded-lg bg-slate-100" />
          ) : (
            <JobForm
              initialValues={initialValues}
              onSubmit={handleSubmit}
              onCancel={() => navigate('/alumni/jobs/my-posts')}
              submitLabel={isEdit ? 'Save Changes' : 'Submit Job Post'}
              submitting={submitting}
              allowStatusToggle={isEdit}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
