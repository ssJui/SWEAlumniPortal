import { getStore, saveStore, simulateRequest, generateId, todayIso } from './mockStore';

function enrichMentorship(req, store) {
  const studentUser = store.users.find((u) => u.id === req.studentId);
  const studentProfile = store.profiles.find((p) => p.userId === req.studentId);
  const alumniUser = store.users.find((u) => u.id === req.alumniId);
  const alumniProfile = store.profiles.find((p) => p.userId === req.alumniId);

  return {
    ...req,
    studentName: studentUser?.name || 'Student',
    studentEmail: studentUser?.email || '',
    studentBatch: studentProfile?.batch || '',
    studentSemester: studentProfile?.semester || '',
    studentSkills: studentProfile?.skills || [],
    alumniName: alumniUser?.name || 'Alumnus',
    alumniEmail: alumniUser?.email || '',
    alumniCompany: alumniProfile?.company || '',
    alumniPosition: alumniProfile?.position || '',
    alumniBatch: alumniProfile?.batch || '',
  };
}

export const mentorshipService = {
  async getStudentRequests(studentId) {
    const store = getStore();
    const list = store.mentorships
      .filter((m) => m.studentId === studentId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((m) => enrichMentorship(m, store));
    return simulateRequest(list);
  },

  async getAlumniRequests(alumniId) {
    const store = getStore();
    const list = store.mentorships
      .filter((m) => m.alumniId === alumniId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((m) => enrichMentorship(m, store));
    return simulateRequest(list);
  },

  async createRequest({ studentId, alumniId, topic, message, preferredMode }) {
    const store = getStore();
    const alumniProfile = store.profiles.find((p) => p.userId === alumniId);
    if (!alumniProfile?.mentorshipAvailable) {
      throw new Error('This alumnus is not currently accepting new mentorship requests.');
    }

    const existingPending = store.mentorships.find(
      (m) => m.studentId === studentId && m.alumniId === alumniId && m.status === 'pending'
    );
    if (existingPending) {
      throw new Error('You already have a pending mentorship request with this alumnus.');
    }

    const today = todayIso();
    const newRequest = {
      id: generateId('ment'),
      studentId,
      alumniId,
      topic: topic.trim(),
      message: message.trim(),
      preferredMode: preferredMode || 'Online (Google Meet)',
      status: 'pending',
      alumniNote: '',
      createdAt: today,
      updatedAt: today,
    };

    store.mentorships.unshift(newRequest);
    saveStore();
    return simulateRequest(enrichMentorship(newRequest, store));
  },

  async respondToRequest(requestId, alumniId, status, alumniNote = '') {
    const store = getStore();
    const req = store.mentorships.find((m) => m.id === requestId && m.alumniId === alumniId);
    if (!req) throw new Error('Mentorship request not found.');
    if (!['accepted', 'rejected'].includes(status)) {
      throw new Error('Invalid status transition.');
    }
    req.status = status;
    req.alumniNote = alumniNote.trim();
    req.updatedAt = todayIso();
    saveStore();
    return simulateRequest(enrichMentorship(req, store));
  },

  async cancelStudentRequest(requestId, studentId) {
    const store = getStore();
    const idx = store.mentorships.findIndex(
      (m) => m.id === requestId && m.studentId === studentId && m.status === 'pending'
    );
    if (idx === -1) {
      throw new Error('Only pending requests can be withdrawn.');
    }
    store.mentorships.splice(idx, 1);
    saveStore();
    return simulateRequest({ success: true });
  },
};
