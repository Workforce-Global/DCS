"use client";

import type { AuditRecord, EmergencyContact } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User, Phone, Mail, FileText, Upload } from 'lucide-react';

interface DocumentsContactsTabProps {
  resident: AuditRecord;
}

const ContactCard = ({ contact, title }: { contact?: EmergencyContact, title: string }) => {
    if (!contact) return null;
    return (
        <div className="p-4 border rounded-lg bg-muted/50">
            <h4 className="font-semibold text-sm mb-2">{title}</h4>
            <p className="flex items-center gap-2 text-sm"><User className="h-4 w-4" />{contact.name}</p>
            <p className="flex items-center gap-2 text-sm mt-1"><Phone className="h-4 w-4" />{contact.phone}</p>
            <p className="flex items-center gap-2 text-sm mt-1"><Mail className="h-4 w-4" />{contact.email}</p>
             <p className="text-xs text-muted-foreground mt-1">Relation: {contact.relation}</p>
        </div>
    )
};

const DocumentItem = ({ name, url }: { name: string, url?: string }) => (
     <div className="flex items-center justify-between p-2 border-b">
        <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{name}</span>
        </div>
        {url ? 
            <Button variant="link" size="sm" asChild><a href={url} target="_blank">View</a></Button> :
            <span className="text-xs text-muted-foreground">Not uploaded</span>
        }
    </div>
);


export function DocumentsContactsTab({ resident }: DocumentsContactsTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Emergency Contacts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            <ContactCard contact={resident.emergencyContacts?.[0]} title="Primary Contact" />
            <ContactCard contact={resident.emergencyContacts?.[1]} title="Secondary Contact" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Compliance Documents</CardTitle>
          <Button variant="outline" size="sm"><Upload className="mr-2 h-4 w-4" /> Upload</Button>
        </CardHeader>
        <CardContent className="space-y-2">
            <DocumentItem name="PASRR Documentation" url={resident.pasrrLink} />
            <DocumentItem name="MDS Assessment" url={resident.mdsLink} />
            <DocumentItem name="Consent Forms" url={resident.consentLink} />
        </CardContent>
      </Card>
    </div>
  );
}
