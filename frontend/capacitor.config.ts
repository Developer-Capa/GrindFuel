import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'dev.capa.grindfuel',
  appName: 'GrindFuel',
  webDir: 'dist/grindfuel/browser',
  server: {
    // In dev, punta al server Angular locale
    // url: 'http://10.0.2.2:4200',  // Decommentare per dev su emulatore Android
    cleartext: false,
  },
  plugins: {
    StatusBar: {
      style: 'dark',
    },
    Keyboard: {
      resize: 'body',
    },
  },
};

export default config;
