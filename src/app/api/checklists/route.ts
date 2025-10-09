
import { NextResponse } from 'next/server';
import items from '../../../../firebase/firestore-seed/checklists.json';

export async function GET() {
  try {
    return NextResponse.json(items);
  } catch (error) {
    console.error("API Error in /api/checklists:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
        { message: "Internal Server Error fetching checklists.", error: errorMessage },
        { status: 500 }
    );
  }
}
