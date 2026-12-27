-- Dec 25: two won jobs for the test account John Doe, so the invoice-due notice has something to show.
-- One invoice is 2 days overdue, the other is due in 5 days. Dates are relative to the day this runs.
INSERT OR IGNORE INTO jobs (lead_id, contractor_id, title, trade, zip, city, homeowner_name, homeowner_phone, address, status, amount_cents, collected_on, sent_on)
SELECT 'DEMO-4001', id, 'Hail damage roof repair', 'Roofing', '76116', 'Fort Worth', 'Pat Sample', '(817) 555-0131', '900 Example Dr', 'Won', 480000, date('now', '-10 days'), date('now', '-20 days') FROM contractors WHERE email = 'john.doe@example.com';
INSERT OR IGNORE INTO jobs (lead_id, contractor_id, title, trade, zip, city, homeowner_name, homeowner_phone, address, status, amount_cents, collected_on, sent_on)
SELECT 'DEMO-4002', id, 'Gutter replacement, front and back', 'Gutters & gutter cleaning', '76132', 'Fort Worth', 'Sky Sample', '(817) 555-0132', '910 Example Ct', 'Won', 180000, date('now', '-2 days'), date('now', '-9 days') FROM contractors WHERE email = 'john.doe@example.com';
INSERT OR IGNORE INTO invoices (contractor_id, job_id, amount_cents, status, due_on)
SELECT contractor_id, id, 96000, 'open', date('now', '-6 hours', '-2 days') FROM jobs WHERE lead_id = 'DEMO-4001';
INSERT OR IGNORE INTO invoices (contractor_id, job_id, amount_cents, status, due_on)
SELECT contractor_id, id, 36000, 'open', date('now', '-6 hours', '+5 days') FROM jobs WHERE lead_id = 'DEMO-4002';
