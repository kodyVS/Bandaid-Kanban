-- Add the new array column with a safe default
ALTER TABLE "Task" ADD COLUMN "assignees" TEXT[] NOT NULL DEFAULT '{}';

-- Preserve any existing single-assignee values
UPDATE "Task"
SET "assignees" = ARRAY["assignee"]
WHERE "assignee" IS NOT NULL AND "assignee" <> '';

-- Drop the old single-assignee column
ALTER TABLE "Task" DROP COLUMN "assignee";
