import { NextResponse } from 'next/server';
import { getSheetData, appendRow } from '@/lib/googleSheets';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  try {
    const data = await getSheetData('personal_tasks');
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const now = new Date().toISOString();
    const id = uuidv4();
    const row = [
      id, body.title, body.type, body.date, body.reminder_time,
      body.status || 'Pending', body.is_recurring ? 'true' : 'false',
      body.recurring_type || '', now, now
    ];
    await appendRow('personal_tasks', row);
    return NextResponse.json({ success: true, id });
  } catch {
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
  }
}
