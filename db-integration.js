// Database Integration Wrapper for Electron API
// This module wraps the IPC calls to the database and provides a consistent interface

const DB = {
  // Inventory operations
  inventory: {
    add: async (item) => {
      const result = await window.electronAPI.inventory.add(item);
      if (!result.success) console.error('DB Add Error:', result.error);
      return result;
    },
    update: async (id, updates) => {
      const result = await window.electronAPI.inventory.update(id, updates);
      if (!result.success) console.error('DB Update Error:', result.error);
      return result;
    },
    delete: async (id) => {
      const result = await window.electronAPI.inventory.delete(id);
      if (!result.success) console.error('DB Delete Error:', result.error);
      return result;
    },
    get: async (id) => {
      const result = await window.electronAPI.inventory.get(id);
      if (result.success) return result.data;
      console.error('DB Get Error:', result.error);
      return null;
    },
    getAll: async () => {
      const result = await window.electronAPI.inventory.getAll();
      if (result.success) return result.data;
      console.error('DB GetAll Error:', result.error);
      return [];
    },
  },

  // Sales operations
  sales: {
    add: async (sale) => {
      const result = await window.electronAPI.sales.add(sale);
      if (!result.success) console.error('DB Sales Add Error:', result.error);
      return result;
    },
    getHistory: async (limit = 100) => {
      const result = await window.electronAPI.sales.getHistory(limit);
      if (result.success) return result.data;
      console.error('DB Sales History Error:', result.error);
      return [];
    },
  },

  // Activity operations
  activity: {
    add: async (activity) => {
      const result = await window.electronAPI.activity.add(activity);
      if (!result.success) console.error('DB Activity Add Error:', result.error);
      return result;
    },
    getLog: async (limit = 100) => {
      const result = await window.electronAPI.activity.getLog(limit);
      if (result.success) return result.data;
      console.error('DB Activity Log Error:', result.error);
      return [];
    },
  },

  // Users operations
  users: {
    add: async (user) => {
      const result = await window.electronAPI.users.add(user);
      if (!result.success) console.error('DB Users Add Error:', result.error);
      return result;
    },
    update: async (id, updates) => {
      const result = await window.electronAPI.users.update(id, updates);
      if (!result.success) console.error('DB Users Update Error:', result.error);
      return result;
    },
    getAll: async () => {
      const result = await window.electronAPI.users.getAll();
      if (result.success) return result.data;
      console.error('DB Users GetAll Error:', result.error);
      return [];
    },
  },

  // Settings operations
  settings: {
    set: async (key, value) => {
      const result = await window.electronAPI.settings.set(key, value);
      if (!result.success) console.error('DB Settings Set Error:', result.error);
      return result;
    },
    get: async (key, defaultValue = null) => {
      const result = await window.electronAPI.settings.get(key, defaultValue);
      if (result.success) return result.data;
      console.error('DB Settings Get Error:', result.error);
      return defaultValue;
    },
    getAll: async () => {
      const result = await window.electronAPI.settings.getAll();
      if (result.success) return result.data;
      console.error('DB Settings GetAll Error:', result.error);
      return {};
    },
  },

  // Helper to check if database is available (for Electron)
  isAvailable: () => window.electronAPI && window.electronAPI.inventory,

  // Fallback to localStorage if database not available
  setFallback: async (key, value) => {
    if (!DB.isAvailable()) {
      localStorage.setItem(key, JSON.stringify(value));
      return { success: true };
    }
    return { success: true };
  },

  getFallback: async (key, defaultValue = null) => {
    if (!DB.isAvailable()) {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaultValue;
    }
    return defaultValue;
  },
};

// Export for use if using modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DB;
}
