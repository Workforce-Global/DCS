"use client";

import React, { useMemo } from 'react';
import type { Task } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pill, AlertCircle, FileLock, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import Link from 'next/link';

interface MedicationOverviewCardProps {
  tasks: Task[];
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


export default function MedicationOverviewCard({ tasks }: MedicationOverviewCardProps) {
  const medTasks = useMemo(() => 
    tasks.filter(task => task.category === 'Medication Management & ECP Audits'),
    [tasks]
  );
  
  // These are mock calculations. In a real app, this data would come from specific queries.
  const medsDueNowCount = useMemo(() => 
    medTasks.filter(t => t.status === 'Pending' && new Date(t.endDate!).getHours() === new Date().getHours()).length, 
    [medTasks]
  );

  const prnPendingCount = 3; // Mock data
  const controlledLogOk = true; // Mock data

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Pill className="h-6 w-6 text-accent" />
          Medication Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 divide-y">
        <InfoRow 
            icon={Pill} 
            label="Meds Due This Hour" 
            value={medsDueNowCount} 
            valueColorClass={medsDueNowCount > 0 ? "text-orange-500" : ""}
        />
        <InfoRow 
            icon={AlertCircle} 
            label="PRN Requests Pending" 
            value={prnPendingCount}
            valueColorClass={prnPendingCount > 0 ? "text-yellow-500" : ""}
        />
        <InfoRow 
            icon={FileLock} 
            label="Controlled Meds Log" 
            value={controlledLogOk ? <CheckCircle2 className="text-green-500" /> : <XCircle className="text-red-500" />}
        />
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <Link href="/medication-clinical/mar-logs">
            Go to MAR Page <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
