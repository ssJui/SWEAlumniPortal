import { getStore, saveStore, simulateRequest, generateId, todayIso } from './mockStore';

function enrichJob(job, store) {
  const poster = store.users.find((u) => u.id === job.alumniId);
  const posterProfile = store.profiles.find((p) => p.userId === job.alumniId);
  return {
    ...job,
    postedByName: poster?.name || 'SWE Alumni',
    postedByCompany: posterProfile?.company || job.organization,
    postedByBatch: posterProfile?.batch || '',
  };
}

export const jobService = {
  async getActiveJobs(filters = {}) {
    const store = getStore();
    let list = store.jobs
      .filter((j) => j.status === 'active')
      .map((j) => enrichJob(j, store));

    const search = (filters.search || '').trim().toLowerCase();
    if (search) {
      list = list.filter(
        (j) =>
          j.title.toLowerCase().includes(search) ||
          j.organization.toLowerCase().includes(search) ||
          j.location.toLowerCase().includes(search) ||
          j.description.toLowerCase().includes(search)
      );
    }

    if (filters.type && filters.type !== 'all') {
      list = list.filter((j) => j.type === filters.type);
    }

    if (filters.workMode && filters.workMode !== 'all') {
      list = list.filter((j) => j.workMode === filters.workMode);
    }

    list.sort((a, b) => b.postedAt.localeCompare(a.postedAt));
    return simulateRequest(list);
  },

  async getMyJobs(alumniId) {
    const store = getStore();
    const list = store.jobs
      .filter((j) => j.alumniId === alumniId)
      .sort((a, b) => b.postedAt.localeCompare(a.postedAt))
      .map((j) => enrichJob(j, store));
    return simulateRequest(list);
  },

  async getJobById(jobId) {
    const store = getStore();
    const job = store.jobs.find((j) => j.id === jobId);
    if (!job) throw new Error('Job post not found.');
    return simulateRequest(enrichJob(job, store));
  },

  async createJob(alumniId, payload) {
    const store = getStore();
    const newJob = {
      id: generateId('job'),
      alumniId,
      title: payload.title.trim(),
      organization: payload.organization.trim(),
      location: payload.location.trim(),
      workMode: payload.workMode || 'On-site',
      type: payload.type || 'Full-time',
      description: payload.description.trim(),
      requirements: payload.requirements?.trim() || '',
      applicationLink: payload.applicationLink?.trim() || '',
      contactEmail: payload.contactEmail?.trim() || '',
      status: 'pending',
      postedAt: todayIso(),
      deadline: payload.deadline,
    };

    store.jobs.unshift(newJob);

    const poster = store.users.find((u) => u.id === alumniId);
    store.moderationQueue.unshift({
      id: generateId('mod'),
      contentType: 'Job Post',
      targetId: newJob.id,
      title: `${newJob.title} — ${newJob.organization}`,
      authorName: poster?.name || 'Alumnus',
      reason: 'New job submission awaiting admin approval.',
      flaggedAt: todayIso(),
      status: 'pending',
    });

    saveStore();
    return simulateRequest(enrichJob(newJob, store));
  },

  async updateJob(jobId, alumniId, payload) {
    const store = getStore();
    const job = store.jobs.find((j) => j.id === jobId && j.alumniId === alumniId);
    if (!job) throw new Error('Job post not found or unauthorized.');

    job.title = payload.title.trim();
    job.organization = payload.organization.trim();
    job.location = payload.location.trim();
    job.workMode = payload.workMode;
    job.type = payload.type;
    job.description = payload.description.trim();
    job.requirements = payload.requirements?.trim() || '';
    job.applicationLink = payload.applicationLink?.trim() || '';
    job.contactEmail = payload.contactEmail?.trim() || '';
    job.deadline = payload.deadline;
    if (payload.status && ['active', 'closed'].includes(payload.status) && job.status !== 'pending') {
      job.status = payload.status;
    }

    saveStore();
    return simulateRequest(enrichJob(job, store));
  },

  async deleteJob(jobId, alumniId) {
    const store = getStore();
    const idx = store.jobs.findIndex((j) => j.id === jobId && j.alumniId === alumniId);
    if (idx === -1) throw new Error('Job post not found or unauthorized.');
    store.jobs.splice(idx, 1);
    store.moderationQueue = store.moderationQueue.filter((m) => m.targetId !== jobId);
    saveStore();
    return simulateRequest({ success: true });
  },
};
