import { getLocales } from "expo-localization";
import { createContext, ReactNode, useContext, useMemo, useReducer } from "react";
import { dictionaries, TKey } from "@/src/i18n";
import * as demo from "@/src/mocks/demo";
import type {
  AccessGrant,
  AccessRequest,
  AccessScope,
  AppNotification,
  AuditEvent,
  BPReading,
  DoseLog,
  FamilyMember,
  Hospital,
  Language,
  MedicalRecord,
  Medicine,
  PatientProfile,
  SugarReading,
} from "@/src/types";
import { uid } from "@/src/utils";

type Session = "signed-out" | "needs-profile" | "ready";

export interface AppState {
  session: Session;
  onboarded: boolean;
  phone: string;
  email: string;
  language: Language;
  isDemo: boolean;
  profile: PatientProfile;
  hospitals: Hospital[];
  records: MedicalRecord[];
  family: FamilyMember[];
  requests: AccessRequest[];
  grants: AccessGrant[];
  audit: AuditEvent[];
  medicines: Medicine[];
  doses: DoseLog[];
  bp: (BPReading & { memberId: string })[];
  sugar: (SugarReading & { memberId: string })[];
  notifications: AppNotification[];
  prefs: { maskHealthId: boolean; confirmShare: boolean };
}

const emptyProfile: PatientProfile = {
  id: demo.SELF_ID,
  name: "",
  healthId: "",
  dob: "",
  gender: "Female",
  bloodGroup: "Unknown",
  phone: "",
  email: "",
  address: "",
  allergies: [],
  conditions: [],
  emergencyContacts: [],
  organDonor: false,
};

const deviceLang: Language = getLocales()[0]?.languageCode === "ne" ? "ne" : "en";

const initial: AppState = {
  session: "signed-out",
  onboarded: false,
  phone: "",
  email: "",
  language: deviceLang,
  isDemo: false,
  profile: emptyProfile,
  hospitals: demo.hospitals.map((h) => ({ ...h, link: "none", patientNumber: undefined, linkedAt: undefined })),
  records: [],
  family: [],
  requests: [],
  grants: [],
  audit: [],
  medicines: [],
  doses: [],
  bp: [],
  sugar: [],
  notifications: [],
  prefs: { maskHealthId: false, confirmShare: true },
};

const demoState = (s: AppState): AppState => ({
  ...s,
  session: "ready",
  isDemo: true,
  phone: demo.DEMO_PHONE,
  profile: demo.demoProfile,
  hospitals: demo.hospitals,
  records: demo.records,
  family: demo.familyMembers,
  requests: demo.accessRequests,
  grants: demo.accessGrants,
  audit: demo.auditLog,
  medicines: demo.medicines,
  doses: demo.doseLog,
  bp: demo.bpReadings,
  sugar: demo.sugarReadings,
  notifications: demo.notifications,
});

type Action =
  | { type: "onboarded" }
  | { type: "verified"; phone?: string; email?: string }
  | { type: "createProfile"; profile: Partial<PatientProfile> }
  | { type: "signOut" }
  | { type: "language"; language: Language }
  | { type: "prefs"; prefs: Partial<AppState["prefs"]> }
  | { type: "updateProfile"; profile: Partial<PatientProfile> }
  | { type: "addRecord"; record: MedicalRecord }
  | { type: "addMember"; member: FamilyMember }
  | { type: "updateMember"; id: string; patch: Partial<FamilyMember> }
  | { type: "simulateRequest" }
  | { type: "approve"; id: string; scope: AccessScope; recordIds: string[]; days: number }
  | { type: "reject"; id: string }
  | { type: "revoke"; id: string }
  | { type: "linkHospital"; id: string; patientNumber: string }
  | { type: "addMedicine"; medicine: Medicine }
  | { type: "toggleReminder"; id: string }
  | { type: "logDose"; log: DoseLog }
  | { type: "addBP"; reading: BPReading & { memberId: string } }
  | { type: "addSugar"; reading: SugarReading & { memberId: string } }
  | { type: "readNotification"; id: string }
  | { type: "readAll" }
  | { type: "audit"; kind: AuditEvent["kind"]; detail: string };

const now = () => new Date().toISOString();
const event = (kind: AuditEvent["kind"], detail: string, actor = "You"): AuditEvent => ({ id: uid("a"), at: now(), kind, actor, detail });
const doctorName = (id: string) => demo.doctors.find((d) => d.id === id)?.name ?? "Doctor";

export const newHealthId = () => {
  const n = () => String(Math.floor(1000 + Math.random() * 9000));
  return `HS-${n()}-${n()}-${n()}`;
};

