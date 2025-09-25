"use client";

import React, { useMemo } from 'react';
import type { AuditRecord } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, AlertTriangle, ArrowRight, Brain, Droplets } from 'lucide-react';
import Link from 'next/link';

interface ResidentAlertsCardProps {
  residents: AuditRecord[];
}

const InfoRow = ({ icon: Icon, label, value, valueColorClass = '' }: { icon: React.ElementType, label: string, value: string | number, valueColorClass?: string }) => (
    <div className="flex items-center justify-between py-2">
        <div className="flex items-center gap-3">
            <Icon className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm">{label}</span>
        </div>
        <span className={`text-lg font-bold ${valueColorClass}`}>{value}</span>
    </div>
);

export default function ResidentAlertsCard({ residents }: ResidentAlertsCardProps) {
  
  const riskDistribution = useMemo(() => {
    const activeResidents = residents.filter(r => r.status !== 'Archived');
    const counts: Record<string, number> = {
      dementia: 0,
      diabetic: 0,
      fall_risk: 0,
    };
    activeResidents.forEach(resident => {
      if (resident.residentCareFlags?.includes('dementia')) counts.dementia++;
      if (resident.residentCareFlags?.includes('diabetes')) counts.diabetic++;
      if (resident.residentCareFlags?.some(flag => ['fall_risk_high', 'fall_risk_medium'].includes(flag))) counts.fall_risk++;
    });
    return counts;
  }, [residents]);

  const incidentsThisWeek = 5; // Mock data

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-6 w-6 text-accent" />
          Resident Risk Alerts
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 divide-y">
        <InfoRow 
            icon={Brain} 
            label="High-Risk (Fall)" 
            value={riskDistribution.fall_risk}
            valueColorClass={riskDistribution.fall_risk > 0 ? "text-red-500" : ""}
        />
        <InfoRow 
            icon={Droplets} 
            label="High-Risk (Diabetic)" 
            value={riskDistribution.diabetic}
            valueColorClass={riskDistribution.diabetic > 0 ? "text-yellow-500" : ""}
        />
        <InfoRow 
            icon={AlertTriangle} 
            label="Incidents This Week" 
            value={incidentsThisWeek}
            valueColorClass={incidentsThisWeek > 0 ? "text-orange-500" : ""}
        />
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <Link href="/resident-records/face-sheets">
            Go to Resident Records <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
