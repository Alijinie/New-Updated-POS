const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

// FORCE ELECTRON TO USE A LOCAL PATH FOR ALL CACHES & TEMP FILES
app.setPath('userData', path.join(__dirname, '.app-data'));

let mainWindow;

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
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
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