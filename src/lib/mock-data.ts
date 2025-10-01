

import type { Task, TaskCategory, TaskFrequency, ResolutionStatus, AppRole, AuditToolCategory, AuditRecord, AuditStatus, StaffTrainingRecord, TrainingType, TrainingStatus, RecurrenceConfig, FacilityCertification, CertificationStatus, FacilityInstallation, InstallationStatus, InstallationFrequency, ResidentCareFlag, ChecklistItem, RecurringTask as RecurringTaskSeed, StaffResponsibilityMatrixEntry, EmergencyContact, MedicationAdministrationRecord, MARStatus } from '@/types';
import { addDays, startOfDay, getDay, getDate, subDays, subMonths, addMonths, endOfMonth, subYears, isValid, parseISO, addYears, setHours, setMinutes } from 'date-fns';
import mockData from './mock-data.json';

const {
  allTaskCategories: importedTaskCategories,
  allTaskFrequencies: importedTaskFrequencies,
  allResolutionStatuses: importedResolutionStatuses,
  allAppRoles: importedAppRoles,
  staffNamesByRole: importedStaffNamesByRole,
  complianceChapterTagsPool: importedComplianceChapterTagsPool,
  allCareFlags: importedAllCareFlags,
  specificTasksSeed: importedSpecificTasksSeed,
  residentNamesForFaceSheets: importedResidentNamesForFaceSheets,
  allAuditCategories: importedAuditCategories,
  allAuditStatuses: importedAuditStatuses,
  allTrainingTypes: importedAllTrainingTypes,
  allTrainingStatuses: importedAllTrainingStatuses,
  amenities: importedAmenities,
  medications: importedMedications
} = mockData;

export const allTaskCategories: TaskCategory[] = importedTaskCategories as TaskCategory[];
export const allTaskFrequencies: TaskFrequency[] = importedTaskFrequencies as TaskFrequency[];
export const allResolutionStatuses: ResolutionStatus[] = importedResolutionStatuses as ResolutionStatus[];
export const allAppRoles: AppRole[] = importedAppRoles as AppRole[];
const staffNamesByRole: Record<AppRole, string[]> = importedStaffNamesByRole as Record<AppRole, string[]>;
const complianceChapterTagsPool: (string | null)[] = importedComplianceChapterTagsPool;
export const allCareFlags: ResidentCareFlag[] = importedAllCareFlags as ResidentCareFlag[];
const specificTasksSeed: SeedTask[] = importedSpecificTasksSeed as SeedTask[];
const residentNamesForFaceSheets: string[] = importedResidentNamesForFaceSheets;
export const allAuditCategories: AuditToolCategory[] = importedAuditCategories as AuditToolCategory[];
export const allAuditStatuses: AuditStatus[] = importedAuditStatuses as AuditStatus[];
export const allTrainingTypes: TrainingType[] = importedAllTrainingTypes as TrainingType[];
export const allTrainingStatuses: TrainingStatus[] = importedAllTrainingStatuses as TrainingStatus[];
export const amenities: string[] = importedAmenities;
const medications: { name: string; dosage: string; route: string; brand: string }[] = importedMedications;

const getRandomElement = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const getRandomDate = (start: Date, end: Date): Date => {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date;
};

export const allMockStaffNames: string[] = Array.from(new Set(Object.values(staffNamesByRole).flat()));

const getRandomCareFlags = (): ResidentCareFlag[] => {
  const flags: ResidentCareFlag[] = [];
  if (Math.random() < 0.2) flags.push('wheelchair');
  else if (Math.random() < 0.2) flags.push('walker');

  if (Math.random() < 0.15) flags.push('controlled_meds');
  if (Math.random() < 0.3) flags.push('hypertension');
  if (Math.random() < 0.25) flags.push('diabetes');
  if (Math.random() < 0.2) flags.push('dementia');

  const fallRiskRoll = Math.random();
  if (fallRiskRoll < 0.1) flags.push('fall_risk_high');
  else if (fallRiskRoll < 0.25) flags.push('fall_risk_medium');
  else flags.push('fall_risk_low');

  if (Math.random() < 0.1) flags.push('elopement_risk_yes');
  else flags.push('elopement_risk_no');

  return Array.from(new Set(flags));
};


interface SeedTask {
  name: string;
  category: TaskCategory;
  responsibleRole: AppRole | AppRole[];
  frequency: TaskFrequency;
  deliverables: string;
  validator?: AppRole | null;
  complianceChapterTag?: string | null;
}

