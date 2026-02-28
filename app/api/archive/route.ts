import { NextResponse } from 'next/server';
import { getSheetData, appendRow } from '@/lib/googleSheets';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  try {
    const data = await getSheetData('design_archive');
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
      id, body.work_id || '', body.title, body.client_name,
      body.preview_image_url, body.final_file_url, body.file_type,
      body.version, now
    ];
    await appendRow('design_archive', row);
    return NextResponse.json({ success: true, id });
  } catch {
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
  }
}
