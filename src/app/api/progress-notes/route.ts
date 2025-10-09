
import { NextResponse } from 'next/server';
import records from '../../../../firebase/firestore-seed/progressNotes.json';

export async function GET() {
  try {
    return NextResponse.json(records);
  } catch (error) {
    console.error("API Error in /api/progress-notes:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
        { message: "Internal Server Error fetching progress note records.", error: errorMessage },
        { status: 500 }
    );
  }
}
