import { NextResponse } from 'next/server';
import { deleteRow } from '@/lib/googleSheets';

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    await deleteRow('design_archive', params.id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
