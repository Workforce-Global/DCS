"use client";

import React from 'react';
import type { AuditRecord } from '@/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Building2 } from 'lucide-react';

interface ResidentListProps {
  residents: AuditRecord[];
  selectedResidentId: string | null;
  onSelectResident: (id: string) => void;
  loading: boolean;
}

export function ResidentList({ residents, selectedResidentId, onSelectResident, loading }: ResidentListProps) {
  if (loading) {
    return (
      <div className="p-2 space-y-2">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-2">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-2">
        {residents.length > 0 ? (
          residents.map(resident => (
            <button
              key={resident.id}
              onClick={() => onSelectResident(resident.id)}
              className={cn(
                "w-full text-left p-2 rounded-md transition-colors flex items-center gap-3",
                selectedResidentId === resident.id
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted"
              )}
            >
              <Avatar className="h-10 w-10">
                <AvatarImage src={resident.avatarUrl} alt={resident.name} />
                <AvatarFallback>{resident.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-sm">{resident.name}</p>
                <p className={cn(
                    "text-xs",
                    selectedResidentId === resident.id ? "text-primary-foreground/80" : "text-muted-foreground"
                )}>
                  Room: {resident.roomNumber || 'N/A'}
                </p>
              </div>
            </button>
          ))
        ) : (
          <div className="text-center p-8 text-muted-foreground">
             <Building2 className="mx-auto h-10 w-10 mb-2"/>
            No residents found.
          </div>
        )}
      </div>
    </ScrollArea>
  );
}
