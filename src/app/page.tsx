
"use client";

import React, { useState, useEffect } from 'react';
import type { Task, FacilityCertification, AuditRecord } from '@/types';
import { useToast } from "@/hooks/use-toast";
import { parseISO } from 'date-fns';
import { useAuth } from '@/context/auth-context';

import { Skeleton } from '@/components/ui/skeleton';
import TaskOverviewCard from '@/components/dashboard/task-overview-card';
import MedicationOverviewCard from '@/components/dashboard/medication-overview-card';
import ComplianceAlertsCard from '@/components/dashboard/compliance-alerts-card';
import ResidentAlertsCard from '@/components/dashboard/resident-alerts-card';
import FacilityOverviewCard from '@/components/dashboard/facility-overview-card';
import RecentActivityCard from '@/components/dashboard/recent-activity-card';
import TrendsChartCard from '@/components/dashboard/trends-chart-card';
import WelcomeBanner from '@/components/dashboard/welcome-banner';


export default function DashboardPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [certifications, setCertifications] = useState<FacilityCertification[]>([]);
  const [residents, setResidents] = useState<AuditRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [tasksResponse, certsResponse, residentsResponse] = await Promise.all([
          fetch('/api/tasks'),
          fetch('/api/facility-certifications'),
          fetch('/api/face-sheets'),
        ]);

        if (!tasksResponse.ok) {
          const errorText = await tasksResponse.text();
          console.error("Failed to fetch tasks:", errorText);
          throw new Error(`Failed to fetch tasks: ${tasksResponse.statusText} - ${errorText}`);
        }
        if (!certsResponse.ok) {
          const errorText = await certsResponse.text();
          console.error("Failed to fetch certifications:", errorText);
          throw new Error(`Failed to fetch certifications: ${certsResponse.statusText} - ${errorText}`);
        }
        if (!residentsResponse.ok) {
          const errorText = await residentsResponse.text();
          console.error("Failed to fetch residents:", errorText);
          throw new Error(`Failed to fetch residents: ${residentsResponse.statusText} - ${errorText}`);
        }

        const tasksData: any[] = await tasksResponse.json();
        const certsData: any[] = await certsResponse.json();
        const residentsData: any[] = await residentsResponse.json();
        
        const processDate = (date: any) => (date ? parseISO(date) : null);
        
        const processedTasks: Task[] = tasksData.map(item => ({
          ...item,
          startDate: processDate(item.startDate),
          endDate: processDate(item.endDate),
          lastCompletedOn: processDate(item.lastCompletedOn),
          activities: item.activities?.map((act: any) => ({ ...act, timestamp: processDate(act.timestamp) })) || [],
        }));
        
        const processedCerts: FacilityCertification[] = certsData.map(item => ({
            ...item,
            issueDate: processDate(item.issueDate),
            expirationDate: processDate(item.expirationDate),
            createdAt: processDate(item.createdAt),
            updatedAt: processDate(item.updatedAt),
        }));
        
        const processedResidents: AuditRecord[] = residentsData.map(item => ({
            ...item,
            lastCompletedDate: processDate(item.lastCompletedDate),
            createdAt: processDate(item.createdAt),
            updatedAt: processDate(item.updatedAt),
        }));

        setTasks(processedTasks);
        setCertifications(processedCerts);
        setResidents(processedResidents);

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        toast({
          variant: "destructive",
          title: "Error Loading Dashboard",
          description: error instanceof Error ? error.message : "Could not load all dashboard data.",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [toast]);

  if (loading || !user) {
    return (
       <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
           <Skeleton className="h-80 w-full" />
           <Skeleton className="h-80 w-full" />
        </div>
      </div>
    )
  }

  const userRole = user.role;

  return (
    <div className="space-y-6">
      <WelcomeBanner />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <TaskOverviewCard tasks={tasks} />
        
        { (userRole === 'Director (Owner)' || userRole === 'QMAP Supervisor' || userRole === 'Wellness Nurse') && <MedicationOverviewCard tasks={tasks} /> }

        { (userRole === 'Director (Owner)' || userRole === 'Administrator Designee') && <ComplianceAlertsCard certifications={certifications} /> }

        <ResidentAlertsCard residents={residents} />

        { (userRole === 'Director (Owner)' || userRole === 'Administrator Designee' || userRole === 'Maintenance') && <FacilityOverviewCard /> }
      </div>
      
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
            <TrendsChartCard tasks={tasks} />
        </div>
        <div className="lg:col-span-2">
             { (userRole === 'Director (Owner)' || userRole === 'Administrator Designee') && <RecentActivityCard tasks={tasks} /> }
        </div>
      </div>

    </div>
  );
}
