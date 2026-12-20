// DEMO DATA ONLY. Fictional people, hospitals and doctors for UI demonstration.
// Never mix with real patient records. Replace via src/services when a backend exists.
import type {
  AccessGrant,
  AccessRequest,
  AppNotification,
  AuditEvent,
  BPReading,
  Doctor,
  DoseLog,
  FamilyMember,
  Hospital,
  MedicalRecord,
  Medicine,
  PatientProfile,
  SugarReading,
} from "@/src/types";

export const DEMO_PHONE = "9841234567";
export const DEMO_OTP = "123456";

const ago = (days: number, h = 9, m = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};
const ahead = (days: number) => ago(-days, 18);

export const SELF_ID = "m-self";

export const demoProfile: PatientProfile = {
  id: SELF_ID,
  name: "Aarati Shrestha",
  healthId: "HS-4821-7736-0192",
  dob: "1991-03-14",
  gender: "Female",
  bloodGroup: "B+",
  phone: DEMO_PHONE,
  email: "aarati.s@example.com",
  address: "Jhamsikhel, Lalitpur-3",
  heightCm: 158,
  weightKg: 56,
  allergies: ["Penicillin", "Sulfa drugs"],
  conditions: ["Iron deficiency anaemia"],
  emergencyContacts: [
    { name: "Rajan Shrestha", relation: "Husband", phone: "9851023344" },
    { name: "Sunita Joshi", relation: "Sister", phone: "9803456712" },
  ],
  organDonor: false,
};

export const hospitals: Hospital[] = [
  {
    id: "h1",
    name: "Kathmandu Valley Teaching Hospital",
    city: "Maharajgunj, Kathmandu",
    kind: "Tertiary care hospital",
    phone: "01-4412303",
    departments: ["Internal Medicine", "Radiology", "Gynaecology", "Paediatrics", "Cardiology"],
    link: "linked",
    patientNumber: "KVTH-2019-088213",
    linkedAt: ago(420),
  },
  {
    id: "h2",
    name: "Lalitpur City Hospital",
    city: "Kupondole, Lalitpur",
    kind: "General hospital",
    phone: "01-5522278",
    departments: ["Endocrinology", "General Medicine", "Paediatrics", "Emergency"],
    link: "linked",
    patientNumber: "LCH-55102",
    linkedAt: ago(310),
  },
  {
    id: "h3",
    name: "Bagmati Diagnostic Centre",
    city: "Putalisadak, Kathmandu",
    kind: "Diagnostic laboratory",
    phone: "01-4231190",
    departments: ["Pathology", "Biochemistry", "Imaging"],
    link: "linked",
    patientNumber: "BDC-7781204",
    linkedAt: ago(200),
  },
  {
    id: "h4",
    name: "Pokhara Regional Medical Centre",
    city: "Ramghat, Pokhara",
    kind: "Regional hospital",
    phone: "061-520066",
    departments: ["Cardiology", "Orthopaedics", "General Surgery"],
    link: "none",
  },
  {
    id: "h5",
    name: "Bhaktapur Community Hospital",
    city: "Suryabinayak, Bhaktapur",
    kind: "Community hospital",
    phone: "01-6612441",
    departments: ["General Medicine", "Maternity", "Dental"],
    link: "pending",
    patientNumber: "BCH-30455",
  },
];

export const doctors: Doctor[] = [
  { id: "d1", name: "Dr. Prakash Adhikari", specialty: "Internal Medicine", nmcNumber: "12874", hospitalId: "h1" },
  { id: "d2", name: "Dr. Sabina Karki", specialty: "Endocrinology", nmcNumber: "18320", hospitalId: "h2" },
  { id: "d3", name: "Dr. Nirajan Thapa", specialty: "Cardiology", nmcNumber: "15602", hospitalId: "h4" },
  { id: "d4", name: "Dr. Rupa Maharjan", specialty: "Gynaecology", nmcNumber: "16947", hospitalId: "h1" },
];

