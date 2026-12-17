import { readConfig } from './core/config.js';
import { startApp } from './app.js';

const config = readConfig();
const app = startApp(config);

if (config.capture) window.__map = app;
