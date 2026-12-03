-- Apply as migration owner, not runtime app role. No demo accounts or official data.
BEGIN;
CREATE TABLE IF NOT EXISTS parks(id text PRIMARY KEY,name text NOT NULL);
CREATE TABLE IF NOT EXISTS departments(id text NOT NULL,park_id text REFERENCES parks(id),name text NOT NULL,PRIMARY KEY(park_id,id));
CREATE TABLE IF NOT EXISTS memberships(principal text NOT NULL,park_id text NOT NULL,department_id text,role text NOT NULL CHECK(role IN ('platform_admin','park_admin','department_admin','editor','reviewer','user')),PRIMARY KEY(principal,park_id),FOREIGN KEY(park_id) REFERENCES parks(id),FOREIGN KEY(park_id,department_id) REFERENCES departments(park_id,id));
CREATE TABLE IF NOT EXISTS dynamic_contents(id uuid PRIMARY KEY,park_id text NOT NULL REFERENCES parks(id),department_id text NOT NULL,revision integer NOT NULL CHECK(revision>0),payload jsonb NOT NULL,updated_at timestamptz NOT NULL DEFAULT now(),FOREIGN KEY(park_id,department_id) REFERENCES departments(park_id,id),CHECK(payload->>'parkId'=park_id),CHECK(payload->>'departmentId'=department_id));
CREATE TABLE IF NOT EXISTS content_versions(content_id uuid NOT NULL REFERENCES dynamic_contents(id),park_id text NOT NULL REFERENCES parks(id),revision integer NOT NULL,payload jsonb NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(content_id,revision));
CREATE TABLE IF NOT EXISTS audit_logs(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,park_id text NOT NULL REFERENCES parks(id),actor text NOT NULL,action text NOT NULL,content_id uuid NOT NULL,revision integer NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS contents_park ON dynamic_contents(park_id,department_id);
CREATE INDEX IF NOT EXISTS audits_park ON audit_logs(park_id,content_id);
COMMIT;
-- Runtime role must have SELECT on parks/departments/memberships; SELECT/INSERT/UPDATE on dynamic_contents;
-- SELECT/INSERT ONLY on content_versions/audit_logs, plus USAGE on audit_logs identity sequence.
-- Never grant runtime role UPDATE/DELETE on audit/version tables or ownership of schema.
