import { useState, useEffect } from 'react';
import { Input, Select, Textarea } from '../common/FormFields';
import Button from '../common/Button';

export default function JobForm({
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = 'Publish Job Post',
  submitting = false,
  allowStatusToggle = false,
}) {
  const [form, setForm] = useState({
    title: '',
    organization: '',
    location: '',
    workMode: 'On-site',
    type: 'Internship',
    deadline: '',
    applicationLink: '',
    contactEmail: '',
    description: '',
    requirements: '',
    status: 'active',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialValues) {
      setForm({
        title: initialValues.title || '',
        organization: initialValues.organization || '',
        location: initialValues.location || '',
        workMode: initialValues.workMode || 'On-site',
        type: initialValues.type || 'Internship',
        deadline: initialValues.deadline || '',
        applicationLink: initialValues.applicationLink || '',
        contactEmail: initialValues.contactEmail || '',
        description: initialValues.description || '',
        requirements: initialValues.requirements || '',
        status: initialValues.status || 'active',
      });
    }
  }, [initialValues]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Job or internship title is required.';
    if (!form.organization.trim()) next.organization = 'Organization name is required.';
    if (!form.location.trim()) next.location = 'Location is required.';
    if (!form.deadline) next.deadline = 'Application deadline is required.';
    if (!form.description.trim() || form.description.trim().length < 25) {
      next.description = 'Provide a clear role description (at least 25 characters).';
    }
    if (!form.applicationLink.trim() && !form.contactEmail.trim()) {
      next.applicationLink = 'Provide an application URL or a contact email.';
    }
    if (
      form.applicationLink.trim() &&
      !/^https?:\/\/.+/i.test(form.applicationLink.trim())
    ) {
      next.applicationLink = 'Application link must start with http:// or https://';
    }
    if (
      form.contactEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())
    ) {
      next.contactEmail = 'Please enter a valid contact email address.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="job-title"
          label="Job / Internship Title"
          required
          placeholder="e.g., Backend Engineering Intern"
          value={form.title}
          onChange={(e) => setField('title', e.target.value)}
          error={errors.title}
        />
        <Input
          id="job-organization"
          label="Company / Organization"
          required
          placeholder="e.g., Pathao"
          value={form.organization}
          onChange={(e) => setField('organization', e.target.value)}
          error={errors.organization}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Select
          id="job-type"
          label="Opportunity Type"
          required
          value={form.type}
          onChange={(e) => setField('type', e.target.value)}
          options={[
            { value: 'Internship', label: 'Internship' },
            { value: 'Full-time', label: 'Full-time' },
            { value: 'Part-time', label: 'Part-time' },
          ]}
        />
        <Select
          id="job-workmode"
          label="Work Mode"
          required
          value={form.workMode}
          onChange={(e) => setField('workMode', e.target.value)}
          options={[
            { value: 'On-site', label: 'On-site' },
            { value: 'Hybrid', label: 'Hybrid' },
            { value: 'Remote', label: 'Remote' },
          ]}
        />
        <Input
          id="job-deadline"
          type="date"
          label="Application Deadline"
          required
          value={form.deadline}
          onChange={(e) => setField('deadline', e.target.value)}
          error={errors.deadline}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="job-location"
          label="Location"
          required
          placeholder="e.g., Dhaka (Hybrid) or Remote"
          value={form.location}
          onChange={(e) => setField('location', e.target.value)}
          error={errors.location}
        />
        <Input
          id="job-contact"
          type="email"
          label="Contact Email"
          placeholder="referrer@company.com"
          value={form.contactEmail}
          onChange={(e) => setField('contactEmail', e.target.value)}
          error={errors.contactEmail}
        />
      </div>

      <Input
        id="job-link"
        type="url"
        label="External Application Link"
        placeholder="https://careers.company.com/role"
        value={form.applicationLink}
        onChange={(e) => setField('applicationLink', e.target.value)}
        error={errors.applicationLink}
        helper="Provide either an application URL or a contact email above."
      />

      {allowStatusToggle && initialValues?.status !== 'pending' && (
        <Select
          id="job-status"
          label="Post Status"
          value={form.status}
          onChange={(e) => setField('status', e.target.value)}
          options={[
            { value: 'active', label: 'Active (Visible to students)' },
            { value: 'closed', label: 'Closed (No longer accepting applications)' },
          ]}
        />
      )}

      <Textarea
        id="job-description"
        label="Description"
        required
        rows={4}
        placeholder="Describe responsibilities, tech stack, and team context..."
        value={form.description}
        onChange={(e) => setField('description', e.target.value)}
        error={errors.description}
      />

      <Textarea
        id="job-requirements"
        label="Requirements & Eligibility"
        rows={3}
        placeholder="Required semester/degree, skills, or portfolio expectations..."
        value={form.requirements}
        onChange={(e) => setField('requirements', e.target.value)}
      />

      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
        {onCancel && (
          <Button variant="outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
