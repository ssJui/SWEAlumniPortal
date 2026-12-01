import { getStore, saveStore, simulateRequest, generateId, todayIso } from './mockStore';

export const adminService = {
  async getDashboardStats() {
    const store = getStore();
    const totalUsers = store.users.length;
    const totalStudents = store.users.filter((u) => u.role === 'student').length;
    const totalAlumni = store.users.filter((u) => u.role === 'alumni').length;
    const pendingAlumni = store.users.filter(
      (u) => u.role === 'alumni' && u.accountStatus === 'pending'
    ).length;
    const activeJobs = store.jobs.filter((j) => j.status === 'active').length;
    const pendingJobs = store.jobs.filter((j) => j.status === 'pending').length;
    const upcomingEvents = store.events.filter((e) => e.status === 'upcoming').length;
    const totalRegistrations = store.eventRegistrations.filter(
      (r) => r.status === 'registered'
    ).length;
    const pendingMentorships = store.mentorships.filter((m) => m.status === 'pending').length;
    const acceptedMentorships = store.mentorships.filter((m) => m.status === 'accepted').length;
    const pendingModeration = store.moderationQueue.filter((m) => m.status === 'pending').length;

    return simulateRequest({
      totalUsers,
      totalStudents,
      totalAlumni,
      pendingAlumni,
      activeJobs,
      pendingJobs,
      upcomingEvents,
      totalRegistrations,
      pendingMentorships,
      acceptedMentorships,
      pendingModeration,
    });
  },

  async getAllUsers() {
    const store = getStore();
    const list = store.users.map((u) => {
      const profile = store.profiles.find((p) => p.userId === u.id);
      return {
        ...u,
        batch: profile?.batch || '',
        graduationYear: profile?.graduationYear || null,
        company: profile?.company || '',
        position: profile?.position || '',
        approvalStatus: profile?.approvalStatus || 'approved',
      };
    });
    return simulateRequest(list);
  },

  async updateUserStatus(userId, accountStatus) {
    const store = getStore();
    const user = store.users.find((u) => u.id === userId);
    if (!user) throw new Error('User not found.');
    user.accountStatus = accountStatus;
    const profile = store.profiles.find((p) => p.userId === userId);
    if (profile && user.role === 'alumni') {
      if (accountStatus === 'active') profile.approvalStatus = 'approved';
      if (accountStatus === 'pending') profile.approvalStatus = 'pending';
    }
    saveStore();
    return simulateRequest(user);
  },

  async updateUserRole(userId, role) {
    const store = getStore();
    const user = store.users.find((u) => u.id === userId);
    if (!user) throw new Error('User not found.');
    user.role = role;
    saveStore();
    return simulateRequest(user);
  },

  async getAllAlumniForAdmin() {
    const store = getStore();
    const list = store.users
      .filter((u) => u.role === 'alumni')
      .map((u) => {
        const profile = store.profiles.find((p) => p.userId === u.id) || {};
        return {
          ...profile,
          id: u.id,
          name: u.name,
          email: u.email,
          accountStatus: u.accountStatus,
          createdAt: u.createdAt,
        };
      });
    return simulateRequest(list);
  },

  async setAlumniVerification(userId, approvalStatus) {
    const store = getStore();
    const user = store.users.find((u) => u.id === userId && u.role === 'alumni');
    const profile = store.profiles.find((p) => p.userId === userId);
    if (!user || !profile) throw new Error('Alumni record not found.');

    profile.approvalStatus = approvalStatus;
    if (approvalStatus === 'approved') {
      user.accountStatus = 'active';
    } else if (approvalStatus === 'rejected') {
      user.accountStatus = 'suspended';
    } else {
      user.accountStatus = 'pending';
    }
    saveStore();
    return simulateRequest({ ...profile, name: user.name, accountStatus: user.accountStatus });
  },

  async getAllJobsForAdmin() {
    const store = getStore();
    const list = store.jobs
      .map((job) => {
        const poster = store.users.find((u) => u.id === job.alumniId);
        return {
          ...job,
          postedByName: poster?.name || 'Alumni',
          postedByEmail: poster?.email || '',
        };
      })
      .sort((a, b) => b.postedAt.localeCompare(a.postedAt));
    return simulateRequest(list);
  },

  async updateJobStatus(jobId, status) {
    const store = getStore();
    const job = store.jobs.find((j) => j.id === jobId);
    if (!job) throw new Error('Job post not found.');
    job.status = status;
    store.moderationQueue.forEach((m) => {
      if (m.targetId === jobId && m.status === 'pending') {
        m.status = status === 'active' ? 'approved' : 'removed';
      }
    });
    saveStore();
    return simulateRequest(job);
  },

  async deleteJobAsAdmin(jobId) {
    const store = getStore();
    const idx = store.jobs.findIndex((j) => j.id === jobId);
    if (idx === -1) throw new Error('Job post not found.');
    store.jobs.splice(idx, 1);
    store.moderationQueue = store.moderationQueue.filter((m) => m.targetId !== jobId);
    saveStore();
    return simulateRequest({ success: true });
  },

  async createEvent(payload) {
    const store = getStore();
    const newEvent = {
      id: generateId('evt'),
      title: payload.title.trim(),
      category: payload.category || 'Workshop',
      description: payload.description.trim(),
      dateTime: payload.dateTime,
      endTime: payload.endTime || payload.dateTime,
      location: payload.location.trim(),
      mode: payload.mode || 'In-Person',
      organizer: payload.organizer.trim(),
      registrationDetails: payload.registrationDetails?.trim() || '',
      capacity: Number(payload.capacity) || 100,
      status: payload.status || 'upcoming',
    };
    store.events.unshift(newEvent);
    saveStore();
    return simulateRequest(newEvent);
  },

  async updateEvent(eventId, payload) {
    const store = getStore();
    const evt = store.events.find((e) => e.id === eventId);
    if (!evt) throw new Error('Event not found.');
    Object.assign(evt, {
      title: payload.title.trim(),
      category: payload.category,
      description: payload.description.trim(),
      dateTime: payload.dateTime,
      endTime: payload.endTime || payload.dateTime,
      location: payload.location.trim(),
      mode: payload.mode,
      organizer: payload.organizer.trim(),
      registrationDetails: payload.registrationDetails?.trim() || '',
      capacity: Number(payload.capacity) || evt.capacity,
      status: payload.status || evt.status,
    });
    saveStore();
    return simulateRequest(evt);
  },

  async deleteEvent(eventId) {
    const store = getStore();
    const idx = store.events.findIndex((e) => e.id === eventId);
    if (idx === -1) throw new Error('Event not found.');
    store.events.splice(idx, 1);
    store.eventRegistrations = store.eventRegistrations.filter((r) => r.eventId !== eventId);
    saveStore();
    return simulateRequest({ success: true });
  },

  async getAllAnnouncements() {
    const store = getStore();
    const list = [...store.announcements].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return simulateRequest(list);
  },

  async createAnnouncement(payload, authorName) {
    const store = getStore();
    const ann = {
      id: generateId('ann'),
      title: payload.title.trim(),
      category: payload.category || 'General',
      summary: payload.summary.trim(),
      content: payload.content.trim(),
      audience: payload.audience || 'All',
      priority: payload.priority || 'normal',
      status: payload.status || 'published',
      createdAt: todayIso(),
      authorName: authorName || 'Department Admin',
    };
    store.announcements.unshift(ann);
    saveStore();
    return simulateRequest(ann);
  },

  async updateAnnouncement(annId, payload) {
    const store = getStore();
    const ann = store.announcements.find((a) => a.id === annId);
    if (!ann) throw new Error('Announcement not found.');
    Object.assign(ann, {
      title: payload.title.trim(),
      category: payload.category,
      summary: payload.summary.trim(),
      content: payload.content.trim(),
      audience: payload.audience,
      priority: payload.priority,
      status: payload.status,
    });
    saveStore();
    return simulateRequest(ann);
  },

  async deleteAnnouncement(annId) {
    const store = getStore();
    const idx = store.announcements.findIndex((a) => a.id === annId);
    if (idx === -1) throw new Error('Announcement not found.');
    store.announcements.splice(idx, 1);
    saveStore();
    return simulateRequest({ success: true });
  },

  async getModerationData() {
    const store = getStore();
    return simulateRequest({
      queue: store.moderationQueue,
      portalContent: store.portalContent,
    });
  },

  async resolveModerationItem(modId, action) {
    const store = getStore();
    const item = store.moderationQueue.find((m) => m.id === modId);
    if (!item) throw new Error('Moderation item not found.');

    if (action === 'approve') {
      item.status = 'approved';
      if (item.contentType === 'Job Post') {
        const job = store.jobs.find((j) => j.id === item.targetId);
        if (job) job.status = 'active';
      }
    } else if (action === 'remove') {
      item.status = 'removed';
      if (item.contentType === 'Job Post') {
        store.jobs = store.jobs.filter((j) => j.id !== item.targetId);
      } else if (item.contentType === 'Profile Bio') {
        const prof = store.profiles.find((p) => p.userId === item.targetId);
        if (prof) prof.bio = '[Content removed by administrator]';
      }
    } else if (action === 'dismiss') {
      item.status = 'dismissed';
    }

    saveStore();
    return simulateRequest(item);
  },

  async updatePortalContent(updates) {
    const store = getStore();
    store.portalContent = {
      ...store.portalContent,
      ...updates,
    };
    saveStore();
    return simulateRequest(store.portalContent);
  },
};