export const mockTasks: Task[] = specificTasksSeed.map((seed, i) => {
  const instanceStartDate = getRandomDate(new Date(2024, 9, 1), new Date(2025, 4, 13)); 
  const patternStartDate = new Date(instanceStartDate.getFullYear(), instanceStartDate.getMonth(), 1);

  const freqCycleDaysMap: Record<TaskFrequency, number> = {
    'Daily': 1, 'Weekly': 7, 'Monthly': 30, 'Quarterly': 90,
    'Mid Yearly': 182, 'Annually': 365, 'Bi-annually': 730, 'As Needed': 0
  };
  const cycleDays = freqCycleDaysMap[seed.frequency] || 0;
  let instanceEndDate: Date | null = cycleDays > 0 ? addDays(startOfDay(instanceStartDate), cycleDays -1) : (seed.frequency === 'As Needed' ? addDays(startOfDay(instanceStartDate), Math.floor(Math.random() * 7) + 1) : null);

  const status = getRandomElement(allResolutionStatuses);
  let assignedStaffMember: string;
  let assignedStaffMemberId: string = `staff_user_${(i % 9) + 1}`; 

  if (Array.isArray(seed.responsibleRole)) {
    const role1 = seed.responsibleRole[0];
    assignedStaffMember = getRandomElement(staffNamesByRole[role1] || allMockStaffNames);
  } else {
    assignedStaffMember = getRandomElement(staffNamesByRole[seed.responsibleRole] || allMockStaffNames);
  }
  
  const internalRoles = ['Director (Owner)', 'Assistant Director', 'Administrator Designee', 'Admin Assistant', 'Caregiver', 'Wellness Nurse', 'Housekeeping Supervisor', 'QMAP Supervisor'];
  const isInternal = Array.isArray(seed.responsibleRole) ? seed.responsibleRole.some(r => internalRoles.includes(r as AppRole)) : internalRoles.includes(seed.responsibleRole as AppRole);
  if (isInternal) {
      assignedStaffMemberId = `staff_user_${(i % allMockStaffNames.filter(name => !name.includes("External") && !name.includes("Consultant") && !name.includes("Contractor")).length) + 1}`;
  } else {
      assignedStaffMemberId = `ext_user_${i+1}`; 
  }


  let lastCompletedOn: Date | null = null;
  let completedBy: string | null = null;
  if (status === 'Resolved' || status === 'Complete') {
    lastCompletedOn = cycleDays > 0 ? getRandomDate(addDays(instanceStartDate, -cycleDays), instanceStartDate) : getRandomDate(addDays(new Date(), -30), new Date());
    if (lastCompletedOn > instanceStartDate && isValid(instanceStartDate)) lastCompletedOn = instanceStartDate;
    completedBy = assignedStaffMember;
  }

  const initialActivityTimestamp = subDays(instanceStartDate, Math.floor(Math.random() * 5) + 1);

  const recurrenceConfig: RecurrenceConfig = {
    frequency: seed.frequency, patternStartDate, interval: 1,
    ...(seed.frequency === 'Weekly' && { recurrenceDaysOfWeek: [getDay(instanceStartDate)] }),
    ...(seed.frequency === 'Monthly' && { recurrenceDayOfMonth: getDate(instanceStartDate) }),
  };

  const careFlags = getRandomCareFlags();
  const hasHipaaNotes = Math.random() < 0.1;

  return {
    id: `task_${i + 1}`,
    name: seed.name, category: seed.category, frequency: seed.frequency,
    responsibleRole: seed.responsibleRole, validator: seed.validator || null,
    assignedStaff: assignedStaffMember, assignedStaffId: assignedStaffMemberId,
    status,
    startDate: instanceStartDate, endDate: instanceEndDate,
    time: Math.random() > 0.5 ? `${Math.floor(Math.random() * 12) + 1}:${['00', '15', '30', '45'][Math.floor(Math.random()*4)]} ${getRandomElement(['AM', 'PM'])}` : null,
    progress: status === 'Resolved' || status === 'Complete' ? 100 : (status === 'Pending' ? 0 : (status === 'Escalated' ? Math.floor(Math.random() * 50) : Math.floor(Math.random() * 80) + 10)),
    deliverables: seed.deliverables,
    notes: `Task instance for ${instanceStartDate.toLocaleDateString()}. ${getRandomElement(['Ensure proper documentation.', 'Follow up with validator.', 'Report any deviations.',''])}`,
    activities: [
      { timestamp: (isValid(initialActivityTimestamp) && initialActivityTimestamp > new Date()) ? new Date() : initialActivityTimestamp, user: 'System', action: 'Task Instance Generated', details: 'Task instance created based on recurrence pattern.' },
      ...(status !== 'Pending' ? [{ timestamp: instanceStartDate, user: assignedStaffMember, action: 'Task Actioned', details: `Task status set to ${status}.` }] : []),
      ...((status === 'Resolved' || status === 'Complete') && lastCompletedOn ? [{ timestamp: lastCompletedOn, user: completedBy || assignedStaffMember, action: 'Task Resolved/Completed', details: `Task marked as ${status}.` }] : []),
    ],
    evidenceLink: Math.random() > 0.6 ? `https://example.com/evidence_${i+1}.pdf` : undefined,
    lastCompletedOn, completedBy,
    validatorApproval: (status === 'Resolved' || status === 'Complete') && seed.validator && Math.random() > 0.4 ? `Approved by ${getRandomElement(allMockStaffNames.filter(s => s !== completedBy))}` : null,
    complianceChapterTag: seed.complianceChapterTag || getRandomElement(complianceChapterTagsPool.filter(Boolean) as string[]) || undefined,
    recurrenceConfig, residentCareFlags: careFlags,
    conditionNotes: Math.random() < 0.3 ? `Resident has noted conditions related to ${careFlags.join(', ')}.` : undefined,
    hipaaProtectedNotes: hasHipaaNotes ? `[HIPAA Protected] Detailed clinical notes for ${assignedStaffMember}.` : undefined,
  };
});

