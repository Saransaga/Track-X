import { google } from 'googleapis';
import { formatDateLabel } from './utils';
import type { MonthData } from '@/types';

const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID!;
const DEFAULT_SHEET_NAME = process.env.GOOGLE_SHEET_TAB_NAME ?? 'Sheet1';

const DATE_HEADER_ROW = 3;      // Row 3 holds date strings (B3:AF3)
const CATEGORY_START_ROW = 4;  // Row 4 is first category (Breakfast)
const CATEGORY_END_ROW = 33;   // Row 33 is last category (row 34 = totals, skip it)
const DATE_START_COL = 2;      // Col B (1-based) is first date column
const DATE_END_COL = 'AF';     // Col AF is last date column (col 32); AG = row totals

function getAuthClient() {
  const credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON!);
  return new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

function getSheetsClient() {
  const auth = getAuthClient();
  return google.sheets({ version: 'v4', auth });
}

function colIndexToLetter(colIndex: number): string {
  let letter = '';
  let n = colIndex;
  while (n > 0) {
    const remainder = (n - 1) % 26;
    letter = String.fromCharCode(65 + remainder) + letter;
    n = Math.floor((n - 1) / 26);
  }
  return letter;
}

export async function listSheetTabs(): Promise<string[]> {
  const sheets = getSheetsClient();
  const response = await sheets.spreadsheets.get({
    spreadsheetId: SPREADSHEET_ID,
    fields: 'sheets.properties.title',
  });
  return (response.data.sheets ?? [])
    .map((s) => s.properties?.title ?? '')
    .filter(Boolean);
}

async function findDateColumn(
  sheets: ReturnType<typeof getSheetsClient>,
  targetDateLabel: string,
  tabName: string
): Promise<number | null> {
  const range = `${tabName}!B${DATE_HEADER_ROW}:${DATE_END_COL}${DATE_HEADER_ROW}`;

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range,
  });

  const headers: string[] = response.data.values?.[0] ?? [];
  const offsetIndex = headers.findIndex(
    (h) => h.trim().toLowerCase() === targetDateLabel.trim().toLowerCase()
  );

  if (offsetIndex === -1) return null;
  return DATE_START_COL + offsetIndex;
}

async function findCategoryRow(
  sheets: ReturnType<typeof getSheetsClient>,
  categoryName: string,
  tabName: string
): Promise<number | null> {
  const range = `${tabName}!A${CATEGORY_START_ROW}:A${CATEGORY_END_ROW}`;

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range,
  });

  const categories: string[] = (response.data.values ?? []).map((row) => row[0] ?? '');
  const offsetIndex = categories.findIndex(
    (c) => c.trim().toLowerCase() === categoryName.trim().toLowerCase()
  );

  if (offsetIndex === -1) return null;
  return CATEGORY_START_ROW + offsetIndex;
}

export async function writeExpenseToCell(params: {
  categoryName: string;
  amount: number;
  dateLabelOverride?: string;
  tabName?: string;
}): Promise<{ cell: string; success: boolean; error?: string }> {
  const sheets = getSheetsClient();
  const tabName = params.tabName ?? DEFAULT_SHEET_NAME;
  const targetDate = params.dateLabelOverride ?? formatDateLabel(new Date());

  const colIndex = await findDateColumn(sheets, targetDate, tabName);
  if (colIndex === null) {
    return {
      cell: '',
      success: false,
      error: `Date "${targetDate}" not found in Row ${DATE_HEADER_ROW} (B${DATE_HEADER_ROW}:${DATE_END_COL}${DATE_HEADER_ROW}) of tab "${tabName}".`,
    };
  }

  const rowIndex = await findCategoryRow(sheets, params.categoryName, tabName);
  if (rowIndex === null) {
    return {
      cell: '',
      success: false,
      error: `Category "${params.categoryName}" not found in Column A of tab "${tabName}".`,
    };
  }

  const colLetter = colIndexToLetter(colIndex);
  const cellA1 = `${tabName}!${colLetter}${rowIndex}`;

  // Read existing value for additive write
  const existing = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: cellA1,
  });
  const existingRaw = existing.data.values?.[0]?.[0] ?? '0';
  const existingValue = parseFloat(existingRaw) || 0;
  const newValue = existingValue + params.amount;

  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: cellA1,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [[newValue]] },
  });

  return { cell: `${colLetter}${rowIndex}`, success: true };
}

export async function readAllMonthData(tabName?: string): Promise<MonthData> {
  const sheets = getSheetsClient();
  const tab = tabName ?? DEFAULT_SHEET_NAME;
  // Read A3:AF33 — row 3 = date headers, rows 4-33 = categories, stops before totals row 34 and totals col AG
  const range = `${tab}!A${DATE_HEADER_ROW}:${DATE_END_COL}${CATEGORY_END_ROW}`;

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range,
  });

  const rows: string[][] = (response.data.values ?? []) as string[][];

  // rows[0] = Row 5: A5 is empty/label, B5+ are date headers
  const dateHeaders: string[] = (rows[0]?.slice(1) ?? []).filter(Boolean);

  const categoryRows = rows.slice(1);
  const categoryLabels: string[] = [];
  const matrix: (number | null)[][] = [];
  const totalsPerCategory: Record<string, number> = {};
  const totalsPerDay: Record<string, number> = {};

  dateHeaders.forEach((d) => { totalsPerDay[d] = 0; });

  for (const row of categoryRows) {
    const label = row[0]?.trim();
    if (!label) continue;

    categoryLabels.push(label);
    const amounts: (number | null)[] = [];
    let categoryTotal = 0;

    dateHeaders.forEach((dateHeader, di) => {
      const raw = row[di + 1];
      const val = raw ? parseFloat(raw) : null;
      const safeVal = val !== null && !isNaN(val) ? val : null;
      amounts.push(safeVal);
      if (safeVal !== null) {
        categoryTotal += safeVal;
        totalsPerDay[dateHeader] = (totalsPerDay[dateHeader] ?? 0) + safeVal;
      }
    });

    matrix.push(amounts);
    totalsPerCategory[label] = categoryTotal;
  }

  const grandTotal = Object.values(totalsPerCategory).reduce((a, b) => a + b, 0);

  return { dateHeaders, categoryLabels, matrix, totalsPerCategory, totalsPerDay, grandTotal };
}
