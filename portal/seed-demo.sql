-- Demo data. Everything here is made up. Remove with remove-demo.sql before real use.
INSERT INTO contractors (id, email, name, business, phone, trade, lang, is_admin) VALUES
 (1, 'demo-admin@example.com', 'Demo Admin', 'Downstreet', '', '', 'en', 1),
 (2, 'demo-pro@example.com', 'Maria Lopez', 'Lopez Fence Co (demo)', '(817) 555-0142', 'Fencing', 'en', 0),
 (3, 'demo-roofer@example.com', 'Ray Turner', 'Turner Roofing (demo)', '(817) 555-0177', 'Roofing', 'en', 0);
INSERT INTO jobs (id, lead_id, contractor_id, title, trade, zip, city, homeowner_name, homeowner_phone, address, details, status, next_step, amount_cents, collected_on, bad_reason, sent_on) VALUES
 (1, 'DEMO-1055', 2, 'Gate won''t latch', 'Fencing', '76110', 'Fort Worth', 'Pat Sample', '(817) 555-0101', '100 Example St', 'Side gate drags and won''t latch. Evenings work best.', 'New', 'Call by 7:15 PM', NULL, NULL, NULL, '2026-12-22'),
 (2, 'DEMO-1053', 2, 'Fence stain, 120 ft', 'Fencing', '76109', 'Fort Worth', 'Jordan Sample', '(817) 555-0102', '200 Example Ave', 'Cedar fence, about 120 feet, wants a semi-transparent stain.', 'Booked', 'Visit Thu 5:30 PM', NULL, NULL, NULL, '2026-12-19'),
 (3, 'DEMO-1047', 2, 'Leaning fence posts', 'Fencing', '76107', 'Fort Worth', 'Casey Sample', '(817) 555-0103', '300 Example Rd', 'Three posts leaning after the storm.', 'Quoted', 'Follow up Friday', NULL, NULL, NULL, '2026-12-15'),
 (4, 'DEMO-1042', 2, 'Storm-damaged fence', 'Fencing', '76116', 'Fort Worth', 'Riley Sample', '(817) 555-0104', '400 Example Ln', 'Replace 60 ft of privacy fence.', 'Won', NULL, 1380000, '2026-12-18', NULL, '2026-12-08'),
 (5, 'DEMO-1038', 2, 'New cedar fence', 'Fencing', '76132', 'Fort Worth', 'Morgan Sample', '(817) 555-0105', '500 Example Ct', '', 'Won', NULL, 740000, '2026-11-20', NULL, '2026-11-10'),
 (6, 'DEMO-1033', 2, 'Pool fence', 'Fencing', '76123', 'Fort Worth', 'Avery Sample', '(817) 555-0106', '600 Example Dr', '', 'Lost', NULL, NULL, NULL, NULL, '2026-11-05'),
 (7, 'DEMO-1061', 3, 'Roof leak over garage', 'Roofing', '76008', 'Aledo', 'Taylor Sample', '(817) 555-0107', '700 Example Way', 'Leak after heavy rain.', 'New', 'Call today', NULL, NULL, NULL, '2026-12-23');
INSERT INTO invoices (id, contractor_id, job_id, amount_cents, status, due_on, method, paid_at) VALUES
 (1, 2, 4, 238000, 'open', '2026-12-25', NULL, NULL),
 (2, 2, 5, 148000, 'paid', '2026-11-27', 'stripe', '2026-11-25');