export const mockChecklistItems: ChecklistItem[] = mockTasks.map(task => ({
  id: `chk_${task.id}`,
  taskName: task.name,
  assignedStaff: task.assignedStaff,
  assignedStaffId: task.assignedStaffId,
  validator: typeof task.validator === 'string' ? task.validator : null,
  dueDate: (task.endDate || task.startDate),
  status: task.status === 'Complete' || task.status === 'Resolved' ? 'Complete' : (task.status === 'Flagged' ? 'Flagged' : 'Pending'),
  createdAt: task.startDate, 
  statusUpdatedAt: task.lastCompletedOn || task.activities.slice(-1)[0]?.timestamp || task.startDate,
  taskId: task.id,
  notes: task.notes,
  evidenceLink: task.evidenceLink,
  lastCompletedOn: task.lastCompletedOn,
  completedBy: task.completedBy,
  category: task.category,
  backfilled: Math.random() < 0.5,
}));


export const mockAuditRecords: AuditRecord[] = Array.from({ length: 25 }, (_, i) => {
  const category = getRandomElement(allAuditCategories.filter(c => !['Resident Records Management', 'Resident Care Plans', 'Resident Progress Notes', 'Resident Admissions & Discharges', 'Case Management Coordination', 'Medication Administration Record'].includes(c)));
  const assignedRole = getRandomElement(allAppRoles);
  const status = getRandomElement(allAuditStatuses.filter(s => !['Up-to-date', 'Archived', 'Active', 'Review Needed', 'Admission Pending', 'Admission Complete', 'Discharge Pending', 'Discharge Complete', 'Active Engagement', 'Referral Made', 'Follow-up Scheduled', 'Administered', 'Missed', 'Late'].includes(s)));
  const lastCompleted = status === 'Compliant' || status === 'Resolved' ? getRandomDate(subMonths(new Date(), 6), new Date()) : undefined;
  const createdAt = getRandomDate(subYears(new Date(), 1), new Date());
  const updatedAt = lastCompleted || createdAt;

  return {
    id: `audit_${i + 1}`,
    name: `${category} Audit - Item ${i + 1}`,
    category,
    assignedRole,
    validator: getRandomElement(allAppRoles.filter(r => r !== assignedRole && (r === 'Director (Owner)' || r === 'Administrator Designee'))),
    lastCompletedDate: lastCompleted,
    status,
    evidenceLink: Math.random() > 0.6 ? `https://example.com/audit_evidence_${i+1}.pdf` : undefined,
    chapterReferenceTag: getRandomElement(complianceChapterTagsPool.filter(Boolean) as string[]) || undefined,
    notes: status === 'Action Required' || status === 'Non-Compliant' ? `Follow up required for item ${i+1}. Specific issue: ${getRandomElement(['Documentation missing', 'Procedure not followed', 'Equipment out of spec'])}.` : (Math.random() > 0.5 ? 'All good.' : undefined),
    createdAt,
    updatedAt,
  };
});

