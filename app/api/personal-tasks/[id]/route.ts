import { NextResponse } from 'next/server';
import { updateRow, deleteRow } from '@/lib/googleSheets';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const now = new Date().toISOString();
    const row = [
      id, body.title, body.type, body.date, body.reminder_time,
      body.status, body.is_recurring ? 'true' : 'false',
      body.recurring_type || '', body.created_at, now
    ];
    await updateRow('personal_tasks', id, row);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await deleteRow('personal_tasks', id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