export const familyMembers: FamilyMember[] = [
  {
    id: "m-rajan",
    name: "Rajan Shrestha",
    relation: "Husband",
    dob: "1987-08-02",
    gender: "Male",
    bloodGroup: "O+",
    healthId: "HS-4821-5510-3307",
    managedBy: "self",
    status: "active",
    phone: "9851023344",
    conditions: [],
    permissions: { viewRecords: true, uploadRecords: false, manageConsent: false },
  },
  {
    id: "m-anvi",
    name: "Anvi Shrestha",
    relation: "Daughter",
    dob: "2017-06-21",
    gender: "Female",
    bloodGroup: "B+",
    healthId: "HS-4821-9024-1166",
    managedBy: "guardian",
    status: "active",
    conditions: ["Seasonal allergic rhinitis"],
    permissions: { viewRecords: true, uploadRecords: true, manageConsent: true },
  },
  {
    id: "m-kamala",
    name: "Kamala Shrestha",
    relation: "Mother-in-law",
    dob: "1959-01-10",
    gender: "Female",
    bloodGroup: "A+",
    healthId: "HS-4821-3381-7745",
    managedBy: "self",
    status: "active",
    phone: "9841667021",
    conditions: ["Hypertension", "Type 2 diabetes"],
    permissions: { viewRecords: true, uploadRecords: true, manageConsent: false },
  },
];

const hospitalFile = (name: string, sizeKb = 184): MedicalRecord["file"] => ({ kind: "hospital", name, sizeKb });

