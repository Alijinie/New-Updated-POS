const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const AppDatabase = require('./database');

// FORCE ELECTRON TO USE A LOCAL PATH FOR ALL CACHES & TEMP FILES
const appDataPath = path.join(__dirname, '.app-data');
app.setPath('userData', appDataPath);

let mainWindow;
let db;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    },
    icon: path.join(__dirname, 'IMG-20260713-WA0021.jpg')
  });

  // Hide default menu bar for a clean, modern app interface
  mainWindow.setMenuBarVisibility(false);

  // Load our localized offline HTML
  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  // Initialize database
  db = new AppDatabase(appDataPath);
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (db) db.close();
  if (process.platform !== 'darwin') app.quit();
});

// IPC Handler: Trigger the native printer dialogue when the cashier clicks Print
ipcMain.on('trigger-print', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  win.webContents.print({
    silent: false, // Set to true if you want immediate printing without dialogue popups
    printBackground: true,
    deviceName: '' // Leave blank to target the operating system's default printer
  }, (success, failureReason) => {
    if (!success) console.log(`Print failed: ${failureReason}`);
  });
});

// IPC Handlers for Inventory
ipcMain.handle('db:inventory:add', (event, item) => {
  try {
    db.addInventoryItem(item);
    return { success: true, data: item };
  } catch (error) {
    console.error('Add inventory error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('db:inventory:update', (event, id, updates) => {
  try {
    db.updateInventoryItem(id, updates);
    return { success: true };
  } catch (error) {
    console.error('Update inventory error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('db:inventory:delete', (event, id) => {
  try {
    db.deleteInventoryItem(id);
    return { success: true };
  } catch (error) {
    console.error('Delete inventory error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('db:inventory:get', (event, id) => {
  try {
    const item = db.getInventoryItem(id);
    return { success: true, data: item };
  } catch (error) {
    console.error('Get inventory error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('db:inventory:getAll', async () => {
  try {
    const items = db.getAllInventory();
    return { success: true, data: items };
  } catch (error) {
    console.error('Get all inventory error:', error);
    return { success: false, error: error.message };
  }
});

// IPC Handlers for Sales
ipcMain.handle('db:sales:add', (event, sale) => {
  try {
    db.addSale(sale);
    return { success: true };
  } catch (error) {
    console.error('Add sale error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('db:sales:getHistory', (event, limit) => {
  try {
    const sales = db.getSalesHistory(limit || 100);
    return { success: true, data: sales };
  } catch (error) {
    console.error('Get sales history error:', error);
    return { success: false, error: error.message };
  }
});

// IPC Handlers for Activity
ipcMain.handle('db:activity:add', (event, activity) => {
  try {
    db.addActivity(activity);
    return { success: true };
  } catch (error) {
    console.error('Add activity error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('db:activity:getLog', (event, limit) => {
  try {
    const logs = db.getActivityLog(limit || 100);
    return { success: true, data: logs };
  } catch (error) {
    console.error('Get activity log error:', error);
    return { success: false, error: error.message };
  }
});

// IPC Handlers for Users
ipcMain.handle('db:users:add', (event, user) => {
  try {
    db.addUser(user);
    return { success: true };
  } catch (error) {
    console.error('Add user error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('db:users:update', (event, id, updates) => {
  try {
    db.updateUser(id, updates);
    return { success: true };
  } catch (error) {
    console.error('Update user error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('db:users:getAll', async () => {
  try {
    const users = db.getAllUsers();
    return { success: true, data: users };
  } catch (error) {
    console.error('Get users error:', error);
    return { success: false, error: error.message };
  }
});

// IPC Handlers for Settings
ipcMain.handle('db:settings:set', (event, key, value) => {
  try {
    db.setSetting(key, value);
    return { success: true };
  } catch (error) {
    console.error('Set setting error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('db:settings:get', (event, key, defaultValue) => {
  try {
    const value = db.getSetting(key, defaultValue);
    return { success: true, data: value };
  } catch (error) {
    console.error('Get setting error:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('db:settings:getAll', async () => {
  try {
    const settings = db.getAllSettings();
    return { success: true, data: settings };
  } catch (error) {
    console.error('Get all settings error:', error);
    return { success: false, error: error.message };
  }
});