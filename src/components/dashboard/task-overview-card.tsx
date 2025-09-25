"use client";

import React, { useMemo } from 'react';
import type { Task } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { isToday, startOfDay, isBefore } from 'date-fns';
import { ListChecks, AlertTriangle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface TaskOverviewCardProps {
  tasks: Task[];
}

export default function TaskOverviewCard({ tasks }: TaskOverviewCardProps) {
  const today = startOfDay(new Date());

  const todaysTasks = useMemo(() => 
    tasks.filter(task => task.endDate && isToday(startOfDay(new Date(task.endDate)))),
    [tasks]
  );
  
  const overdueTasks = useMemo(() => 
    tasks.filter(task => 
      (task.status === 'Pending' || task.status === 'Flagged') && 
      task.endDate && 
      isBefore(startOfDay(new Date(task.endDate)), today)
    ),
    [tasks, today]
  );

  const todaysCompletedCount = useMemo(() => 
    todaysTasks.filter(t => t.status === 'Resolved' || t.status === 'Complete').length,
    [todaysTasks]
  );

  const completionPercentage = todaysTasks.length > 0
    ? Math.round((todaysCompletedCount / todaysTasks.length) * 100)
    : 100;
  
  const getProgressColorClass = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-500';
    if (percentage >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <ListChecks className="h-6 w-6 text-accent" />
            Task Overview
          </span>
          <span className={`text-2xl font-bold ${getProgressColorClass(completionPercentage).replace('bg-','text-')}`}>{completionPercentage}%</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between items-center mb-1 text-sm">
            <p>Tasks Due Today</p>
            <p className="font-semibold">{todaysCompletedCount} / {todaysTasks.length}</p>
          </div>
          <Progress value={completionPercentage} className="h-2" indicatorClassName={getProgressColorClass(completionPercentage)} />
        </div>
        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
            <div className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                <span className="font-semibold">Overdue Tasks</span>
            </div>
            <span className="text-xl font-bold text-destructive">{overdueTasks.length}</span>
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <Link href="/checklists">
            Go to Task Checklist <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