export const mockFaceSheetAuditRecords: AuditRecord[] = residentNamesForFaceSheets.map((name, i) => {
    const isDischarged = name === 'Eleanor Roosevelt';
    const admissionDate = getRandomDate(new Date(2022, 0, 1), new Date(2024, 0, 1));
    const dischargeDate = isDischarged ? getRandomDate(new Date(2024, 1, 1), new Date()) : undefined;

    return {
        id: `fs_${i+1 < 100 ? `00${i+1}`.slice(-3) : i+1}`,
        name,
        category: 'Resident Records Management',
        assignedRole: 'Admin Assistant',
        lastCompletedDate: getRandomDate(new Date(2025, 0, 1), new Date(2025, 4, 1)),
        status: isDischarged ? 'Discharged' : 'Active',
        validator: 'Wellness Nurse',
        createdAt: admissionDate,
        updatedAt: getRandomDate(new Date(2025, 4, 1), new Date()),
        
        // Expanded Resident Profile Fields
        avatarUrl: `https://i.pravatar.cc/150?u=${name.replace(/\s/g, '')}`,
        dob: getRandomDate(new Date(1930, 0, 1), new Date(1950, 0, 1)).toISOString().split('T')[0],
        gender: Math.random() > 0.5 ? 'Female' : 'Male',
        ethnicity: getRandomElement(['Caucasian', 'African American', 'Hispanic', 'Asian']),
        primaryLanguage: 'English',
        roomNumber: `${getRandomElement([1, 2])}0${i + 1}`,
        admissionDate: admissionDate.toISOString().split('T')[0],
        dischargeDate: dischargeDate?.toISOString().split('T')[0],
        dischargeReason: isDischarged ? getRandomElement(['Hospital Transfer', 'Family Request', 'Moved to higher level of care']) : undefined,
        attendingPhysician: 'Dr. Evelyn Reed (MD Consultant)',
        responsibleParty: `${name.split(' ')[0]}'s Son/Daughter`,
        residentCareFlags: getRandomCareFlags(),
        allergies: Math.random() > 0.7 ? 'Penicillin' : 'None',
        dietaryNeeds: Math.random() > 0.6 ? 'Low Sodium' : 'Standard Diet',
        emergencyContacts: [
            { name: `John ${name.split(' ')[1]}`, relation: 'Son', phone: '555-123-4567', email: `john.${name.split(' ')[1].toLowerCase()}@example.com` },
            { name: `Jane ${name.split(' ')[1]}`, relation: 'Daughter', phone: '555-987-6543', email: `jane.${name.split(' ')[1].toLowerCase()}@example.com` }
        ],
        pasrrLink: `https://example.com/docs/pasrr_${i+1}.pdf`,
        mdsLink: `https://example.com/docs/mds_${i+1}.pdf`,
        consentLink: `https://example.com/docs/consent_${i+1}.pdf`,
    };
});


export const mockCarePlanAuditRecords: AuditRecord[] = [
  { id: 'cp_001', name: 'George Washington - Care Plan Q2 Review', category: 'Resident Care Plans', assignedRole: 'Wellness Nurse', lastCompletedDate: new Date(2025, 3, 20), status: 'Active', validator: 'Director (Owner)', evidenceLink: 'https://example.com/cp_washington.pdf', chapterReferenceTag: 'Ch. 2.15', createdAt: new Date(2025,3,20), updatedAt: new Date(2025,3,20) },
  { id: 'cp_002', name: 'Harriet Tubman - Care Plan Initial', category: 'Resident Care Plans', assignedRole: 'Wellness Nurse', status: 'Active', notes: 'New admission, care plan established.', validator: 'Director (Owner)', createdAt: new Date(2025,4,5), updatedAt: new Date(2025,4,5) },
  { id: 'cp_003', name: 'Isaac Newton - Care Plan Annual Update', category: 'Resident Care Plans', assignedRole: 'Wellness Nurse', status: 'Review Needed', notes: 'Annual review scheduled for next week.', validator: 'Director (Owner)', createdAt: new Date(2024,5,1), updatedAt: new Date(2025,4,1) },
  { id: 'cp_004', name: 'Joan of Arc - Care Plan (Discharged)', category: 'Resident Care Plans', assignedRole: 'Wellness Nurse', lastCompletedDate: new Date(2024, 10, 1), status: 'Archived', notes: 'Resident moved to skilled nursing.', validator: 'Director (Owner)', createdAt: new Date(2024,1,15), updatedAt: new Date(2024,10,1) },
].map(record => ({
    ...record,
    lastCompletedDate: record.lastCompletedDate ? record.lastCompletedDate : null,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
}));

export const mockProgressNoteAuditRecords: AuditRecord[] = [
  { id: 'pn_001', name: 'Abigail Adams - Weekly Note', category: 'Resident Progress Notes', assignedRole: 'Caregiver', lastCompletedDate: new Date(2025, 4, 10), status: 'Up-to-date', validator: 'Wellness Nurse', notes: 'Resident participated well in activities.', createdAt: new Date(2025,4,10), updatedAt: new Date(2025,4,10) },
  { id: 'pn_002', name: 'Benjamin Franklin - Monthly Summary', category: 'Resident Progress Notes', assignedRole: 'Wellness Nurse', lastCompletedDate: new Date(2025, 3, 30), status: 'Up-to-date', validator: 'Director (Owner)', evidenceLink: 'https://example.com/pn_franklin_apr.pdf', createdAt: new Date(2025,3,30), updatedAt: new Date(2025,3,30) },
  { id: 'pn_003', name: 'Clara Barton - Incident Note', category: 'Resident Progress Notes', assignedRole: 'Caregiver', status: 'Pending Review', notes: 'Minor fall, no injury. Doctor notified.', validator: 'Wellness Nurse', createdAt: new Date(2025,4,12), updatedAt: new Date(2025,4,12) },
].map(record => ({
    ...record,
    lastCompletedDate: record.lastCompletedDate ? record.lastCompletedDate : null,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
}));

