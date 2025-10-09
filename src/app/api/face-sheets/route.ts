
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

export async function POST(request: Request) {
  try {
    const newResident = await request.json();
    console.log("New resident data received (simulating save):", newResident);
    // In a real application, you would write this to a database.
    // For now, we'll just return the received data with a success message.
    return NextResponse.json({ message: "Resident added successfully (simulated).", resident: newResident }, { status: 201 });
  } catch (error) {
    console.error("API Error in POST /api/face-sheets:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
        { message: "Internal Server Error adding resident.", error: errorMessage },
        { status: 500 }
    );
  }
}
