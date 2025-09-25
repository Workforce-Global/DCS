"use client";

import React, { useMemo } from 'react';
import type { FacilityCertification } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldAlert, ArrowRight, ShieldCheck, ShieldQuestion } from 'lucide-react';
import Link from 'next/link';
import { format, differenceInDays, startOfDay } from 'date-fns';

interface ComplianceAlertsCardProps {
  certifications: FacilityCertification[];
}

const AlertItem = ({ icon: Icon, colorClass, title, subtitle }: { icon: React.ElementType, colorClass: string, title: string, subtitle: string }) => (
    <div className="flex items-center gap-3 py-2">
        <Icon className={`h-6 w-6 shrink-0 ${colorClass}`} />
        <div>
            <p className="text-sm font-medium">{title}</p>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
    </div>
);

export default function ComplianceAlertsCard({ certifications }: ComplianceAlertsCardProps) {
  const today = startOfDay(new Date());

  const expiringCerts = useMemo(() => 
    certifications.filter(cert => {
      const expirationDate = new Date(cert.expirationDate);
      if (isNaN(expirationDate.getTime())) return false;
      const daysUntilExpiry = differenceInDays(startOfDay(expirationDate), today);
      return cert.status !== 'Expired' && daysUntilExpiry >= 0 && daysUntilExpiry <= 90;
    }).sort((a, b) => new Date(a.expirationDate).getTime() - new Date(b.expirationDate).getTime())
    .slice(0, 3),
    [certifications, today]
  );
  
  const expiredCertsCount = useMemo(() => 
    certifications.filter(c => c.status === 'Expired').length,
    [certifications]
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldAlert className="h-6 w-6 text-accent" />
          Compliance Alerts
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 divide-y">
        {expiredCertsCount > 0 && (
            <AlertItem 
                icon={ShieldAlert}
                colorClass="text-red-500"
                title={`${expiredCertsCount} Certificate(s) Expired`}
                subtitle="Immediate action required."
            />
        )}
        {expiringCerts.length > 0 ? (
            expiringCerts.map(cert => {
                const daysLeft = differenceInDays(startOfDay(new Date(cert.expirationDate)), today);
                return (
                    <AlertItem
                        key={cert.id}
                        icon={ShieldCheck}
                        colorClass={daysLeft <= 30 ? "text-orange-500" : "text-yellow-500"}
                        title={`${cert.certificationName} expires in ${daysLeft} days`}
                        subtitle={`Due: ${format(new Date(cert.expirationDate), 'MMM dd, yyyy')}`}
                    />
                )
            })
        ) : (
            expiredCertsCount === 0 && (
                <AlertItem 
                    icon={ShieldCheck}
                    colorClass="text-green-500"
                    title="All Certificates Valid"
                    subtitle="No upcoming expiries in next 90 days."
                />
            )
        )}
         <AlertItem 
            icon={ShieldQuestion}
            colorClass="text-muted-foreground"
            title="Fire Inspection Document"
            subtitle="Missing upload for this year."
        />
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <Link href="/core-operations/survey-readiness">
            Go to Compliance Center <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
