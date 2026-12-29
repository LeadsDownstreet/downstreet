-- Made-up demo trades and quote requests (Dec 25). Removed by remove-demo.sql.
INSERT OR IGNORE INTO contractors (id, email, name, business, phone, trade, lang, is_admin, available, available_note) VALUES
 (5, 'demo-handy@example.com', 'Sam Okafor', 'Okafor Home Fixes (demo)', '(817) 555-0188', 'Handyman', 'es', 0, 0, 'Back after Jan 6');
UPDATE contractors SET available = 1 WHERE id IN (2, 3);
INSERT OR REPLACE INTO contractor_trades (contractor_id, trade, specialized) VALUES
 (2, 'Fencing', 1), (2, 'Decks', 0), (2, 'Pressure washing', 0), (2, 'Painting', 0),
 (3, 'Roofing', 1), (3, 'Gutters & gutter cleaning', 0), (3, 'Siding', 0), (3, 'Christmas lights', 0),
 (5, 'Handyman', 1), (5, 'Drywall', 0), (5, 'Painting', 0), (5, 'Fencing', 0);
INSERT OR IGNORE INTO quotes (lead_id, received_on, name, phone, trade, address, city, zip, details, status, source) VALUES
 ('DEMO-2101', '2026-12-24', 'Lee Sample', '(817) 555-0121', 'Fencing', '810 Example St', 'Fort Worth', '76104', 'Wind knocked down two panels of a wood privacy fence. Wants it fixed before New Year.', 'New', 'website form'),
 ('DEMO-2102', '2026-12-24', 'Robin Sample', '(817) 555-0122', 'Painting', '820 Example Ave', 'Arlington', '76010', 'Interior paint, two bedrooms and a hallway.', 'New', 'website form'),
 ('DEMO-2103', '2026-12-23', 'Drew Sample', '(817) 555-0123', 'Roofing', '830 Example Rd', 'Benbrook', '76126', 'Shingles missing after the storm, small leak in the garage.', 'New', 'website form'),
 ('DEMO-2104', '2026-12-22', 'Kai Sample', '(817) 555-0124', 'Solar', '840 Example Ln', 'Keller', '76248', 'Wants a quote for solar panels.', 'New', 'admin');
-- Demo homeowners get example.com emails, so a job given out from these can show the homeowner's chat and rating box.
UPDATE quotes SET email = lower(replace(name, ' ', '.')) || '@example.com' WHERE lead_id IN ('DEMO-2101', 'DEMO-2102', 'DEMO-2103', 'DEMO-2104') AND email IS NULL;

-- Test accounts asked for on Dec 25 (all @example.com, so remove-demo.sql removes them too).
INSERT OR IGNORE INTO contractors (email, name, business, phone, trade, lang, is_admin, available, available_note) VALUES
 ('john.doe@example.com', 'John Doe', 'Doe Roofing & Siding (test)', '(817) 555-0201', 'Roofing', 'en', 0, 1, NULL),
 ('jane.doe@example.com', 'Jane Doe', 'Jane Doe Painting (test)', '(817) 555-0202', 'Painting', 'es', 0, 1, NULL),
 ('test@example.com', 'Test', NULL, '(817) 555-0203', 'Handyman', 'en', 0, 0, 'Testing only, back Jan 2'),
 ('test1@example.com', 'Test1', 'Test1 Concrete (test)', '(817) 555-0204', 'Concrete & driveways', 'en', 0, 1, NULL);
INSERT OR REPLACE INTO contractor_trades (contractor_id, trade, specialized) VALUES
 ((SELECT id FROM contractors WHERE email = 'john.doe@example.com'), 'Roofing', 1),
 ((SELECT id FROM contractors WHERE email = 'john.doe@example.com'), 'Siding', 0),
 ((SELECT id FROM contractors WHERE email = 'john.doe@example.com'), 'Gutters & gutter cleaning', 0),
 ((SELECT id FROM contractors WHERE email = 'john.doe@example.com'), 'Solar', 0),
 ((SELECT id FROM contractors WHERE email = 'jane.doe@example.com'), 'Painting', 1),
 ((SELECT id FROM contractors WHERE email = 'jane.doe@example.com'), 'Drywall', 0),
 ((SELECT id FROM contractors WHERE email = 'jane.doe@example.com'), 'Pressure washing', 0),
 ((SELECT id FROM contractors WHERE email = 'jane.doe@example.com'), 'Cabinets & countertops', 0),
 ((SELECT id FROM contractors WHERE email = 'test@example.com'), 'Handyman', 0),
 ((SELECT id FROM contractors WHERE email = 'test@example.com'), 'Fencing', 0),
 ((SELECT id FROM contractors WHERE email = 'test@example.com'), 'Landscaping', 0),
 ((SELECT id FROM contractors WHERE email = 'test1@example.com'), 'Concrete & driveways', 1),
 ((SELECT id FROM contractors WHERE email = 'test1@example.com'), 'Masonry & stucco', 0),
 ((SELECT id FROM contractors WHERE email = 'test1@example.com'), 'Foundation & waterproofing', 0);
