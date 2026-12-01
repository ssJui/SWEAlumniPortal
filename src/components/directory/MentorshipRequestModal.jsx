import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Input, Select, Textarea } from '../common/FormFields';

export default function MentorshipRequestModal({
  isOpen,
  onClose,
  alumni,
  onSubmit,
  submitting,
}) {
  const [topic, setTopic] = useState('');
  const [preferredMode, setPreferredMode] = useState('Online (Google Meet)');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setTopic(alumni?.mentorshipTopics?.[0] || '');
      setPreferredMode('Online (Google Meet)');
      setMessage('');
      setErrors({});
    }
  }, [isOpen, alumni]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!topic.trim() || topic.trim().length < 4) {
      nextErrors.topic = 'Please enter a concise mentorship topic (min 4 characters).';
    }
    if (!message.trim() || message.trim().length < 20) {
      nextErrors.message = 'Please introduce yourself and explain your goals (min 20 characters).';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    onSubmit({ topic, preferredMode, message });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Request Mentorship from ${alumni?.name || 'Alumnus'}`}
      subtitle={`${alumni?.position || ''} ${alumni?.company ? `at ${alumni.company}` : ''}`}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="mentorship-request-form" loading={submitting}>
            Send Request
          </Button>
        </>
      }
    >
      <form id="mentorship-request-form" onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="mentorship-topic"
          label="Mentorship Topic"
          required
          placeholder="e.g., Backend Architecture & Resume Review"
          value={topic}
          onChange={(e) => {
            setTopic(e.target.value);
            if (errors.topic) setErrors({ ...errors, topic: '' });
          }}
          error={errors.topic}
        />

        {alumni?.mentorshipTopics?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {alumni.mentorshipTopics.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopic(t)}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-navy-50 hover:text-navy-700"
              >
                + {t}
              </button>
            ))}
          </div>
        )}

        <Select
          id="mentorship-mode"
          label="Preferred Session Mode"
          value={preferredMode}
          onChange={(e) => setPreferredMode(e.target.value)}
          options={[
            { value: 'Online (Google Meet)', label: 'Online (Google Meet)' },
            { value: 'Online (Zoom)', label: 'Online (Zoom)' },
            { value: 'In-Person / Campus', label: 'In-Person / Campus' },
            { value: 'Email / Async Feedback', label: 'Email / Async Feedback' },
          ]}
        />

        <Textarea
          id="mentorship-message"
          label="Message to Mentor"
          required
          rows={4}
          placeholder="Briefly describe your current semester, skills, and what kind of guidance you are looking for..."
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (errors.message) setErrors({ ...errors, message: '' });
          }}
          error={errors.message}
        />
      </form>
    </Modal>
  );
}
