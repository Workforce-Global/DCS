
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
import { CalendarIcon, Save, X, User, Phone, Mail } from 'lucide-react';
import { format } from 'date-fns';
import type { AuditRecord, AuditStatus } from '@/types';

const residentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  roomNumber: z.string().optional(),
  dob: z.date().optional().nullable(),
  admissionDate: z.date({ required_error: "Admission date is required." }),
  status: z.string().min(1, "Status is required."),
  gender: z.enum(['Male', 'Female', 'Other']).optional(),
  ethnicity: z.string().optional(),
  primaryLanguage: z.string().optional(),
  attendingPhysician: z.string().optional(),
  responsibleParty: z.string().optional(),
  allergies: z.string().optional(),
  dietaryNeeds: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactRelation: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  emergencyContactEmail: z.string().email().optional().or(z.literal('')),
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
      ethnicity: '',
      primaryLanguage: '',
      attendingPhysician: '',
      responsibleParty: '',
      allergies: '',
      dietaryNeeds: '',
      emergencyContactName: '',
      emergencyContactRelation: '',
      emergencyContactPhone: '',
      emergencyContactEmail: '',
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
      name: data.name,
      status: data.status as AuditStatus,
      roomNumber: data.roomNumber,
      dob: data.dob ? format(data.dob, 'yyyy-MM-dd') : undefined,
      admissionDate: format(data.admissionDate, 'yyyy-MM-dd'),
      gender: data.gender,
      ethnicity: data.ethnicity,
      primaryLanguage: data.primaryLanguage,
      attendingPhysician: data.attendingPhysician,
      responsibleParty: data.responsibleParty,
      allergies: data.allergies,
      dietaryNeeds: data.dietaryNeeds,
      emergencyContacts: (data.emergencyContactName && data.emergencyContactPhone) ? [{
        name: data.emergencyContactName,
        relation: data.emergencyContactRelation || '',
        phone: data.emergencyContactPhone,
        email: data.emergencyContactEmail || '',
      }] : [],
      residentCareFlags: [],
      lastCompletedDate: new Date(),
      avatarUrl: `https://i.pravatar.cc/150?u=${data.name.replace(/\s/g, '')}`,
    };
    onAddResident(newResident);
  };

  const relevantStatuses = ['Active', 'Pending Move-in', 'Admission Pending'];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add New Resident</DialogTitle>
          <DialogDescription>
            Fill in the details for the new resident. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <ScrollArea className="max-h-[65vh] p-1 pr-4">
            <div className="space-y-4 py-4">
              
              <div className="p-4 border rounded-lg">
                <h3 className="text-lg font-semibold mb-4">Core Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" {...register("name")} className="mt-1" />
                    {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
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
                  <div>
                      <Label htmlFor="dob">Date of Birth</Label>
                      <Controller name="dob" control={control} render={({ field }) => (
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
                  </div>
                   <div>
                    <Label htmlFor="admissionDate">Admission Date</Label>
                     <Controller name="admissionDate" control={control} render={({ field }) => (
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
                  <div>
                    <Label htmlFor="roomNumber">Room Number</Label>
                    <Input id="roomNumber" {...register("roomNumber")} className="mt-1" />
                  </div>
                   <div>
                    <Label htmlFor="gender">Gender</Label>
                    <Controller name="gender" control={control} render={({ field }) => (
                            <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger id="gender" className="mt-1"><SelectValue placeholder="Select gender" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Male">Male</SelectItem>
                                    <SelectItem value="Female">Female</SelectItem>
                                    <SelectItem value="Other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        )}
                    />
                  </div>
                </div>
              </div>

               <div className="p-4 border rounded-lg">
                <h3 className="text-lg font-semibold mb-4">Additional Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><Label htmlFor="ethnicity">Ethnicity</Label><Input id="ethnicity" {...register("ethnicity")} className="mt-1" /></div>
                  <div><Label htmlFor="primaryLanguage">Primary Language</Label><Input id="primaryLanguage" {...register("primaryLanguage")} className="mt-1" /></div>
                  <div><Label htmlFor="attendingPhysician">Attending Physician</Label><Input id="attendingPhysician" {...register("attendingPhysician")} className="mt-1" /></div>
                  <div><Label htmlFor="responsibleParty">Responsible Party</Label><Input id="responsibleParty" {...register("responsibleParty")} className="mt-1" /></div>
                  <div className="md:col-span-2"><Label htmlFor="allergies">Allergies</Label><Input id="allergies" {...register("allergies")} className="mt-1" /></div>
                  <div className="md:col-span-2"><Label htmlFor="dietaryNeeds">Dietary Needs</Label><Input id="dietaryNeeds" {...register("dietaryNeeds")} className="mt-1" /></div>
                </div>
               </div>

                <div className="p-4 border rounded-lg">
                    <h3 className="text-lg font-semibold mb-4">Emergency Contact</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div>
                            <Label htmlFor="emergencyContactName"><User className="inline h-4 w-4 mr-1"/>Name</Label>
                            <Input id="emergencyContactName" {...register("emergencyContactName")} className="mt-1" />
                         </div>
                         <div>
                            <Label htmlFor="emergencyContactRelation">Relation</Label>
                            <Input id="emergencyContactRelation" {...register("emergencyContactRelation")} className="mt-1" />
                         </div>
                         <div>
                            <Label htmlFor="emergencyContactPhone"><Phone className="inline h-4 w-4 mr-1"/>Phone</Label>
                            <Input id="emergencyContactPhone" {...register("emergencyContactPhone")} className="mt-1" />
                         </div>
                         <div>
                            <Label htmlFor="emergencyContactEmail"><Mail className="inline h-4 w-4 mr-1"/>Email</Label>
                            <Input id="emergencyContactEmail" type="email" {...register("emergencyContactEmail")} className="mt-1" />
                            {errors.emergencyContactEmail && <p className="text-sm text-destructive mt-1">{errors.emergencyContactEmail.message}</p>}
                         </div>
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
