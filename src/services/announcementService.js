import { getStore, simulateRequest } from './mockStore';

export const announcementService = {
  async getPublishedAnnouncements(audience = 'All') {
    const store = getStore();
    const list = store.announcements
      .filter((a) => a.status === 'published')
      .filter((a) => audience === 'All' || a.audience === 'All' || a.audience === audience)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return simulateRequest(list);
  },

  async getPortalContent() {
    const store = getStore();
    return simulateRequest(store.portalContent);
  },
};
