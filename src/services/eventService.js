import { getStore, saveStore, simulateRequest, generateId, todayIso } from './mockStore';

function enrichEvent(evt, store, currentUserId = null) {
  const registrations = store.eventRegistrations.filter(
    (r) => r.eventId === evt.id && r.status === 'registered'
  );
  const isRegistered = currentUserId
    ? registrations.some((r) => r.userId === currentUserId)
    : false;

  return {
    ...evt,
    registrationCount: registrations.length,
    isRegistered,
  };
}

export const eventService = {
  async getEvents(filters = {}, currentUserId = null) {
    const store = getStore();
    let list = store.events.map((e) => enrichEvent(e, store, currentUserId));

    const search = (filters.search || '').trim().toLowerCase();
    if (search) {
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(search) ||
          e.location.toLowerCase().includes(search) ||
          e.organizer.toLowerCase().includes(search) ||
          e.description.toLowerCase().includes(search)
      );
    }

    if (filters.status && filters.status !== 'all') {
      list = list.filter((e) => e.status === filters.status);
    }

    if (filters.mode && filters.mode !== 'all') {
      list = list.filter((e) => e.mode === filters.mode);
    }

    list.sort((a, b) => a.dateTime.localeCompare(b.dateTime));
    return simulateRequest(list);
  },

  async getEventById(eventId, currentUserId = null) {
    const store = getStore();
    const evt = store.events.find((e) => e.id === eventId);
    if (!evt) throw new Error('Event not found.');
    return simulateRequest(enrichEvent(evt, store, currentUserId));
  },

  async registerForEvent(eventId, userId) {
    const store = getStore();
    const evt = store.events.find((e) => e.id === eventId);
    if (!evt) throw new Error('Event not found.');
    if (evt.status === 'past' || evt.status === 'cancelled') {
      throw new Error('Registration is closed for this event.');
    }

    const activeRegs = store.eventRegistrations.filter(
      (r) => r.eventId === eventId && r.status === 'registered'
    );
    const existing = store.eventRegistrations.find(
      (r) => r.eventId === eventId && r.userId === userId
    );

    if (existing && existing.status === 'registered') {
      return simulateRequest(enrichEvent(evt, store, userId));
    }

    if (evt.capacity && activeRegs.length >= evt.capacity) {
      throw new Error('This event has reached maximum capacity.');
    }

    if (existing) {
      existing.status = 'registered';
      existing.registrationDate = todayIso();
    } else {
      store.eventRegistrations.push({
        id: generateId('reg'),
        eventId,
        userId,
        registrationDate: todayIso(),
        status: 'registered',
      });
    }

    saveStore();
    return simulateRequest(enrichEvent(evt, store, userId));
  },

  async cancelRegistration(eventId, userId) {
    const store = getStore();
    const reg = store.eventRegistrations.find(
      (r) => r.eventId === eventId && r.userId === userId && r.status === 'registered'
    );
    if (!reg) throw new Error('Registration record not found.');
    reg.status = 'cancelled';
    saveStore();
    const evt = store.events.find((e) => e.id === eventId);
    return simulateRequest(enrichEvent(evt, store, userId));
  },

  async getEventAttendees(eventId) {
    const store = getStore();
    const regs = store.eventRegistrations.filter(
      (r) => r.eventId === eventId && r.status === 'registered'
    );
    const attendees = regs.map((r) => {
      const user = store.users.find((u) => u.id === r.userId);
      const profile = store.profiles.find((p) => p.userId === r.userId);
      return {
        registrationId: r.id,
        userId: r.userId,
        name: user?.name || 'Member',
        email: user?.email || '',
        role: user?.role || 'student',
        batch: profile?.batch || '',
        registrationDate: r.registrationDate,
      };
    });
    return simulateRequest(attendees);
  },
};