export const mockAdmissionDischargeRecords: AuditRecord[] = [
    { id: 'adm_001', name: 'Ken Adams - Admission', category: 'Resident Admissions & Discharges', assignedRole: 'Admin Assistant', lastCompletedDate: new Date(2025, 4, 10), status: 'Admission Complete', validator: 'Administrator Designee', notes: 'All paperwork signed, room ready.', evidenceLink: 'https://example.com/admission_kadams.pdf', createdAt: new Date(2025, 4, 8), updatedAt: new Date(2025, 4, 10) },
    { id: 'adm_002', name: 'Laura Palmer - Discharge', category: 'Resident Admissions & Discharges', assignedRole: 'Wellness Nurse', status: 'Discharge Pending', notes: 'Discharge scheduled for 2025-05-20. Family notified.', validator: 'Director (Owner)', createdAt: new Date(2025, 4, 5), updatedAt: new Date(2025, 4, 12) },
    { id: 'adm_003', name: 'Michael Johnson - Admission', category: 'Resident Admissions & Discharges', assignedRole: 'Admin Assistant', status: 'Admission Pending', notes: 'Awaiting final medical clearance.', validator: 'Administrator Designee', createdAt: new Date(2025, 4, 12), updatedAt: new Date(2025, 4, 12) },
    { id: 'adm_004', name: 'Sarah Connor - Discharge', category: 'Resident Admissions & Discharges', assignedRole: 'Wellness Nurse', lastCompletedDate: new Date(2025, 3, 15), status: 'Discharge Complete', validator: 'Director (Owner)', notes: 'Successfully discharged to home care.', evidenceLink: 'https://example.com/discharge_sconnor.pdf', createdAt: new Date(2025, 3, 1), updatedAt: new Date(2025, 3, 15) },
].map(record => ({
    ...record,
    lastCompletedDate: record.lastCompletedDate ? record.lastCompletedDate : null,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
}));

export const mockCaseManagementRecords: AuditRecord[] = [
  { id: 'cm_001', name: 'Helping Hands Agency - Q2 Review', category: 'Case Management Coordination', assignedRole: 'Administrator Designee', lastCompletedDate: new Date(2025, 3, 25), status: 'Active Engagement', validator: 'Director (Owner)', notes: 'Quarterly review completed, no issues.', chapterReferenceTag: 'Ch. 2.15', createdAt: new Date(2025,3,25), updatedAt: new Date(2025,3,25) },
  { id: 'cm_002', name: 'Resident Alice B. - VA Benefits Application', category: 'Case Management Coordination', assignedRole: 'Admin Assistant', status: 'Referral Made', notes: 'Referral to VA specialist submitted.', validator: 'Administrator Designee', createdAt: new Date(2025,4,1), updatedAt: new Date(2025,4,1) },
  { id: 'cm_003', name: 'Community Support Services - Partnership Meeting', category: 'Case Management Coordination', assignedRole: 'Director (Owner)', status: 'Follow-up Scheduled', notes: 'Follow-up meeting scheduled for June 10th.', validator: null, createdAt: new Date(2025,4,10), updatedAt: new Date(2025,4,10) },
  { id: 'cm_004', name: 'Resident Charles D. - Home Health Coordination', category: 'Case Management Coordination', assignedRole: 'Wellness Nurse', lastCompletedDate: new Date(2025, 2, 15), status: 'Resolved', notes: 'Home health services successfully initiated.', evidenceLink: 'https://example.com/hh_charlesd.pdf', validator: 'Administrator Designee', createdAt: new Date(2025,1,20), updatedAt: new Date(2025,2,15) },
  { id: 'cm_005', name: 'Transitions Agency - Service Agreement', category: 'Case Management Coordination', assignedRole: 'Assistant Director', status: 'Action Required', notes: 'Service agreement needs legal review before signing.', validator: 'Director (Owner)', createdAt: new Date(2025,4,12), updatedAt: new Date(2025,4,12) },
].map(record => ({
    ...record,
    lastCompletedDate: record.lastCompletedDate ? record.lastCompletedDate : null,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
}));


export const mockStaffResponsibilityMatrix: StaffResponsibilityMatrixEntry[] = allAppRoles.map(role => ({
  role,
  responsibilities: specificTasksSeed
    .filter(task => task.responsibleRole === role || (Array.isArray(task.responsibleRole) && task.responsibleRole.includes(role)))
    .slice(0, Math.floor(Math.random() * 3) + 1)
    .map(task => ({ taskName: task.name, deliverables: task.deliverables, category: task.category })),
})).filter(entry => entry.responsibilities.length > 0);


