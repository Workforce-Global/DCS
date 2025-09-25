"use client";

import React, { useMemo } from 'react';
import type { Task } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { History, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

interface RecentActivityCardProps {
  tasks: Task[];
}

export default function RecentActivityCard({ tasks }: RecentActivityCardProps) {

  const recentActivities = useMemo(() => {
    return tasks
      .flatMap(task => 
        task.activities.map(activity => ({ ...activity, taskName: task.name }))
      )
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 5);
  }, [tasks]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-6 w-6 text-accent" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        {recentActivities.length > 0 ? (
            recentActivities.map((activity, index) => (
            <div key={index} className="flex items-start gap-3">
              <div className="h-2 w-2 rounded-full bg-primary mt-1.5" />
              <div>
                <p className="text-sm font-medium">
                  {activity.user} - {activity.action}
                </p>
                <p className="text-xs text-muted-foreground">{activity.taskName}</p>
                <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}</p>
              </div>
            </div>
            ))
        ) : (
            <p className="text-sm text-muted-foreground text-center pt-8">No recent activity recorded.</p>
        )}
      </CardContent>
      <CardFooter>
        <Button asChild variant="outline" className="w-full">
          <Link href="/compliance-center/audit-trail">
            View Full Log <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
