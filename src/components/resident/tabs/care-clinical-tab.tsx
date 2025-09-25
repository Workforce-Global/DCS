"use client";

import type { AuditRecord } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getCareFlagIcon } from '@/components/icons';
import { HeartPulse, NotebookPen } from 'lucide-react';

interface CareClinicalTabProps {
  resident: AuditRecord;
}

export function CareClinicalTab({ resident }: CareClinicalTabProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Care Flags & Risk Indicators</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {resident.residentCareFlags && resident.residentCareFlags.length > 0 ? (
              resident.residentCareFlags.map(flag => {
                const Icon = getCareFlagIcon(flag);
                const title = flag.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                return (
                  <Badge key={flag} variant="secondary" className="text-base p-2">
                    {Icon && <Icon className="h-4 w-4 mr-2" />} {title}
                  </Badge>
                );
              })
            ) : (
              <p className="text-sm text-muted-foreground">No specific care flags assigned.</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Allergies &amp; Dietary Needs</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-sm text-muted-foreground">{resident.allergies || 'No known allergies.'}</p>
            <p className="text-sm text-muted-foreground mt-2">Diet: {resident.dietaryNeeds || 'Standard Diet'}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Progress &amp; Behavioral Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
             {resident.notes && <p className="text-sm">{resident.notes}</p>}
             <p className="text-sm text-muted-foreground italic">Note history and timeline will be implemented here.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
