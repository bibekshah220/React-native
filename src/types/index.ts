export type RecordCategory = "lab" | "radiology" | "prescription" | "discharge" | "diagnosis";
export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-" | "Unknown";
export type Gender = "Female" | "Male" | "Other";

export interface Hospital {
  id: string;
  name: string;
  city: string;
  kind: string;
  phone: string;
  departments: string[];
  link: "linked" | "pending" | "none";
  patientNumber?: string;
  linkedAt?: string;
}

export interface LabResult {
  name: string;
  value: number;
  unit: string;
  low?: number;
  high?: number;
  explanation: string;
}

export interface Prescribed {
  name: string;
  dose: string;
  frequency: string;
  duration: string;
}

export interface RecordFile {
  kind: "hospital" | "image" | "pdf";
  name: string;
  uri?: string;
  sizeKb?: number;
}

export interface MedicalRecord {
  id: string;
  memberId: string;
  title: string;
  category: RecordCategory;
  hospitalId: string;
  doctor?: string;
  date: string;
  source: "hospital" | "upload";
  summary?: string;
  results?: LabResult[];
  findings?: string;
  impression?: string;
  medications?: Prescribed[];
  doctorNote?: { text: string; by: string };
  file: RecordFile;
}

export interface MemberPermissions {
  viewRecords: boolean;
  uploadRecords: boolean;
  manageConsent: boolean;
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  dob: string;
  gender: Gender;
  bloodGroup: BloodGroup;
  healthId: string;
  managedBy: "guardian" | "self";
  status: "active" | "invited";
  phone?: string;
  conditions: string[];
  permissions: MemberPermissions;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  nmcNumber: string;
  hospitalId: string;
}

export type AccessScope = "full" | "selected";

export interface AccessRequest {
  id: string;
  doctorId: string;
  at: string;
  purpose: string;
  status: "pending" | "approved" | "rejected";
}

export interface AccessGrant {
  id: string;
  doctorId: string;
  grantedAt: string;
  expiresAt: string;
  scope: AccessScope;
  recordIds: string[];
  revokedAt?: string;
}

export type AuditKind = "view" | "grant" | "revoke" | "reject" | "upload" | "login" | "share" | "request";

export interface AuditEvent {
  id: string;
  at: string;
  kind: AuditKind;
  actor: string;
  detail: string;
}

export interface Medicine {
  id: string;
  memberId: string;
  name: string;
  strength: string;
  instructions: string;
  times: string[];
  startDate: string;
  endDate?: string;
  prescribedBy?: string;
  remindersOn: boolean;
}

export interface DoseLog {
  medicineId: string;
  date: string;
  time: string;
  status: "taken" | "skipped";
}

export interface BPReading {
  id: string;
  at: string;
  systolic: number;
  diastolic: number;
  pulse?: number;
}

export type SugarContext = "fasting" | "post-meal" | "random";

export interface SugarReading {
  id: string;
  at: string;
  value: number;
  context: SugarContext;
}

export interface AppNotification {
  id: string;
  at: string;
  kind: "report" | "access" | "reminder" | "family" | "system";
  title: string;
  body: string;
  read: boolean;
  href?: string;
}

export interface EmergencyContact {
  name: string;
  relation: string;
  phone: string;
}

export interface PatientProfile {
  id: string;
  name: string;
  healthId: string;
  dob: string;
  gender: Gender;
  bloodGroup: BloodGroup;
  phone: string;
  email: string;
  address: string;
  heightCm?: number;
  weightKg?: number;
  allergies: string[];
  conditions: string[];
  emergencyContacts: EmergencyContact[];
  organDonor: boolean;
  photoUri?: string;
  altPhone?: string;
}

export type Language = "en" | "ne";
