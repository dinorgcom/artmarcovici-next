import { createReadStream, createWriteStream } from "node:fs";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { pipeline } from "node:stream/promises";
import { createGunzip } from "node:zlib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Summary = { profiles: number; datasets: Record<string, number>; countries: string[] };
type Parameter = string | number;
const PAGE_SIZE = 25;
const CACHE = { "Cache-Control": "public, max-age=60, s-maxage=3600, stale-while-revalidate=300" };
let database: Promise<{ db: DatabaseSync; summary: Summary }> | undefined;

function openRegistry() {
  database ??= (async () => {
    const folder = await mkdtemp(join(tmpdir(), "biest-personen-"));
    const path = join(folder, "register.sqlite");
    const compressed = join(process.cwd(), "data", "erfinder", "personenregister.sqlite.gz");
    await pipeline(createReadStream(compressed), createGunzip(), createWriteStream(path));
    const db = new DatabaseSync(path, { readOnly: true });
    const entry = db.prepare("SELECT data FROM metadata WHERE key = 'summary'").get();
    if (!entry || typeof entry.data !== "string") throw new Error("Register summary unavailable");
    return { db, summary: JSON.parse(entry.data) as Summary };
  })().catch((error: unknown) => {
    database = undefined;
    throw error;
  });
  return database;
}

const PROFILE = `SELECT p.public_id AS id, p.name, p.surname, p.dataset, p.identity_kind, p.identity_note,
  p.first_year, p.last_year, p.mentions, p.birth_place, p.birth_country, p.birth_source,
  p.residence_place, p.residence_date, p.residence_source, p.bio_note,
  cp.city, cp.region, cp.country, cp.year AS place_year, cp.place_kind, cp.source AS place_source,
  CASE WHEN p.citizenship <> '' THEN p.citizenship ELSE co.citizenship END AS citizenship,
  CASE WHEN p.citizenship_source <> '' THEN p.citizenship_source ELSE co.citizenship_source END AS citizenship_source,
  CASE WHEN p.citizenship <> '' THEN 'Biografische Quelle' ELSE co.citizenship_kind END AS citizenship_kind,
  co.year AS citizenship_year,
  s.language AS surname_language, s.region AS surname_region, s.countries AS surname_countries,
  s.status AS surname_status, s.source_url AS surname_source, s.note AS surname_note`;
const JOINS = `LEFT JOIN observations AS cp ON cp.id = p.current_place
  LEFT JOIN observations AS co ON co.id = p.citizenship_observation
  LEFT JOIN surname_sources AS s ON s.spelling = p.surname_key`;

function searchTerms(value: string) {
  return (value.toLocaleLowerCase("de").replaceAll("ß", "ss").match(/[\p{L}\p{M}\p{N}]+/gu) ?? [])
    .map((term) => `"${term}"*`).join(" AND ");
}

function list(db: DatabaseSync, summary: Summary, params: URLSearchParams) {
  const where: string[] = [];
  const args: Parameter[] = [];
  const observationFilters: string[] = [];
  const observationArgs: Parameter[] = [];
  const search = searchTerms((params.get("q") ?? "").slice(0, 100));
  const dataset = params.get("dataset") ?? "";
  const country = params.get("country") ?? "";
  const filter = params.get("evidence") ?? "";
  const requestedPage = Math.max(1, Math.min(20_000, Math.floor(Number(params.get("page")) || 1)));
  for (const [field, bound, observation] of [["from", "p.last_year >= ?", "o.year >= ?"], ["to", "p.first_year <= ?", "o.year <= ?"]]) {
    const value = params.get(field);
    if (value && /^-?\d{1,4}$/.test(value) && Number(value) >= -400 && Number(value) <= 2025) {
      where.push(bound);
      args.push(Number(value));
      observationFilters.push(observation);
      observationArgs.push(Number(value));
    }
  }
  if (search) {
    where.push("p.id IN (SELECT rowid FROM profile_search WHERE profile_search MATCH ?)");
    args.push(search);
  }
  if (Object.hasOwn(summary.datasets, dataset)) {
    where.push("p.dataset = ?");
    args.push(dataset);
  }
  if (summary.countries.includes(country)) {
    observationFilters.push("o.country = ?");
    observationArgs.push(country);
  }
  if (observationFilters.length) {
    where.push(`EXISTS (SELECT 1 FROM observations o WHERE o.profile_id = p.id AND ${observationFilters.join(" AND ")})`);
    args.push(...observationArgs);
  }
  const filters: Record<string, string> = {
    residence: "(p.residence_place <> '' OR EXISTS (SELECT 1 FROM observations place WHERE place.id = p.current_place AND place.city <> ''))",
    birth: "p.birth_place <> ''",
    citizenship: "(p.citizenship <> '' OR p.citizenship_observation IS NOT NULL)",
    surname: "p.surname_key IN (SELECT spelling FROM surname_sources)",
    linked: "p.identity_kind <> 'mention'",
  };
  if (Object.hasOwn(filters, filter)) where.push(filters[filter]);
  const condition = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const total = where.length
    ? Number(db.prepare(`SELECT count(*) AS total FROM profiles p ${condition}`).get(...args)?.total)
    : summary.profiles;
  const page = Math.min(requestedPage, Math.max(1, Math.ceil(total / PAGE_SIZE)));
  const order = params.get("order") === "name" ? "p.surname_key, p.name, p.id" : "p.last_year DESC, p.id";
  const records = db.prepare(`${PROFILE} FROM profiles p ${JOINS} ${condition} ORDER BY ${order} LIMIT ? OFFSET ?`)
    .all(...args, PAGE_SIZE, (page - 1) * PAGE_SIZE);
  return { total, page, pageSize: PAGE_SIZE, records };
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  try {
    const { db, summary } = await openRegistry();
    if (params.get("summary") === "1") return Response.json(summary, { headers: CACHE });
    const id = params.get("id");
    if (id !== null) {
      if (!/^[a-f0-9]{24}$/.test(id)) return Response.json({ error: "Ungültige Kennung." }, { status: 400 });
      const profile = db.prepare(`${PROFILE} FROM profiles p ${JOINS} WHERE p.public_id = ?`).get(id);
      if (!profile) return Response.json({ error: "Eintrag nicht gefunden." }, { status: 404 });
      const observations = db.prepare(`SELECT o.year, o.date_type, o.city, o.region, o.country, o.place_kind,
        o.place_role, o.citizenship, o.citizenship_kind, o.citizenship_source, o.patent, o.source, o.date, o.title
        FROM observations o JOIN profiles p ON p.id = o.profile_id WHERE p.public_id = ? ORDER BY o.year, o.date, o.id`).all(id);
      return Response.json({ profile, observations }, { headers: CACHE });
    }
    return Response.json(list(db, summary, params), { headers: CACHE });
  } catch (error) {
    console.error("Erfinderregister konnte nicht gelesen werden", error);
    return Response.json({ error: "Das Register ist vorübergehend nicht verfügbar." }, { status: 503 });
  }
}
