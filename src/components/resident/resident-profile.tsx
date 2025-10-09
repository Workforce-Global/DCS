
"use client";

import React from 'react';
import type { AuditRecord } from '@/types';
import { useRouter } from 'next/navigation';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Edit, FileDown, PlusCircle, AlertTriangle, Brain, Droplets, Accessibility, ArrowLeft } from 'lucide-react';
import { format, differenceInYears } from 'date-fns';
import { getCareFlagIcon } from '../icons';

import { OverviewTab } from './tabs/overview-tab';
import { CareClinicalTab } from './tabs/care-clinical-tab';
import { LogsHistoryTab } from './tabs/logs-history-tab';
import { DocumentsContactsTab } from './tabs/documents-contacts-tab';

interface ResidentProfileProps {
  resident: AuditRecord | null;
  onUpdateResident: (updatedResident: AuditRecord) => void;
  loading: boolean;
}

export function ResidentProfile({ resident, onUpdateResident, loading }: ResidentProfileProps) {
  const router = useRouter();

  if (loading) {
    return (
      <div className="p-6 space-y-6 h-full">
        <div className="flex items-start gap-6">
          <Skeleton className="h-24 w-24 rounded-full" />
          <div className="space-y-2 flex-grow">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </div>
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!resident) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-muted-foreground">Resident data could not be loaded.</p>
      </div>
    );
  }
  
  const age = resident.dob ? differenceInYears(new Date(), new Date(resident.dob)) : 'N/A';

  const getStatusBadgeVariant = (status?: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
        case 'Active':
        case 'Up-to-date':
            return 'default';
        case 'Discharged':
            return 'secondary';
        case 'Deceased':
            return 'destructive';
        default:
            return 'outline';
    }
  };

  const QuickFlag = ({ flag }: { flag: string }) => {
    const Icon = getCareFlagIcon(flag as any);
    if (!Icon) return null;
    return (
        <Badge variant="destructive" className="flex items-center gap-1.5 text-xs">
            <Icon className="h-3 w-3" />
            {flag.replace(/_/g, ' ').replace('high', '').replace('yes','').trim().split(' ').map(w => w[0].toUpperCase() + w.substring(1)).join(' ')}
        </Badge>
    )
  }

  return (
    <div className="h-full flex flex-col rounded-lg border bg-card">
      <header className="p-4 border-b">
        <div className="flex justify-between items-start gap-4">
          <div className="flex items-center gap-4">
             <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={() => router.push('/resident-records/face-sheets')}>
                <ArrowLeft className="h-4 w-4" />
            </Button>
            <Avatar className="h-20 w-20">
              <AvatarImage src={resident.avatarUrl} alt={resident.name} />
              <AvatarFallback>{resident.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-2xl font-bold">{resident.name}</h2>
              <p className="text-muted-foreground">
                ID: {resident.id} | Room: {resident.roomNumber || 'N/A'}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant={getStatusBadgeVariant(resident.status)}>{resident.status}</Badge>
                {resident.residentCareFlags?.filter(f => ['fall_risk_high', 'dementia', 'diabetes', 'wheelchair', 'elopement_risk_yes'].includes(f)).slice(0, 4).map(flag => (
                    <QuickFlag key={flag} flag={flag} />
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm"><Edit className="mr-2 h-4 w-4" /> Edit</Button>
            <Button variant="outline" size="sm"><FileDown className="mr-2 h-4 w-4" /> Export</Button>
            <Button size="sm"><PlusCircle className="mr-2 h-4 w-4" /> Add Note</Button>
          </div>
        </div>
      </header>

      <Tabs defaultValue="overview" className="h-full flex flex-col flex-1 min-h-0">
          <TabsList className="mx-4 mt-4 shrink-0">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="care">Care & Notes</TabsTrigger>
            <TabsTrigger value="logs">Logs & History</TabsTrigger>
            <TabsTrigger value="docs">Docs & Contacts</TabsTrigger>
          </TabsList>
          
          <ScrollArea className="flex-1">
            <TabsContent value="overview" className="m-0 p-4">
                <OverviewTab resident={resident} />
            </TabsContent>
            <TabsContent value="care" className="m-0 p-4">
                <CareClinicalTab resident={resident} />
            </TabsContent>
            <TabsContent value="logs" className="m-0 p-4">
                <LogsHistoryTab resident={resident} />
            </TabsContent>
            <TabsContent value="docs" className="m-0 p-4">
                <DocumentsContactsTab resident={resident} />
            </TabsContent>
          </ScrollArea>
        </Tabs>

       <footer className="p-2 border-t text-xs text-muted-foreground text-right shrink-0">
            Last updated: {format(new Date(resident.updatedAt), 'PPp')}
       </footer>
    </div>
  );
}
