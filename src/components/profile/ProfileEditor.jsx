import { useState, useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../common/Card';
import { Input, Textarea } from '../common/FormFields';
import Button from '../common/Button';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import { profileService } from '../../services/profileService';

export default function ProfileEditor({ profile, onSave, saving }) {
  const isAlumni = profile?.role === 'alumni';
  const [form, setForm] = useState({
    name: '',
    studentId: '',
    batch: '',
    graduationYear: '',
    semester: '',
    company: '',
    position: '',
    location: '',
    bio: '',
    photo: '',
    linkedin: '',
    github: '',
    portfolio: '',
    skills: [],
    mentorshipAvailable: false,
    mentorshipTopics: [],
  });
  const [skillInput, setSkillInput] = useState('');
  const [topicInput, setTopicInput] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!profile) return;
    setForm({
      name: profile.name || '',
      studentId: profile.studentId || '',
      batch: profile.batch || '',
      graduationYear: profile.graduationYear || '',
      semester: profile.semester || '',
      company: profile.company || '',
      position: profile.position || '',
      location: profile.location || '',
      bio: profile.bio || '',
      photo: profile.photo || '',
      linkedin: profile.professionalLinks?.linkedin || '',
      github: profile.professionalLinks?.github || '',
      portfolio: profile.professionalLinks?.portfolio || '',
      skills: profile.skills || [],
      mentorshipAvailable: Boolean(profile.mentorshipAvailable),
      mentorshipTopics: profile.mentorshipTopics || [],
    });
  }, [profile]);

  const completeness = profileService.computeCompleteness({
    name: form.name,
    batch: form.batch,
    graduationYear: form.graduationYear,
    bio: form.bio,
    skills: form.skills,
    position: form.position,
    professionalLinks: {
      linkedin: form.linkedin,
      github: form.github,
      portfolio: form.portfolio,
    },
  });

  const addSkill = () => {
    const val = skillInput.trim();
    if (!val) return;
    if (!form.skills.some((s) => s.toLowerCase() === val.toLowerCase())) {
      setForm((prev) => ({ ...prev, skills: [...prev.skills, val] }));
    }
    setSkillInput('');
  };

  const removeSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const addTopic = () => {
    const val = topicInput.trim();
    if (!val) return;
    if (!form.mentorshipTopics.includes(val)) {
      setForm((prev) => ({
        ...prev,
        mentorshipTopics: [...prev.mentorshipTopics, val],
      }));
    }
    setTopicInput('');
  };

  const removeTopic = (topic) => {
    setForm((prev) => ({
      ...prev,
      mentorshipTopics: prev.mentorshipTopics.filter((t) => t !== topic),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Full name is required.';
    if (!form.batch.trim()) nextErrors.batch = 'Batch is required.';
    if (!form.graduationYear) nextErrors.graduationYear = 'Graduation year is required.';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      name: form.name,
      studentId: form.studentId,
      batch: form.batch,
      graduationYear: form.graduationYear,
      semester: form.semester,
      company: form.company,
      position: form.position,
      location: form.location,
      bio: form.bio,
      photo: form.photo,
      skills: form.skills,
      mentorshipAvailable: form.mentorshipAvailable,
      mentorshipTopics: form.mentorshipTopics,
      professionalLinks: {
        linkedin: form.linkedin,
        github: form.github,
        portfolio: form.portfolio,
      },
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={form.name} photo={form.photo} size="xl" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">{form.name || 'Your Profile'}</h2>
                <Badge color="navy" className="capitalize">
                  {profile?.role}
                </Badge>
              </div>
              <p className="text-sm text-slate-500">{profile?.email}</p>
              <div className="mt-2 flex items-center gap-3">
                <div className="h-2 w-40 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full bg-navy-700 transition-all"
                    style={{ width: `${completeness}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-600 tabular-nums">
                  {completeness}% Complete
                </span>
              </div>
            </div>
          </div>

          <Button type="submit" loading={saving}>
            Save Profile Changes
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Personal & Academic Information"
            subtitle="Keep your Software Engineering department record accurate."
          />
          <CardContent className="space-y-4">
            <Input
              id="prof-name"
              label="Full Name"
              required
              value={form.name}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value });
                if (errors.name) setErrors({ ...errors, name: '' });
              }}
              error={errors.name}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="prof-studentId"
                label="University / Student ID"
                placeholder="e.g., SWE-2022-041"
                value={form.studentId}
                onChange={(e) => setForm({ ...form, studentId: e.target.value })}
              />
              <Input
                id="prof-batch"
                label="Batch"
                required
                placeholder="e.g., Batch 32"
                value={form.batch}
                onChange={(e) => {
                  setForm({ ...form, batch: e.target.value });
                  if (errors.batch) setErrors({ ...errors, batch: '' });
                }}
                error={errors.batch}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="prof-gradYear"
                type="number"
                label={isAlumni ? 'Graduation Year' : 'Expected Graduation Year'}
                required
                value={form.graduationYear}
                onChange={(e) => {
                  setForm({ ...form, graduationYear: e.target.value });
                  if (errors.graduationYear) setErrors({ ...errors, graduationYear: '' });
                }}
                error={errors.graduationYear}
              />
              {!isAlumni ? (
                <Input
                  id="prof-semester"
                  label="Current Semester"
                  placeholder="e.g., 7th Semester"
                  value={form.semester}
                  onChange={(e) => setForm({ ...form, semester: e.target.value })}
                />
              ) : (
                <Input
                  id="prof-location"
                  label="Current City / Country"
                  placeholder="e.g., Dhaka, Bangladesh"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              )}
            </div>
            <Input
              id="prof-photo"
              type="url"
              label="Profile Photo URL (Optional)"
              placeholder="https://example.com/avatar.jpg"
              value={form.photo}
              onChange={(e) => setForm({ ...form, photo: e.target.value })}
            />
            <Textarea
              id="prof-bio"
              label="Bio / Summary"
              rows={3}
              placeholder="Share your engineering interests, academic focus, or career background..."
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Professional Details & Links"
              subtitle="Displayed in your profile and directory card."
            />
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="prof-company"
                  label={isAlumni ? 'Current Company' : 'Lab / Organization (Optional)'}
                  placeholder="e.g., Pathao"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                />
                <Input
                  id="prof-position"
                  label={isAlumni ? 'Job Position' : 'Academic / Role Title'}
                  placeholder="e.g., Senior Software Engineer"
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                />
              </div>

              <Input
                id="prof-linkedin"
                type="url"
                label="LinkedIn URL"
                placeholder="https://linkedin.com/in/username"
                value={form.linkedin}
                onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
              />
              <Input
                id="prof-github"
                type="url"
                label="GitHub URL"
                placeholder="https://github.com/username"
                value={form.github}
                onChange={(e) => setForm({ ...form, github: e.target.value })}
              />
              <Input
                id="prof-portfolio"
                type="url"
                label="Portfolio / Website URL"
                placeholder="https://yoursite.dev"
                value={form.portfolio}
                onChange={(e) => setForm({ ...form, portfolio: e.target.value })}
              />

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Technical Skills
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    placeholder="Add a skill (e.g., React, MySQL)"
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-600/20"
                  />
                  <Button type="button" variant="secondary" onClick={addSkill}>
                    <Plus className="h-4 w-4" />
                    Add
                  </Button>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {form.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-full bg-navy-50 px-2.5 py-1 text-xs font-medium text-navy-800"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        aria-label={`Remove ${skill}`}
                        className="rounded-full p-0.5 hover:bg-navy-100"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {isAlumni && (
            <Card>
              <CardHeader
                title="Mentorship Availability"
                subtitle="Let SWE students know if you are open to mentoring requests."
              />
              <CardContent className="space-y-4">
                <label className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.mentorshipAvailable}
                    onChange={(e) =>
                      setForm({ ...form, mentorshipAvailable: e.target.checked })
                    }
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-navy-700 focus:ring-navy-600"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-slate-900">
                      Available for Student Mentorship
                    </span>
                    <span className="block text-xs text-slate-500">
                      Students will see a Mentor badge on your directory card and can send mentorship requests.
                    </span>
                  </div>
                </label>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Preferred Mentorship Topics
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={topicInput}
                      onChange={(e) => setTopicInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTopic();
                        }
                      }}
                      placeholder="e.g., System Design, Resume Review"
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-600/20"
                    />
                    <Button type="button" variant="secondary" onClick={addTopic}>
                      <Plus className="h-4 w-4" />
                      Add
                    </Button>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {form.mentorshipTopics.map((topic) => (
                      <Badge key={topic} color="green" className="gap-1.5 py-1">
                        {topic}
                        <button
                          type="button"
                          onClick={() => removeTopic(topic)}
                          aria-label={`Remove ${topic}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </form>
  );
}
