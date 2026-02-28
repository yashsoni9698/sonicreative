import { NextResponse } from 'next/server';
import { getSheetData, appendRow } from '@/lib/googleSheets';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  try {
    const data = await getSheetData('design_works');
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
    const profit = (Number(body.rate) || 0) - (Number(body.cost) || 0);
    const row = [
      id, body.title, body.client_name, body.category, body.rate, body.cost,
      profit, body.invoice_number, body.payment_status, body.start_date,
      body.delivery_date, body.reminder_time, body.status || 'Pending',
      body.description, now, now
    ];
    await appendRow('design_works', row);
    return NextResponse.json({ success: true, id });
  } catch {
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
  }
}
