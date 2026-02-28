import { NextResponse } from 'next/server';
import { updateRow, deleteRow } from '@/lib/googleSheets';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const now = new Date().toISOString();
    const row = [
      id, body.work_id, body.invoice_number, body.client_name, body.title,
      body.rate, body.payment_status, body.delivery_date, body.created_at, now
    ];
    await updateRow('invoices', id, row);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await deleteRow('invoices', id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
