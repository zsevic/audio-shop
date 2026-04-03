-- Password for existing seeded employees: Default1! (bcrypt hash generated at migration time)
ALTER TABLE public."Employee" ADD COLUMN "PasswordHash" varchar(255) NULL;

UPDATE public."Employee"
SET "PasswordHash" = '$2b$10$b29zR3DfbEk52l48dsuQh.5rrva.pCdUu8uBnCavOVvU9X.AOoaka'
WHERE "PasswordHash" IS NULL;

ALTER TABLE public."Employee" ALTER COLUMN "PasswordHash" SET NOT NULL;