export const records: MedicalRecord[] = [
  {
    id: "r12",
    memberId: SELF_ID,
    title: "MRI Brain — Plain",
    category: "radiology",
    hospitalId: "h1",
    doctor: "Dr. Manish Pradhan (Radiologist)",
    date: ago(24, 17, 30),
    source: "hospital",
    findings: "No acute haemorrhage or mass effect is seen. Ventricles are normal in size and configuration. No significant abnormality noted.",
    impression: "Normal MRI brain. No significant abnormality detected.",
    file: hospitalFile("KVTH_MRI_brain.pdf", 5632),
  },
  {
    id: "r13",
    memberId: SELF_ID,
    title: "CT Head — Non-contrast",
    category: "radiology",
    hospitalId: "h1",
    doctor: "Dr. Manish Pradhan (Radiologist)",
    date: ago(40, 10, 15),
    source: "hospital",
    findings: "No intracranial haemorrhage. Grey-white matter differentiation is preserved. Midline structures are central.",
    impression: "No acute intracranial abnormality.",
    file: hospitalFile("KVTH_CT_head.pdf", 4198),
  },
  {
    id: "r1",
    memberId: SELF_ID,
    title: "Complete Blood Count",
    category: "lab",
    hospitalId: "h3",
    doctor: "Dr. Prakash Adhikari",
    date: ago(3, 11, 20),
    source: "hospital",
    summary: "Haemoglobin and red cell indices below reference range.",
    results: [
      { name: "Haemoglobin", value: 11.4, unit: "g/dL", low: 12, high: 15.5, explanation: "Haemoglobin carries oxygen in your blood. Your value is slightly below the usual range for adult women, which can happen with low iron." },
      { name: "RBC count", value: 4.1, unit: "×10⁶/µL", low: 4.2, high: 5.4, explanation: "The number of red blood cells is a little below the usual range." },
      { name: "MCV", value: 78, unit: "fL", low: 80, high: 100, explanation: "MCV is the average size of red blood cells. Smaller cells are often seen with iron deficiency." },
      { name: "WBC count", value: 7.2, unit: "×10³/µL", low: 4, high: 11, explanation: "White blood cells help fight infection. Your value is within the usual range." },
      { name: "Platelets", value: 245, unit: "×10³/µL", low: 150, high: 400, explanation: "Platelets help blood clot. Your value is within the usual range." },
    ],
    doctorNote: { text: "Haemoglobin is mildly low, consistent with iron deficiency. Continue the iron tablets and repeat the test in 8 weeks.", by: "Dr. Prakash Adhikari, MD" },
    file: hospitalFile("BDC_CBC_report.pdf", 2458),
  },
  {
    id: "r2",
    memberId: SELF_ID,
    title: "Lipid Profile",
    category: "lab",
    hospitalId: "h3",
    doctor: "Dr. Prakash Adhikari",
    date: ago(3, 11, 25),
    source: "hospital",
    summary: "Total cholesterol, LDL and triglycerides above desirable levels.",
    results: [
      { name: "Total cholesterol", value: 212, unit: "mg/dL", high: 200, explanation: "Total cholesterol is slightly above the desirable level of 200 mg/dL." },
      { name: "LDL cholesterol", value: 138, unit: "mg/dL", high: 100, explanation: "LDL is often called 'bad' cholesterol. Your value is above the optimal level." },
      { name: "HDL cholesterol", value: 48, unit: "mg/dL", low: 50, explanation: "HDL is often called 'good' cholesterol. Values of 50 mg/dL or more are preferred for women." },
      { name: "Triglycerides", value: 165, unit: "mg/dL", high: 150, explanation: "Triglycerides are a type of fat in the blood. Your value is mildly above the usual range." },
    ],
    file: hospitalFile("BDC_Lipid_report.pdf", 1310),
  },
  {
    id: "r3",
    memberId: SELF_ID,
    title: "Thyroid Function Test",
    category: "lab",
    hospitalId: "h2",
    doctor: "Dr. Sabina Karki",
    date: ago(41, 10),
    source: "hospital",
    summary: "TSH and Free T4 within reference range.",
    results: [
      { name: "TSH", value: 3.1, unit: "µIU/mL", low: 0.4, high: 4.0, explanation: "TSH controls your thyroid gland. Your value is within the usual range." },
      { name: "Free T4", value: 1.2, unit: "ng/dL", low: 0.8, high: 1.8, explanation: "Free T4 is a thyroid hormone. Your value is within the usual range." },
    ],
    file: hospitalFile("LCH_TFT.pdf", 905),
  },
  {
    id: "r5",
    memberId: SELF_ID,
    title: "Ultrasound — Abdomen and Pelvis",
    category: "radiology",
    hospitalId: "h1",
    doctor: "Dr. Manish Pradhan (Radiologist)",
    date: ago(62, 14),
    source: "hospital",
    findings:
      "Liver is normal in size (13.2 cm) with mildly increased echogenicity. No focal lesion. Gall bladder well distended, no calculi. CBD not dilated. Both kidneys normal in size and echotexture. Uterus and ovaries appear normal.",
    impression: "Grade I fatty liver. No other significant abnormality.",
    file: hospitalFile("KVTH_USG_abdomen.pdf", 3277),
  },
  {
    id: "r6",
    memberId: SELF_ID,
    title: "Prescription — Medicine OPD",
    category: "prescription",
    hospitalId: "h1",
    doctor: "Dr. Prakash Adhikari",
    date: ago(60, 12),
    source: "hospital",
    summary: "Iron and folic acid supplementation for 3 months. Review with repeat CBC.",
    medications: [
      { name: "Ferrous sulphate 200 mg", dose: "1 tablet", frequency: "Once daily after breakfast", duration: "90 days" },
      { name: "Folic acid 5 mg", dose: "1 tablet", frequency: "Once daily", duration: "90 days" },
      { name: "Calcium + Vitamin D3 500 mg", dose: "1 tablet", frequency: "Once daily at night", duration: "60 days" },
    ],
    file: hospitalFile("KVTH_OPD_prescription.pdf", 892),
  },
  {
    id: "r8",
    memberId: SELF_ID,
    title: "Iron deficiency anaemia",
    category: "diagnosis",
    hospitalId: "h1",
    doctor: "Dr. Prakash Adhikari",
    date: ago(60, 12, 10),
    source: "hospital",
    summary: "Clinical diagnosis based on fatigue for 2 months and low haemoglobin (10.9 g/dL). Advised dietary changes and oral iron.",
    file: hospitalFile("KVTH_OPD_note.pdf", 640),
  },
  {
    id: "r4",
    memberId: SELF_ID,
    title: "Chest X-ray — PA view",
    category: "radiology",
    hospitalId: "h1",
    doctor: "Dr. Manish Pradhan (Radiologist)",
    date: ago(128, 9, 40),
    source: "hospital",
    findings: "Both lung fields are clear. Cardiac size is within normal limits. Costophrenic angles are clear. Bony thorax is unremarkable.",
    impression: "Normal chest radiograph.",
    file: hospitalFile("KVTH_CXR.pdf", 2970),
  },
  {
    id: "r7",
    memberId: SELF_ID,
    title: "Discharge Summary — Acute gastroenteritis",
    category: "discharge",
    hospitalId: "h2",
    doctor: "Dr. Bikash Gurung",
    date: ago(302, 16),
    source: "hospital",
    summary:
      "Admitted for 2 days with vomiting and loose stools with mild dehydration. Treated with IV fluids and antiemetics. Stable at discharge, tolerating oral diet. Advised ORS, soft diet, and follow-up if fever or blood in stool.",
    medications: [
      { name: "ORS", dose: "1 sachet in 1 L water", frequency: "After each loose stool", duration: "3 days" },
      { name: "Zinc 20 mg", dose: "1 tablet", frequency: "Once daily", duration: "10 days" },
    ],
    file: hospitalFile("LCH_discharge.pdf", 1843),
  },
  {
    id: "r9",
    memberId: "m-kamala",
    title: "HbA1c and Fasting Blood Sugar",
    category: "lab",
    hospitalId: "h2",
    doctor: "Dr. Sabina Karki",
    date: ago(10, 8, 30),
    source: "hospital",
    summary: "HbA1c above target for diabetes control.",
    results: [
      { name: "HbA1c", value: 7.4, unit: "%", high: 7.0, explanation: "HbA1c reflects average blood sugar over about 3 months. The common target for people with diabetes is below 7%." },
      { name: "Fasting blood sugar", value: 142, unit: "mg/dL", low: 70, high: 99, explanation: "Blood sugar after an overnight fast is above the usual range." },
      { name: "Serum creatinine", value: 0.9, unit: "mg/dL", low: 0.6, high: 1.1, explanation: "Creatinine reflects kidney function. Your value is within the usual range." },
    ],
    file: hospitalFile("LCH_HbA1c.pdf", 1120),
  },
  {
    id: "r10",
    memberId: "m-anvi",
    title: "Prescription — Paediatric OPD",
    category: "prescription",
    hospitalId: "h2",
    doctor: "Dr. Anjana Rai",
    date: ago(25, 11),
    source: "hospital",
    summary: "Allergic rhinitis. Antihistamine for 7 days.",
    medications: [{ name: "Cetirizine syrup 5 mg/5 mL", dose: "5 mL", frequency: "Once daily at night", duration: "7 days" }],
    file: hospitalFile("LCH_paeds_rx.pdf", 512),
  },
  {
    id: "r11",
    memberId: "m-rajan",
    title: "Liver Function Test",
    category: "lab",
    hospitalId: "h3",
    date: ago(92, 10),
    source: "hospital",
    summary: "All values within reference range.",
    results: [
      { name: "ALT (SGPT)", value: 34, unit: "U/L", low: 7, high: 56, explanation: "ALT is a liver enzyme. Your value is within the usual range." },
      { name: "AST (SGOT)", value: 28, unit: "U/L", low: 10, high: 40, explanation: "AST is a liver enzyme. Your value is within the usual range." },
      { name: "Total bilirubin", value: 0.8, unit: "mg/dL", low: 0.3, high: 1.2, explanation: "Bilirubin is produced when red blood cells break down. Your value is within the usual range." },
    ],
    file: hospitalFile("BDC_LFT.pdf", 1406),
  },
];

