
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import type { AuditRecord } from '@/types';
import { useToast } from "@/hooks/use-toast";
import { parseISO } from 'date-fns';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { ResidentList } from '@/components/resident/resident-list';
import { ResidentProfile } from '@/components/resident/resident-profile';
import { Contact, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AddResidentDialog } from '@/components/resident/add-resident-dialog';

export default function ResidentDirectoryPage() {
  const [allResidents, setAllResidents] = useState<AuditRecord[]>([]);
  const [selectedResidentId, setSelectedResidentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAddResidentOpen, setIsAddResidentOpen] = useState(false);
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
        if (processedData.length > 0) {
          setSelectedResidentId(processedData[0].id);
        }
      } catch (err: any) {
        console.error("Error fetching resident records:", err);
        toast({ variant: "destructive", title: "Error", description: "Could not load resident records." });
      } finally {
        setLoading(false);
      }
    };
    fetchResidentRecords();
  }, [toast]);
  
  const selectedResident = useMemo(() => {
    return allResidents.find(r => r.id === selectedResidentId) || null;
  }, [allResidents, selectedResidentId]);

  const handleSelectResident = (residentId: string) => {
    setSelectedResidentId(residentId);
  };

  const handleUpdateResident = (updatedResident: AuditRecord) => {
    setAllResidents(prev => prev.map(r => r.id === updatedResident.id ? updatedResident : r));
    toast({ title: "Resident Updated", description: `Record for ${updatedResident.name} has been saved.` });
  };
  
  const handleAddResident = (newResidentData: Omit<AuditRecord, 'id' | 'createdAt' | 'updatedAt' | 'category' | 'assignedRole'>) => {
    const newResident: AuditRecord = {
        id: `res_${Date.now()}`, // temp ID
        createdAt: new Date(),
        updatedAt: new Date(),
        category: "Resident Records Management",
        assignedRole: "Admin Assistant",
        ...newResidentData,
    };
    setAllResidents(prev => [newResident, ...prev]);
    setSelectedResidentId(newResident.id);
    toast({
        title: "Resident Added",
        description: `${newResident.name} has been added to the directory.`
    });
  };

  return (
    <div className="h-[calc(100vh-8rem)] w-full flex flex-col">
       <div className="flex-shrink-0 pb-4 flex justify-between items-center">
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Contact className="h-7 w-7 text-accent" />
                    Resident Directory
                </h1>
                <p className="text-muted-foreground">Select a resident to view their complete profile.</p>
            </div>
            <Button onClick={() => setIsAddResidentOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Resident
            </Button>
        </div>
      <ResizablePanelGroup direction="horizontal" className="flex-grow rounded-lg border bg-card">
        <ResizablePanel defaultSize={25} minSize={20} maxSize={30}>
          <ResidentList
            residents={allResidents}
            selectedResidentId={selectedResidentId}
            onSelectResident={handleSelectResident}
            loading={loading}
          />
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={75}>
          <ResidentProfile 
            resident={selectedResident}
            onUpdateResident={handleUpdateResident}
            loading={loading}
          />
        </ResizablePanel>
      </ResizablePanelGroup>
       <AddResidentDialog 
        isOpen={isAddResidentOpen}
        onClose={() => setIsAddResidentOpen(false)}
        onAddResident={handleAddResident}
      />
    </div>
  );
}
