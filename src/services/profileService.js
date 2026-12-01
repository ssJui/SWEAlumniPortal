import { getStore, saveStore, simulateRequest } from './mockStore';

export const profileService = {
  async getProfileByUserId(userId) {
    const store = getStore();
    const user = store.users.find((u) => u.id === userId);
    const profile = store.profiles.find((p) => p.userId === userId);
    if (!user || !profile) {
      throw new Error('Profile not found.');
    }
    return simulateRequest({
      ...profile,
      name: user.name,
      email: user.email,
      role: user.role,
      accountStatus: user.accountStatus,
      createdAt: user.createdAt,
    });
  },

  async updateProfile(userId, updates) {
    const store = getStore();
    const user = store.users.find((u) => u.id === userId);
    const profileIndex = store.profiles.findIndex((p) => p.userId === userId);
    if (!user || profileIndex === -1) {
      throw new Error('Profile not found.');
    }

    if (updates.name) {
      user.name = updates.name.trim();
    }

    const existing = store.profiles[profileIndex];
    store.profiles[profileIndex] = {
      ...existing,
      photo: updates.photo ?? existing.photo,
      studentId: updates.studentId ?? existing.studentId,
      batch: updates.batch ?? existing.batch,
      graduationYear:
        updates.graduationYear !== undefined && updates.graduationYear !== ''
          ? Number(updates.graduationYear)
          : existing.graduationYear,
      semester: updates.semester ?? existing.semester,
      bio: updates.bio ?? existing.bio,
      skills: updates.skills ?? existing.skills,
      company: updates.company ?? existing.company,
      position: updates.position ?? existing.position,
      location: updates.location ?? existing.location,
      professionalLinks: {
        ...existing.professionalLinks,
        ...(updates.professionalLinks || {}),
      },
      mentorshipAvailable:
        updates.mentorshipAvailable !== undefined
          ? Boolean(updates.mentorshipAvailable)
          : existing.mentorshipAvailable,
      mentorshipTopics: updates.mentorshipTopics ?? existing.mentorshipTopics,
    };

    saveStore();
    return this.getProfileByUserId(userId);
  },

  computeCompleteness(profile) {
    if (!profile) return 0;
    const checks = [
      Boolean(profile.name),
      Boolean(profile.batch),
      Boolean(profile.graduationYear),
      Boolean(profile.bio && profile.bio.trim().length > 15),
      Array.isArray(profile.skills) && profile.skills.length > 0,
      Boolean(profile.position),
      Boolean(
        profile.professionalLinks?.linkedin ||
          profile.professionalLinks?.github ||
          profile.professionalLinks?.portfolio
      ),
    ];
    const completed = checks.filter(Boolean).length;
    return Math.round((completed / checks.length) * 100);
  },
};