export const mockStaffTrainingData: StaffTrainingRecord[] = allMockStaffNames.flatMap((staffName, staffIndex) =>
  allTrainingTypes.map((trainingType, trainingTypeIndex) => {
    const completionDate = Math.random() > 0.1 ? getRandomDate(new Date(2022, 0, 1), new Date(2025, 4, 1)) : null;
    let expiryDate: Date | null = null;
    let status: TrainingStatus;
    const today = new Date(2025, 4, 13);

    if (!completionDate || !isValid(completionDate)) {
      status = 'Pending Documentation';
    } else {
      const hasExpiry = trainingType !== 'Orientation';
      if (hasExpiry) {
        expiryDate = addYears(completionDate, trainingType === 'TB Test' ? 1 : 2); 
        const daysUntilExpiry = (expiryDate.getTime() - today.getTime()) / (1000 * 3600 * 24);
        if (daysUntilExpiry < 0) status = 'Overdue';
        else if (daysUntilExpiry <= 60) status = 'Expiring Soon'; 
        else status = 'Compliant';
      } else {
        status = 'Compliant';
      }
    }
    const staffRole = allAppRoles.find(role => staffNamesByRole[role]?.includes(staffName)) || 'Caregiver';
    const createdAt = completionDate && isValid(completionDate) ? subDays(completionDate, Math.floor(Math.random() * 30) + 1) : subDays(today, Math.floor(Math.random() * 90) + 1);
    const updatedAt = status === 'Compliant' && completionDate && isValid(completionDate) ? completionDate : today;


    return {
      id: `training_${staffName.replace(/[^a-zA-Z0-9]/g, '')}_${trainingTypeIndex + 1}`,
      staffMemberName: staffName,
      staffRole, trainingType, completionDate, expiryDate, status,
      documentationLink: Math.random() > 0.5 ? `https://example.com/certs/${staffName.split(' ')[0]}_${trainingType.replace(' ', '')}.pdf` : undefined,
      notes: Math.random() > 0.7 ? getRandomElement(['Attended refresher course.', 'Submitted via email.', 'To be updated next week.']) : undefined,
      createdAt,
      updatedAt,
    };
  })
);

export const allMockComplianceChapters = Array.from(new Set(mockTasks.map(t => t.complianceChapterTag).filter(Boolean).concat(complianceChapterTagsPool.filter(Boolean) as string[]))) as string[];

const now = new Date(2025, 4, 13);
export const mockCertifications: FacilityCertification[] = [
  { id: 'cert1', certificationName: 'State Assisted Living License', certifyingAgency: 'State Health Dept.', issueDate: new Date(2024, 0, 15), expirationDate: new Date(2026, 0, 14), status: 'Active', certificateUpload: 'https://example.com/license.pdf', lastReviewedBy: 'Alex Johnson (Director)', notes: 'Annual renewal completed.', createdAt: subMonths(now, 16), updatedAt: subMonths(now, 4) },
  { id: 'cert2', certificationName: 'Fire Department Inspection Report', certifyingAgency: 'City Fire Marshal', issueDate: new Date(2024, 11, 10), expirationDate: new Date(2025, 11, 9), status: 'Active', lastReviewedBy: 'Alex Johnson (Director)', createdAt: subMonths(now, 5), updatedAt: subMonths(now, 0) },
  { id: 'cert3', certificationName: 'CDPHE Certification', certifyingAgency: 'CDPHE', issueDate: new Date(2023, 8, 1), expirationDate: new Date(2025, 5, 1), status: 'Due Soon', certificateUpload: 'https://example.com/cdphe.pdf', lastReviewedBy: 'Diana Prince (Admin Asst.)', notes: 'Renewal application due soon.', createdAt: subMonths(now, 20), updatedAt: subMonths(now, 1) },
  { id: 'cert4', certificationName: 'Kitchen/Public Health Inspection', certifyingAgency: 'County Public Health', issueDate: new Date(2025, 2, 20), expirationDate: new Date(2026, 2, 19), status: 'Active', createdAt: subMonths(now, 2), updatedAt: subMonths(now, 1) },
  { id: 'cert5', certificationName: 'Boiler Inspection Certificate', certifyingAgency: 'Boiler Safety Division', issueDate: new Date(2024, 10, 5), expirationDate: new Date(2025, 10, 4), status: 'Active', certificateUpload: 'https://example.com/boiler.pdf', createdAt: subMonths(now, 6), updatedAt: subMonths(now, 3) },
  { id: 'cert6', certificationName: 'HVAC Compliance Document', certifyingAgency: 'HVAC Licensing Board', issueDate: new Date(2025, 0, 30), expirationDate: new Date(2027, 0, 29), status: 'Active', createdAt: subMonths(now, 4), updatedAt: subMonths(now, 0) },
  { id: 'cert7', certificationName: 'Building Occupancy Permit', certifyingAgency: 'City Planning Dept.', issueDate: new Date(2020, 6, 1), expirationDate: addYears(new Date(2020, 6, 1), 10), status: 'Active', notes: 'Long-term permit.', createdAt: subYears(now, 5), updatedAt: subYears(now, 1) },
  { id: 'cert8', certificationName: 'EPA Environmental Compliance', certifyingAgency: 'EPA', issueDate: new Date(2024, 7, 1), expirationDate: new Date(2025, 4, 10), status: 'Expired', notes: 'Expired 3 days ago. URGENT.', createdAt: subMonths(now, 9), updatedAt: subMonths(now, 0)},
].map(cert => ({
    ...cert,
    issueDate: cert.issueDate,
    expirationDate: cert.expirationDate,
    createdAt: cert.createdAt,
    updatedAt: cert.updatedAt,
}));


