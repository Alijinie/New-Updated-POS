const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  printReceipt: () => ipcRenderer.send('trigger-print'),
  
  // Inventory operations
  inventory: {
    add: (item) => ipcRenderer.invoke('db:inventory:add', item),
    update: (id, updates) => ipcRenderer.invoke('db:inventory:update', id, updates),
    delete: (id) => ipcRenderer.invoke('db:inventory:delete', id),
    get: (id) => ipcRenderer.invoke('db:inventory:get', id),
    getAll: () => ipcRenderer.invoke('db:inventory:getAll'),
  },
  
  // Sales operations
  sales: {
    add: (sale) => ipcRenderer.invoke('db:sales:add', sale),
    getHistory: (limit) => ipcRenderer.invoke('db:sales:getHistory', limit),
  },
  
  // Activity operations
  activity: {
    add: (activity) => ipcRenderer.invoke('db:activity:add', activity),
    getLog: (limit) => ipcRenderer.invoke('db:activity:getLog', limit),
  },
  
  // Users operations
  users: {
    add: (user) => ipcRenderer.invoke('db:users:add', user),
    update: (id, updates) => ipcRenderer.invoke('db:users:update', id, updates),
    getAll: () => ipcRenderer.invoke('db:users:getAll'),
  },
  
  // Settings operations
  settings: {
    set: (key, value) => ipcRenderer.invoke('db:settings:set', key, value),
    get: (key, defaultValue) => ipcRenderer.invoke('db:settings:get', key, defaultValue),
    getAll: () => ipcRenderer.invoke('db:settings:getAll'),
  }
});