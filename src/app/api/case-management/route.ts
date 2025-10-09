
import { NextResponse } from 'next/server';
import records from '../../../../firebase/firestore-seed/caseManagement.json';

export async function GET() {
  try {
    return NextResponse.json(records);
  } catch (error) {
    console.error("API Error in /api/case-management:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
        { message: "Internal Server Error fetching case management records.", error: errorMessage },
        { status: 500 }
    );
  }
}
