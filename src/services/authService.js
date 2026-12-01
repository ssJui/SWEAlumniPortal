import { getStore, saveStore, simulateRequest, generateId, todayIso } from './mockStore';

const SESSION_KEY = 'swe_alumni_portal_session_v1';

export const authService = {
  getStoredSession() {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const store = getStore();
      const freshUser = store.users.find((u) => u.id === parsed.id);
      if (!freshUser || freshUser.accountStatus === 'suspended') {
        window.localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return {
        id: freshUser.id,
        name: freshUser.name,
        email: freshUser.email,
        role: freshUser.role,
        accountStatus: freshUser.accountStatus,
      };
    } catch {
      return null;
    }
  },

  async login(email, password) {
    const store = getStore();
    const normalizedEmail = email.trim().toLowerCase();
    const user = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!user || user.password !== password) {
      throw new Error('Invalid email or password. Please check your credentials.');
    }
    if (user.accountStatus === 'suspended') {
      throw new Error('Your account has been suspended. Please contact department administration.');
    }

    const sessionUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      accountStatus: user.accountStatus,
    };
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    } catch {
      // Ignore
    }
    return simulateRequest(sessionUser);
  },

  async loginAsDemoRole(role) {
    const store = getStore();
    const demoEmails = {
      student: 'nadia.rahman@swe.edu',
      alumni: 'rafiq.karim@alumni.swe.edu',
      admin: 'admin@swe.edu',
    };
    const user = store.users.find((u) => u.email === demoEmails[role]);
    if (!user) throw new Error('Demo account not found.');

    const sessionUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      accountStatus: user.accountStatus,
    };
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    } catch {
      // Ignore
    }
    return simulateRequest(sessionUser);
  },

  async register(payload) {
    const store = getStore();
    const normalizedEmail = payload.email.trim().toLowerCase();
    const exists = store.users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      throw new Error('An account with this email address already exists.');
    }

    const userId = generateId(payload.role === 'alumni' ? 'user-alum' : 'user-stu');
    const isAlumni = payload.role === 'alumni';

    const newUser = {
      id: userId,
      name: payload.name.trim(),
      email: normalizedEmail,
      password: payload.password,
      role: payload.role,
      accountStatus: isAlumni ? 'pending' : 'active',
      createdAt: todayIso(),
    };

    const newProfile = {
      userId,
      photo: '',
      studentId: payload.studentId?.trim() || '',
      batch: payload.batch?.trim() || '',
      graduationYear: payload.graduationYear ? Number(payload.graduationYear) : null,
      semester: isAlumni ? 'Graduated' : payload.semester?.trim() || '1st Semester',
      bio: '',
      skills: payload.skills || [],
      company: payload.company?.trim() || '',
      position: payload.position?.trim() || (isAlumni ? 'Software Engineer' : 'SWE Student'),
      location: payload.location?.trim() || '',
      professionalLinks: {
        linkedin: '',
        github: '',
        portfolio: '',
      },
      mentorshipAvailable: false,
      mentorshipTopics: [],
      approvalStatus: isAlumni ? 'pending' : 'approved',
    };

    store.users.push(newUser);
    store.profiles.push(newProfile);
    saveStore();

    const sessionUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      accountStatus: newUser.accountStatus,
    };
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    } catch {
      // Ignore
    }
    return simulateRequest(sessionUser);
  },

  async requestPasswordReset(email) {
    const store = getStore();
    const user = store.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) {
      throw new Error('No registered account was found with that email address.');
    }
    return simulateRequest({
      email: user.email,
      message: 'A verification code has been prepared for your account (mock flow).',
    });
  },

  async resetPassword(email, newPassword) {
    const store = getStore();
    const user = store.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) {
      throw new Error('Account not found.');
    }
    user.password = newPassword;
    saveStore();
    return simulateRequest({ success: true });
  },

  async logout() {
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
    return simulateRequest({ success: true }, 40);
  },
};
