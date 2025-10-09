
import { NextResponse } from 'next/server';
import records from '../../../../firebase/firestore-seed/faceSheets.json';

export async function GET() {
  try {
    return NextResponse.json(records);
  } catch (error) {
    console.error("API Error in /api/face-sheets:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
        { message: "Internal Server Error fetching resident records.", error: errorMessage },
        { status: 500 }
    );
  }
}
