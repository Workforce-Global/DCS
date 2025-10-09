
"use client";

import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CalendarIcon, Save, X } from 'lucide-react';
import { format } from 'date-fns';
import type { AuditRecord, AuditStatus } from '@/types';

const residentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  roomNumber: z.string().optional(),
  dob: z.date().optional().nullable(),
  admissionDate: z.date({ required_error: "Admission date is required." }),
  status: z.string().min(1, "Status is required."),
  gender: z.enum(['Male', 'Female', 'Other']).optional(),
  attendingPhysician: z.string().optional(),
});

type ResidentFormData = z.infer<typeof residentSchema>;

interface AddResidentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAddResident: (newResident: Omit<AuditRecord, 'id' | 'createdAt' | 'updatedAt' | 'category' | 'assignedRole'>) => void;
}

export function AddResidentDialog({ isOpen, onClose, onAddResident }: AddResidentDialogProps) {
  const { control, register, handleSubmit, reset, formState: { errors } } = useForm<ResidentFormData>({
    resolver: zodResolver(residentSchema),
    defaultValues: {
      name: '',
      roomNumber: '',
      dob: null,
      admissionDate: new Date(),
      status: 'Active',
      gender: undefined,
      attendingPhysician: '',
    },
  });

  React.useEffect(() => {
    if (!isOpen) {
      reset();
    } else {
        reset({
          name: '',
          roomNumber: '',
          dob: null,
          admissionDate: new Date(),
          status: 'Active',
        });
    }
  }, [isOpen, reset]);

  const onSubmit = (data: ResidentFormData) => {
    const newResident: Omit<AuditRecord, 'id' | 'createdAt' | 'updatedAt' | 'category' | 'assignedRole'> = {
      ...data,
      status: data.status as AuditStatus,
      dob: data.dob ? format(data.dob, 'yyyy-MM-dd') : undefined,
      admissionDate: format(data.admissionDate, 'yyyy-MM-dd'),
      residentCareFlags: [],
      emergencyContacts: [],
      lastCompletedDate: new Date(),
      avatarUrl: `https://i.pravatar.cc/150?u=${data.name.replace(/\s/g, '')}`,
    };
    onAddResident(newResident);
  };

  const relevantStatuses = ['Active', 'Pending Move-in', 'Admission Pending'];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add New Resident</DialogTitle>
          <DialogDescription>
            Fill in the details for the new resident. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <ScrollArea className="max-h-[60vh] p-1 pr-4">
            <div className="grid gap-4 py-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" {...register("name")} className="mt-1" />
                {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="roomNumber">Room Number</Label>
                    <Input id="roomNumber" {...register("roomNumber")} className="mt-1" />
                    {errors.roomNumber && <p className="text-sm text-destructive mt-1">{errors.roomNumber.message}</p>}
                </div>
                 <div>
                    <Label htmlFor="status">Status</Label>
                    <Controller
                        name="status"
                        control={control}
                        render={({ field }) => (
                            <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger id="status" className="mt-1">
                                <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                                {relevantStatuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                            </SelectContent>
                            </Select>
                        )}
                    />
                    {errors.status && <p className="text-sm text-destructive mt-1">{errors.status.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="dob">Date of Birth</Label>
                    <Controller
                        name="dob"
                        control={control}
                        render={({ field }) => (
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant={"outline"} className="w-full justify-start text-left font-normal mt-1">
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar mode="single" selected={field.value || undefined} onSelect={field.onChange} captionLayout="dropdown-buttons" fromYear={1920} toYear={new Date().getFullYear()} initialFocus />
                                </PopoverContent>
                            </Popover>
                        )}
                    />
                     {errors.dob && <p className="text-sm text-destructive mt-1">{errors.dob.message}</p>}
                </div>
                <div>
                    <Label htmlFor="admissionDate">Admission Date</Label>
                     <Controller
                        name="admissionDate"
                        control={control}
                        render={({ field }) => (
                             <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant={"outline"} className="w-full justify-start text-left font-normal mt-1">
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                </PopoverContent>
                            </Popover>
                        )}
                    />
                    {errors.admissionDate && <p className="text-sm text-destructive mt-1">{errors.admissionDate.message}</p>}
                </div>
              </div>

            </div>
          </ScrollArea>
          <DialogFooter className="border-t pt-4 mt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              <X className="mr-2 h-4 w-4" /> Cancel
            </Button>
            <Button type="submit">
              <Save className="mr-2 h-4 w-4" /> Save Resident
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
