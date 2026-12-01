import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Mail, MapPin, Clock, Users, Handshake, Briefcase } from 'lucide-react';
import { announcementService } from '../../services/announcementService';
import { Card, CardContent, CardHeader } from '../../components/common/Card';
import Button from '../../components/common/Button';

export default function AboutPage() {
  const [content, setContent] = useState(null);

  useEffect(() => {
    announcementService.getPortalContent().then(setContent);
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs">
        <span className="text-xs font-semibold uppercase tracking-wider text-navy-700">
          About the Platform
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Software Engineering Alumni Portal
        </h1>
        <p className="mt-4 text-base text-slate-600 leading-relaxed">
          {content?.aboutMission ||
            'The Software Engineering Alumni Portal connects current students, alumni, and department administrators in one organized platform.'}
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {(content?.aboutHighlights || []).map((item, idx) => (
            <div key={idx} className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600 shrink-0" />
              <p className="text-sm text-slate-700">{item}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <Users className="h-6 w-6 text-navy-700" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">For Students</h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Build an academic profile, discover alumni across industries, request 1-on-1 mentorship, apply to internships, and RSVP to department workshops.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <Handshake className="h-6 w-6 text-navy-700" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">For Alumni</h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Maintain your professional profile, toggle mentorship availability, respond to student mentorship requests, and share job or internship openings.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <Briefcase className="h-6 w-6 text-navy-700" />
            <h2 className="mt-3 text-base font-semibold text-slate-900">For Administrators</h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Verify alumni profiles, manage user accounts, publish official announcements, organize department events, and moderate portal content.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader title="Department Alumni Office" />
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-slate-400" />
              <span>{content?.departmentLocation}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-slate-400" />
              <span>{content?.departmentEmail}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-400" />
              <span>{content?.officeHours}</span>
            </div>
          </div>

          <Link to="/register">
            <Button>Create an Account</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