export const mockInstallations: FacilityInstallation[] = [
  { id: 'inst1', installationName: 'Main Fire Alarm Panel', category: 'Fire Safety', location: 'Lobby', lastInspectionDate: new Date(2025, 3, 10), nextInspectionDue: new Date(2026, 3, 10), inspectionFrequency: 'Annually', serviceVendor: 'SafeGuard Systems', status: 'Operational', uploadInspectionLog: 'https://example.com/firealarm.pdf', notes: 'System test passed.', createdAt: subMonths(now, 1), updatedAt: subMonths(now, 0) },
  { id: 'inst2', installationName: 'Sprinkler System - Zone A', category: 'Fire Safety', location: 'North Wing', lastInspectionDate: new Date(2025, 0, 15), nextInspectionDue: new Date(2025, 6, 15), inspectionFrequency: 'Semi-Annually', serviceVendor: 'AquaSafe Sprinklers', status: 'Operational', notes: 'Pressure check normal.', createdAt: subMonths(now, 4), updatedAt: subMonths(now, 1) },
  { id: 'inst3', installationName: 'Central HVAC Unit 1', category: 'HVAC', location: 'Roof', lastInspectionDate: new Date(2024, 11, 5), nextInspectionDue: new Date(2025, 5, 5), inspectionFrequency: 'Quarterly', serviceVendor: 'CoolAir Inc.', status: 'Needs Repair', notes: 'Filter change due, slight noise reported on start-up.', createdAt: subMonths(now, 6), updatedAt: subMonths(now, 0) },
  { id: 'inst4', installationName: 'Main Water Heater', category: 'Water Systems', location: 'Utility Room', lastInspectionDate: new Date(2025, 1, 20), nextInspectionDue: new Date(2026, 1, 20), inspectionFrequency: 'Annually', serviceVendor: 'ProPlumb', status: 'Operational', notes: 'Temperature at 118°F.', createdAt: subMonths(now, 3), updatedAt: subMonths(now, 1) },
  { id: 'inst5', installationName: 'Backup Generator', category: 'Electrical', location: 'Exterior Shed', lastInspectionDate: new Date(2025, 4, 1), nextInspectionDue: new Date(2025, 10, 1), inspectionFrequency: 'Monthly Test, Semi-Annual Service', serviceVendor: 'PowerGen Solutions', status: 'Operational', uploadInspectionLog: 'https://example.com/generator.pdf', notes: 'Monthly test successful.', createdAt: subMonths(now, 0), updatedAt: subMonths(now, 0) },
  { id: 'inst6', installationName: 'Fire Extinguisher - Lobby', category: 'Fire Safety', location: 'Lobby Near Entrance', lastInspectionDate: new Date(2025, 2, 5), nextInspectionDue: new Date(2026, 2, 5), inspectionFrequency: 'Annually', serviceVendor: 'In-house Maintenance', status: 'Operational', notes: 'Tag checked, pin intact.', createdAt: subMonths(now, 2), updatedAt: subMonths(now, 1) },
  { id: 'inst7', installationName: 'Sanitation Station - Dining Hall', category: 'Sanitation', location: 'Dining Hall Entrance', lastInspectionDate: new Date(2025,4,12), nextInspectionDue: new Date(2025,4,13), inspectionFrequency: 'Daily Check', serviceVendor: 'In-house Staff', status: 'Operational', notes: 'Refilled daily.', createdAt: subMonths(now, 2), updatedAt: subMonths(now, 0) },
  { id: 'inst8', installationName: 'Kitchen Gas Range', category: 'Gas Systems', location: 'Kitchen', lastInspectionDate: new Date(2024, 9, 15), nextInspectionDue: new Date(2025, 9, 15), inspectionFrequency: 'Annually', serviceVendor: 'GasSafe Co.', status: 'Operational', notes: 'Pilot lights checked.', createdAt: subMonths(now, 7), updatedAt: subMonths(now, 4)},
  { id: 'inst9', installationName: 'Air Purifier Unit - Common Area', category: 'Air Quality', location: 'Main Common Area', lastInspectionDate: new Date(2025, 4, 10), nextInspectionDue: addMonths(new Date(2025, 4, 10), 3), inspectionFrequency: 'Quarterly', serviceVendor: 'In-house Maintenance', status: 'Operational', notes: 'Filter cleaned.', createdAt: subMonths(now, 0), updatedAt: subMonths(now, 0)},
  { id: 'inst10', installationName: 'Wheelchair Ramp - Main Entrance', category: 'Accessibility', location: 'Main Entrance', lastInspectionDate: new Date(2025, 2, 1), nextInspectionDue: new Date(2026, 2, 1), inspectionFrequency: 'Annually', serviceVendor: 'Facility Maintenance Team', status: 'Operational', notes: 'No cracks or obstructions.', createdAt: subMonths(now, 2), updatedAt: subMonths(now, 1)},
].map(install => ({
    ...install,
    lastInspectionDate: install.lastInspectionDate ? install.lastInspectionDate : null,
    nextInspectionDue: install.nextInspectionDue ? install.nextInspectionDue : null,
    createdAt: install.createdAt,
    updatedAt: install.updatedAt,
}));