export const accessRequests: AccessRequest[] = [
  { id: "req1", doctorId: "d3", at: ago(0, 8, 45), purpose: "Cardiology consultation — review of lipid profile and family history", status: "pending" },
];

export const accessGrants: AccessGrant[] = [
  { id: "g1", doctorId: "d1", grantedAt: ago(3, 12), expiresAt: ahead(4), scope: "full", recordIds: [] },
  { id: "g2", doctorId: "d2", grantedAt: ago(41, 10), expiresAt: ago(34), scope: "selected", recordIds: ["r3"] },
  { id: "g3", doctorId: "d4", grantedAt: ago(150, 9), expiresAt: ago(120), scope: "selected", recordIds: ["r4"], revokedAt: ago(140, 17) },
];

export const auditLog: AuditEvent[] = [
  { id: "a1", at: ago(0, 8, 45), kind: "request", actor: "Dr. Nirajan Thapa", detail: "Requested access to your records" },
  { id: "a2", at: ago(2, 15, 10), kind: "view", actor: "Dr. Prakash Adhikari", detail: "Viewed Complete Blood Count" },
  { id: "a3", at: ago(2, 15, 12), kind: "view", actor: "Dr. Prakash Adhikari", detail: "Viewed Lipid Profile" },
  { id: "a4", at: ago(3, 12), kind: "grant", actor: "You", detail: "Granted full history access to Dr. Prakash Adhikari for 7 days" },
  { id: "a5", at: ago(3, 11, 30), kind: "upload", actor: "Bagmati Diagnostic Centre", detail: "Delivered 2 lab reports" },
  { id: "a6", at: ago(40, 9, 5), kind: "view", actor: "Dr. Sabina Karki", detail: "Viewed Thyroid Function Test" },
  { id: "a7", at: ago(41, 10), kind: "grant", actor: "You", detail: "Granted access to 1 record to Dr. Sabina Karki for 7 days" },
  { id: "a8", at: ago(140, 17), kind: "revoke", actor: "You", detail: "Revoked access for Dr. Rupa Maharjan" },
];

