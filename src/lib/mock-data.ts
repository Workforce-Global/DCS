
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
export const allMockStaffNames: string[] = Array.from(new Set(Object.values(staffNamesByRole).flat()));
export const allCareFlags: ResidentCareFlag[] = importedAllCareFlags as ResidentCareFlag[];
export const allAuditCategories: AuditToolCategory[] = importedAuditCategories as AuditToolCategory[];
export const allAuditStatuses: AuditStatus[] = importedAuditStatuses as AuditStatus[];
export const allTrainingTypes: TrainingType[] = importedAllTrainingTypes as TrainingType[];
export const allTrainingStatuses: TrainingStatus[] = importedAllTrainingStatuses as TrainingStatus[];
export const amenities: string[] = importedAmenities;
const medications: { name: string; dosage: string; route: string; brand: string }[] = importedMedications;

const getRandomElement = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const complianceChapterTagsPool: (string | null)[] = importedComplianceChapterTagsPool;
export const allMockComplianceChapters = Array.from(new Set(complianceChapterTagsPool.filter(Boolean))) as string[];


// The dynamic generation is no longer the primary source for APIs,
// but can be kept for reference or future dynamic generation needs.
// The API routes now point to static JSON files in /firebase/firestore-seed/

// Example of how a single record could be generated dynamically if needed,
// but the app now uses static JSONs.
const generateSingleTaskRecord = (seed: any, i: number): Task => {
    const instanceStartDate = new Date();
    return {
      id: `task_${i + 1}`,
      name: seed.name,
      category: seed.category,
      frequency: seed.frequency,
      responsibleRole: seed.responsibleRole,
      validator: seed.validator || null,
      assignedStaff: "Generated Staff",
      status: 'Pending',
      startDate: instanceStartDate,
      endDate: addDays(instanceStartDate, 7),
      time: null,
      progress: 0,
      deliverables: seed.deliverables,
      activities: [],
    };
};

// These exports are now minimal, mostly for UI component options
export const mockTasks: Task[] = []; 
export const mockChecklistItems: ChecklistItem[] = [];
export const mockAuditRecords: AuditRecord[] = [];
export const mockFaceSheetAuditRecords: AuditRecord[] = [];
export const mockCarePlanAuditRecords: AuditRecord[] = [];
export const mockProgressNoteAuditRecords: AuditRecord[] = [];
export const mockAdmissionDischargeRecords: AuditRecord[] = [];
export const mockCaseManagementRecords: AuditRecord[] = [];
export const mockStaffResponsibilityMatrix: StaffResponsibilityMatrixEntry[] = [];
export const mockStaffTrainingData: StaffTrainingRecord[] = [];
export const mockCertifications: FacilityCertification[] = [];
export const mockInstallations: FacilityInstallation[] = [];
export const mockMedicationAdministrationRecords: MedicationAdministrationRecord[] = [];
