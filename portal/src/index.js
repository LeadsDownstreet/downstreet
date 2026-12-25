// Entry point. The app is in worker.js; trades, quotes and the sheet backup are in hub.js; invoice-due notices and reminders are in dues.js.
import app from './worker.js';
import {runReminders} from './dues.js';
import {secureDB} from './secure.js';
export default {
  fetch: (req, env, ctx) => app.fetch(req, env, ctx),
  // The daily reminders read and write through the same encryption layer as the pages.
  scheduled: (ev, env, ctx) => ctx.waitUntil(runReminders(secureDB(env)).then(r => console.log('reminders', JSON.stringify(r))))
};
