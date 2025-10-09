
import { NextResponse } from 'next/server';
import allRecords from '../../../../firebase/firestore-seed/auditRecords.json';
import type { AuditRecord } from '@/types';


export async function GET() {
  try {
    // For Survey Readiness, let's filter for records that have a chapterReferenceTag or are in specific categories
    const surveyRelevantRecords = allRecords.filter(record => 
      record.chapterReferenceTag || 
      record.category === 'Documentation & Compliance' ||
      record.category === 'General ALR Compliance' ||
      record.category === 'Postings & Required Notices'
    );

    return NextResponse.json(surveyRelevantRecords);
  } catch (error) {
    console.error("API Error in /api/survey-readiness:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
        { message: "Internal Server Error fetching survey readiness records.", error: errorMessage },
        { status: 500 }
    );
  }
}
