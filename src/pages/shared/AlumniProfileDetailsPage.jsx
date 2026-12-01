import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  MapPin,
  GraduationCap,
  Handshake,
  Linkedin,
  Github,
  Globe,
  Mail,
  Lock,
} from 'lucide-react';
import { alumniService } from '../../services/alumniService';
import { mentorshipService } from '../../services/mentorshipService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Card, CardContent, CardHeader } from '../../components/common/Card';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import MentorshipRequestModal from '../../components/directory/MentorshipRequestModal';

export default function AlumniProfileDetailsPage({
  backPath = '/directory',
  isPublic = false,
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [alumni, setAlumni] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    alumniService
      .getAlumniDetail(id)
      .then(setAlumni)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleRequestSubmit = async (formData) => {
    if (!user) return;
    setSubmitting(true);
    try {
      await mentorshipService.createRequest({
        studentId: user.id,
        alumniId: alumni.id,
        ...formData,
      });
      showToast('Mentorship request sent successfully!', 'success');
      setModalOpen(false);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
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

  if (error || !alumni) {
    return (
      <div className={wrapperClass}>
        <Card>
          <CardContent className="py-12 text-center">
            <h2 className="text-lg font-semibold text-slate-900">Profile Not Found</h2>
            <p className="mt-1 text-sm text-slate-500">{error || 'Unable to load profile.'}</p>
            <Button className="mt-4" variant="outline" onClick={() => navigate(backPath)}>
              Back to Directory
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isStudent = user?.role === 'student';

  return (
    <div className={wrapperClass}>
      <button
        type="button"
        onClick={() => navigate(backPath)}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Alumni Directory
      </button>

      <Card>
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <Avatar name={alumni.name} photo={alumni.photo} size="xl" />
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-bold text-slate-900">{alumni.name}</h1>
                  {alumni.mentorshipAvailable ? (
                    <Badge color="green">
                      <Handshake className="h-3.5 w-3.5" />
                      Available for Mentorship
                    </Badge>
                  ) : (
                    <Badge color="slate">Mentorship Unavailable</Badge>
                  )}
                </div>

                <p className="mt-1 text-base font-medium text-navy-700">
                  {alumni.position} {alumni.company ? `at ${alumni.company}` : ''}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <GraduationCap className="h-4 w-4 text-slate-400" />
                    {alumni.batch} • Class of {alumni.graduationYear}
                  </span>
                  {alumni.company && (
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="h-4 w-4 text-slate-400" />
                      {alumni.company}
                    </span>
                  )}
                  {alumni.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      {alumni.location}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="shrink-0">
              {isStudent ? (
                <Button
                  disabled={!alumni.mentorshipAvailable}
                  onClick={() => setModalOpen(true)}
                >
                  <Handshake className="h-4 w-4" />
                  {alumni.mentorshipAvailable
                    ? 'Request Mentorship'
                    : 'Not Accepting Requests'}
                </Button>
              ) : !isAuthenticated ? (
                <Link to="/login">
                  <Button variant="outline">
                    <Lock className="h-4 w-4" />
                    Log in to Request Mentorship
                  </Button>
                </Link>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="About & Career Background" />
            <CardContent>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {alumni.bio || 'No bio added yet.'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Technical Skills & Expertise" />
            <CardContent>
              {alumni.skills?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {alumni.skills.map((skill) => (
                    <Badge key={skill} color="navy" className="px-3 py-1 text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No skills listed.</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Mentorship Focus" />
            <CardContent className="space-y-3">
              <p className="text-sm text-slate-600">
                {alumni.mentorshipAvailable
                  ? 'Open to guiding Software Engineering students on the following topics:'
                  : 'This alumnus is currently not accepting new mentorship requests.'}
              </p>
              {alumni.mentorshipTopics?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {alumni.mentorshipTopics.map((topic) => (
                    <Badge key={topic} color="green">
                      {topic}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Professional Links & Contact" />
            <CardContent className="space-y-2.5 text-sm">
              {isAuthenticated ? (
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                  <span className="truncate">{alumni.email}</span>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Sign in to view alumni email address.
                </p>
              )}

              {alumni.professionalLinks?.linkedin && (
                <a
                  href={alumni.professionalLinks.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-navy-700 hover:underline"
                >
                  <Linkedin className="h-4 w-4 shrink-0" />
                  <span>LinkedIn Profile</span>
                </a>
              )}
              {alumni.professionalLinks?.github && (
                <a
                  href={alumni.professionalLinks.github}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-navy-700 hover:underline"
                >
                  <Github className="h-4 w-4 shrink-0" />
                  <span>GitHub Profile</span>
                </a>
              )}
              {alumni.professionalLinks?.portfolio && (
                <a
                  href={alumni.professionalLinks.portfolio}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-navy-700 hover:underline"
                >
                  <Globe className="h-4 w-4 shrink-0" />
                  <span>Personal Website / Portfolio</span>
                </a>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <MentorshipRequestModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        alumni={alumni}
        onSubmit={handleRequestSubmit}
        submitting={submitting}
      />
    </div>
  );
}
