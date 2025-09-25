"use client";

import type { AuditRecord } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase, History } from 'lucide-react';
import { format } from 'date-fns';


interface LogsHistoryTabProps {
  resident: AuditRecord;
}

export function LogsHistoryTab({ resident }: LogsHistoryTabProps) {
  return (
    <div className="space-y-6">
        <Card>
            <CardHeader>
                <CardTitle>Move-In / Move-Out Log</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="relative pl-6">
                    <div className="absolute left-3 top-0 bottom-0 w-px bg-border"></div>
                     <div className="relative mb-4">
                        <div className="absolute -left-[29px] top-1.5 h-4 w-4 rounded-full bg-primary"></div>
                        <p className="font-semibold">Admission</p>
                        <p className="text-sm text-muted-foreground">{resident.admissionDate ? format(new Date(resident.admissionDate), 'PP') : 'N/A'} - Admitted to Room {resident.roomNumber || 'TBD'}</p>
                    </div>
                     {resident.dischargeDate && (
                        <div className="relative">
                            <div className="absolute -left-[29px] top-1.5 h-4 w-4 rounded-full bg-destructive"></div>
                            <p className="font-semibold">Discharge</p>
                            <p className="text-sm text-muted-foreground">{format(new Date(resident.dischargeDate), 'PP')} - Reason: {resident.dischargeReason || 'Not specified'}</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Case Management Notes</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">Case management history and linked QAPI projects will be displayed here.</p>
            </CardContent>
        </Card>
    </div>
  );
}
