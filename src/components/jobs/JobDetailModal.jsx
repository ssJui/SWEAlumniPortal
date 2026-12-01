import { Link } from 'react-router-dom';
import { Building2, MapPin, CalendarClock, Mail, ExternalLink, Lock } from 'lucide-react';
import Modal from '../common/Modal';
import Badge, { StatusBadge } from '../common/Badge';
import Button from '../common/Button';
import { formatDate } from '../../utils/formatters';

export default function JobDetailModal({ job, isOpen, onClose, isAuthenticated }) {
  if (!job) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={job.title}
      subtitle={`${job.organization} • ${job.location}`}
      maxWidth="max-w-2xl"
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge color="navy">{job.type}</Badge>
          <Badge color="slate">{job.workMode}</Badge>
          <StatusBadge status={job.status} />
        </div>

        <div className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 text-sm">
          <div className="flex items-center gap-2 text-slate-700">
            <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
            <span>
              <strong>Organization:</strong> {job.organization}
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
            <span>
              <strong>Location:</strong> {job.location}
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <CalendarClock className="h-4 w-4 text-slate-400 shrink-0" />
            <span>
              <strong>Deadline:</strong> {formatDate(job.deadline)}
            </span>
          </div>
          <div className="text-slate-700">
            <strong>Posted by:</strong> {job.postedByName}{' '}
            {job.postedByBatch ? `(${job.postedByBatch})` : ''}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-900">Role Description</h4>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
            {job.description}
          </p>
        </div>

        {job.requirements && (
          <div>
            <h4 className="text-sm font-semibold text-slate-900">Requirements & Eligibility</h4>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {job.requirements}
            </p>
          </div>
        )}

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h4 className="text-sm font-semibold text-slate-900">Application Information</h4>
          {isAuthenticated ? (
            <div className="mt-3 space-y-2.5 text-sm">
              {job.applicationLink && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-slate-600 break-all">{job.applicationLink}</span>
                  <a
                    href={job.applicationLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-navy-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800"
                  >
                    Apply Externally
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
              {job.contactEmail && (
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <span>Alumni Contact: {job.contactEmail}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-3">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Lock className="h-4 w-4 text-slate-400 shrink-0" />
                <span>Log in as a Student or Alumnus to view application links and alumni contact details.</span>
              </div>
              <Link to="/login">
                <Button size="sm">Log in to Apply</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
