import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";

const migrationPath = join(process.cwd(), "migrations", "0174_overjoyed_banshee.sql");
const journalPath = join(process.cwd(), "migrations", "meta", "_journal.json");

test("Ukrainian recipient email locale migration updates both checks without backfill", async () => {
  const [sql, journalText] = await Promise.all([readFile(migrationPath, "utf8"), readFile(journalPath, "utf8")]);
  const journal = JSON.parse(journalText) as { entries: Array<{ idx: number; tag: string }> };

  assert.match(sql, /candidates_preferred_email_locale_check/);
  assert.match(sql, /user_preferred_email_locale_check/);
  assert.equal((sql.match(/'uk'/g) ?? []).length, 2);
  assert.doesNotMatch(sql, /\b(UPDATE|INSERT|DELETE)\b/i);
  const latest = journal.entries.at(-1);
  assert.equal(latest?.idx, 174);
  assert.equal(latest?.tag, "0174_overjoyed_banshee");
});
