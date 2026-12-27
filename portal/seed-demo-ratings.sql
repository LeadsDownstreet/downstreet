-- Dec 27: where the demo pros are based, two older finished jobs for Maria (so she reaches 5), and homeowner ratings.
UPDATE contractors SET city = 'Fort Worth', zip = '76110' WHERE email = 'demo-pro@example.com';
UPDATE contractors SET city = 'Benbrook', zip = '76126' WHERE email = 'demo-roofer@example.com';
UPDATE contractors SET city = 'Arlington', zip = '76010' WHERE email = 'demo-handy@example.com';
UPDATE contractors SET city = 'Keller', zip = '76248' WHERE email = 'john.doe@example.com';
UPDATE contractors SET city = 'Arlington', zip = '76013' WHERE email = 'jane.doe@example.com';
UPDATE contractors SET city = 'Fort Worth', zip = '76104' WHERE email = 'test@example.com';
UPDATE contractors SET city = 'Mansfield', zip = '76063' WHERE email = 'test1@example.com';
INSERT OR IGNORE INTO jobs (lead_id, contractor_id, title, trade, zip, city, status, amount_cents, collected_on, sent_on, updated_at) SELECT 'DEMO-1021', id, 'Cedar privacy fence, 80 feet', 'Fencing', '76133', 'Fort Worth', 'Won', 620000, '2026-10-30', '2026-10-18', '2026-10-30 18:00:00' FROM contractors WHERE email = 'demo-pro@example.com';
INSERT OR IGNORE INTO jobs (lead_id, contractor_id, title, trade, zip, city, status, amount_cents, collected_on, sent_on, updated_at) SELECT 'DEMO-1014', id, 'Deck stain and two fence gates', 'Decks', '76109', 'Fort Worth', 'Won', 310000, '2026-10-12', '2026-10-02', '2026-10-12 18:00:00' FROM contractors WHERE email = 'demo-pro@example.com';
INSERT OR IGNORE INTO invoices (contractor_id, job_id, amount_cents, status, due_on, method, paid_at, created_at) SELECT contractor_id, id, 124000, 'paid', '2026-11-06', 'stripe', '2026-11-04', '2026-10-30 18:00:00' FROM jobs WHERE lead_id = 'DEMO-1021';
INSERT OR IGNORE INTO invoices (contractor_id, job_id, amount_cents, status, due_on, method, paid_at, created_at) SELECT contractor_id, id, 62000, 'paid', '2026-10-19', 'stripe', '2026-10-15', '2026-10-12 18:00:00' FROM jobs WHERE lead_id = 'DEMO-1014';
INSERT OR IGNORE INTO ratings (job_id, contractor_id, stars, comment) SELECT id, contractor_id, 5, 'Quick, tidy, fair price.' FROM jobs WHERE lead_id = 'DEMO-1042';
INSERT OR IGNORE INTO ratings (job_id, contractor_id, stars, comment) SELECT id, contractor_id, 4, 'Good work, started a day late.' FROM jobs WHERE lead_id = 'DEMO-1038';
INSERT OR IGNORE INTO ratings (job_id, contractor_id, stars, comment) SELECT id, contractor_id, 5, NULL FROM jobs WHERE lead_id = 'DEMO-1021';
INSERT OR IGNORE INTO ratings (job_id, contractor_id, stars, comment) SELECT id, contractor_id, 5, 'Would hire again.' FROM jobs WHERE lead_id = 'DEMO-1014';
INSERT OR IGNORE INTO ratings (job_id, contractor_id, stars, comment) SELECT id, contractor_id, 4, NULL FROM jobs WHERE lead_id = 'DEMO-4001';