export const recurringTasksSeedData: RecurringTaskSeed[] = [
  {
    id: 'rec_task_1',
    taskName: "Weekly Refrigerator Temp Check",
    frequency: "weekly",
    recurrenceDays: ["Monday"],
    assignedStaff: "Caregiver",
    validator: "Administrator Designee",
    autoGenerateChecklist: true,
    category: "Food Safety",
    startDateForHistory: "2024-10-01",
    generateHistory: true
  },
  {
    id: 'rec_task_2',
    taskName: "Daily Medication Administration Audit",
    frequency: "daily",
    assignedStaff: "QMAP Supervisor",
    validator: "Wellness Nurse",
    autoGenerateChecklist: true,
    category: "Medication Management & ECP Audits",
    startDateForHistory: "2024-10-01",
    generateHistory: true
  },
  {
    id: 'rec_task_3',
    taskName: "Weekly Shower Water Temp Monitoring",
    frequency: "weekly",
    recurrenceDays: ["Wednesday"],
    assignedStaff: "Housekeeping Supervisor",
    validator: "Administrator Designee",
    autoGenerateChecklist: true,
    category: "Environmental & Sanitation Safety",
    startDateForHistory: "2024-10-01",
    generateHistory: true
  },
  {
    id: 'rec_task_4',
    taskName: "Monthly Fire Extinguisher Check",
    frequency: "monthly",
    recurrenceDayOfMonth: 1,
    assignedStaff: "Maintenance",
    validator: "Administrator Designee",
    autoGenerateChecklist: true,
    category: "Fire Safety",
    startDateForHistory: "2024-10-01",
    generateHistory: true
  }
];

export const mockMedicationAdministrationRecords: MedicationAdministrationRecord[] = Array.from({ length: 50 }, (_, i) => {
    const residentInfo = getRandomElement(mockFaceSheetAuditRecords);
    const med = getRandomElement(medications);
    const qmap = getRandomElement(staffNamesByRole['QMAP Supervisor'] || staffNamesByRole['Caregiver']);
    const scheduledTime = setMinutes(setHours(subDays(now, i % 7), getRandomElement([8, 12, 18, 22])), 0);
    const administrationRoll = Math.random();
    let status: MARStatus;
    let timeAdministered: Date | null = null;
    
    const isPRN = Math.random() < 0.15;
    const isControlled = med.name === 'Lorazepam' || med.name === 'Warfarin';

    if (administrationRoll < 0.75) {
        status = 'Given';
        timeAdministered = setMinutes(scheduledTime, getRandomElement([-2, -1, 0, 1, 2, 3, 4]));
    } else if (administrationRoll < 0.85) {
        status = 'Late';
        timeAdministered = setMinutes(scheduledTime, getRandomElement([35, 40, 55]));
    } else if (administrationRoll < 0.92) {
        status = 'Missed';
    } else if (administrationRoll < 0.97) {
        status = 'Refused';
    } else {
        status = 'Held';
    }

    if (startOfDay(scheduledTime) > startOfDay(now)) {
      status = 'Due';
      timeAdministered = null;
    }


    return {
        id: `mar_${i + 1}`,
        residentId: residentInfo.id,
        residentName: residentInfo.name,
        roomNumber: residentInfo.roomNumber || 'N/A',
        medicationName: med.name,
        medicationBrand: med.brand,
        dose: med.dosage,
        route: med.route,
        scheduledTime: scheduledTime,
        status: status,
        timeAdministered: timeAdministered,
        administeredBy: status === 'Given' || status === 'Late' ? qmap : null,
        notes: status === 'Refused' ? 'Resident verbalized refusal.' : (status === 'Held' ? 'Held per RN instructions.' : null),
        isPRN: isPRN,
        reasonGiven: isPRN ? getRandomElement(['Pain', 'Anxiety', 'Nausea']) : undefined,
        effectiveness: isPRN && status === 'Given' ? getRandomElement(['Effective', 'Not Effective', 'Not Assessed']) : undefined,
        isControlled: isControlled,
        remainingCount: isControlled && status === 'Given' ? Math.floor(Math.random() * 25) + 5 : undefined,
        witnessValidator: isControlled && status === 'Given' ? getRandomElement(allMockStaffNames.filter(name => name !== qmap)) : undefined,
        createdAt: scheduledTime,
        updatedAt: timeAdministered || scheduledTime,
    };
});
