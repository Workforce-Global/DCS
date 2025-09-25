
"use client";

import React from 'react';
import ChecklistTable from '@/components/checklists/checklist-table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ListTodo } from 'lucide-react';

export default function ChecklistsPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ListTodo className="h-6 w-6 text-accent" />
            Automated Task Checklists
          </CardTitle>
          <CardDescription>
            View and manage checklist items generated from recurring tasks. This is the operational heart of your daily compliance workflow.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChecklistTable />
        </CardContent>
      </Card>
    </div>
  );
}
