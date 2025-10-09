
"use client";

import React, 'useState', useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { AuditRecord } from '@/types';
import { useToast } from "@/hooks/use-toast";
import { parseISO, format } from 'date-fns';

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { ResidentProfile } from '@/components/resident/resident-profile';
import { AddResidentDialog } from '@/components/resident/add-resident-dialog';

export default function ResidentProfilePage() {
  const [resident, setResident] = useState<AuditRecord | null>(null);
  const [isAddResidentOpen, setIsAddResidentOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  
  const residentId = params.id as string;
  const isNew = residentId === 'new';

  useEffect(() => {
    if (isNew) {
      setIsAddResidentOpen(true);
      setLoading(false);
    } else {
      const fetchResident = async () => {
        setLoading(true);
        try {
          const response = await fetch('/api/face-sheets');
          if (!response.ok) throw new Error('Failed to fetch residents');
          const data: any[] = await response.json();
          const foundResident = data.find(r => r.id === residentId);

          if (foundResident) {
             const processedResident: AuditRecord = {
              ...foundResident,
              lastCompletedDate: foundResident.lastCompletedDate ? parseISO(foundResident.lastCompletedDate) : null,
              createdAt: parseISO(foundResident.createdAt),
              updatedAt: parseISO(foundResident.updatedAt),
            };
            setResident(processedResident);
          } else {
            toast({ variant: 'destructive', title: 'Error', description: 'Resident not found.' });
            router.push('/resident-records/face-sheets');
          }
        } catch (err) {
          toast({ variant: 'destructive', title: 'Error', description: 'Could not load resident data.' });
        } finally {
          setLoading(false);
        }
      };
      fetchResident();
    }
  }, [residentId, router, toast, isNew]);

  const handleUpdateResident = (updatedResident: AuditRecord) => {
    // This would be an API call in a real app
    setResident(updatedResident);
    toast({ title: "Resident Updated", description: `Record for ${updatedResident.name} has been saved.` });
  };
  
  const handleAddResident = async (newResidentData: Omit<AuditRecord, 'id' | 'createdAt' | 'updatedAt' | 'category' | 'assignedRole'>) => {
    const newResidentId = `res_${Date.now()}`;
    const newResident: AuditRecord = {
        id: newResidentId,
        createdAt: new Date(),
        updatedAt: new Date(),
        category: "Resident Records Management",
        assignedRole: "Admin Assistant",
        ...newResidentData,
    };
    
    try {
        const response = await fetch('/api/face-sheets', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newResident),
        });

        if (!response.ok) {
            throw new Error('Failed to save resident.');
        }
        
        const result = await response.json();
        console.log(result.message);

        toast({
            title: "Resident Added",
            description: `${newResident.name} has been added to the directory (simulated save).`
        });
        
        setIsAddResidentOpen(false);
        // Navigate to the new resident's page. In a real app, you'd refetch the list.
        // For this simulation, we navigate to a URL, but the new resident won't be in the list on refresh.
        router.push(`/resident-records/face-sheets`);
    } catch (error) {
         toast({
            variant: "destructive",
            title: "Error",
            description: "Could not save the new resident."
        });
    }
  };

  const handleDialogClose = () => {
      setIsAddResidentOpen(false);
      if (isNew) {
          router.back();
      }
  }

  if (isNew) {
      return (
          <AddResidentDialog
            isOpen={isAddResidentOpen}
            onClose={handleDialogClose}
            onAddResident={handleAddResident}
          />
      );
  }

  return (
    <div className="h-[calc(100vh-8rem)] w-full">
        <ResidentProfile 
            resident={resident}
            onUpdateResident={handleUpdateResident}
            loading={loading}
          />
    </div>
  );
}
