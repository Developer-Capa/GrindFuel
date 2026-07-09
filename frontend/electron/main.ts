import { app, BrowserWindow } from 'electron';
import * as path from 'path';
import { logger } from './logger';

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  logger.info('Creating main window');
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: 'GrindFuel',
  });

  // In dev, load from Angular dev server
  const isDev = process.env['NODE_ENV'] === 'development';
  if (isDev) {
    logger.info('Loading dev server at http://localhost:4200');
    mainWindow.loadURL('http://localhost:4200');
    mainWindow.webContents.openDevTools();
  } else {
    const indexPath = path.join(__dirname, '../dist/grindfuel/browser/index.html');
    logger.info('Loading production build from', indexPath);
    mainWindow.loadFile(indexPath);
  }

  mainWindow.on('closed', () => {
    logger.info('Main window closed');
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  logger.info('App ready, creating window');
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    logger.info('All windows closed, quitting');
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});
