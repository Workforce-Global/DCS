
import { NextResponse } from 'next/server';
import tasks from '../../../firebase/firestore-seed/tasks.json';

export async function GET() {
  try {
    return NextResponse.json(tasks);
  } catch (error) {
    console.error("API Error in /api/tasks:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
        { message: "Internal Server Error fetching tasks.", error: errorMessage },
        { status: 500 }
    );
  }
}
