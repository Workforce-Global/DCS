
import { NextResponse } from 'next/server';
import { mockMedicationAdministrationRecords } from '@/lib/mock-data';
import type { MedicationAdministrationRecord } from '@/types';
import { parseISO, isValid } from 'date-fns';

export async function GET() {
  try {
    // Ensure dates are in ISO string format for JSON serialization.
    const dataWithSerializableDates: MedicationAdministrationRecord[] = mockMedicationAdministrationRecords.map(record => ({
      ...record,
      scheduledTime: record.scheduledTime instanceof Date && isValid(record.scheduledTime) ? record.scheduledTime.toISOString() : new Date(0).toISOString(),
      timeAdministered: record.timeAdministered && isValid(new Date(record.timeAdministered)) ? new Date(record.timeAdministered).toISOString() : null,
      createdAt: record.createdAt instanceof Date && isValid(record.createdAt) ? record.createdAt.toISOString() : new Date(0).toISOString(),
      updatedAt: record.updatedAt instanceof Date && isValid(record.updatedAt) ? record.updatedAt.toISOString() : new Date(0).toISOString(),
    }));

    return NextResponse.json(dataWithSerializableDates);
  } catch (error) {
    console.error("API Error in /api/mar-logs:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
        { message: "Internal Server Error fetching MAR records.", error: errorMessage },
        { status: 500 }
    );
  }
}
