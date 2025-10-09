
"use client";

import React, { useState, useEffect } from 'react';
import type { AuditRecord } from '@/types';
import { useToast } from "@/hooks/use-toast";
import { parseISO } from 'date-fns';
import { ResidentList } from '@/components/resident/resident-list';
import { Contact, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function ResidentDirectoryPage() {
  const [allResidents, setAllResidents] = useState<AuditRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchResidentRecords = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/face-sheets');
        if (!response.ok) {
          throw new Error(`Failed to fetch resident records: ${response.statusText}`);
        }
        const data: any[] = await response.json();
        const processedData: AuditRecord[] = data.map(item => ({
          ...item,
          lastCompletedDate: item.lastCompletedDate ? parseISO(item.lastCompletedDate) : null,
          createdAt: parseISO(item.createdAt),
          updatedAt: parseISO(item.updatedAt),
        }));
        setAllResidents(processedData);
      } catch (err: any) {
        console.error("Error fetching resident records:", err);
        toast({ variant: "destructive", title: "Error", description: "Could not load resident records." });
      } finally {
        setLoading(false);
      }
    };
    fetchResidentRecords();
  }, [toast]);
  

  return (
    <div className="h-full w-full flex flex-col">
       <div className="flex-shrink-0 pb-4 flex justify-between items-center">
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Contact className="h-7 w-7 text-accent" />
                    Resident Directory
                </h1>
                <p className="text-muted-foreground">Select a resident to view their complete profile.</p>
            </div>
             <Button asChild>
                <Link href="/resident-records/face-sheets/new">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Resident
                </Link>
            </Button>
        </div>
        <div className="flex-grow rounded-lg border bg-card p-2">
            <ResidentList
                residents={allResidents}
                loading={loading}
            />
        </div>
    </div>
  );
}