function reducer(s: AppState, a: Action): AppState {
  switch (a.type) {
    case "onboarded":
      return { ...s, onboarded: true };
    case "verified":
      if (a.phone === demo.DEMO_PHONE || a.email?.toLowerCase() === demo.demoProfile.email)
        return { ...demoState(s), audit: [event("login", "Signed in on this device"), ...demo.auditLog] };
      return { ...s, session: "needs-profile", phone: a.phone ?? s.phone, email: a.email ?? s.email };
    case "createProfile":
      return {
        ...s,
        session: "ready",
        profile: { ...emptyProfile, email: s.email, ...a.profile, phone: a.profile.phone || s.phone, healthId: a.profile.healthId || newHealthId() },
        audit: [event("login", "Created HealthSathi account")],
      };
    case "signOut":
      return { ...initial, onboarded: true, language: s.language };
    case "language":
      return { ...s, language: a.language };
    case "prefs":
      return { ...s, prefs: { ...s.prefs, ...a.prefs } };
    case "updateProfile":
      return { ...s, profile: { ...s.profile, ...a.profile } };
    case "addRecord":
      return { ...s, records: [a.record, ...s.records], audit: [event("upload", `Uploaded ${a.record.title}`), ...s.audit] };
    case "addMember":
      return { ...s, family: [...s.family, a.member] };
    case "updateMember":
      return { ...s, family: s.family.map((m) => (m.id === a.id ? { ...m, ...a.patch } : m)) };
    case "simulateRequest": {
      const doc = demo.doctors[Math.floor(Math.random() * demo.doctors.length)];
      const req: AccessRequest = { id: uid("req"), doctorId: doc.id, at: now(), purpose: `${doc.specialty} consultation`, status: "pending" };
      return {
        ...s,
        requests: [req, ...s.requests],
        audit: [event("request", "Requested access to your records", doc.name), ...s.audit],
        notifications: [
          { id: uid("n"), at: now(), kind: "access", title: `Access request from ${doc.name}`, body: "Review before they can see any record.", read: false, href: `/consent/${req.id}` },
          ...s.notifications,
        ],
      };
    }
    case "approve": {
      const req = s.requests.find((r) => r.id === a.id);
      if (!req || req.status !== "pending") return s;
      const grant: AccessGrant = {
        id: uid("g"),
        doctorId: req.doctorId,
        grantedAt: now(),
        expiresAt: new Date(Date.now() + a.days * 86400000).toISOString(),
        scope: a.scope,
        recordIds: a.scope === "full" ? [] : a.recordIds,
      };
      const what = a.scope === "full" ? "full history access" : `access to ${a.recordIds.length} record${a.recordIds.length === 1 ? "" : "s"}`;
      return {
        ...s,
        requests: s.requests.map((r) => (r.id === a.id ? { ...r, status: "approved" } : r)),
        grants: [grant, ...s.grants],
        audit: [event("grant", `Granted ${what} to ${doctorName(req.doctorId)} for ${a.days === 1 ? "24 hours" : `${a.days} days`}`), ...s.audit],
      };
    }
    case "reject": {
      const req = s.requests.find((r) => r.id === a.id);
      if (!req) return s;
      return {
        ...s,
        requests: s.requests.map((r) => (r.id === a.id ? { ...r, status: "rejected" } : r)),
        audit: [event("reject", `Declined request from ${doctorName(req.doctorId)}`), ...s.audit],
      };
    }
    case "revoke": {
      const g = s.grants.find((x) => x.id === a.id);
      if (!g || g.revokedAt) return s;
      return {
        ...s,
        grants: s.grants.map((x) => (x.id === a.id ? { ...x, revokedAt: now() } : x)),
        audit: [event("revoke", `Revoked access for ${doctorName(g.doctorId)}`), ...s.audit],
      };
    }
    case "linkHospital":
      return { ...s, hospitals: s.hospitals.map((h) => (h.id === a.id ? { ...h, link: "pending", patientNumber: a.patientNumber } : h)) };
    case "addMedicine":
      return { ...s, medicines: [...s.medicines, a.medicine] };
    case "toggleReminder":
      return { ...s, medicines: s.medicines.map((m) => (m.id === a.id ? { ...m, remindersOn: !m.remindersOn } : m)) };
    case "logDose":
      return {
        ...s,
        doses: [...s.doses.filter((d) => !(d.medicineId === a.log.medicineId && d.date === a.log.date && d.time === a.log.time)), a.log],
      };
    case "addBP":
      return { ...s, bp: [...s.bp, a.reading] };
    case "addSugar":
      return { ...s, sugar: [...s.sugar, a.reading] };
    case "readNotification":
      return { ...s, notifications: s.notifications.map((n) => (n.id === a.id ? { ...n, read: true } : n)) };
    case "readAll":
      return { ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) };
    case "audit":
      return { ...s, audit: [event(a.kind, a.detail), ...s.audit] };
  }
}

const Ctx = createContext<{ state: AppState; dispatch: (a: Action) => void } | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

export function useT() {
  const { state } = useApp();
  return (key: TKey) => dictionaries[state.language][key];
}

export const doctorById = (id: string) => demo.doctors.find((d) => d.id === id);
export const grantStatus = (g: AccessGrant) => (g.revokedAt ? "revoked" : new Date(g.expiresAt) < new Date() ? "expired" : "active");

export function useMembers() {
  const { state } = useApp();
  const self: FamilyMember = {
    id: state.profile.id,
    name: state.profile.name || "You",
    relation: "You",
    dob: state.profile.dob,
    gender: state.profile.gender,
    bloodGroup: state.profile.bloodGroup,
    healthId: state.profile.healthId,
    managedBy: "self",
    status: "active",
    conditions: state.profile.conditions,
    permissions: { viewRecords: true, uploadRecords: true, manageConsent: true },
  };
  return [self, ...state.family.filter((m) => m.status === "active")];
}
