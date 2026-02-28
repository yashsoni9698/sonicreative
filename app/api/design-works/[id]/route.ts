import { NextResponse } from 'next/server';
import { updateRow, deleteRow } from '@/lib/googleSheets';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const now = new Date().toISOString();
    const profit = (Number(body.rate) || 0) - (Number(body.cost) || 0);
    const row = [
      id, body.title, body.client_name, body.category, body.rate, body.cost,
      profit, body.invoice_number, body.payment_status, body.start_date,
      body.delivery_date, body.reminder_time, body.status, body.description,
      body.created_at, now
    ];
    await updateRow('design_works', id, row);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await deleteRow('design_works', id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
