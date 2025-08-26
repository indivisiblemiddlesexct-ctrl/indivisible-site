import type { Payload } from 'payload';
import { SHEET_ID, SHEET_TAB, getSheets } from './googleSheets';

// ---------- Utilities ----------
const normEmail = (s: unknown) =>
  (typeof s === 'string' ? s.trim().toLowerCase() : '').trim();

const colLetter = (n: number) => {
  // 0-based index -> A1 letter
  let s = '';
  n += 1;
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
};

// ---------- Ensure tab ----------
async function ensureSheetTabExists() {
  const sheets = getSheets();
  const meta = await sheets.spreadsheets.get({ spreadsheetId: SHEET_ID });
  const hasTab = meta.data.sheets?.some(s => s.properties?.title === SHEET_TAB);
  if (!hasTab) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: { requests: [{ addSheet: { properties: { title: SHEET_TAB } } }] },
    });
  }
}

// ---------- Header ----------
export async function getHeader(payload: Payload) {
  const form = await payload.findGlobal({ slug: 'joinForm', depth: 0 });

  // Basics you want in the sheet (ensure email is present!)
  const basics: string[] = [];

  // Always include email first so upserts have a stable key column
  basics.push('email');

  if (form?.basics?.name?.enabled)  basics.push('name');
  if (form?.basics?.phone?.enabled) basics.push('phone');
  if (form?.basics?.address?.enabled) basics.push('address');

  const questions: string[] = [];
  for (const q of (form?.questions || [])) {
    if (!q?.enabled || !q?.key) continue;
    if ((q as any).exportToSheets) questions.push(q.key);
  }

  // Keep createdAt as a column if you like, but it doesn't need to be first.
  return [
    'createdAt',
    ...basics,
    ...questions,
  ];
}

// Convert arrays -> newline; booleans -> Yes/No
export function coerceCell(v: any): string {
  if (Array.isArray(v)) return v.join('\n');
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (v == null) return '';
  return String(v);
}

function formatDateOnly(date: string | Date): string {
  const d = new Date(date);
  return d.toISOString().split('T')[0];
}

// Build a full row aligned to header
async function buildRow(payload: Payload, app: any) {
  const header = await getHeader(payload);
  const answers = app.answers || {};

  const row = header.map((col) => {
    let value = answers[col] ?? app[col] ?? '';
    if (col === 'createdAt' && value) value = formatDateOnly(value);
    return coerceCell(value);
  });

  return { header, row };
}

// Ensure header exists or is updated to the latest
export async function ensureHeader(payload: Payload) {
  const sheets = getSheets();
  await ensureSheetTabExists();

  const desired = await getHeader(payload);
  const headerRange = `'${SHEET_TAB}'!A1:1`;

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: headerRange,
  });

  const current = res.data.values?.[0] ?? [];
  const same = current.length === desired.length && current.every((c, i) => c === desired[i]);

  if (!same) {
    await sheets.spreadsheets.values.update({
      spreadsheetId: SHEET_ID,
      range: `'${SHEET_TAB}'!A1`,
      valueInputOption: 'RAW',
      requestBody: { values: [desired] },
    });
  }
}

// ---------- Upsert by email ----------

// Read the header and return a map colName -> index
async function getHeaderIndexMap(payload: Payload) {
  const sheets = getSheets();
  const range = `'${SHEET_TAB}'!A1:1`;
  const res = await sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID, range });
  const header = res.data.values?.[0] ?? [];
  const map = new Map<string, number>();
  header.forEach((name: string, idx: number) => map.set(name, idx));
  return { header, map };
}

// Find the 1-based row number for a given email (2..N), or null if not found
async function findRowByEmail(payload: Payload, emailRaw: string) {
  const email = normEmail(emailRaw);
  if (!email) return null;

  const sheets = getSheets();
  const { map } = await getHeaderIndexMap(payload);
  const emailColIdx = map.get('email');
  if (emailColIdx == null) return null;

  const colA1 = colLetter(emailColIdx);
  // From row 2 down (skip header)
  const range = `'${SHEET_TAB}'!${colA1}2:${colA1}`;
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });

  const values: string[][] = res.data.values || [];
  for (let i = 0; i < values.length; i++) {
    const cell = values[i]?.[0];
    if (normEmail(cell) === email) {
      // Row index in sheet = header row (1) + offset (i) + 1
      return 2 + i;
    }
  }
  return null;
}

// Upsert: update existing row by email, else append
export async function upsertApplicationRow(payload: Payload, app: any) {
  const sheets = getSheets();
  await ensureHeader(payload);

  // Build row aligned to current header
  const { header, row } = await buildRow(payload, app);

  // If we don't have an email, just append
  const emailVal = row[header.indexOf('email')];
  const maybeRow = await findRowByEmail(payload, emailVal);

  if (maybeRow) {
    // Update the whole row at once
    const startCol = colLetter(0); // A
    const endCol = colLetter(header.length - 1);
    const range = `'${SHEET_TAB}'!${startCol}${maybeRow}:${endCol}${maybeRow}`;

    await sheets.spreadsheets.values.update({
      spreadsheetId: SHEET_ID,
      range,
      valueInputOption: 'RAW',
      requestBody: { values: [row] },
    });
  } else {
    // Append below header
    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: `'${SHEET_TAB}'!A1`,
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      requestBody: { values: [row] },
    });
  }
}
