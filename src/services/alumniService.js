import { getStore, simulateRequest } from './mockStore';

export const alumniService = {
  async getApprovedAlumni(filters = {}) {
    const store = getStore();
    const alumniUsers = store.users.filter(
      (u) => u.role === 'alumni' && u.accountStatus === 'active'
    );

    let list = alumniUsers
      .map((user) => {
        const profile = store.profiles.find((p) => p.userId === user.id);
        if (!profile || profile.approvalStatus !== 'approved') return null;
        return {
          ...profile,
          id: user.id,
          name: user.name,
          email: user.email,
          accountStatus: user.accountStatus,
        };
      })
      .filter(Boolean);

    const search = (filters.search || '').trim().toLowerCase();
    if (search) {
      list = list.filter(
        (a) =>
          a.name.toLowerCase().includes(search) ||
          (a.company || '').toLowerCase().includes(search) ||
          (a.position || '').toLowerCase().includes(search) ||
          (a.batch || '').toLowerCase().includes(search) ||
          (a.skills || []).some((s) => s.toLowerCase().includes(search))
      );
    }

    if (filters.graduationYear && filters.graduationYear !== 'all') {
      list = list.filter((a) => String(a.graduationYear) === String(filters.graduationYear));
    }

    if (filters.company && filters.company !== 'all') {
      list = list.filter((a) => (a.company || '').toLowerCase() === filters.company.toLowerCase());
    }

    if (filters.skill && filters.skill !== 'all') {
      list = list.filter((a) =>
        (a.skills || []).some((s) => s.toLowerCase() === filters.skill.toLowerCase())
      );
    }

    if (filters.role && filters.role !== 'all') {
      list = list.filter((a) =>
        (a.position || '').toLowerCase().includes(filters.role.toLowerCase())
      );
    }

    if (filters.mentorshipOnly) {
      list = list.filter((a) => a.mentorshipAvailable);
    }

    return simulateRequest(list);
  },

  async getAlumniFilterOptions() {
    const store = getStore();
    const approved = store.users
      .filter((u) => u.role === 'alumni' && u.accountStatus === 'active')
      .map((u) => store.profiles.find((p) => p.userId === u.id))
      .filter((p) => p && p.approvalStatus === 'approved');

    const graduationYears = [...new Set(approved.map((p) => p.graduationYear).filter(Boolean))].sort(
      (a, b) => b - a
    );
    const companies = [...new Set(approved.map((p) => p.company).filter(Boolean))].sort();
    const skills = [...new Set(approved.flatMap((p) => p.skills || []))].sort();
    const roles = [...new Set(approved.map((p) => p.position).filter(Boolean))].sort();

    return simulateRequest({ graduationYears, companies, skills, roles });
  },

  async getAlumniDetail(userId) {
    const store = getStore();
    const user = store.users.find((u) => u.id === userId && u.role === 'alumni');
    const profile = store.profiles.find((p) => p.userId === userId);
    if (!user || !profile) {
      throw new Error('Alumni profile not found.');
    }
    return simulateRequest({
      ...profile,
      id: user.id,
      name: user.name,
      email: user.email,
      accountStatus: user.accountStatus,
      createdAt: user.createdAt,
    });
  },
};
