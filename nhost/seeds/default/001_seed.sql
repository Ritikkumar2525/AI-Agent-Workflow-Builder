-- Create initial orgs for testing
INSERT INTO organizations (name, slug, quota_limit) VALUES 
('Acme AI Labs', 'acme-ai', 1000),
('Beta Corp', 'beta-corp', 500);

-- NOTE: To fully test, you must create users via the Nhost dashboard or Auth API 
-- and insert corresponding records into org_members to link them to these organizations.
