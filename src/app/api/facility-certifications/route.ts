
import { NextResponse } from 'next/server';
import certs from '../../../../firebase/firestore-seed/facilityCertifications.json';

export async function GET() {
  try {
    return NextResponse.json(certs);
  } catch (error) {
    console.error("API Error in /api/facility-certifications:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
        { message: "Internal Server Error fetching facility certifications.", error: errorMessage },
        { status: 500 }
    );
  }
}
