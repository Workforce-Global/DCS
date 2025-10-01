"use client";

import Image from 'next/image';
import { useAuth } from '@/context/auth-context';

export default function WelcomeBanner() {
  const { user } = useAuth();
  return (
    <div className="bg-card text-card-foreground p-6 rounded-lg shadow-md">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div className="mb-4 md:mb-0 md:mr-6">
          <h1 className="text-2xl font-bold mb-2 text-primary">Decatur West Personal Care</h1>
          {user ? (
            <p className="mb-4 text-lg">Welcome, <span className="font-semibold text-accent">{user.name}</span> ({user.role})</p>
          ) : (
            <p className="mb-4 text-lg">Assisted Living Residence: <span className="font-semibold text-accent">Workflow Dashboard</span></p>
          )}
        </div>
        <div className="flex items-center shrink-0">
          <Image 
            src="https://placehold.co/100x100.png?text=DWPC&font=roboto" 
            alt="Decatur West Personal Care Logo" 
            width={100}
            height={100}
            className="rounded" 
            data-ai-hint="shield cross"
          />
        </div>
      </div>
    </div>
  );
}
