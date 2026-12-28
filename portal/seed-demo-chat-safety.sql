-- Dec 28: one demo report, so the admin's chat list has something that needs them.
INSERT OR IGNORE INTO chat_reports (job_id, by_role, reason, note) SELECT id, 'homeowner', 'noshow', 'We agreed on Tuesday morning and nobody came.' FROM jobs WHERE lead_id = 'DEMO-1055' AND NOT EXISTS (SELECT 1 FROM chat_reports r JOIN jobs j ON j.id = r.job_id WHERE j.lead_id = 'DEMO-1055');
INSERT OR IGNORE INTO chat_alerts (job_id, reasons) SELECT id, 'report_homeowner' FROM jobs WHERE lead_id = 'DEMO-1055';
