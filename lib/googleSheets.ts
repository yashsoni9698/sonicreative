import { google } from 'googleapis';

function getSheetId(): string {
  const id = process.env.GOOGLE_SHEET_ID;
  if (!id) throw new Error('Missing required environment variable: GOOGLE_SHEET_ID');
  return id;
}

function getAuth() {
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
  return new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: privateKey,
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

export async function getSheetData(sheetName: string): Promise<Record<string, string>[]> {
  try {
    const auth = getAuth();
    const sheets = google.sheets({ version: 'v4', auth });
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: getSheetId(),
      range: `${sheetName}!A:Z`,
    });
    const rows = response.data.values || [];
    if (rows.length === 0) return [];
    const headers = rows[0];
    return rows.slice(1).map((row) => {
      const obj: Record<string, string> = {};
      headers.forEach((header: string, index: number) => {
        obj[header] = row[index] || '';
      });
      return obj;
    });
  } catch (error) {
    console.error(`Error reading sheet ${sheetName}:`, error);
    return [];
  }
}

export async function appendRow(sheetName: string, row: (string | number | boolean)[]): Promise<void> {
  const auth = getAuth();
  const sheets = google.sheets({ version: 'v4', auth });
  await sheets.spreadsheets.values.append({
    spreadsheetId: getSheetId(),
    range: `${sheetName}!A:Z`,
    valueInputOption: 'RAW',
    requestBody: { values: [row] },
  });
}

export async function findRowIndex(sheetName: string, id: string): Promise<number> {
  const auth = getAuth();
  const sheets = google.sheets({ version: 'v4', auth });
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: getSheetId(),
    range: `${sheetName}!A:A`,
  });
  const rows = response.data.values || [];
  const index = rows.findIndex((row) => row[0] === id);
  return index; // 0-based, -1 if not found
}

export async function updateRow(sheetName: string, id: string, row: (string | number | boolean)[]): Promise<void> {
  const rowIndex = await findRowIndex(sheetName, id);
  if (rowIndex === -1) throw new Error(`Row with id ${id} not found`);
  const auth = getAuth();
  const sheets = google.sheets({ version: 'v4', auth });
  const rowNumber = rowIndex + 1; // 1-based
  await sheets.spreadsheets.values.update({
    spreadsheetId: getSheetId(),
    range: `${sheetName}!A${rowNumber}:Z${rowNumber}`,
    valueInputOption: 'RAW',
    requestBody: { values: [row] },
  });
}

export async function deleteRow(sheetName: string, id: string): Promise<void> {
  const rowIndex = await findRowIndex(sheetName, id);
  if (rowIndex === -1) throw new Error(`Row with id ${id} not found`);
  const auth = getAuth();
  const sheets = google.sheets({ version: 'v4', auth });
  // Get spreadsheet to find sheet ID
  const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId: getSheetId() });
  const sheet = spreadsheet.data.sheets?.find(
    (s) => s.properties?.title === sheetName
  );
  if (!sheet) throw new Error(`Sheet ${sheetName} not found`);
  const sheetId = sheet.properties?.sheetId;
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: getSheetId(),
    requestBody: {
      requests: [{
        deleteDimension: {
          range: {
            sheetId,
            dimension: 'ROWS',
            startIndex: rowIndex,
            endIndex: rowIndex + 1,
          },
        },
      }],
    },
  });
}
