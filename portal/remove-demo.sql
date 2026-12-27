-- Removes the made-up demo accounts, quote requests and everything tied to them.
DELETE FROM quotes WHERE lead_id LIKE 'DEMO-%' OR contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com');
DELETE FROM events WHERE contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com') OR job_id IN (SELECT id FROM jobs WHERE lead_id LIKE 'DEMO-%');
DELETE FROM messages WHERE job_id IN (SELECT id FROM jobs WHERE contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com') OR lead_id LIKE 'DEMO-%');
DELETE FROM hsessions WHERE demo = 1;
DELETE FROM ratings WHERE contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com');
DELETE FROM admin_todos WHERE created_by LIKE '%@example.com';
DELETE FROM settings WHERE k LIKE 'todo:%';
DELETE FROM extensions WHERE contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com');
DELETE FROM reminders WHERE invoice_id IN (SELECT id FROM invoices WHERE contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com'));
DELETE FROM invoices WHERE contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com');
DELETE FROM jobs WHERE contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com');
DELETE FROM sessions WHERE contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com');
DELETE FROM links WHERE contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com');
DELETE FROM contractor_trades WHERE contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com');
DELETE FROM admin_factors WHERE contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com');
DELETE FROM codes WHERE email LIKE '%@example.com';
DELETE FROM contractors WHERE email LIKE '%@example.com';
