"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building, Wrench, ShieldCheck, ArrowRight, XCircle } from 'lucide-react';
import Link from 'next/link';

const InfoRow = ({ icon: Icon, label, value, valueColorClass = '' }: { icon: React.ElementType, label: string, value: string | number | React.ReactNode, valueColorClass?: string }) => (
    <div className="flex items-center justify-between py-2">
        <div className="flex items-center gap-3">
            <Icon className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm">{label}</span>
        </div>
        <span className={`text-lg font-bold ${valueColorClass}`}>{value}</span>
    </div>
);


export default function FacilityOverviewCard() {

  // Mock data for demonstration
  const activeMaintenanceRequests = 2;
  const safetyInspectionOk = false;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building className="h-6 w-6 text-accent" />
          Facility Maintenance
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 divide-y">
        <InfoRow 
            icon={Wrench} 
            label="Active Maint. Requests" 
            value={activeMaintenanceRequests}
            valueColorClass={activeMaintenanceRequests > 0 ? "text-orange-500" : ""}
        />
        <InfoRow 
            icon={ShieldCheck} 
            label="Weekly Safety Inspection" 
            value={safetyInspectionOk ? <ShieldCheck className="text-green-500" /> : <XCircle className="text-red-500" />}
        />
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <Link href="/facility-management/inspection-logs">
            Go to Facility Logs <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
