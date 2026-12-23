-- Removes the made-up demo accounts and everything tied to them.
DELETE FROM events WHERE contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com') OR job_id IN (SELECT id FROM jobs WHERE lead_id LIKE 'DEMO-%');
DELETE FROM invoices WHERE contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com');
DELETE FROM jobs WHERE contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com');
DELETE FROM sessions WHERE contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com');
DELETE FROM links WHERE contractor_id IN (SELECT id FROM contractors WHERE email LIKE '%@example.com');
DELETE FROM codes WHERE email LIKE '%@example.com';
DELETE FROM contractors WHERE email LIKE '%@example.com';
