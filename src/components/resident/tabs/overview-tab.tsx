"use client";

import type { AuditRecord } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Cake, DoorOpen, Calendar, MapPin, Briefcase } from 'lucide-react';
import { format, differenceInYears } from 'date-fns';

interface OverviewTabProps {
  resident: AuditRecord;
}

const InfoItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: string | number | null | undefined }) => (
    <div>
        <dt className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Icon className="h-4 w-4" /> {label}
        </dt>
        <dd className="mt-1 text-sm text-foreground sm:col-span-2">{value || 'N/A'}</dd>
    </div>
);

export function OverviewTab({ resident }: OverviewTabProps) {
  const age = resident.dob ? differenceInYears(new Date(), new Date(resident.dob)) : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Demographics &amp; Details</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8">
            <InfoItem icon={User} label="Full Name" value={resident.name} />
            <InfoItem icon={Cake} label="Date of Birth" value={resident.dob ? `${format(new Date(resident.dob), 'PP')} (Age ${age})` : 'N/A'} />
            <InfoItem icon={User} label="Gender" value={resident.gender} />
            <InfoItem icon={Calendar} label="Admission Date" value={resident.admissionDate ? format(new Date(resident.admissionDate), 'PP') : 'N/A'} />
            <InfoItem icon={DoorOpen} label="Room Number" value={resident.roomNumber} />
            <InfoItem icon={MapPin} label="Ethnicity" value={resident.ethnicity} />
            <InfoItem icon={MapPin} label="Primary Language" value={resident.primaryLanguage} />
            <InfoItem icon={Briefcase} label="Responsible Party" value={resident.responsibleParty} />
            <InfoItem icon={Briefcase} label="Physician" value={resident.attendingPhysician} />
        </dl>
      </CardContent>
    </Card>
  );
}
