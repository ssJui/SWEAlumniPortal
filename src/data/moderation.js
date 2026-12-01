export const INITIAL_MODERATION_QUEUE = [
  {
    id: 'mod-1',
    contentType: 'Job Post',
    targetId: 'job-5',
    title: 'Part-Time Junior Web Developer — SWE Innovation Studio',
    authorName: 'Rafiqul Karim',
    reason: 'New job submission awaiting admin review before public listing.',
    flaggedAt: '2026-11-30',
    status: 'pending',
  },
  {
    id: 'mod-2',
    contentType: 'Profile Bio',
    targetId: 'user-stu-4',
    title: 'External promotional link in student bio (Mehedi Hasan)',
    authorName: 'Mehedi Hasan',
    reason: 'Reported for containing unrelated commercial affiliate links.',
    flaggedAt: '2026-11-25',
    status: 'pending',
  },
  {
    id: 'mod-3',
    contentType: 'Job Post',
    targetId: 'job-6',
    title: 'Cloud Operations Graduate Trainee — Atlassian (APAC Remote)',
    authorName: 'Arifur Rahman',
    reason: 'New external job post awaiting verification of application link.',
    flaggedAt: '2026-11-29',
    status: 'pending',
  },
];

export const INITIAL_PORTAL_CONTENT = {
  heroTagline: 'Department of Software Engineering • Official Alumni Network',
  heroTitle: 'Connect Students, Alumni, and Industry Opportunities in One Place.',
  heroDescription:
    'Discover verified Software Engineering graduates, request 1-on-1 career mentorship, explore curated jobs and internships, and stay engaged with department events.',
  aboutMission:
    'The Software Engineering Alumni Portal bridges the gap between current undergraduates and our global network of graduates working across leading software companies, startups, and research labs.',
  aboutHighlights: [
    'Verified directory of Software Engineering alumni filtered by batch, company, role, and technical stack.',
    'Structured mentorship request workflow connecting students directly with experienced industry mentors.',
    'Curated internship and full-time opportunities shared directly by alumni hiring managers.',
    'Centralized department events, workshops, and official announcements.',
  ],
  departmentEmail: 'alumni@swe.university.edu',
  departmentLocation: 'Department of Software Engineering, Academic Building 4, Room 305',
  officeHours: 'Sunday – Thursday, 9:00 AM – 5:00 PM',
};
