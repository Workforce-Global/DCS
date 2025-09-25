
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { MedicationAdministrationRecord, MARStatus } from '@/types';
import { PlusCircle, Search, Filter, FileDown, Activity, RefreshCw, AlertCircle, Edit3, Paperclip } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { allMockStaffNames } from '@/lib/mock-data';
import { parseISO, format } from 'date-fns';

const marStatuses: MARStatus[] = ['Due', 'Given', 'Missed', 'Late', 'Held', 'Refused'];

const getStatusBadgeVariant = (status: MARStatus): "default" | "secondary" | "destructive" | "outline" => {
  switch (status) {
    case 'Given': return 'default';
    case 'Late': return 'secondary';
    case 'Missed':
    case 'Refused':
    case 'Held': return 'destructive';
    case 'Due':
    default: return 'outline';
  }
};


export default function MARLogsPage() {
  const [marRecords, setMarRecords] = useState<MedicationAdministrationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<{
    status: MARStatus | 'all';
    residentName: string | 'all';
    administeredBy: string | 'all';
  }>({ status: 'all', residentName: 'all', administeredBy: 'all' });


  useEffect(() => {
    const fetchMarRecords = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/mar-logs');
        if (!response.ok) {
          throw new Error(`Failed to fetch MAR records: ${response.statusText}`);
        }
        const data: any[] = await response.json();
        const processedData: MedicationAdministrationRecord[] = data.map(item => ({
          ...item,
          scheduledTime: parseISO(item.scheduledTime),
          timeAdministered: item.timeAdministered ? parseISO(item.timeAdministered) : null,
          createdAt: parseISO(item.createdAt),
          updatedAt: parseISO(item.updatedAt),
        }));
        setMarRecords(processedData);
      } catch (err: any) {
        console.error("Error fetching MAR records:", err);
        setError("Could not load MAR records. Please try again later.");
        toast({ variant: "destructive", title: "Error", description: "Could not load MAR records." });
      } finally {
        setLoading(false);
      }
    };
    fetchMarRecords();
  }, [toast]);
  
  const residentNames = useMemo(() => {
    const names = marRecords.map(r => r.residentName);
    return ['all', ...Array.from(new Set(names))];
  }, [marRecords]);
  
  const qmapNames = useMemo(() => {
    const names = marRecords.map(r => r.administeredBy).filter(Boolean);
    return ['all', ...Array.from(new Set(names as string[]))];
  }, [marRecords]);


  const handleFilterChange = (filterName: keyof typeof filters, value: string) => {
    setFilters(prev => ({ ...prev, [filterName]: value }));
  };

  const filteredMarRecords = useMemo(() => {
    return marRecords.filter(record => {
      const searchMatch = !searchTerm || 
        record.residentName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        record.medicationName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const statusMatch = filters.status === 'all' || record.status === filters.status;
      const residentMatch = filters.residentName === 'all' || record.residentName === filters.residentName;
      const adminMatch = filters.administeredBy === 'all' || record.administeredBy === filters.administeredBy;

      return searchMatch && statusMatch && residentMatch && adminMatch;
    });
  }, [marRecords, searchTerm, filters]);


  const handleExportData = () => {
    if (filteredMarRecords.length === 0) {
      toast({ title: "No Data to Export", description: "Please refine your filters or add data." });
      return;
    }
    const headers = ["ID", "Resident", "Room", "Medication", "Dose", "Route", "Scheduled Time", "Actual Time", "Status", "Administered By", "Notes"];
    const rows = filteredMarRecords.map(record => [
      record.id,
      record.residentName,
      record.roomNumber,
      record.medicationName,
      record.dose,
      record.route,
      record.scheduledTime.toLocaleString(),
      record.timeAdministered ? record.timeAdministered.toLocaleString() : 'N/A',
      record.status,
      record.administeredBy || 'N/A',
      record.notes || '',
    ].map(field => `"${String(field).replace(/"/g, '""')}"`).join(','));

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "mar_logs_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: "Export Successful", description: "MAR logs data exported as CSV." });
  };


  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-6 w-6 text-accent" /> 
            Medication Administration Records (MAR)
          </CardTitle>
          <CardDescription>
            Log and track all scheduled medication administrations for the current shift.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 p-4 bg-muted/30 rounded-lg shadow space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
              <div className="relative md:col-span-2 xl:col-span-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search resident or medication..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={filters.residentName} onValueChange={(value) => handleFilterChange('residentName', value)}>
                <SelectTrigger>
                  <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
                  <SelectValue placeholder="Filter by Resident" />
                </SelectTrigger>
                <SelectContent>
                  <ScrollArea className="h-48">
                    {residentNames.map(name => <SelectItem key={name} value={name}>{name === 'all' ? 'All Residents' : name}</SelectItem>)}
                  </ScrollArea>
                </SelectContent>
              </Select>
              <Select value={String(filters.status)} onValueChange={(value) => handleFilterChange('status', value as MARStatus | 'all')}>
                <SelectTrigger>
                  <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
                  <SelectValue placeholder="Filter by Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {marStatuses.map(stat => <SelectItem key={stat} value={stat}>{stat}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={String(filters.administeredBy)} onValueChange={(value) => handleFilterChange('administeredBy', value)}>
                <SelectTrigger>
                  <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
                  <SelectValue placeholder="Filter by QMAP" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All QMAPs</SelectItem>
                  {qmapNames.map(name => <SelectItem key={name} value={name}>{name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
                <Button onClick={() => {toast({title: "Coming Soon", description: "Manual MAR entry form will be implemented here."})}}>
                    <PlusCircle className="mr-2 h-5 w-5" /> Add Manual MAR Entry
                </Button>
                 <Button onClick={handleExportData} variant="outline">
                    <FileDown className="mr-2 h-5 w-5" /> Export Data
                </Button>
            </div>
          </div>
          
           {loading && <div className="flex justify-center items-center h-64"><RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" /> <span className="ml-3 text-lg">Loading MAR...</span></div>}
           {error && <div className="text-destructive p-6 border border-destructive bg-destructive/10 rounded-md flex items-center text-lg"><AlertCircle className="h-6 w-6 mr-3"/> {error}</div>}
           {!loading && !error && (
             <ScrollArea className="h-[600px] rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Resident</TableHead>
                    <TableHead>Medication</TableHead>
                    <TableHead>Scheduled</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Administered By</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMarRecords.map(record => (
                    <TableRow key={record.id}>
                      <TableCell>
                        <div className="font-medium">{record.residentName}</div>
                        <div className="text-xs text-muted-foreground">Room {record.roomNumber}</div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{record.medicationName}</div>
                        <div className="text-xs text-muted-foreground">{record.dose} / {record.route}</div>
                      </TableCell>
                      <TableCell>{format(new Date(record.scheduledTime), 'p')}</TableCell>
                      <TableCell><Badge variant={getStatusBadgeVariant(record.status)}>{record.status}</Badge></TableCell>
                      <TableCell>
                        <div>{record.administeredBy || 'N/A'}</div>
                        {record.timeAdministered && <div className="text-xs text-muted-foreground">at {format(new Date(record.timeAdministered), 'p')}</div>}
                        </TableCell>
                      <TableCell className="max-w-xs truncate">{record.notes || 'N/A'}</TableCell>
                      <TableCell className="text-right space-x-1">
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => toast({title: "Coming Soon", description:"Detailed resident MAR log will open here."})}>
                          <Edit3 className="h-4 w-4" />
                        </Button>
                         <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => toast({title: "Coming Soon", description:"Evidence attachment form will open here."})}>
                          <Paperclip className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
           )}
        </CardContent>
      </Card>
    </div>
  );
}
