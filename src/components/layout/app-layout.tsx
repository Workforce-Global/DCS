
"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useState, useEffect, useMemo } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
  SidebarFooter,
  SidebarInset,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Shield as ShieldIcon, LogOut, UserCircle, Moon, Sun, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { Toaster } from '@/components/ui/toaster';
import { SidebarIcons } from '@/components/icons';
import { useAuth } from '@/context/auth-context';
import type { AppRole } from '@/types'; 

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface NavGroup {
  label: string;
  items: NavItem[];
  icon?: LucideIcon;
  defaultOpen?: boolean; 
}

const navGroups: NavGroup[] = [
  {
    label: 'Home',
    icon: SidebarIcons.Dashboard,
    defaultOpen: true,
    items: [
      { href: '/', label: 'Dashboard', icon: SidebarIcons.Dashboard },
    ],
  },
  {
    label: 'Checklist & Task Manager',
    icon: SidebarIcons.Checklists,
    defaultOpen: true,
    items: [
      { href: '/checklists', label: 'Daily/Weekly Checklists', icon: SidebarIcons.Checklists },
      { href: '/tasks', label: 'Task History & Reporting', icon: SidebarIcons.History },
    ],
  },
  {
    label: 'Resident Records',
    icon: SidebarIcons.Users,
    defaultOpen: true,
    items: [
      { href: '/resident-records/face-sheets', label: 'Resident Directory', icon: SidebarIcons.ProfilesFaceSheets },
    ],
  },
    {
    label: 'Medication Tracking',
    icon: SidebarIcons.MedicationECPGroup,
    defaultOpen: false,
    items: [
      { href: '/medication-clinical/mar-logs', label: 'MAR Logs', icon: SidebarIcons.MARLogs },
      { href: '/medication-clinical/prn-monitoring', label: 'PRN Monitoring', icon: SidebarIcons.PRNMonitoring },
      { href: '/medication-clinical/controlled-meds-log', label: 'Controlled Meds Log', icon: SidebarIcons.ControlledMedsLog },
      { href: '/medication-clinical/med-room-access-log', label: 'Med Room Access Log', icon: SidebarIcons.MedRoomAccessLog },
      { href: '/medication-clinical/audit-reports', label: 'Audit & Reports', icon: SidebarIcons.AuditReports },
    ],
  },
   {
    label: 'Facility Management',
    icon: SidebarIcons.FacilityManagement,
    defaultOpen: false,
    items: [
       { href: '/facility-management/environmental-logs', label: 'Environmental Logs', icon: SidebarIcons.EnvironmentalLogs },
       { href: '/facility-management/maintenance-requests', label: 'Maintenance Requests', icon: SidebarIcons.Wrench },
       { href: '/facility-management/inspection-logs', label: 'Inspection Logs', icon: SidebarIcons.InspectionLogs },
       { href: '/security-behavior/smoking-compliance', label: 'Smoking Supervision', icon: SidebarIcons.SmokingCompliance },
       { href: '/facility-management/reports', label: 'Facility Reports', icon: SidebarIcons.Reports },
    ],
  },
  {
    label: 'Resident Services',
    icon: SidebarIcons.ResidentServicesGroup,
    defaultOpen: false,
    items: [
      { href: '/resident-services/activities', label: 'Activities', icon: SidebarIcons.Activities },
      { href: '/resident-services/visitor-log', label: 'Visitor Log', icon: SidebarIcons.VisitorLog },
      { href: '/resident-services/meals-nutrition', label: 'Meals & Nutrition', icon: SidebarIcons.MealsNutrition },
      { href: '/resident-services/laundry-services', label: 'Laundry Services', icon: SidebarIcons.LaundryServices },
      { href: '/resident-services/supply-inventory', label: 'Supply Inventory', icon: SidebarIcons.SupplyInventory },
    ],
  },
  {
    label: 'Core Operations & Compliance',
    icon: SidebarIcons.RegulatoryOversightGroup,
    defaultOpen: false,
    items: [
      { href: '/core-operations/survey-readiness', label: 'Survey Packet', icon: SidebarIcons.SurveyReadiness },
      { href: '/core-operations/audit-tool', label: 'Audit Tool', icon: SidebarIcons.AuditTool },
      { href: '/facility-certs-installations/certifications', label: 'Certificates', icon: SidebarIcons.Certifications },
      { href: '/compliance-center/qapi-hub', label: 'QAPI Hub', icon: SidebarIcons.QapiHub },
      { href: '/compliance-center/audit-trail', label: 'Audit Trail', icon: SidebarIcons.AuditTrail },
    ],
  },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const [theme, setTheme] = React.useState<'light' | 'dark'>('light');
  const [mounted, setMounted] = React.useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  React.useEffect(() => {
    setMounted(true);
    const storedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (storedTheme) {
      setTheme(storedTheme);
      document.documentElement.classList.toggle('dark', storedTheme === 'dark');
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    let activeGroupLabel: string | null = null;
    for (const group of navGroups) {
      if (group.items.some(item => item.href === pathname || (item.href !== '/' && pathname.startsWith(item.href) && (pathname.charAt(item.href.length) === '/' || pathname.length === item.href.length)))) {
        activeGroupLabel = group.label;
        break;
      }
    }

    const initialOpenGroups: Record<string, boolean> = {};
    navGroups.forEach(group => {
      initialOpenGroups[group.label] = group.items.length === 1 || group.defaultOpen || (activeGroupLabel === group.label);
    });
    setOpenGroups(initialOpenGroups);

  }, [pathname, mounted]);


  const currentTopLevelLabel = React.useMemo(() => {
    if (!mounted) { 
      const defaultItem = navGroups.flatMap(g => g.items).find(item => item.href === '/');
      return defaultItem ? defaultItem.label : 'Dashboard';
    }
    for (const group of navGroups) {
      for (const item of group.items) {
        if (item.href === '/' && pathname === '/') {
            return item.label;
        }
        if (item.href !== '/' && pathname.startsWith(item.href) && (pathname.charAt(item.href.length) === '/' || pathname.length === item.href.length)) {
          return item.label;
        }
      }
    }
    const rootItem = navGroups.flatMap(g => g.items).find(item => item.href === '/');
    return rootItem ? rootItem.label : 'Dashboard';
  }, [pathname, mounted]);


  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const toggleGroup = (groupLabel: string) => {
    setOpenGroups(prev => ({ ...prev, [groupLabel]: !prev[groupLabel] }));
  };

  if (loading) {
     return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user && pathname !== '/login') {
    return null; // or a loading spinner, AuthProvider will handle the redirect
  }
  
  if (pathname === '/login') {
    return <>{children}</>;
  }


  if (!mounted) { 
    return null;
  }

  return (
    <SidebarProvider defaultOpen>
      <Sidebar>
        <SidebarHeader className="p-4">
          <Link href="/" className="flex items-center gap-2">
            <ShieldIcon className="h-8 w-8 text-accent" />
            <h1 className="text-xl font-semibold text-foreground">DCS</h1>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          {navGroups.map((group) => {
            const isStandalone = group.items.length === 1 && (group.items[0].href === '/' || group.items[0].label === 'Resident Directory');
            if (isStandalone) {
                const item = group.items[0];
                return (
                    <SidebarGroup key={group.label}>
                         <SidebarMenu>
                             <SidebarMenuItem>
                                 <Link href={item.href} passHref legacyBehavior>
                                    <SidebarMenuButton
                                        isActive={pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))}
                                        tooltip={item.label}
                                    >
                                        {item.icon && <item.icon className="h-5 w-5" />}
                                        <span>{item.label}</span>
                                    </SidebarMenuButton>
                                </Link>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroup>
                )
            }
            return (
                <SidebarGroup key={group.label}>
                <SidebarGroupLabel
                    onClick={() => toggleGroup(group.label)}
                    className="cursor-pointer flex items-center justify-between hover:bg-sidebar-accent/50 rounded-md"
                >
                    <div className="flex items-center">
                    {group.icon && <group.icon className="mr-2 h-4 w-4 inline-block" />}
                    {group.label}
                    </div>
                    {openGroups[group.label] ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </SidebarGroupLabel>
                {openGroups[group.label] && (
                    <SidebarGroupContent className="pl-2 border-l border-sidebar-border ml-2">
                    <SidebarMenu>
                        {group.items.map((item) => (
                        <SidebarMenuItem key={item.href}>
                            <Link href={item.href} passHref legacyBehavior>
                            <SidebarMenuButton
                                isActive={pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href) && (pathname.charAt(item.href.length) === '/' || pathname.length === item.href.length))}
                                tooltip={item.label}
                            >
                                {item.icon && <item.icon className="h-5 w-5" />}
                                <span>{item.label}</span>
                            </SidebarMenuButton>
                            </Link>
                        </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                    </SidebarGroupContent>
                )}
                </SidebarGroup>
            )
          })}
        </SidebarContent>
        <SidebarFooter className="p-4">
          <Button variant="ghost" onClick={toggleTheme} className="w-full justify-start gap-2">
            {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            <span>Toggle Theme</span>
          </Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="md:hidden" />
            <h2 className="text-lg font-semibold">
              {currentTopLevelLabel}
            </h2>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 rounded-full flex items-center gap-2 px-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={`https://i.pravatar.cc/150?u=${user?.name.replace(/\s/g, '')}`} alt={user?.name} />
                  <AvatarFallback>
                    <UserCircle className="h-6 w-6" />
                  </AvatarFallback>
                </Avatar>
                <div className="text-left hidden sm:block">
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-muted-foreground">{user?.role}</p>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem>Settings</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex-1 p-4 sm:p-6">
          {children}
        </main>
        <Toaster />
      </SidebarInset>
    </SidebarProvider>
  );
}

    
