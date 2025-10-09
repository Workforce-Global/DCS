
import { NextResponse } from 'next/server';
import records from '../../../../firebase/firestore-seed/auditRecords.json';

export async function GET() {
  try {
    return NextResponse.json(records);
  } catch (error) {
    console.error("API Error in /api/audit-tool:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
        { message: "Internal Server Error fetching audit records.", error: errorMessage },
        { status: 500 }
    );
  }
}
