
"use client";

import React from 'react';
import type { AuditRecord } from '@/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Building2 } from 'lucide-react';
import Link from 'next/link';

interface ResidentListProps {
  residents: AuditRecord[];
  loading: boolean;
}

export function ResidentList({ residents, loading }: ResidentListProps) {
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
      <div className="p-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {residents.length > 0 ? (
          residents.map(resident => (
            <Link
              key={resident.id}
              href={`/resident-records/face-sheets/${resident.id}`}
              className="block rounded-lg border bg-card text-card-foreground shadow-sm hover:bg-muted transition-colors"
            >
              <div className="flex items-center gap-4 p-4">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={resident.avatarUrl} alt={resident.name} />
                    <AvatarFallback>{resident.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-sm">{resident.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Room: {resident.roomNumber || 'N/A'}
                    </p>
                     <p className="text-xs text-muted-foreground">
                      Status: {resident.status}
                    </p>
                  </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="col-span-full text-center p-8 text-muted-foreground">
             <Building2 className="mx-auto h-10 w-10 mb-2"/>
            No residents found.
          </div>
        )}
      </div>
    </ScrollArea>
  );
}