export const medicines: Medicine[] = [
  { id: "med1", memberId: SELF_ID, name: "Ferrous sulphate", strength: "200 mg", instructions: "After breakfast", times: ["08:00"], startDate: ago(60), endDate: ahead(30), prescribedBy: "Dr. Prakash Adhikari", remindersOn: true },
  { id: "med2", memberId: SELF_ID, name: "Folic acid", strength: "5 mg", instructions: "After breakfast", times: ["08:00"], startDate: ago(60), endDate: ahead(30), prescribedBy: "Dr. Prakash Adhikari", remindersOn: true },
  { id: "med3", memberId: SELF_ID, name: "Calcium + Vitamin D3", strength: "500 mg", instructions: "At bedtime", times: ["21:00"], startDate: ago(60), prescribedBy: "Dr. Prakash Adhikari", remindersOn: false },
  { id: "med4", memberId: "m-kamala", name: "Amlodipine", strength: "5 mg", instructions: "Morning, with water", times: ["07:30"], startDate: ago(400), prescribedBy: "Dr. Sabina Karki", remindersOn: true },
  { id: "med5", memberId: "m-kamala", name: "Metformin", strength: "500 mg", instructions: "With meals", times: ["08:30", "20:30"], startDate: ago(400), prescribedBy: "Dr. Sabina Karki", remindersOn: true },
];

export const doseLog: DoseLog[] = [];

const bpSeries: [number, number, number, number][] = [
  [28, 146, 92, 78], [25, 144, 90, 80], [22, 148, 94, 82], [19, 140, 88, 76], [16, 142, 90, 79],
  [13, 138, 86, 74], [10, 136, 88, 77], [7, 134, 84, 75], [4, 132, 84, 72], [1, 130, 82, 74],
];
export const bpReadings: (BPReading & { memberId: string })[] = [
  ...bpSeries.map(([d, s, di, p], i) => ({ id: `bpk${i}`, memberId: "m-kamala", at: ago(d, 7, 15), systolic: s, diastolic: di, pulse: p })),
  { id: "bps1", memberId: SELF_ID, at: ago(20, 8), systolic: 112, diastolic: 74, pulse: 70 },
  { id: "bps2", memberId: SELF_ID, at: ago(9, 8), systolic: 116, diastolic: 76, pulse: 72 },
  { id: "bps3", memberId: SELF_ID, at: ago(2, 8), systolic: 114, diastolic: 72, pulse: 68 },
];

const sugarSeries: [number, number, SugarReading["context"]][] = [
  [27, 152, "fasting"], [26, 208, "post-meal"], [23, 146, "fasting"], [20, 196, "post-meal"], [17, 138, "fasting"],
  [14, 184, "post-meal"], [11, 141, "fasting"], [8, 176, "post-meal"], [5, 132, "fasting"], [2, 128, "fasting"],
];
export const sugarReadings: (SugarReading & { memberId: string })[] = sugarSeries.map(([d, v, c], i) => ({
  id: `sg${i}`,
  memberId: "m-kamala",
  at: ago(d, c === "fasting" ? 7 : 14),
  value: v,
  context: c,
}));

export const notifications: AppNotification[] = [
  { id: "n1", at: ago(0, 8, 45), kind: "access", title: "Access request from Dr. Nirajan Thapa", body: "Cardiology · Pokhara Regional Medical Centre. Review before they can see any record.", read: false, href: "/consent/req1" },
  { id: "n2", at: ago(3, 11, 30), kind: "report", title: "2 new lab reports", body: "Complete Blood Count and Lipid Profile from Bagmati Diagnostic Centre.", read: false, href: "/record/r1" },
  { id: "n3", at: ago(10, 9), kind: "family", title: "New report for Kamala Shrestha", body: "HbA1c and Fasting Blood Sugar from Lalitpur City Hospital.", read: true, href: "/record/r9" },
  { id: "n4", at: ago(25, 12), kind: "family", title: "Prescription added for Anvi", body: "Paediatric OPD, Lalitpur City Hospital.", read: true, href: "/record/r10" },
  { id: "n5", at: ago(34, 18), kind: "access", title: "Access expired", body: "Dr. Sabina Karki can no longer view your Thyroid Function Test.", read: true, href: "/consents" },
];
