"use client";

import React, { useMemo } from 'react';
import type { Task } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { TrendingUp } from 'lucide-react';
import { format, subDays, startOfDay, eachDayOfInterval } from 'date-fns';

interface TrendsChartCardProps {
  tasks: Task[];
}

const chartConfig = {
  completed: {
    label: "Completed",
    color: "hsl(var(--chart-1))",
  },
  overdue: {
    label: "Overdue",
    color: "hsl(var(--chart-4))",
  },
} satisfies ChartConfig;

export default function TrendsChartCard({ tasks }: TrendsChartCardProps) {
  
  const chartData = useMemo(() => {
    const today = startOfDay(new Date());
    const sevenDaysAgo = subDays(today, 6);
    const dateInterval = eachDayOfInterval({ start: sevenDaysAgo, end: today });

    return dateInterval.map(date => {
      const formattedDate = format(date, 'MMM d');
      
      const tasksDueOnDay = tasks.filter(task => 
        task.endDate && startOfDay(new Date(task.endDate)).getTime() === date.getTime()
      );
      
      const completedOnDay = tasks.filter(task =>
        task.lastCompletedOn && startOfDay(new Date(task.lastCompletedOn)).getTime() === date.getTime() && (task.status === 'Resolved' || task.status === 'Complete')
      ).length;
      
      const overdueOnDay = tasks.filter(task =>
        task.endDate && startOfDay(new Date(task.endDate)).getTime() === date.getTime() && (task.status !== 'Resolved' && task.status !== 'Complete')
      ).length;

      return {
        date: formattedDate,
        completed: completedOnDay,
        overdue: overdueOnDay
      };
    });
  }, [tasks]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-accent" />
            Task Completion Trends
        </CardTitle>
        <CardDescription>Completed vs. Overdue Tasks - Last 7 Days</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <ResponsiveContainer width="100%" height="100%">
            <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
                <BarChart data={chartData} accessibilityLayer>
                    <CartesianGrid vertical={false} />
                    <XAxis
                    dataKey="date"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => value.slice(0, 6)}
                    />
                    <YAxis />
                    <RechartsTooltip 
                        cursor={{ fill: 'hsl(var(--muted))' }}
                        contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
                    />
                    <Bar dataKey="completed" fill="var(--color-completed)" radius={4} />
                    <Bar dataKey="overdue" fill="var(--color-overdue)" radius={4} />
                </BarChart>
            </ChartContainer>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
