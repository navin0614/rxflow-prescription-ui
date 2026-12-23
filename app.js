/* ============================================================================
   WELLDONE HEALTH — RXFLOW PRESCRIPTION UI (Client-Side State Engine)
   100% self-contained, localStorage-persisted, no backend required.
   ============================================================================ */

const STORAGE_KEY = "welldone_rxflow_state_v11";

const DEFAULT_EMR_SECTIONS = [
  { key: "history", label: "Medical History", desc: "Past medical & family history", bar: "#003056", visible: true },
  { key: "vitals", label: "Vitals Signs", desc: "Display vitals signs section in EMR", bar: "#16A34A", visible: true },
  { key: "complaints", label: "Complaints", desc: "Display symptoms section in EMR", bar: "#84CC16", visible: true },
  { key: "findings", label: "Findings", desc: "Display clinical findings section in EMR", bar: "#0284C7", visible: true },
  { key: "diagnosis", label: "Diagnosis", desc: "Display diagnosis section in EMR", bar: "#0D9488", visible: true },
  { key: "summary", label: "Summary", desc: "Display clinical summary section in EMR", bar: "#DC2626", visible: true },
  { key: "medicines", label: "Medicines", desc: "Display medicines table in EMR", bar: "#9333EA", visible: true },
  { key: "investigation", label: "Investigation", desc: "Display lab investigation results", bar: "#7C3AED", visible: true },
  { key: "followup", label: "Follow Up", desc: "Display follow-up scheduling", bar: "#0F172A", visible: true },
  { key: "advice", label: "Advice", desc: "Display patient advice checklist", bar: "#F59E0B", visible: true },
  { key: "diagnostics", label: "Diagnostic Tests", desc: "Display tests for next visit", bar: "#EF4444", visible: true },
];

const DEFAULT_CS_TEMPLATES = [
  {
    id: "cst_dengue",
    title: "Dengue Fever",
    complaints: ["Dengue Fever", "High Temperature", "Body Ache"],
    diagnosis: ["Dengue Fever (Suspected)"],
    meds: [{ name: "PARACETAMOL 500 MG TAB", freq: "1-0-1", timing: "After Food", days: 5, notes: "Paracetamol 500 mg" }],
    diagnostics: ["Protein Total", "Body Fluids", "CBC"],
    advice: ["Drink plenty of fluids & ORS", "Avoid NSAIDs/Aspirin"],
  },
  {
    id: "cst_food",
    title: "Food Poisoning",
    complaints: ["Fever", "Dry Cough", "Runny nose"],
    diagnosis: ["Food Poisoning"],
    meds: [
      { name: "TAB. PARACETAMOL 500MG", freq: "1-0-1", timing: "After Food", days: 3, notes: "Paracetamol 500 mg" },
      { name: "SYP. ORS SACHET", freq: "After each loose stool", timing: "Mix in 1 glass of water", days: 3, notes: "Oral Rehydration Salts" },
    ],
    diagnostics: ["Complete Blood Count (CBC)"],
    advice: ["Drink Adequate Water, Light Food", "Plenty of rest"],
  },
  {
    id: "cst_gastritis",
    title: "Acute Gastritis",
    complaints: ["Acidity", "Epigastric pain"],
    diagnosis: ["Acute Gastritis"],
    meds: [{ name: "TAB. PANTOPRAZOLE 40MG", freq: "1-0-0", timing: "Before Breakfast", days: 14, notes: "Pantoprazole 40 mg" }],
    diagnostics: [],
    advice: ["Avoid spicy and oily foods", "Eat small frequent meals"],
  },
];

const GROUP_ENABLED_SECTIONS = new Set(["complaints", "findings", "diagnosis", "medicines", "investigation", "advice", "diagnostics"]);

const DEFAULT_CS_GROUPS = {
  complaints: [
    { id: "grp_c1", name: "Viral Fever Set", items: ["Fever", "Body Ache", "Headache"] },
    { id: "grp_c2", name: "Cold & Cough", items: ["Cough", "Sore Throat", "Cold / Coryza"] },
  ],
  findings: [
    { id: "grp_f1", name: "Normal Chest & Heart", items: ["Bilateral chest clear", "Normal S1/S2"] },
  ],
  diagnosis: [
    { id: "grp_d1", name: "URI Protocol", items: ["Upper Respiratory Infection"] },
  ],
  medicines: [
    {
      id: "grp_m1",
      name: "Fever Starter Rx",
      items: [
        { name: "Paracetamol 650mg (Dolo)", freq: "1-0-1", timing: "After Food", days: 5, notes: "" },
        { name: "Cetirizine 10mg", freq: "0-0-1", timing: "After Food", days: 5, notes: "" },
      ],
    },
  ],
  investigation: [
    {
      id: "grp_i1",
      name: "Renal Baseline",
      items: [{ name: "Serum Creatinine", result: "1.0", unit: "mg/dL", ref: "0.6-1.2" }],
    },
  ],
  advice: [
    { id: "grp_a1", name: "Hydration & Rest", items: ["Drink plenty of water", "Plenty of rest", "Light easily digestible diet"] },
  ],
  diagnostics: [
    { id: "grp_t1", name: "Fever Panel", items: ["CBC", "CRP"] },
    { id: "grp_t2", name: "Annual Checkup", items: ["HbA1c", "Lipid Profile", "LFT", "KFT"] },
  ],
};

const DEFAULT_REF_DOCTORS = [
  { id: "ref_1", name: "Dr. Nilesh Bhamare", qual: "MBBS", distance: "2.4 km away", phone: "8551858591", hospital: "Bhamare Hospital - Pimpalner" },
  { id: "ref_2", name: "Dr. Dipak Sharma", qual: "MD Medicine", distance: "3.1 km away", phone: "9822044512", hospital: "City Care Specialty, Nashik" },
  { id: "ref_3", name: "Dr. Snehal Deshmukh", qual: "MS Ortho", distance: "4.8 km away", phone: "9765011223", hospital: "Sahyadri Hospital, Nashik" },
];

const DEFAULT_VITALS_CONFIG = [
  { key: "weight", label: "Weight", visible: true, type: "Number", unit: "kg", units: ["kg", "lb"], mode: "Wt" },
  { key: "pulse", label: "Pulse", visible: true, type: "Number", unit: "bpm", units: ["bpm", "Min"], mode: "HR/P" },
  { key: "bp", label: "Blood Pressure", visible: true, type: "Number", unit: "mmHg", units: ["mmHg"], mode: "Bp" },
  { key: "temp", label: "Temperature", visible: true, type: "Number", unit: "°F", units: ["°F", "°C"], mode: "Temp" },
  { key: "height", label: "Height", visible: true, type: "Number", unit: "cm", units: ["cm", "in"], mode: "Ht" },
  { key: "spo2", label: "SPO2", visible: true, type: "Number", unit: "%", units: ["%"], mode: "SpO2" },
  { key: "waist", label: "Waist", visible: false, type: "Number", unit: "cm", units: ["cm", "in"], mode: "Wc" },
  { key: "rr", label: "Respiratory Rate", visible: true, type: "Number", unit: "/min", units: ["/min"], mode: "RR" },
  { key: "sugar", label: "Blood Sugar", visible: true, type: "Number", unit: "mg/dL", units: ["mg/dL", "mmol/L"], mode: "BS" },
];

const DEFAULT_CALCS_CONFIG = [
  { key: "bmi", label: "BMI", enabled: true },
  { key: "bsa", label: "BSA", enabled: true },
  { key: "edd", label: "EDD", enabled: false },
  { key: "whr", label: "Waist-hip-ratio", enabled: false },
  { key: "quicki", label: "Quicki", enabled: false },
  { key: "child", label: "Child", enabled: false },
  { key: "meld", label: "Meld", enabled: false },
  { key: "egfr", label: "eGFR (CKD-EPI 2021)", enabled: false },
];

const DEFAULT_SERVICES = [
  { id: "svc_first", name: "First Consult", price: 200, custom: false },
  { id: "svc_follow", name: "Follow up", price: 100, custom: false },
  { id: "svc_full", name: "Full Body Checkup", price: 1500, custom: false },
];

const SAMPLE_ABHA_RECORDS = [
  {
    id: "abrec_1",
    category: "Lab Reports",
    iconClass: "lab",
    iconEmoji: "🧪",
    title: "SARS-CoV-2 Rapid Antigen Test",
    facility: "Arpan Pathology Laboratory",
    date: "2026-03-15",
    time: "01:45 PM",
    summary: "Result: NEGATIVE · Sample: Nasopharyngeal swab · Verified by Dr. S. Deshpande (MD Pathology).",
  },
  {
    id: "abrec_2",
    category: "Lab Reports",
    iconClass: "lab",
    iconEmoji: "🧪",
    title: "Complete Blood Count (CBC)",
    facility: "Metropolis Healthcare Labs",
    date: "2026-04-20",
    time: "09:20 AM",
    summary: "Hb: 14.3 g/dL · WBC: 6,100 /µL · Platelets: 2,62,000 /µL · All parameters within normal limits.",
  },
  {
    id: "abrec_3",
    category: "Prescriptions",
    iconClass: "rx",
    iconEmoji: "℞",
    title: "OPD Prescription — Viral Fever",
    facility: "Krishana Clinic, Nashik",
    date: "2026-04-12",
    time: "11:10 AM",
    summary: "Rx: Paracetamol 650mg (1-0-1 × 5d), Vitamin C 500mg (OD × 10d). Advice: Rest & warm fluids.",
  },
  {
    id: "abrec_4",
    category: "Consultations",
    iconClass: "consult",
    iconEmoji: "🩺",
    title: "General Physician Consultation",
    facility: "Welldone City Care",
    date: "2026-02-28",
    time: "05:30 PM",
    summary: "Routine annual wellness evaluation. BP 120/78 mmHg, Pulse 72 bpm, SpO₂ 99%.",
  },
  {
    id: "abrec_5",
    category: "Imaging",
    iconClass: "imaging",
    iconEmoji: "🖼",
    title: "Chest X-Ray (PA View)",
    facility: "Apex Diagnostics Center",
    date: "2026-01-22",
    time: "03:15 PM",
    summary: "Normal bilateral lung fields, clear costophrenic angles, normal cardiothoracic ratio.",
  },
  {
    id: "abrec_6",
    category: "Discharge Summary",
    iconClass: "discharge",
    iconEmoji: "📋",
    title: "Day-Care Observation Summary",
    facility: "Sahyadri Specialty Hospital",
    date: "2026-01-10",
    time: "06:00 PM",
    summary: "Admitted for acute dehydration & observation. Managed with IV fluids. Discharged stable.",
  },
];

const DESIGN_FOUNDATION_SWATCHES = [
  { name: "Brand", hex: "#01549A" },
  { name: "Secondary color", hex: "#F0F8FF" },
  { name: "Hyperlinks / CTAs", hex: "#01549A" },
  { name: "H1 – Screen Title", hex: "#003056" },
  { name: "H2 – Section Head", hex: "#2C3E50" },
  { name: "H3 – Label", hex: "#01549A" },
  { name: "Body / Muted", hex: "#2C3E50" },
  { name: "Secondary Text", hex: "#2C3E50" },
  { name: "Caption", hex: "#5D7A8A" },
  { name: "Placeholder (Brand)", hex: "#7BC3FE" },
  { name: "Placeholder", hex: "#5D7A8A" },
  { name: "Placeholder 2", hex: "#5D7A8A" },
  { name: "Disabled", hex: "#B8CDD8" },
  { name: "App Background", hex: "#F7FAFB" },
  { name: "Card bg", hex: "#FFFFFF" },
  { name: "info_bg", hex: "#E6F1FA" },
  { name: "Dividers", hex: "#D9E6EE" },
  { name: "Border default", hex: "#7BC3FE" },
  { name: "Success", hex: "#22C55E" },
  { name: "Success_bg", hex: "#E6F5EE" },
  { name: "Success border", hex: "#0D8A4E33" },
  { name: "Warning", hex: "#F59E0B" },
  { name: "Warning_bg", hex: "#FFF3DC" },
  { name: "Warning border", hex: "#C67C0033" },
  { name: "Error", hex: "#EF4444" },
  { name: "Error_bg", hex: "#FDEDEB" },
  { name: "Error border", hex: "#C0392B33" },
  { name: "Error message", hex: "#EF4444" },
  { name: "Feedback info_bg", hex: "#E6F1FA" },
  { name: "Feedback Info border", hex: "#01549A33" },
];

const MEDICINE_CATALOG = [
  "Paracetamol 500mg",
  "Paracetamol 650mg (Dolo)",
  "Amoxicillin 500mg",
  "Amoxicillin + Clavulanic Acid 625mg",
  "Azithromycin 500mg",
  "Pantoprazole 40mg",
  "Omeprazole 20mg",
  "Cetirizine 10mg",
  "Levocetirizine 5mg",
  "Ibuprofen 400mg",
  "Metformin 500mg",
  "Telmisartan 40mg",
  "Amlodipine 5mg",
  "Atorvastatin 10mg",
  "Montelukast 10mg",
  "ORS Powder Sachet",
  "Vitamin D3 60000 IU",
  "Vitamin C 500mg",
  "Domperidone 10mg",
  "Ondansetron 4mg",
];

const COMPLAINT_SUGGESTIONS = ["Fever", "Cough", "Cold / Coryza", "Headache", "Body Ache", "Acidity", "Fatigue", "Sore Throat"];
const DIAGNOSIS_SUGGESTIONS = ["Viral Fever", "Upper Respiratory Infection", "Acute Gastritis", "Essential Hypertension", "Type 2 Diabetes", "Allergic Rhinitis", "Migraine"];
const LAB_SUGGESTIONS = ["CBC", "CRP", "HbA1c", "Fasting Blood Sugar", "Lipid Profile", "LFT", "KFT", "Urine Routine", "Chest X-Ray"];

const RX_TEMPLATES = [
  {
    id: "viral",
    label: "Viral Fever",
    complaints: ["Fever", "Body Ache", "Headache"],
    diagnosis: ["Viral Fever"],
    labs: ["CBC", "CRP"],
    advice: "Adequate bed rest, plenty of warm fluids, tepid sponging if fever > 101°F. Return immediately if red-flag symptoms develop.",
    meds: [
      { name: "Paracetamol 650mg (Dolo)", dose: "1 Tab", freq: "1-0-1", timing: "After Food", days: 5, notes: "10 tabs" },
      { name: "Cetirizine 10mg", dose: "1 Tab", freq: "0-0-1", timing: "After Food", days: 5, notes: "5 tabs" },
      { name: "Vitamin C 500mg", dose: "1 Tab", freq: "1-0-0", timing: "After Food", days: 10, notes: "10 tabs" },
    ],
  },
  {
    id: "gerd",
    label: "GERD / Acidity",
    complaints: ["Acidity", "Epigastric Burning", "Nausea"],
    diagnosis: ["Acute Gastritis"],
    labs: [],
    advice: "Avoid spicy, oily foods and late-night meals. Eat small, frequent meals and elevate head end while sleeping.",
    meds: [
      { name: "Pantoprazole 40mg", dose: "1 Tab", freq: "1-0-0", timing: "Before Food", days: 14, notes: "14 tabs" },
      { name: "Domperidone 10mg", dose: "1 Tab", freq: "1-0-1", timing: "Before Food", days: 7, notes: "14 tabs" },
    ],
  },
  {
    id: "htn",
    label: "HTN Follow-up",
    complaints: ["Routine Follow-up"],
    diagnosis: ["Essential Hypertension"],
    labs: ["Lipid Profile", "KFT"],
    advice: "Low-sodium diet (<5g/day), brisk walking 30 mins daily, maintain home BP log morning and evening.",
    meds: [
      { name: "Telmisartan 40mg", dose: "1 Tab", freq: "1-0-0", timing: "After Food", days: 30, notes: "30 tabs" },
      { name: "Amlodipine 5mg", dose: "1 Tab", freq: "0-0-1", timing: "After Food", days: 30, notes: "30 tabs" },
    ],
  },
  {
    id: "uri",
    label: "URI / Throat",
    complaints: ["Sore Throat", "Cough", "Cold / Coryza"],
    diagnosis: ["Upper Respiratory Infection"],
    labs: [],
    advice: "Warm saline gargles 3 times a day, steam inhalation twice daily, avoid cold beverages.",
    meds: [
      { name: "Amoxicillin + Clavulanic Acid 625mg", dose: "1 Tab", freq: "1-0-1", timing: "After Food", days: 5, notes: "10 tabs" },
      { name: "Levocetirizine 5mg", dose: "1 Tab", freq: "0-0-1", timing: "After Food", days: 5, notes: "5 tabs" },
      { name: "Paracetamol 500mg", dose: "1 Tab", freq: "SOS", timing: "After Food", days: 3, notes: "As needed" },
    ],
  },
];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatCurrency(val) {
  return "₹" + Number(val || 0).toLocaleString("en-IN");
}

function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

function generateAbhaNumber() {
  const seg = (len) => String(Math.floor(Math.random() * 10 ** len)).padStart(len, "0");
  return `${seg(2)}-${seg(4)}-${seg(4)}-${seg(4)}`;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getInitials(name) {
  return String(name || "P")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
}

/* ==================== DEFAULT SEED DATA ==================== */
function createDefaultState() {
  const today = todayISO();
  return {
    doctor: {
      name: "Dr. Waghmare",
      initials: "DW",
      qualifications: "MBBS, MD (General Medicine)",
      regNo: "MH-48291",
      footerNote: "Digital Prescription generated via Welldone Health · Valid for 30 days.",
    },
    activeClinicId: "clinic_krishana",
    clinics: [
      {
        id: "clinic_krishana",
        name: "Krishana Clinic",
        address: "College Road, Near Jehan Circle, Nashik 422005",
        phone: "+91 98220 44120",
        fee: 500,
        timings: "Mon–Sat · 9:30 AM – 2:00 PM, 5:30 PM – 9:00 PM",
      },
      {
        id: "clinic_city",
        name: "Welldone City Care",
        address: "MG Road, Suite 204, Nashik 422001",
        phone: "+91 98220 88109",
        fee: 600,
        timings: "Mon–Fri · 10:00 AM – 6:00 PM",
      },
      {
        id: "clinic_shivaji",
        name: "Shivaji Nagar Polyclinic",
        address: "Gangapur Link Road, Nashik 422013",
        phone: "+91 98220 77331",
        fee: 450,
        timings: "Tue–Sun · 4:00 PM – 9:00 PM",
      },
    ],
    patients: [
      {
        id: "pat_1",
        uhid: "WD-1041",
        name: "Navin Kumar Waghmare",
        age: 22,
        gender: "Male",
        phone: "7878856745",
        blood: "O+",
        allergies: ["Penicillin"],
        abhaNumber: "91-9889-8989-5666",
        abhaAddress: "91-9889-8989-5666@abdm",
        avatarColor: "pink",
        lastVisit: today,
        consentRequest: null,
        abhaRecords: [],
        careContexts: [],
        ehrDocs: [
          { id: "doc_1", name: "Prescription_Scan.jpg", date: "25/04/2026", type: "RX", kind: "img" },
          { id: "doc_2", name: "Blood_Test_Report.pdf", date: "29/04/2026", type: "Lab Report", kind: "pdf" },
        ],
        vitalsHistory: [
          { date: "07 Jan", dateTime: "2026-01-07  09:30", weight: 65, pulse: 72, sys: 118, dia: 78, bpPosition: "Sitting", temp: 98.4, spo2: 98, rr: 16, sugar: 92 },
          { date: "21 Jan", dateTime: "2026-01-21  10:15", weight: 66, pulse: 76, sys: 122, dia: 80, bpPosition: "Sitting", temp: 98.8, spo2: 94, rr: 17, sugar: 95 },
          { date: "05 Feb", dateTime: "2026-02-05  11:00", weight: 65.5, pulse: 80, sys: 130, dia: 85, bpPosition: "Standing", temp: 99.1, spo2: 96, rr: 18, sugar: 105 },
          { date: "10 Mar", dateTime: "2026-03-10  09:00", weight: 67, pulse: 68, sys: 115, dia: 75, bpPosition: "Lying down", temp: 98.2, spo2: 99, rr: 15, sugar: 88 },
          { date: "10 Mar", dateTime: "2026-03-10  12:30", weight: 66.5, pulse: 75, sys: 125, dia: 82, bpPosition: "Sitting", temp: 98.6, spo2: 98, rr: 16, sugar: 100 },
          { date: "01 Apr", dateTime: "2026-04-01  10:00", weight: 67.5, pulse: 88, sys: 135, dia: 88, bpPosition: "Sitting", temp: 99.5, spo2: 95, rr: 20, sugar: 118 },
          { date: "16 Apr", dateTime: "2026-04-16  09:45", weight: 66, pulse: 72, sys: 115, dia: 85, bpPosition: "Sitting", temp: 98.4, spo2: 98, rr: 16, sugar: 96 },
        ],
        cbcHistory: [
          { date: "12 Jan", hb: 13.4, wbc: 6.8, plt: 240 },
          { date: "15 Feb", hb: 13.8, wbc: 6.2, plt: 255 },
          { date: "20 Mar", hb: 14.1, wbc: 5.9, plt: 268 },
          { date: "20 Apr", hb: 14.3, wbc: 6.1, plt: 262 },
        ],
        vaccinations: [
          { id: "v_1", name: "Influenza (annual)", date: "2025-11-05", status: "completed" },
          { id: "v_2", name: "Hepatitis B (Booster)", date: "2025-11-05", status: "completed" },
          { id: "v_3", name: "Tdap (Adult)", date: "2025-11-05", status: "completed" },
          { id: "v_4", name: "Influenza (next dose)", date: "2026-11-05", status: "upcoming" },
        ],
        growthHistory: [
          { label: "Jan", height: 159 },
          { label: "Feb", height: 165 },
          { label: "Mar", height: 172 },
          { label: "Apr", height: 178 },
        ],
        dentalProcedures: [
          { id: "dp_1", name: "Root canal Therapy - Tooth 16", dateLabel: "Started 12 Apr 2026", status: "completed" },
          { id: "dp_2", name: "Braces Adjustment - Visit 3 of 12", dateLabel: "Due 18 May 2026", status: "upcoming" },
        ],
        dentalMap: { 16: "crown", 24: "filled" },
      },
      {
        id: "pat_2",
        uhid: "WD-1042",
        name: "Meena Joshi",
        age: 22,
        gender: "Female",
        phone: "8979653985",
        blood: "B+",
        allergies: [],
        abhaNumber: "",
        abhaAddress: "91-7586-8989-6547@abdm",
        avatarColor: "orange",
        lastVisit: today,
      },
      {
        id: "pat_3",
        uhid: "WD-1043",
        name: "Rahul Patil",
        age: 22,
        gender: "Male",
        phone: "9895654658",
        blood: "A+",
        allergies: ["Sulfa drugs"],
        abhaNumber: "",
        abhaAddress: "91-4578-8989-7878@abdm",
        avatarColor: "purple",
        lastVisit: today,
      },
      {
        id: "pat_4",
        uhid: "WD-1044",
        name: "Vikram Kulkarni",
        age: 22,
        gender: "Male",
        phone: "9875322565",
        blood: "AB+",
        allergies: [],
        abhaNumber: "",
        abhaAddress: "91-5642-7885-7896@abdm",
        avatarColor: "blue",
        lastVisit: today,
      },
      {
        id: "pat_5",
        uhid: "WD-1045",
        name: "Sunita Ahire",
        age: 22,
        gender: "Female",
        phone: "8645579842",
        blood: "O-",
        allergies: [],
        abhaNumber: "",
        abhaAddress: "91-9889-5454-5666@abdm",
        avatarColor: "rose",
        lastVisit: today,
      },
      {
        id: "pat_6",
        uhid: "WD-1046",
        name: "Aarav Deshmukh",
        age: 34,
        gender: "Male",
        phone: "9823012345",
        blood: "A+",
        allergies: [],
        abhaNumber: "24-8812-4091-7734",
        abhaAddress: "24-8812-4091-7734@abdm",
        avatarColor: "blue",
        lastVisit: "2026-12-21",
      },
    ],
    queue: [
      { id: "q_1", token: 1, patientId: "pat_1", clinicId: "clinic_krishana", status: "waiting", visitType: "General Consultation", paymentStatus: "paid", delayed: false, reason: "General Consultation", addedAt: "09:42 AM" },
      { id: "q_2", token: 2, patientId: "pat_2", clinicId: "clinic_krishana", status: "waiting", visitType: "Follow Up", paymentStatus: "unpaid", delayed: false, reason: "Follow Up", addedAt: "09:55 AM" },
      { id: "q_3", token: 3, patientId: "pat_3", clinicId: "clinic_krishana", status: "waiting", visitType: "General Consultation", paymentStatus: "unpaid", delayed: false, reason: "General Consultation", addedAt: "10:12 AM" },
      { id: "q_4", token: 4, patientId: "pat_4", clinicId: "clinic_krishana", status: "waiting", visitType: "General Consultation", paymentStatus: "unpaid", delayed: false, reason: "General Consultation", addedAt: "10:25 AM" },
      { id: "q_5", token: 5, patientId: "pat_5", clinicId: "clinic_krishana", status: "waiting", visitType: "Follow Up", paymentStatus: "unpaid", delayed: true, delayNote: "Waiting 35 min", reason: "Follow Up", addedAt: "09:10 AM" },
      { id: "q_6", token: 6, patientId: "pat_6", clinicId: "clinic_krishana", status: "done", visitType: "General Consultation", paymentStatus: "paid", delayed: false, reason: "Routine check-up", addedAt: "08:50 AM" },
    ],
    prescriptions: [
      {
        id: "rx_seed_3",
        patientId: "pat_1",
        clinicId: "clinic_krishana",
        date: "2026-04-25",
        vitals: { bp: "120/76", pulse: "74", temp: "98.6", spo2: "99", weight: "68", height: "178" },
        complaints: ["Fever", "Headache"],
        diagnosis: ["Viral Fever"],
        labs: ["CBC"],
        meds: [
          { name: "Paracetamol 650mg (Dolo)", dose: "1 Tab", freq: "1-0-1", timing: "After Food", days: 5, notes: "10 tabs" },
          { name: "Vitamin C 500mg", dose: "1 Tab", freq: "1-0-0", timing: "After Food", days: 10, notes: "10 tabs" },
        ],
        advice: "Adequate rest and plenty of warm fluids.",
        followupDate: "2026-05-02",
      },
      {
        id: "rx_seed_4",
        patientId: "pat_1",
        clinicId: "clinic_krishana",
        date: "2026-04-15",
        vitals: { bp: "118/74", pulse: "72", temp: "98.4", spo2: "99", weight: "67.5", height: "177" },
        complaints: ["Sore Throat"],
        diagnosis: ["Upper Respiratory Infection"],
        labs: [],
        meds: [
          { name: "Cetirizine 10mg", dose: "1 Tab", freq: "0-0-1", timing: "After Food", days: 5, notes: "5 tabs" },
        ],
        advice: "Warm saline gargles twice daily.",
        followupDate: "",
      },
      {
        id: "rx_seed_5",
        patientId: "pat_1",
        clinicId: "clinic_krishana",
        date: "2026-04-16",
        vitals: { bp: "122/78", pulse: "76", temp: "98.6", spo2: "98", weight: "68", height: "178" },
        complaints: ["Acidity"],
        diagnosis: ["Acute Gastritis"],
        labs: [],
        meds: [
          { name: "Pantoprazole 40mg", dose: "1 Tab", freq: "1-0-0", timing: "Before Food", days: 7, notes: "7 tabs" },
        ],
        advice: "Avoid spicy meals.",
        followupDate: "",
      },
      {
        id: "rx_seed_6",
        patientId: "pat_1",
        clinicId: "clinic_krishana",
        date: "2026-04-01",
        vitals: { bp: "130/84", pulse: "82", temp: "99.1", spo2: "97", weight: "67", height: "178" },
        complaints: ["Fever", "Dry Cough", "Runny nose"],
        diagnosis: ["Food Poisoning"],
        labs: ["Complete Blood Count (CBC)"],
        meds: [
          { name: "TAB. PARACETAMOL 500MG", dose: "1 Tab", freq: "THRICE A DAY", timing: "When cough is troublesome", days: 1, notes: "Paracetamol 500 mg" },
          { name: "SYP. ORS SACHET", dose: "1 Sachet", freq: "AFTER EACH LOOSE STOOL", timing: "Mix in 1 glass of water", days: 3, notes: "Oral Rehydration Salts" },
        ],
        advice: "Plenty of rest, Avoid cold food",
        followupDate: "2026-04-08",
      },
      {
        id: "rx_seed_7",
        patientId: "pat_1",
        clinicId: "clinic_krishana",
        date: "2026-03-10",
        vitals: { bp: "115/75", pulse: "68", temp: "98.2", spo2: "99", weight: "66.5", height: "177" },
        complaints: ["Routine Wellness Check"],
        diagnosis: ["Normal Study"],
        labs: [],
        meds: [
          { name: "TAB. VITAMIN D3 60000 IU", dose: "1 Cap", freq: "ONCE WEEKLY", timing: "After Lunch", days: 4, notes: "Cholecalciferol" },
        ],
        advice: "Maintain balanced diet and regular exercise.",
        followupDate: "2026-04-10",
      },
      {
        id: "rx_seed_1",
        patientId: "pat_4",
        clinicId: "clinic_krishana",
        date: today,
        vitals: { bp: "126/82", pulse: "74", temp: "98.4", spo2: "99", weight: "64", height: "158" },
        complaints: ["Acidity", "Mild Nausea"],
        diagnosis: ["Acute Gastritis"],
        labs: [],
        meds: [
          { name: "Pantoprazole 40mg", dose: "1 Tab", freq: "1-0-0", timing: "Before Food", days: 14, notes: "14 tabs" },
          { name: "Domperidone 10mg", dose: "1 Tab", freq: "1-0-1", timing: "Before Food", days: 7, notes: "14 tabs" },
        ],
        advice: "Avoid spicy food, take small frequent meals.",
        followupDate: "2026-12-29",
      },
      {
        id: "rx_seed_2",
        patientId: "pat_2",
        clinicId: "clinic_krishana",
        date: "2026-12-01",
        vitals: { bp: "138/88", pulse: "78", temp: "98.6", spo2: "98", weight: "69", height: "161" },
        complaints: ["Routine Follow-up"],
        diagnosis: ["Essential Hypertension"],
        labs: ["Lipid Profile", "KFT"],
        meds: [
          { name: "Telmisartan 40mg", dose: "1 Tab", freq: "1-0-0", timing: "After Food", days: 30, notes: "30 tabs" },
        ],
        advice: "Low sodium diet, morning walk 30 minutes.",
        followupDate: "2026-12-31",
      },
    ],
    invoices: [
      {
        id: "INV-2026-101",
        date: today,
        patientId: "pat_1",
        clinicId: "clinic_krishana",
        items: [{ desc: "First Consult", qty: 1, rate: 200 }],
        discount: 0,
        mode: "Credit by Cash",
        status: "paid",
      },
      {
        id: "INV-2026-102",
        date: today,
        patientId: "pat_2",
        clinicId: "clinic_krishana",
        items: [{ desc: "Follow-up Consultation", qty: 1, rate: 100 }],
        discount: 0,
        mode: "Cash",
        status: "pending",
      },
      {
        id: "INV-2026-103",
        date: "2026-12-19",
        patientId: "pat_5",
        clinicId: "clinic_krishana",
        items: [
          { desc: "Consultation Fee", qty: 1, rate: 500 },
          { desc: "Blood Sugar (RBS)", qty: 1, rate: 150 },
        ],
        discount: 50,
        mode: "Card",
        status: "paid",
      },
    ],
    transactions: [
      {
        id: "TXN-0428",
        patientId: "pat_1",
        queueId: "q_1",
        date: today,
        mode: "Credit by Cash",
        amount: 200,
        items: [{ name: "First Consult", price: 200 }],
      },
      {
        id: "TXN-0425",
        patientId: "pat_6",
        queueId: "q_6",
        date: "2026-12-21",
        mode: "Credit by Scanner",
        amount: 200,
        items: [{ name: "First Consult", price: 200 }],
      },
    ],
    notifications: [
      { id: "n_1", title: "New patient in queue", desc: "Rohan Patil (Token #3) checked in at Krishana Clinic.", read: false },
      { id: "n_2", title: "ABHA verification complete", desc: "Sunita Joshi linked ABHA 19-7743-2091-6642.", read: false },
      { id: "n_3", title: "Pending invoice reminder", desc: "INV-2026-102 (₹400) awaiting payment from Meera Kulkarni.", read: true },
    ],
    weeklyStats: [
      { day: "Mon", count: 14 },
      { day: "Tue", count: 19 },
      { day: "Wed", count: 16 },
      { day: "Thu", count: 22 },
      { day: "Fri", count: 18 },
      { day: "Sat", count: 25 },
      { day: "Sun", count: 9 },
    ],
    vitalsConfig: JSON.parse(JSON.stringify(DEFAULT_VITALS_CONFIG)),
    calcsConfig: JSON.parse(JSON.stringify(DEFAULT_CALCS_CONFIG)),
    emrSections: JSON.parse(JSON.stringify(DEFAULT_EMR_SECTIONS)),
    csTemplates: JSON.parse(JSON.stringify(DEFAULT_CS_TEMPLATES)),
    csGroups: JSON.parse(JSON.stringify(DEFAULT_CS_GROUPS)),
    refDoctors: JSON.parse(JSON.stringify(DEFAULT_REF_DOCTORS)),
  };
}

let state = loadState();
let currentView = "welcome"; // Exact Figma screen on initial load!
let activeQueueId = state.queue[0]?.id || null;
let queueFilter = "all";
let billingFilter = "all";
let patientFilter = "all";
let qbTab = "queue"; // "queue" | "recent" | "delay"
let qbViewMode = localStorage.getItem("welldone_qb_mode") || "cards"; // "cards" | "details"
let profilePatientId = state.patients[0]?.id || null;
let ppTrendTab = "vitals"; // "vitals" | "cbc"
let ppTrendHidden = false;
let ppHistoryExpanded = false;
let ppLayoutMode = localStorage.getItem("welldone_pp_layout") || "clinical"; // clinical | analytics | records | compact
let ppManagedCards = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem("welldone_pp_managed_cards") || "null");
    return saved ? { dental: false, vaccination: true, growth: true, ...saved } : { dental: false, vaccination: true, growth: true };
  } catch {
    return { dental: false, vaccination: true, growth: true };
  }
})();
let abhaRecCategory = "All Records";
let abhaRecSort = "newest"; // newest | oldest
let uploadDraftFiles = [];
let uploadDraftTags = [];
let qpState = {
  queueId: null,
  patientId: null,
  paidOnly: false,
  tab: "pay", // "pay" | "txns"
  step: 1, // 1: Services | 2: Payment | 3: Complete
  search: "",
  services: [],
  selectedIds: [],
  payMode: "cash", // "scanner" | "cash"
  cashCollected: 0,
  lastTxn: null,
  expandedTxnId: null,
};
let abhaActiveTab = "create";
let vitActiveTab = "entry";
let cfgActiveTab = "vitals";
let cfgDraftVitals = [];
let cfgDraftCalcs = [];
let cfgDragIdx = null;
let csDraft = null;
let csOpenSections = new Set();
let csOpenGroupMenuKey = null;
let csSelectedVisitId = null;
let csShowAllVisits = false;
let csSelectedRefDocId = "ref_2";
let csPreviewLang = "en";
let emrDraftSections = [];
let abhaWizard = { step: 1, mode: "aadhaar", idInput: "", name: "", mobile: "", otp: "", generated: null };

let rxDraft = {
  vitals: { bp: "", pulse: "", temp: "", spo2: "", weight: "", height: "" },
  complaints: [],
  diagnosis: [],
  labs: [],
  meds: [],
  advice: "",
  followupDate: "",
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    return { ...createDefaultState(), ...parsed };
  } catch {
    return createDefaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

/* ==================== HELPERS ==================== */
function activeClinic() {
  return state.clinics.find((c) => c.id === state.activeClinicId) || state.clinics[0];
}

function getPatient(id) {
  return state.patients.find((p) => p.id === id);
}

function getQueueEntry(id) {
  return state.queue.find((q) => q.id === id);
}

function invoiceTotal(inv) {
  const sub = (inv.items || []).reduce((acc, it) => acc + Number(it.qty || 1) * Number(it.rate || 0), 0);
  return Math.max(0, sub - Number(inv.discount || 0));
}

function showToast(msg, type = "info") {
  const container = document.getElementById("toastContainer");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity 0.25s ease";
    setTimeout(() => el.remove(), 260);
  }, 2800);
}

function closeAllPopovers() {
  ["notifPopover", "clinicPopover", "profilePopover", "qbViewMenu", "ppAdjustMenu", "ppManageCardsMenu"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
  });
  ["bellBtn", "clinicSwitcherBtn", "profileBtn", "qbViewDropdownBtn", "ppAdjustBtn", "ppManageCardsBtn"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.setAttribute("aria-expanded", "false");
  });
}

function openModal(id) {
  document.getElementById(id).hidden = false;
}

function closeModal(id) {
  document.getElementById(id).hidden = true;
}

/* ==================== NAVIGATION ==================== */
function setView(viewName) {
  currentView = viewName;
  document.querySelectorAll(".view").forEach((v) => {
    const isMatch = v.id === `view-${viewName}`;
    v.hidden = !isMatch;
    v.classList.toggle("active", isMatch);
    if (isMatch) v.scrollTop = 0;
  });

  // On Welcome, Queue Board, Patient Profile, Case Study, or Case Preview, highlight the Rx icon!
  document.querySelectorAll(".sidebar .nav-item").forEach((btn) => {
    const target = btn.dataset.view;
    const isActive =
      viewName === "welcome" ||
      viewName === "queue-board" ||
      viewName === "patient-profile" ||
      viewName === "case-study" ||
      viewName === "case-preview"
        ? target === "rx"
        : target === viewName;
    btn.classList.toggle("active", isActive);
  });

  if (viewName === "queue-board") renderQueueBoard();
  if (viewName === "patient-profile") renderPatientProfile();
  if (viewName === "case-study") renderCaseStudy();
  if (viewName === "case-preview") renderCasePreview();
  if (viewName === "dashboard") renderDashboard();
  if (viewName === "rx") renderRxWorkspace();
  if (viewName === "billing") renderBilling();
  if (viewName === "patients") renderPatients();
  if (viewName === "settings") renderSettings();
  closeAllPopovers();
}

/* ==================== QUICK PAY & TRANSACTIONS ENGINE ==================== */
function openQuickPayModal(queueId) {
  const entry = getQueueEntry(queueId);
  if (!entry) return;
  const p = getPatient(entry.patientId);
  if (!p) return;

  if (!state.transactions) state.transactions = [];

  const isPaid = entry.paymentStatus === "paid";
  qpState = {
    queueId: entry.id,
    patientId: p.id,
    paidOnly: isPaid,
    tab: isPaid ? "txns" : "pay",
    step: 1,
    search: "",
    services: JSON.parse(JSON.stringify(DEFAULT_SERVICES)),
    selectedIds: [],
    payMode: "cash",
    cashCollected: 0,
    lastTxn: null,
    expandedTxnId: null,
  };

  document.getElementById("qpTokenBadge").textContent = `#${entry.token}`;
  document.getElementById("qpPatientName").textContent = p.name;
  document.getElementById("qpMetaLine").textContent = `${entry.visitType || "OPD Consultation"} • Patient ID : #${p.uhid}`;
  document.getElementById("qpActiveTokenBadge").textContent = "ACTIVE TOKEN";
  document.getElementById("qpActiveTokenBadge").className = "badge success";

  // Always keep Quick Pay | Transactions tabs visible so doctor can add extra charges anytime!
  document.getElementById("qpTabsWrap").hidden = false;

  renderQuickPayModal();
  openModal("quickPayModalBackdrop");
}

function qpSelectedServices() {
  return qpState.services.filter((s) => qpState.selectedIds.includes(s.id));
}

function qpTotalAmount() {
  return qpSelectedServices().reduce((sum, s) => sum + Math.max(0, Number(s.price || 0)), 0);
}

function renderQpStepper(currentStep) {
  const steps = [
    { num: 1, label: "Services" },
    { num: 2, label: "Payment" },
    { num: 3, label: "Complete" },
  ];
  return `
    <div class="qp-stepper">
      ${steps
        .map((st, idx) => {
          const isDone = currentStep > st.num || currentStep === 3;
          const isActive = currentStep === st.num && currentStep < 3;
          const cls = isDone ? "done" : isActive ? "active" : "";
          return `
            <div class="qp-step ${cls}">
              <span class="qp-step-circle">${isDone ? "✓" : st.num}</span>
              <span class="qp-step-lbl">${st.label}</span>
            </div>
            ${idx < steps.length - 1 ? '<span class="qp-step-line"></span>' : ""}
          `;
        })
        .join("")}
    </div>
  `;
}

function renderQuickPayModal() {
  document.getElementById("qpTabPayBtn").classList.toggle("active", qpState.tab === "pay");
  document.getElementById("qpTabTxnsBtn").classList.toggle("active", qpState.tab === "txns");

  const body = document.getElementById("qpBody");

  if (qpState.tab === "txns") {
    const txns = (state.transactions || []).filter((t) => t.patientId === qpState.patientId);
    if (!txns.length) {
      body.innerHTML = `
        <h3 style="margin:0;font-size:15px;color:var(--text-h1);">Transaction History</h3>
        <div class="pp-empty-state" style="min-height:180px;">
          <span class="pp-empty-icon">🧾</span>
          <p class="pp-empty-title">No transactions yet</p>
          <p class="pp-empty-desc">Completed payments for this patient will appear here.</p>
        </div>
      `;
      return;
    }

    body.innerHTML = `
      <h3 style="margin:0;font-size:15px;color:var(--text-h1);">Transaction History</h3>
      ${txns
        .map((t) => {
          const expanded = qpState.expandedTxnId === t.id;
          return `
            <div class="qp-txn-card">
              <div class="qp-txn-top">
                <div>
                  <div class="qp-txn-id">#${escapeHtml(t.id)}</div>
                  <div class="qp-txn-sub">${formatDate(t.date)} • ${escapeHtml(t.mode)}</div>
                </div>
                <div class="qp-txn-amt">${formatCurrency(t.amount)}</div>
              </div>
              <div style="border-top:1px solid var(--dividers);padding-top:8px;">
                <button type="button" class="link-btn" data-qp-toggle-txn="${t.id}" style="padding-left:0;">
                  ${expanded ? "⌃ Hide Services Details" : "⌄ View Services Details"}
                </button>
              </div>
              ${
                expanded
                  ? `<div class="qp-txn-details">
                      ${(t.items || [])
                        .map((it) => `<div class="qp-txn-item-row"><span>${escapeHtml(it.name)}</span><strong>${formatCurrency(it.price)}</strong></div>`)
                        .join("")}
                      <div style="display:flex;justify-content:flex-end;margin-top:6px;">
                        <button type="button" class="btn-secondary sm" data-qp-print-txn="${t.id}">🧾 Print Receipt</button>
                      </div>
                    </div>`
                  : ""
              }
            </div>
          `;
        })
        .join("")}
    `;
    return;
  }

  // ===== QUICK PAY TAB =====
  if (qpState.step === 1) {
    const q = qpState.search.trim().toLowerCase();
    const matches = qpState.services.filter((s) => !q || s.name.toLowerCase().includes(q));
    const exactExists = q && qpState.services.some((s) => s.name.toLowerCase() === q);
    const total = qpTotalAmount();
    const opted = qpSelectedServices().length;

    body.innerHTML = `
      ${renderQpStepper(1)}
      <div style="font-size:13px;font-weight:600;color:var(--text-h2);">Select or Search Services</div>
      <div class="qp-search-wrap">
        <span class="qp-search-icon" aria-hidden="true">🔍</span>
        <input type="text" class="qp-search-input" id="qpServiceSearchInput" value="${escapeHtml(qpState.search)}" placeholder="Search service or enter new service name.." />
        ${qpState.search ? '<button type="button" class="qp-search-clear" id="qpClearSearchBtn" aria-label="Clear search">×</button>' : ""}
      </div>

      ${
        q && !exactExists
          ? `<div class="qp-not-found">
              <div>
                <strong>⊕ Service "${escapeHtml(qpState.search.trim())}" not found</strong>
                <span>Add as custom service with blank amount?</span>
              </div>
              <button type="button" class="qp-add-custom-btn" id="qpAddCustomSvcBtn">Add Service</button>
            </div>`
          : ""
      }

      <div class="qp-services-grid">
        ${matches
          .map((s) => {
            const isSel = qpState.selectedIds.includes(s.id);
            if (s.custom) {
              return `
                <div class="qp-service-card ${isSel ? "selected" : ""}" data-qp-toggle-svc="${s.id}">
                  <div>
                    <div class="qp-svc-name">${escapeHtml(s.name)}</div>
                    <span class="qp-custom-tag">Custom</span>
                  </div>
                  <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;">
                    <span class="qp-radio">${isSel ? "✓" : ""}</span>
                    <label class="qp-custom-price-wrap" onclick="event.stopPropagation();">
                      <span>₹</span>
                      <input type="number" min="0" class="qp-custom-price-inp" data-qp-custom-price="${s.id}" value="${s.price || ""}" placeholder="500" />
                    </label>
                  </div>
                </div>
              `;
            }
            return `
              <button type="button" class="qp-service-card ${isSel ? "selected" : ""}" data-qp-toggle-svc="${s.id}">
                <div>
                  <div class="qp-svc-name">${escapeHtml(s.name)}</div>
                  <div class="qp-svc-price">${formatCurrency(s.price)}</div>
                </div>
                <span class="qp-radio">${isSel ? "✓" : ""}</span>
              </button>
            `;
          })
          .join("")}
      </div>

      <div class="qp-summary-bar">
        <div class="qp-summary-left">
          <span aria-hidden="true">🛒</span>
          <span>Services Opted:</span>
          <span class="qb-count-pill blue">${opted}</span>
        </div>
        <strong style="font-size:15px;color:var(--text-h1);">${formatCurrency(total)}</strong>
      </div>

      <button type="button" class="qp-cta-btn" id="qpGoPaymentBtn" ${opted === 0 ? "disabled" : ""}>
        ${opted > 0 ? `Choose Payment Option (${formatCurrency(total)})` : "Choose Payment Option"}
      </button>
    `;
  } else if (qpState.step === 2) {
    const total = qpTotalAmount();
    if (!qpState.cashCollected) qpState.cashCollected = total;
    const isCash = qpState.payMode === "cash";

    body.innerHTML = `
      ${renderQpStepper(2)}
      <div class="qp-pay-row-head">
        <button type="button" class="link-btn" id="qpBackToSvcBtn" style="padding-left:0;">← Back to Services</button>
        <strong style="color:var(--text-h1);">Select Payment Option</strong>
      </div>

      <div class="qp-pay-options">
        <button type="button" class="qp-pay-opt ${!isCash ? "selected" : ""}" data-qp-paymode="scanner">
          <div class="qp-pay-opt-left">
            <span class="qp-pay-icon qr" aria-hidden="true">⊞</span>
            <div>
              <div class="qp-svc-name">Credit by Scanner</div>
              <div class="row-sub">UPI / Retail POS QR</div>
            </div>
          </div>
          <span class="qp-radio">${!isCash ? "✓" : ""}</span>
        </button>

        <button type="button" class="qp-pay-opt ${isCash ? "selected" : ""}" data-qp-paymode="cash">
          <div class="qp-pay-opt-left">
            <span class="qp-pay-icon cash" aria-hidden="true">💵</span>
            <div>
              <div class="qp-svc-name">Credit by Cash</div>
              <div class="row-sub">Manual desk cash collect</div>
            </div>
          </div>
          <span class="qp-radio">${isCash ? "✓" : ""}</span>
        </button>
      </div>

      <div class="qp-pay-box">
        <div class="qp-req-total">
          <span>Required Service Total:</span>
          <strong>${formatCurrency(total)}</strong>
        </div>
        ${
          isCash
            ? `
              <label class="field-stack">
                <span>Enter cash received / Collected Amount:</span>
                <div style="display:flex;align-items:center;border:1px solid var(--dividers);border-radius:10px;padding:0 10px;background:#fff;">
                  <strong style="color:var(--text-caption);">₹</strong>
                  <input type="number" min="0" id="qpCashInput" value="${qpState.cashCollected}" style="border:none;outline:none;padding:10px 8px;width:100%;font-size:14px;font-weight:600;" />
                </div>
              </label>
            `
            : `
              <div class="qp-qr-panel">
                <div class="abha-qr-box">
                  <svg viewBox="0 0 60 60" width="66" height="66" fill="#003056">
                    <rect x="2" y="2" width="18" height="18" rx="2" fill="none" stroke="#003056" stroke-width="4"/>
                    <rect x="7" y="7" width="8" height="8"/>
                    <rect x="40" y="2" width="18" height="18" rx="2" fill="none" stroke="#003056" stroke-width="4"/>
                    <rect x="45" y="7" width="8" height="8"/>
                    <rect x="2" y="40" width="18" height="18" rx="2" fill="none" stroke="#003056" stroke-width="4"/>
                    <rect x="7" y="45" width="8" height="8"/>
                    <rect x="26" y="8" width="6" height="6"/><rect x="26" y="24" width="8" height="8"/>
                    <rect x="42" y="26" width="6" height="6"/><rect x="34" y="42" width="8" height="8"/>
                    <rect x="48" y="46" width="8" height="8"/><rect x="12" y="28" width="8" height="6"/>
                  </svg>
                </div>
                <div>
                  <strong style="color:var(--text-h1);font-size:14px;">Scan UPI / POS QR Code</strong>
                  <div class="row-sub" style="margin-top:4px;">UPI ID: <strong>welldone.clinic@okaxis</strong></div>
                  <div class="row-sub">Payable Amount: <strong>${formatCurrency(total)}</strong></div>
                </div>
              </div>
            `
        }
      </div>

      <button type="button" class="qp-cta-btn" id="qpConfirmPayBtn">
        ${isCash ? "Confirm cash payment" : "Confirm QR payment"}
      </button>
    `;
  } else {
    const t = qpState.lastTxn;
    body.innerHTML = `
      ${renderQpStepper(3)}
      <div class="qp-complete-wrap">
        <div class="qp-success-ring"><div class="qp-success-circle">✓</div></div>
        <h3 style="margin:4px 0 0;font-size:20px;color:var(--text-h1);">Payment Complete !</h3>
        <p class="row-sub" style="margin:0;">Transaction verified, recorded and added to log.</p>
        <div class="qp-receipt-card">
          <div class="qp-receipt-row"><span>Transaction Ref ID:</span><strong>#${escapeHtml(t?.id || "TXN-0000")}</strong></div>
          <div class="qp-receipt-row"><span>Payment Mode:</span><strong>${escapeHtml(t?.mode || "Credit by Cash")}</strong></div>
          <div class="qp-receipt-row"><span>Total Amount Paid:</span><strong class="paid-amt">${formatCurrency(t?.amount || 0)}</strong></div>
        </div>
        <div class="qp-complete-actions">
          <button type="button" class="btn-secondary" id="qpViewReceiptBtn">🧾 View Receipt</button>
          <button type="button" class="btn-primary" id="qpDoneBtn">Done</button>
        </div>
      </div>
    `;
  }
}

function openPrintTransaction(txn) {
  const p = getPatient(txn.patientId);
  const clinic = activeClinic();
  document.getElementById("printModalTitle").textContent = `Receipt — #${txn.id}`;
  document.getElementById("printPreviewArea").innerHTML = `
    <div class="doc-sheet">
      <div class="doc-header">
        <div>
          <img src="assets/a82dac57b43d893c.png" alt="Welldone Health" style="height:40px;width:auto;margin-bottom:4px;" />
          <h2 class="doc-clinic-title">${escapeHtml(clinic.name)}</h2>
          <div class="doc-meta-line">${escapeHtml(clinic.address)} · ${escapeHtml(clinic.phone)}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:17px;font-weight:700;color:var(--brand);">PAYMENT RECEIPT</div>
          <div class="doc-meta-line"><strong>Ref ID:</strong> #${escapeHtml(txn.id)}</div>
          <div class="doc-meta-line"><strong>Date:</strong> ${formatDate(txn.date)}</div>
          <div class="doc-meta-line"><strong>Mode:</strong> ${escapeHtml(txn.mode)}</div>
        </div>
      </div>
      <div class="doc-patient-bar">
        <div><strong>Patient:</strong> ${escapeHtml(p?.name || "—")}</div>
        <div><strong>UHID:</strong> ${escapeHtml(p?.uhid || "—")}</div>
        <div><strong>Status:</strong> <span class="badge success">PAID</span></div>
      </div>
      <table class="data-table" style="min-width:100%;">
        <thead><tr><th>#</th><th>Service</th><th>Amount</th></tr></thead>
        <tbody>
          ${(txn.items || [])
            .map((it, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(it.name)}</td><td><strong>${formatCurrency(it.price)}</strong></td></tr>`)
            .join("")}
        </tbody>
      </table>
      <div style="display:flex;justify-content:flex-end;margin-top:16px;font-size:17px;font-weight:700;color:var(--text-h1);">
        Total Paid: &nbsp;<span style="color:#0D8A4E;">${formatCurrency(txn.amount)}</span>
      </div>
      <div class="doc-footer">
        <div>Thank you for visiting ${escapeHtml(clinic.name)}.</div>
        <div class="doc-sig">Authorized Signatory<br/><strong>${escapeHtml(state.doctor.name)}</strong></div>
      </div>
    </div>
  `;
  openModal("printModalBackdrop");
}

/* ==================== VITALS ENTRY & CONFIGURE VITALS ENGINE ==================== */
function ensureVitalsConfig() {
  if (!state.vitalsConfig || !state.vitalsConfig.length) {
    state.vitalsConfig = JSON.parse(JSON.stringify(DEFAULT_VITALS_CONFIG));
  }
  if (!state.calcsConfig || !state.calcsConfig.length) {
    state.calcsConfig = JSON.parse(JSON.stringify(DEFAULT_CALCS_CONFIG));
  }
}

function openVitalsEntryModal() {
  const p = getPatient(profilePatientId);
  if (!p) return;
  ensurePatientArrays(p);
  ensureVitalsConfig();
  vitActiveTab = "entry";

  const linked = Boolean(p.abhaNumber);
  document.getElementById("vitPatientBanner").innerHTML = `
    <div class="vit-avatar-sq">${escapeHtml(getInitials(p.name))}</div>
    <div>
      <div class="vit-pat-name">${escapeHtml(p.name)}</div>
      <div class="vit-pat-meta">
        <span>• ${p.age} Years · ${escapeHtml(p.gender)}</span>
        ${linked ? '<span class="badge success">ABHA Verified ✓</span>' : '<span class="badge muted">ABHA Not Linked</span>'}
      </div>
    </div>
  `;

  document.querySelectorAll("#vitTabs .vit-tab").forEach((t) => t.classList.toggle("active", t.dataset.vittab === "entry"));
  document.getElementById("vitEntryPane").hidden = false;
  document.getElementById("vitUploadPane").hidden = true;

  renderVitalsDynamicFields(p);
  updateLiveVitCalcs();
  openModal("vitalTrendModalBackdrop");
}

function renderVitalsDynamicFields(p) {
  const prev = p.vitalsHistory[p.vitalsHistory.length - 1] || {};
  const fieldsHtml = [];

  state.vitalsConfig
    .filter((cfg) => cfg.visible)
    .forEach((cfg) => {
      if (cfg.key === "weight") {
        const def = cfg.unit === "lb" ? Math.round((prev.weight ?? 66) * 2.20462) : (prev.weight ?? 66);
        fieldsHtml.push(`
          <label class="field-stack">
            <span>Weight (${escapeHtml(cfg.unit.toUpperCase())})</span>
            <input type="number" step="0.1" class="input-control" id="vf_weight" data-unit="${cfg.unit}" value="${def}" placeholder="${def}" />
          </label>
        `);
      } else if (cfg.key === "pulse") {
        fieldsHtml.push(`
          <label class="field-stack">
            <span>Pulse (Heart beat / ${escapeHtml(cfg.unit)})</span>
            <input type="number" class="input-control" id="vf_pulse" value="${prev.pulse ?? 72}" placeholder="72" />
          </label>
        `);
      } else if (cfg.key === "bp") {
        fieldsHtml.push(`
          <label class="field-stack">
            <span>Systolic BP (${escapeHtml(cfg.unit)})</span>
            <input type="number" class="input-control" id="vf_sys" value="${prev.sys ?? 120}" placeholder="120" />
          </label>
          <label class="field-stack">
            <span>BP Measurement Position</span>
            <select class="input-control" id="vf_bpPos">
              <option value="Sitting" ${(prev.bpPosition || "Sitting") === "Sitting" ? "selected" : ""}>Sitting</option>
              <option value="Standing" ${prev.bpPosition === "Standing" ? "selected" : ""}>Standing</option>
              <option value="Lying down" ${prev.bpPosition === "Lying down" ? "selected" : ""}>Lying down</option>
            </select>
          </label>
          <label class="field-stack">
            <span>Diastolic BP (${escapeHtml(cfg.unit)})</span>
            <input type="number" class="input-control" id="vf_dia" value="${prev.dia ?? 80}" placeholder="80" />
          </label>
        `);
      } else if (cfg.key === "temp") {
        const defT = cfg.unit === "°C" ? Number((((prev.temp ?? 98.4) - 32) * 5) / 9).toFixed(1) : (prev.temp ?? 98.4);
        fieldsHtml.push(`
          <label class="field-stack">
            <span>Body Temperature (${escapeHtml(cfg.unit)})</span>
            <input type="number" step="0.1" class="input-control" id="vf_temp" data-unit="${cfg.unit}" value="${defT}" placeholder="${defT}" />
          </label>
        `);
      } else if (cfg.key === "height") {
        const lastH = p.growthHistory?.[p.growthHistory.length - 1]?.height ?? 170;
        const defH = cfg.unit === "in" ? (lastH / 2.54).toFixed(1) : lastH;
        fieldsHtml.push(`
          <label class="field-stack">
            <span>Height (${escapeHtml(cfg.unit)})</span>
            <input type="number" step="0.1" class="input-control" id="vf_height" data-unit="${cfg.unit}" value="${defH}" placeholder="${defH}" />
          </label>
        `);
      } else if (cfg.key === "spo2") {
        fieldsHtml.push(`
          <label class="field-stack">
            <span>SPO2 (${escapeHtml(cfg.unit)})</span>
            <input type="number" class="input-control" id="vf_spo2" value="${prev.spo2 ?? 98}" placeholder="98" />
          </label>
        `);
      } else if (cfg.key === "waist") {
        fieldsHtml.push(`
          <label class="field-stack">
            <span>Waist (${escapeHtml(cfg.unit)})</span>
            <input type="number" step="0.1" class="input-control" id="vf_waist" data-unit="${cfg.unit}" value="" placeholder="82" />
          </label>
        `);
      } else if (cfg.key === "rr") {
        fieldsHtml.push(`
          <label class="field-stack">
            <span>Respiratory Rate (${escapeHtml(cfg.unit)})</span>
            <input type="number" class="input-control" id="vf_rr" value="${prev.rr ?? 16}" placeholder="16" />
          </label>
        `);
      } else if (cfg.key === "sugar") {
        const defS = cfg.unit === "mmol/L" ? ((prev.sugar ?? 96) / 18).toFixed(1) : (prev.sugar ?? 96);
        fieldsHtml.push(`
          <label class="field-stack">
            <span>Blood Sugar (${escapeHtml(cfg.unit)})</span>
            <input type="number" step="0.1" class="input-control" id="vf_sugar" data-unit="${cfg.unit}" value="${defS}" placeholder="${defS}" />
          </label>
        `);
      }
    });

  document.getElementById("vitDynamicFields").innerHTML =
    fieldsHtml.join("") || `<p class="row-sub" style="grid-column:1/-1;">No vitals enabled. Click the gear icon above to configure vitals.</p>`;

  highlightAbnormalVitalInputs();
}

function highlightAbnormalVitalInputs() {
  const sysEl = document.getElementById("vf_sys");
  const diaEl = document.getElementById("vf_dia");
  const pulseEl = document.getElementById("vf_pulse");
  const tempEl = document.getElementById("vf_temp");
  const spo2El = document.getElementById("vf_spo2");

  if (sysEl) sysEl.classList.toggle("vit-field-warn", Number(sysEl.value) >= 130 || (sysEl.value !== "" && Number(sysEl.value) < 90));
  if (diaEl) diaEl.classList.toggle("vit-field-warn", Number(diaEl.value) >= 88 || (diaEl.value !== "" && Number(diaEl.value) < 60));
  if (pulseEl) pulseEl.classList.toggle("vit-field-warn", Number(pulseEl.value) >= 100 || (pulseEl.value !== "" && Number(pulseEl.value) < 55));
  if (tempEl) {
    const raw = Number(tempEl.value);
    const f = tempEl.dataset.unit === "°C" ? (raw * 9) / 5 + 32 : raw;
    tempEl.classList.toggle("vit-field-warn", tempEl.value !== "" && (f >= 99.5 || f < 95));
  }
  if (spo2El) spo2El.classList.toggle("vit-field-warn", spo2El.value !== "" && Number(spo2El.value) < 95);
}

function updateLiveVitCalcs() {
  const box = document.getElementById("vitLiveCalcs");
  ensureVitalsConfig();
  const enabled = state.calcsConfig.filter((c) => c.enabled);
  const wEl = document.getElementById("vf_weight");
  const hEl = document.getElementById("vf_height");

  let wtKg = wEl ? Number(wEl.value || 0) : 0;
  if (wEl?.dataset.unit === "lb") wtKg = wtKg / 2.20462;
  let htCm = hEl ? Number(hEl.value || 0) : 0;
  if (hEl?.dataset.unit === "in") htCm = htCm * 2.54;

  const pills = [];
  enabled.forEach((c) => {
    if (c.key === "bmi" && wtKg > 0 && htCm > 0) {
      const bmi = wtKg / Math.pow(htCm / 100, 2);
      pills.push(`<span class="vit-calc-pill">BMI:<strong>${bmi.toFixed(1)}</strong></span>`);
    } else if (c.key === "bsa" && wtKg > 0 && htCm > 0) {
      const bsa = Math.sqrt((htCm * wtKg) / 3600);
      pills.push(`<span class="vit-calc-pill">BSA:<strong>${bsa.toFixed(2)} m²</strong></span>`);
    }
  });

  if (pills.length) {
    box.hidden = false;
    box.innerHTML = pills.join("");
  } else {
    box.hidden = true;
    box.innerHTML = "";
  }
}

function openConfigureVitalsModal() {
  ensureVitalsConfig();
  cfgDraftVitals = JSON.parse(JSON.stringify(state.vitalsConfig));
  cfgDraftCalcs = JSON.parse(JSON.stringify(state.calcsConfig));
  cfgActiveTab = "vitals";
  renderConfigureVitalsModal();
  openModal("configVitalsModalBackdrop");
}

function renderConfigureVitalsModal() {
  document.querySelectorAll("#cfgVitalsTabs .qp-tab").forEach((b) => {
    b.classList.toggle("active", b.dataset.cfgtab === cfgActiveTab);
  });
  document.getElementById("saveConfigVitalsBtn").textContent = cfgActiveTab === "vitals" ? "Save" : "Save Configuration";

  const body = document.getElementById("cfgVitalsBody");
  if (cfgActiveTab === "vitals") {
    body.innerHTML = `
      <div class="cfg-table-head">
        <span>Parameters</span>
        <span>Visibility</span>
        <span>Type</span>
        <span>Unit</span>
        <span>Mode</span>
      </div>
      <div id="cfgRowsHost">
        ${cfgDraftVitals
          .map(
            (v, idx) => `
            <div class="cfg-row" draggable="true" data-cfg-idx="${idx}">
              <div class="cfg-row-name">
                <span class="cfg-drag-handle" title="Drag to reorder">⋮⋮</span>
                <span>${escapeHtml(v.label)}</span>
              </div>
              <div>
                <label class="cfg-switch">
                  <input type="checkbox" data-cfg-vis="${idx}" ${v.visible ? "checked" : ""} />
                  <span class="cfg-slider"></span>
                </label>
              </div>
              <span class="row-sub">${escapeHtml(v.type)}</span>
              <div>
                <select class="cfg-unit-sel" data-cfg-unit="${idx}">
                  ${v.units.map((u) => `<option value="${escapeHtml(u)}" ${v.unit === u ? "selected" : ""}>${escapeHtml(u)}</option>`).join("")}
                </select>
              </div>
              <span class="row-sub">${escapeHtml(v.mode)}</span>
            </div>
          `
          )
          .join("")}
      </div>
    `;
  } else {
    body.innerHTML = `
      <div id="cfgRowsHost">
        ${cfgDraftCalcs
          .map(
            (c, idx) => `
            <div class="cfg-row calc-row" draggable="true" data-cfg-idx="${idx}">
              <div class="cfg-row-name">
                <span class="cfg-drag-handle" title="Drag to reorder">⋮⋮</span>
                <span>${escapeHtml(c.label)}</span>
              </div>
              <div style="text-align:right;">
                <label class="cfg-switch">
                  <input type="checkbox" data-cfg-calc="${idx}" ${c.enabled ? "checked" : ""} />
                  <span class="cfg-slider"></span>
                </label>
              </div>
            </div>
          `
          )
          .join("")}
      </div>
    `;
  }
}

/* ==================== RECENT VALUES & PAST VITALS MODAL (EYE ICON) ==================== */
function openVitalsHistoryModal() {
  const p = getPatient(profilePatientId);
  if (!p) return;
  ensurePatientArrays(p);

  const host = document.getElementById("vhModalBody");
  const list = p.vitalsHistory || [];

  if (!list.length) {
    host.innerHTML = `
      <div class="pp-empty-state" style="min-height:240px;">
        <span class="pp-empty-icon" aria-hidden="true">❤</span>
        <h3 class="pp-empty-title">No vitals recorded yet</h3>
        <p class="pp-empty-desc">Record this patient's first blood pressure, pulse, and vitals reading to view recent values and history.</p>
        <button type="button" class="btn-primary sm" id="vhAddFirstVitalBtn">+ Record First Reading</button>
      </div>
    `;
    openModal("vitalsHistoryModalBackdrop");
    return;
  }

  const latest = list[list.length - 1];
  const prev = list.length > 1 ? list[list.length - 2] : latest;

  const fmtDelta = (curr, old) => {
    const diff = Math.abs(Number(curr || 0) - Number(old || 0));
    const rounded = Number.isInteger(diff) ? diff : Number(diff.toFixed(1));
    return `${rounded} from last visit`;
  };

  const kpis = [
    { label: "BLOOD PRESSURE", value: `${latest.sys ?? "—"}/${latest.dia ?? "—"}`, unit: "MMHG", delta: fmtDelta(latest.sys, prev.sys), high: Number(latest.sys) >= 130 },
    { label: "PULSE RATE", value: `${latest.pulse ?? "—"}`, unit: "BPM", delta: fmtDelta(latest.pulse, prev.pulse), high: Number(latest.pulse) >= 85 },
    { label: "BODY TEMPERATURE", value: `${latest.temp ?? 98.4}`, unit: "°F", delta: fmtDelta(latest.temp ?? 98.4, prev.temp ?? 98.4), high: Number(latest.temp) >= 99.2 },
    { label: "WEIGHT", value: `${latest.weight ?? 66}`, unit: "KG", delta: fmtDelta(latest.weight ?? 66, prev.weight ?? 66), high: false },
    { label: "SPO2", value: `${latest.spo2 ?? 98}`, unit: "%", delta: fmtDelta(latest.spo2 ?? 98, prev.spo2 ?? 98), high: Number(latest.spo2 ?? 98) < 95 },
    { label: "BLOOD SUGAR", value: `${latest.sugar ?? 96}`, unit: "MG/DL", delta: fmtDelta(latest.sugar ?? 96, prev.sugar ?? 96), high: Number(latest.sugar ?? 96) >= 110 },
  ];

  // Reverse chronological so latest visit appears at top (Visit #7 → #1)
  const rowsHtml = list
    .map((v, idx) => ({ v, visitNo: idx + 1 }))
    .reverse()
    .map(({ v, visitNo }) => {
      const wt = v.weight ?? 66;
      const pulse = Number(v.pulse ?? 72);
      const sys = Number(v.sys ?? 120);
      const dia = Number(v.dia ?? 80);
      const pos = v.bpPosition || "Sitting";
      const temp = Number(v.temp ?? 98.4);
      const spo2 = Number(v.spo2 ?? 98);
      const rr = Number(v.rr ?? 16);
      const sugar = Number(v.sugar ?? 96);
      const dt = v.dateTime || `${v.date}  09:30`;

      const isElevated = sys >= 130 || dia >= 88 || pulse >= 85 || temp >= 99.2 || rr >= 19 || sugar >= 105;

      return `
        <tr>
          <td><strong>${visitNo}</strong></td>
          <td>${escapeHtml(dt)}</td>
          <td class="vh-val-ok">${wt}</td>
          <td class="${pulse >= 85 ? "vh-val-high" : "vh-val-ok"}">${pulse}</td>
          <td class="${sys >= 130 ? "vh-val-high" : "vh-val-ok"}">${sys}</td>
          <td class="${dia >= 88 ? "vh-val-high" : "vh-val-ok"}">${dia}</td>
          <td>${escapeHtml(pos)}</td>
          <td class="${temp >= 99.2 ? "vh-val-high" : "vh-val-ok"}">${temp}</td>
          <td class="${spo2 < 95 ? "vh-val-high" : "vh-val-ok"}">${spo2}</td>
          <td class="${rr >= 19 ? "vh-val-high" : "vh-val-ok"}">${rr}</td>
          <td class="${sugar >= 105 ? "vh-val-high" : "vh-val-ok"}">${sugar}</td>
          <td><span class="vh-status-pill ${isElevated ? "elevated" : "normal"}">${isElevated ? "Elevated" : "Normal"}</span></td>
        </tr>
      `;
    })
    .join("");

  host.innerHTML = `
    <div class="vh-kpi-grid">
      ${kpis
        .map(
          (k) => `
          <div class="vh-kpi-card">
            <div class="vh-kpi-label">${escapeHtml(k.label)}</div>
            <div class="vh-kpi-value">${escapeHtml(k.value)}</div>
            <div class="vh-kpi-unit">${escapeHtml(k.unit)}</div>
            <div class="vh-kpi-delta ${k.high ? "warn" : ""}">${escapeHtml(k.delta)}</div>
          </div>
        `
        )
        .join("")}
    </div>

    <div class="vh-table-scroll">
      <table class="vh-table">
        <thead>
          <tr>
            <th>No of Visit's</th>
            <th>Date &amp; Time</th>
            <th>Weight (kg)</th>
            <th>Pulse (BPM)</th>
            <th>Systolic (BP)</th>
            <th>Diastolic (BP)</th>
            <th>BP Position</th>
            <th>Temp (°F)</th>
            <th>SPO2(%)</th>
            <th>RR</th>
            <th>Sugar (MG/DL)</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
    <div class="vh-table-hint">
      <span>Showing ${list.length} visit record(s) for <strong>${escapeHtml(p.name)}</strong></span>
      <span>Scroll horizontally to view full 1400px table ↔</span>
    </div>
  `;

  openModal("vitalsHistoryModalBackdrop");
}

/* ==================== ABHA COUNT, UPLOAD, CONSENT & RECORDS VIEWER ==================== */
function openAbhaCountModal() {
  const p = getPatient(profilePatientId);
  if (!p) return;
  ensurePatientArrays(p);
  const totalCount = p.abhaRecords.length + p.ehrDocs.filter((d) => d.linkedAbha).length;
  document.getElementById("abhaCountTitle").textContent = `${p.name} | ${p.gender[0]} | ${p.age}y`;
  document.getElementById("abhaCountAddr").textContent = p.abhaAddress || p.abhaNumber || "ABHA not linked";
  document.getElementById("ppViewCountNum").textContent = String(totalCount);
  openModal("abhaCountModalBackdrop");
}

function openUploadDocModal() {
  const p = getPatient(profilePatientId);
  if (!p) return;
  uploadDraftFiles = [{ name: "Blood_Test_Report.pdf", kind: "pdf" }];
  uploadDraftTags = [
    { label: "Dengue", color: "purple" },
    { label: "Fever", color: "green" },
    { label: "High Temperature", color: "orange" },
  ];
  document.getElementById("upReportType").value = "Lab Report";
  document.getElementById("upReportDate").value = todayISO();
  renderUploadPreview();
  renderUploadTags();
  openModal("uploadDocModalBackdrop");
}

function renderUploadPreview() {
  const strip = document.getElementById("uploadFilePreviewStrip");
  strip.innerHTML =
    uploadDraftFiles
      .map(
        (f, idx) => `
      <div class="pp-upload-thumb ${f.kind === "img" ? "img" : ""}">
        <button type="button" class="pp-upload-thumb-del" data-del-upfile="${idx}" aria-label="Remove file">×</button>
        <span class="pp-file-icon ${f.kind === "img" ? "img" : "pdf"}" style="width:42px;height:42px;font-size:13px;">${f.kind === "img" ? "IMG" : "PDF"}</span>
        <span class="pp-upload-thumb-name" title="${escapeHtml(f.name)}">${escapeHtml(f.name)}</span>
      </div>
    `
      )
      .join("") +
    `
    <button type="button" class="pp-add-files-tile" id="upPickMoreFilesBtn">
      <span style="font-size:22px;line-height:1;">+</span>
      <span>Add Files</span>
    </button>
  `;
}

function renderUploadTags() {
  document.getElementById("upTagsList").innerHTML = uploadDraftTags
    .map(
      (t, idx) => `
      <span class="pp-color-tag ${t.color}">
        ${escapeHtml(t.label)}
        <button type="button" data-del-uptag="${idx}" aria-label="Remove tag">×</button>
      </span>
    `
    )
    .join("");
}

function openConsentFormModal() {
  const p = getPatient(profilePatientId);
  if (!p) return;
  const now = new Date();
  const sixMonthsAgo = new Date(now);
  sixMonthsAgo.setMonth(now.getMonth() - 6);
  const nextWeek = new Date(now);
  nextWeek.setDate(now.getDate() + 7);

  document.getElementById("cnRecordType").value = "All Records";
  document.getElementById("cnRequestFrom").value = sixMonthsAgo.toISOString().slice(0, 10);
  document.getElementById("cnReportTo").value = todayISO();
  document.getElementById("cnExpireDate").value = nextWeek.toISOString().slice(0, 10);
  document.getElementById("cnPatientName").value = p.name;
  openModal("consentModalBackdrop");
}

function openAbhaRecordsModal() {
  const p = getPatient(profilePatientId);
  if (!p) return;
  ensurePatientArrays(p);
  abhaRecCategory = "All Records";
  renderAbhaRecordsModal();
  openModal("abhaRecordsModalBackdrop");
}

function renderAbhaRecordsModal() {
  const p = getPatient(profilePatientId);
  if (!p) return;
  const avatar = document.getElementById("abhaRecAvatar");
  avatar.className = `pp-avatar ${p.avatarColor || "pink"}`;
  avatar.textContent = getInitials(p.name);
  document.getElementById("abhaRecPatName").textContent = p.name;
  document.getElementById("abhaRecAbhaAddr").textContent = p.abhaAddress || p.abhaNumber || "Not linked";
  document.getElementById("abhaRecSortBtn").textContent = abhaRecSort === "newest" ? "⇅ Newest First" : "⇅ Oldest First";

  const cats = [
    { key: "All Records", icon: "📄" },
    { key: "Lab Reports", icon: "🧪" },
    { key: "Prescriptions", icon: "℞" },
    { key: "Consultations", icon: "🩺" },
    { key: "Imaging", icon: "🖼" },
    { key: "Discharge Summary", icon: "📋" },
  ];

  const all = p.abhaRecords || [];
  document.getElementById("abhaRecCatList").innerHTML = cats
    .map((c) => {
      const cnt = c.key === "All Records" ? all.length : all.filter((r) => r.category === c.key).length;
      return `
        <button type="button" class="abha-rec-cat ${abhaRecCategory === c.key ? "active" : ""}" data-rec-cat="${escapeHtml(c.key)}">
          <span class="abha-rec-cat-left"><span>${c.icon}</span><span>${escapeHtml(c.key)}</span></span>
          <span class="abha-cat-pill">${cnt}</span>
        </button>
      `;
    })
    .join("");

  const facilitiesCount = new Set(all.map((r) => r.facility)).size;
  const labCount = all.filter((r) => r.category === "Lab Reports").length;
  const earliestYear = all.length ? Math.min(...all.map((r) => Number(String(r.date).slice(0, 4)) || 2026)) : 2026;

  document.getElementById("abhaRecStats").innerHTML = `
    <div class="abha-stat-card"><strong>${all.length}</strong><span>Total Records</span></div>
    <div class="abha-stat-card"><strong>${facilitiesCount}</strong><span>Facilities</span></div>
    <div class="abha-stat-card"><strong>${labCount}</strong><span>Lab Reports</span></div>
    <div class="abha-stat-card"><strong>${earliestYear}</strong><span>Since</span></div>
  `;

  const filtered = (abhaRecCategory === "All Records" ? [...all] : all.filter((r) => r.category === abhaRecCategory)).sort((a, b) =>
    abhaRecSort === "newest" ? String(b.date).localeCompare(String(a.date)) : String(a.date).localeCompare(String(b.date))
  );

  const feed = document.getElementById("abhaRecFeed");
  if (!filtered.length) {
    feed.innerHTML = `
      <div class="pp-empty-state" style="min-height:240px;">
        <span class="pp-empty-icon">📂</span>
        <h3 class="pp-empty-title">No ABHA records pulled yet</h3>
        <p class="pp-empty-desc">Create a Consent Form and approve it on the patient's mobile app to view stored ABDM medical records here.</p>
        <button type="button" class="btn-primary sm" id="abhaRecTriggerConsentBtn">Create Consent Form</button>
      </div>
    `;
    return;
  }

  feed.innerHTML = filtered
    .map(
      (r) => `
      <div>
        <div class="abha-rec-date-label">${formatDate(r.date).toUpperCase()}</div>
        <div class="abha-rec-item">
          <div class="abha-rec-item-head">
            <div style="display:flex;align-items:center;gap:12px;">
              <span class="abha-rec-icon ${r.iconClass || "lab"}">${r.iconEmoji || "📄"}</span>
              <div>
                <div style="font-size:14px;font-weight:700;color:var(--text-h1);">${escapeHtml(r.title)}</div>
                <div class="row-sub">${escapeHtml(r.facility)}</div>
              </div>
            </div>
            <span class="row-sub">◷ ${escapeHtml(r.time || "10:00 AM")}</span>
          </div>
          <div class="abha-rec-item-foot">
            <button type="button" class="link-btn" data-preview-abrec="${r.id}">↗ View ${escapeHtml(r.title)}</button>
          </div>
        </div>
      </div>
    `
    )
    .join("");
}

/* ==================== NEW CASE STUDY EMR, DRAWERS & PREVIEW ==================== */
function ensureCaseStudyDefaults() {
  if (!state.emrSections || !state.emrSections.length) state.emrSections = JSON.parse(JSON.stringify(DEFAULT_EMR_SECTIONS));
  if (!state.csTemplates) state.csTemplates = JSON.parse(JSON.stringify(DEFAULT_CS_TEMPLATES));
  if (!state.refDoctors || !state.refDoctors.length) state.refDoctors = JSON.parse(JSON.stringify(DEFAULT_REF_DOCTORS));
  if (!state.csGroups) state.csGroups = JSON.parse(JSON.stringify(DEFAULT_CS_GROUPS));
}

function getSectionItemsForGroup(key) {
  if (!csDraft) return [];
  if (key === "medicines") return JSON.parse(JSON.stringify(csDraft.meds.filter((m) => m.name?.trim())));
  if (key === "investigation") return JSON.parse(JSON.stringify(csDraft.investigations));
  return [...(csDraft[key] || [])];
}

function applyGroupToSection(key, items) {
  if (!csDraft) return;
  if (key === "medicines") {
    csDraft.meds = JSON.parse(JSON.stringify(items || []));
  } else if (key === "investigation") {
    csDraft.investigations = JSON.parse(JSON.stringify(items || []));
  } else if (Array.isArray(csDraft[key])) {
    (items || []).forEach((val) => {
      if (!csDraft[key].includes(val)) csDraft[key].push(val);
    });
  }
}

function clearCsSectionData(key) {
  if (!csDraft) return;
  if (key === "vitals") {
    csDraft.vitals = { weight: "", height: "", temp: "", pulse: "", spo2: "", sys: "", dia: "", sugar: "" };
  } else if (key === "summary") {
    csDraft.summary = "";
  } else if (key === "medicines") {
    csDraft.meds = [];
  } else if (key === "investigation") {
    csDraft.investigations = [];
  } else if (key === "followup") {
    csDraft.followupDate = "";
  } else if (Array.isArray(csDraft[key])) {
    csDraft[key] = [];
  }
}

function renderCsPreviewStrip(key) {
  if (!csDraft) return "";
  const chips = [];
  if (key === "vitals") {
    const v = csDraft.vitals;
    const labels = [
      ["weight", "Weight", v.weight && `${v.weight} kg`],
      ["height", "Height", v.height && `${v.height} cm`],
      ["temp", "Temperature", v.temp && `${v.temp} °F`],
      ["pulse", "Pulse", v.pulse && `${v.pulse} bpm`],
      ["sys", "Systolic", v.sys && `${v.sys} mmHg`],
      ["dia", "Diastolic", v.dia && `${v.dia} mmHg`],
      ["spo2", "SpO2", v.spo2 && `${v.spo2}%`],
      ["sugar", "Sugar", v.sugar && `${v.sugar} mg/dL`],
    ];
    labels.forEach(([vk, lbl, txt]) => {
      if (txt) {
        chips.push(`<span class="cs-preview-chip">${lbl} - ${escapeHtml(txt)} <button type="button" data-cs-pv-rm="vitals:${vk}" title="Remove">×</button></span>`);
      }
    });
  } else if (key === "summary") {
    if (csDraft.summary.trim()) {
      chips.push(`<span class="cs-preview-chip">${escapeHtml(csDraft.summary.trim())} <button type="button" data-cs-pv-rm="summary:0" title="Remove">×</button></span>`);
    }
  } else if (key === "followup") {
    if (csDraft.followupDate) {
      chips.push(`<span class="cs-preview-chip">Follow-up: ${formatDate(csDraft.followupDate)} <button type="button" data-cs-pv-rm="followup:0" title="Remove">×</button></span>`);
    }
  } else if (key === "medicines") {
    csDraft.meds.forEach((m, i) => {
      if (!m.name?.trim()) return;
      chips.push(`<span class="cs-preview-chip">${escapeHtml(m.name)} (${escapeHtml(m.freq || "1-0-1")} · ${escapeHtml(m.days || 5)}d) <button type="button" data-cs-pv-rm="medicines:${i}" title="Remove">×</button></span>`);
    });
  } else if (key === "investigation") {
    csDraft.investigations.forEach((iv, i) => {
      chips.push(`<span class="cs-preview-chip">${escapeHtml(iv.name)}: ${escapeHtml(iv.result)} ${escapeHtml(iv.unit || "")} <button type="button" data-cs-pv-rm="investigation:${i}" title="Remove">×</button></span>`);
    });
  } else if (Array.isArray(csDraft[key])) {
    csDraft[key].forEach((val, i) => {
      chips.push(`<span class="cs-preview-chip">${escapeHtml(val)} <button type="button" data-cs-pv-rm="${key}:${i}" title="Remove">×</button></span>`);
    });
  }

  return chips.length ? `<div class="cs-preview-strip">${chips.join("")}</div>` : "";
}

function createFreshCsDraft(p) {
  const prevV = p?.vitalsHistory?.[p.vitalsHistory.length - 1] || {};
  return {
    history: [],
    vitals: {
      weight: prevV.weight ?? "",
      height: p?.growthHistory?.[p.growthHistory.length - 1]?.height ?? "",
      temp: prevV.temp ?? "",
      pulse: prevV.pulse ?? "",
      spo2: prevV.spo2 ?? "",
      sys: prevV.sys ?? "",
      dia: prevV.dia ?? "",
      sugar: prevV.sugar ?? "",
    },
    complaints: [],
    findings: [],
    diagnosis: [],
    summary: "",
    meds: [],
    investigations: [],
    followupDate: "",
    followupNote: "",
    advice: [],
    diagnostics: [],
  };
}

function applyVisitToCsDraft(rx) {
  if (!rx || !csDraft) return;
  if (rx.vitals) {
    const bpParts = String(rx.vitals.bp || "").split("/");
    csDraft.vitals = {
      weight: rx.vitals.weight ?? csDraft.vitals.weight ?? "",
      height: rx.vitals.height ?? csDraft.vitals.height ?? "",
      temp: rx.vitals.temp ?? csDraft.vitals.temp ?? "",
      pulse: rx.vitals.pulse ?? csDraft.vitals.pulse ?? "",
      spo2: rx.vitals.spo2 ?? csDraft.vitals.spo2 ?? "",
      sys: bpParts[0]?.trim() || csDraft.vitals.sys || "",
      dia: bpParts[1]?.trim() || csDraft.vitals.dia || "",
      sugar: rx.vitals.sugar ?? csDraft.vitals.sugar ?? "",
    };
  }
  csDraft.complaints = [...(rx.complaints || [])];
  csDraft.diagnosis = [...(rx.diagnosis || [])];
  csDraft.meds = JSON.parse(JSON.stringify(rx.meds || []));
  csDraft.diagnostics = [...(rx.labs || [])];
  csDraft.advice = Array.isArray(rx.advice)
    ? [...rx.advice]
    : rx.advice
      ? [String(rx.advice)]
      : [];
  csDraft.summary =
    rx.summary ||
    [
      rx.complaints?.length && `Symptoms: ${rx.complaints.join(", ")}`,
      rx.diagnosis?.length && `Diagnosis: ${rx.diagnosis.join(", ")}`,
    ]
      .filter(Boolean)
      .join(" · ");
  csDraft.followupDate = rx.followupDate || csDraft.followupDate || "";
  expandPopulatedCsSections();
}

function expandPopulatedCsSections() {
  csOpenSections = new Set();
  if (!csDraft) return;
  ["history", "vitals", "complaints", "findings", "diagnosis", "summary", "medicines", "investigation", "followup", "advice", "diagnostics"].forEach((k) => {
    if (csSectionCount(k) > 0) csOpenSections.add(k);
  });
}

function openNewCaseStudy(prefillLatest = false) {
  ensureCaseStudyDefaults();
  const p = getPatient(profilePatientId) || state.patients[0];
  if (!p) return;
  profilePatientId = p.id;
  csDraft = createFreshCsDraft(p);
  csOpenSections = new Set();

  if (prefillLatest) {
    const latest = [...state.prescriptions]
      .filter((r) => r.patientId === p.id)
      .sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
    if (latest) {
      applyVisitToCsDraft(latest);
      showToast(`Loaded last follow-up (${formatDate(latest.date)}) — all sections filled & open!`, "success");
    } else {
      showToast("No prior case study found — started fresh EMR.", "info");
    }
  }
  csSelectedVisitId = undefined; // auto-select latest date once opened
  csShowAllVisits = false;
  setView("case-study");
}

function csSectionCount(key) {
  if (!csDraft) return 0;
  if (key === "history") return csDraft.history.length;
  if (key === "vitals") return Object.values(csDraft.vitals).filter((x) => x !== "" && x !== null && x !== undefined).length;
  if (key === "complaints") return csDraft.complaints.length;
  if (key === "findings") return csDraft.findings.length;
  if (key === "diagnosis") return csDraft.diagnosis.length;
  if (key === "summary") return csDraft.summary.trim() ? 1 : 0;
  if (key === "medicines") return csDraft.meds.filter((m) => m.name?.trim()).length;
  if (key === "investigation") return csDraft.investigations.length;
  if (key === "followup") return csDraft.followupDate ? 1 : 0;
  if (key === "advice") return csDraft.advice.length;
  if (key === "diagnostics") return csDraft.diagnostics.length;
  return 0;
}

function renderCsSectionBody(key) {
  const chipSet = (arr, field, suggestions) => `
    <div class="chip-row">
      ${arr.map((t, i) => `<span class="tag-chip">${escapeHtml(t)} <button type="button" data-cs-rm="${field}:${i}">×</button></span>`).join("")}
    </div>
    <div class="tag-input-row" style="margin:6px 0 0;">
      <input type="text" class="input-control sm" id="csInp_${field}" placeholder="Type ${escapeHtml(field)} & press Enter..." />
      <button type="button" class="btn-secondary sm" data-cs-add="${field}">+ Add</button>
    </div>
    ${suggestions?.length ? `<div class="suggestion-row">${suggestions.map((s) => `<button type="button" class="suggest-pill" data-cs-sug="${field}:${escapeHtml(s)}">+ ${escapeHtml(s)}</button>`).join("")}</div>` : ""}
  `;

  if (key === "history") return chipSet(csDraft.history, "history", ["Medical History", "Surgical History", "Family History", "Drug Allergy", "Alcohol/Smoking"]);
  if (key === "vitals") {
    const v = csDraft.vitals;
    return `
      <div class="vitals-grid" style="grid-template-columns:repeat(4,minmax(0,1fr));">
        <label class="field-stack"><span>Weight (kg)</span><input type="number" step="0.1" class="input-control sm" data-cs-vital="weight" value="${escapeHtml(v.weight)}" placeholder="66" /></label>
        <label class="field-stack"><span>Height (cm)</span><input type="number" step="0.1" class="input-control sm" data-cs-vital="height" value="${escapeHtml(v.height)}" placeholder="175" /></label>
        <label class="field-stack"><span>Temp (°F)</span><input type="number" step="0.1" class="input-control sm" data-cs-vital="temp" value="${escapeHtml(v.temp)}" placeholder="98.4" /></label>
        <label class="field-stack"><span>Pulse (bpm)</span><input type="number" class="input-control sm" data-cs-vital="pulse" value="${escapeHtml(v.pulse)}" placeholder="72" /></label>
        <label class="field-stack"><span>BP Systolic</span><input type="number" class="input-control sm" data-cs-vital="sys" value="${escapeHtml(v.sys)}" placeholder="120" /></label>
        <label class="field-stack"><span>BP Diastolic</span><input type="number" class="input-control sm" data-cs-vital="dia" value="${escapeHtml(v.dia)}" placeholder="80" /></label>
        <label class="field-stack"><span>SpO2 (%)</span><input type="number" class="input-control sm" data-cs-vital="spo2" value="${escapeHtml(v.spo2)}" placeholder="98" /></label>
        <label class="field-stack"><span>Sugar (mg/dL)</span><input type="number" class="input-control sm" data-cs-vital="sugar" value="${escapeHtml(v.sugar)}" placeholder="96" /></label>
      </div>
    `;
  }
  if (key === "complaints") return chipSet(csDraft.complaints, "complaints", COMPLAINT_SUGGESTIONS);
  if (key === "findings") return chipSet(csDraft.findings, "findings", ["Bilateral chest clear", "Throat congested", "Soft non-tender abdomen", "Mild dehydration", "Normal S1/S2"]);
  if (key === "diagnosis") return chipSet(csDraft.diagnosis, "diagnosis", DIAGNOSIS_SUGGESTIONS);
  if (key === "summary") {
    return `
      <textarea class="input-control textarea-sm" id="csSummaryInput" rows="3" placeholder="Enter clinical case summary...">${escapeHtml(csDraft.summary)}</textarea>
      <div style="display:flex;justify-content:flex-end;">
        <button type="button" class="btn-secondary sm" id="csAutoSummaryBtn">Auto-generate from Dx</button>
      </div>
    `;
  }
  if (key === "medicines") {
    return `
      <div class="table-scroll">
        <table class="rx-table" style="min-width:600px;">
          <thead><tr><th>Drug</th><th>Frequency</th><th>Timing</th><th>Days</th><th></th></tr></thead>
          <tbody>
            ${
              csDraft.meds.length
                ? csDraft.meds
                    .map(
                      (m, idx) => `
                      <tr>
                        <td><input type="text" list="medicineCatalogList" class="input-control sm" data-cs-med="${idx}:name" value="${escapeHtml(m.name)}" placeholder="Search drug..." /></td>
                        <td><input type="text" class="input-control sm" data-cs-med="${idx}:freq" value="${escapeHtml(m.freq)}" placeholder="1-0-1" /></td>
                        <td><input type="text" class="input-control sm" data-cs-med="${idx}:timing" value="${escapeHtml(m.timing)}" placeholder="After Food" /></td>
                        <td><input type="number" min="1" class="input-control sm" style="width:70px;" data-cs-med="${idx}:days" value="${escapeHtml(m.days)}" /></td>
                        <td><button type="button" class="row-delete-btn" data-cs-rmmed="${idx}">×</button></td>
                      </tr>
                    `
                    )
                    .join("")
                : `<tr><td colspan="5" style="text-align:center;color:var(--text-caption);padding:10px;">No medicines added yet.</td></tr>`
            }
          </tbody>
        </table>
      </div>
      <div><button type="button" class="btn-secondary sm" id="csAddMedBtn">+ Add Medicine</button></div>
    `;
  }
  if (key === "investigation") {
    return `
      <div class="compact-list">
        ${
          csDraft.investigations
            .map(
              (iv, idx) => `
              <div class="compact-row">
                <div><strong>${escapeHtml(iv.name)}</strong><div class="row-sub">Result: ${escapeHtml(iv.result)} ${escapeHtml(iv.unit)} · Ref: ${escapeHtml(iv.ref)}</div></div>
                <button type="button" class="row-delete-btn" data-cs-rminv="${idx}">×</button>
              </div>
            `
            )
            .join("") || `<p class="row-sub">No lab results entered yet.</p>`
        }
      </div>
      <div class="form-grid" style="grid-template-columns:1.5fr 1fr 0.8fr 1fr auto;align-items:end;margin-top:6px;">
        <label class="field-stack"><span>Test</span><input id="csInvName" class="input-control sm" placeholder="Serum Creatinine" /></label>
        <label class="field-stack"><span>Result</span><input id="csInvRes" class="input-control sm" placeholder="1.0" /></label>
        <label class="field-stack"><span>Unit</span><input id="csInvUnit" class="input-control sm" placeholder="mg/dL" /></label>
        <label class="field-stack"><span>Ref Range</span><input id="csInvRef" class="input-control sm" placeholder="0.6-1.2" /></label>
        <button type="button" class="btn-secondary sm" id="csAddInvBtn" style="height:34px;">+ Add</button>
      </div>
    `;
  }
  if (key === "followup") {
    return `
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
        <input type="date" id="csFollowupDateInput" class="input-control sm" style="max-width:190px;" value="${escapeHtml(csDraft.followupDate)}" />
        <button type="button" class="chip-btn" data-cs-fupdays="3">3 Days</button>
        <button type="button" class="chip-btn" data-cs-fupdays="5">5 Days</button>
        <button type="button" class="chip-btn" data-cs-fupdays="7">7 Days</button>
        <button type="button" class="chip-btn" data-cs-fupdays="15">15 Days</button>
        <button type="button" class="chip-btn" data-cs-fupdays="30">1 Month</button>
      </div>
    `;
  }
  if (key === "advice") return chipSet(csDraft.advice, "advice", ["Drink plenty of water", "Plenty of rest", "Avoid cold food", "Light easily digestible diet", "Warm saline gargles"]);
  if (key === "diagnostics") return chipSet(csDraft.diagnostics, "diagnostics", LAB_SUGGESTIONS);
  return "";
}

function renderCaseStudy() {
  ensureCaseStudyDefaults();
  const p = getPatient(profilePatientId) || state.patients[0];
  if (!p) return;
  if (!csDraft) csDraft = createFreshCsDraft(p);

  const linked = Boolean(p.abhaNumber);
  const abhaCnt = (p.abhaRecords?.length || 0) + (p.ehrDocs?.filter((d) => d.linkedAbha).length || 0);

  document.getElementById("csTopbar").innerHTML = `
    <div class="pp-topbar-left">
      <button type="button" class="pp-back-btn" id="csBackBtn" title="Back to Patient Profile">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <div class="pp-avatar ${p.avatarColor || "blue"}">${escapeHtml(getInitials(p.name))}</div>
      <div>
        <div class="pp-name-row"><h1 class="pp-patient-name">${escapeHtml(p.name)}</h1></div>
        <div class="pp-patient-meta">
          <span>${escapeHtml(p.gender)} | ${p.age} yrs</span>
          <span>Consultation with <strong>${escapeHtml(state.doctor.name)}</strong></span>
        </div>
      </div>
      <button type="button" class="pp-count-badge" id="ppOpenCountModalBtn">
        <img src="assets/739c62987cb684f0.svg" alt="" width="16" height="14" />
        <span>${Math.max(abhaCnt, linked ? 1 : 0)} Count</span>
        <span style="font-size:10px;">▾</span>
      </button>
    </div>
    <div class="pp-topbar-actions">
      <button type="button" class="pp-adjust-btn" id="csAnatomyBtn">🧍 Anatomy</button>
      <button type="button" class="pp-adjust-btn" id="csOpenTemplatesBtn">📄 Use Template</button>
      <button type="button" class="pp-adjust-btn" id="csOpenEmrSettingsBtn" style="background:var(--info-bg);color:var(--brand);border-color:var(--feedback-info-border);">⚙ EMR Settings</button>
      <button type="button" class="btn-primary sm" id="csOpenPreviewBtn" style="height:36px;padding:0 16px;">🖨 Preview</button>
    </div>
  `;

  document.getElementById("csFollowupText").textContent = csDraft.followupDate
    ? `Follow-up scheduled for ${formatDate(csDraft.followupDate)}`
    : `Today's Follow-up: Scheduled for ${formatDate(todayISO())}`;

  // Populate medicine catalog datalist for autocomplete
  const dl = document.getElementById("medicineCatalogList");
  if (dl && !dl.innerHTML) {
    dl.innerHTML = MEDICINE_CATALOG.map((m) => `<option value="${escapeHtml(m)}"></option>`).join("");
  }

  document.getElementById("csAccordion").innerHTML = state.emrSections
    .filter((s) => s.visible)
    .map((sec) => {
      const cnt = csSectionCount(sec.key);
      const isOpen = csOpenSections.has(sec.key);
      const hasGroups = GROUP_ENABLED_SECTIONS.has(sec.key);
      const groups = (state.csGroups && state.csGroups[sec.key]) || [];
      const groupMenuOpen = csOpenGroupMenuKey === sec.key;

      let rightControls = "";
      if (isOpen) {
        rightControls = `
          <div class="cs-sec-tools">
            ${
              hasGroups
                ? `
                  <button type="button" class="cs-tool-btn" data-cs-sec-history="${sec.key}" title="Copy from patient's last visit">↺ Past History</button>
                  <button type="button" class="cs-tool-btn" data-cs-create-group="${sec.key}" title="Save current entries as a reusable group">+ Create Group</button>
                  <div class="cs-group-anchor">
                    <button type="button" class="cs-tool-btn" data-cs-group-toggle="${sec.key}">Select Group ▾</button>
                    ${
                      groupMenuOpen
                        ? `<div class="cs-group-menu">
                            ${
                              groups.length
                                ? groups
                                    .map(
                                      (g) => `
                                      <div class="cs-group-item">
                                        <button type="button" class="cs-group-pick" data-cs-group-apply="${sec.key}:${g.id}">
                                          ${escapeHtml(g.name)}
                                          <small>${(g.items || []).length} item${(g.items || []).length === 1 ? "" : "s"}</small>
                                        </button>
                                        <button type="button" class="cs-group-del" data-cs-group-del="${sec.key}:${g.id}" title="Delete group">×</button>
                                      </div>
                                    `
                                    )
                                    .join("")
                                : `<div class="row-sub" style="padding:8px;text-align:center;">No saved groups yet.<br/>Fill data &amp; click + Create Group.</div>`
                            }
                          </div>`
                        : ""
                    }
                  </div>
                `
                : ""
            }
            <button type="button" class="cs-min-btn" data-cs-min="${sec.key}" title="Minimize to Preview Mode" aria-label="Minimize ${escapeHtml(sec.label)}">−</button>
          </div>
        `;
      } else if (cnt > 0) {
        rightControls = `
          <div class="cs-sec-tools">
            <button type="button" class="cs-clear-btn" data-cs-clear-sec="${sec.key}" title="Clear all entered data in ${escapeHtml(sec.label)}">⌫ Clear all</button>
            <span style="color:var(--text-caption);font-size:13px;">▾</span>
          </div>
        `;
      } else {
        rightControls = `
          <div class="cs-sec-right">
            <span class="cs-sec-pill">• Empty</span>
            <span style="color:var(--text-caption);font-size:13px;">▾</span>
          </div>
        `;
      }

      return `
        <div class="cs-sec ${isOpen ? "open" : ""}">
          <div class="cs-sec-head-row" data-cs-toggle="${sec.key}" role="button" tabindex="0">
            <div class="cs-sec-left">
              <span class="cs-sec-bar" style="background:${sec.bar};"></span>
              <span class="cs-sec-title">${escapeHtml(sec.label)}</span>
            </div>
            ${rightControls}
          </div>
          ${isOpen ? `<div class="cs-sec-body">${renderCsSectionBody(sec.key)}</div>` : cnt > 0 ? renderCsPreviewStrip(sec.key) : ""}
        </div>
      `;
    })
    .join("");

  // Past Visits Calendar Date Thread — shows ONLY the clicked date's records
  const past = [...state.prescriptions]
    .filter((r) => r.patientId === p.id)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));

  const layoutEl = document.getElementById("csPastLayout");
  const threadEl = document.getElementById("csDateThread");

  if (!past.length) {
    layoutEl.classList.add("empty");
    threadEl.hidden = true;
    threadEl.innerHTML = "";
    document.getElementById("csPastVisitsHeader").textContent = "No previous visits recorded yet";
    document.getElementById("csPastVisitsList").innerHTML = "";
    return;
  }

  // Group records by unique date (newest first)
  const grouped = [];
  const byDate = new Map();
  past.forEach((r) => {
    if (!byDate.has(r.date)) {
      const bucket = { date: r.date, records: [] };
      byDate.set(r.date, bucket);
      grouped.push(bucket);
    }
    byDate.get(r.date).records.push(r);
  });

  const visibleGroups = csShowAllVisits ? grouped : grouped.slice(0, 5);
  layoutEl.classList.remove("empty");
  threadEl.hidden = false;

  // Auto-select latest date on first open; allow explicit null when user collapses
  if (csSelectedVisitId === undefined || (csSelectedVisitId && !byDate.has(csSelectedVisitId))) {
    csSelectedVisitId = grouped[0].date;
  }

  const fmtDayMon = (iso) => {
    const dt = new Date(iso + "T00:00:00");
    if (Number.isNaN(dt.getTime())) return { day: "—", mon: "" };
    return {
      day: String(dt.getDate()).padStart(2, "0"),
      mon: dt.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    };
  };

  threadEl.innerHTML =
    visibleGroups
      .map((g) => {
        const { day, mon } = fmtDayMon(g.date);
        const count = g.records.length;
        const dxList = g.records.flatMap((r) => r.diagnosis || []).join(", ") || "OPD Visit";
        const isActive = g.date === csSelectedVisitId;
        return `
          <button
            type="button"
            class="cs-date-node ${isActive ? "active" : ""}"
            data-cs-select-date="${g.date}"
            title="${formatDate(g.date)} — ${escapeHtml(dxList)} (${count} record${count > 1 ? "s" : ""})"
            aria-label="Show records for ${formatDate(g.date)}"
            aria-expanded="${isActive ? "true" : "false"}"
          >
            <span class="cs-date-day">${day}</span>
            <span class="cs-date-mon">${mon}</span>
            ${count > 1 ? `<span class="cs-date-node-badge">${count}</span>` : ""}
          </button>
        `;
      })
      .join("") +
    (grouped.length > 5
      ? `<button type="button" class="cs-thread-more-btn" id="csThreadMoreBtn">${csShowAllVisits ? "Show Less ▴" : `View More (${grouped.length - 5})`}</button>`
      : "");

  const activeGroup = csSelectedVisitId ? byDate.get(csSelectedVisitId) : null;
  document.getElementById("csPastVisitsHeader").textContent = activeGroup
    ? `Showing ${activeGroup.records.length} record${activeGroup.records.length > 1 ? "s" : ""} from ${formatDate(activeGroup.date)} · ${grouped.length} date${grouped.length > 1 ? "s" : ""} available`
    : `${grouped.length} past visit date${grouped.length > 1 ? "s" : ""} available — click a date on the left thread`;

  const listEl = document.getElementById("csPastVisitsList");
  if (!activeGroup) {
    listEl.innerHTML = `<div class="cs-past-collapsed-hint">Click any date circle on the left calendar thread to view that visit's records.</div>`;
    return;
  }

  listEl.innerHTML = activeGroup.records
    .map((r) => {
      const vitalsBits = r.vitals
        ? [
            r.vitals.weight && `Weight: ${r.vitals.weight} kg`,
            r.vitals.temp && `Temp: ${r.vitals.temp}°F`,
            r.vitals.pulse && `Pulse: ${r.vitals.pulse} bpm`,
            r.vitals.bp && `BP: ${r.vitals.bp}`,
            r.vitals.spo2 && `SpO2: ${r.vitals.spo2}%`,
          ].filter(Boolean)
        : [];

      return `
        <div class="cs-past-card highlighted" id="cs-visit-${r.id}">
          <div class="cs-past-card-head">
            <div style="font-size:13px;color:var(--text-h1);"><strong>${formatDate(r.date)}</strong> · Appointment with <strong>${escapeHtml(state.doctor.name)}</strong></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-secondary sm" data-cs-copy-visit="${r.id}">Copy to Current</button>
              <button type="button" class="btn-secondary sm" data-print-rx="${r.id}">🖨 Print</button>
            </div>
          </div>
          ${
            vitalsBits.length
              ? `<div class="cs-past-mini">
                  <div class="cs-past-mini-head"><span>Vitals Signs</span><button type="button" class="link-btn" data-cs-copy-sec="vitals:${r.id}">Copy</button></div>
                  <div style="font-size:12px;color:var(--brand);">${escapeHtml(vitalsBits.join(" · "))}</div>
                </div>`
              : ""
          }
          ${
            r.complaints?.length || r.diagnosis?.length
              ? `<div class="cs-past-mini">
                  <div class="cs-past-mini-head"><span>Complaints &amp; Diagnosis</span><button type="button" class="link-btn" data-cs-copy-sec="cdx:${r.id}">Copy</button></div>
                  <div style="font-size:12px;color:var(--brand);">${escapeHtml([...(r.complaints || []), ...(r.diagnosis || [])].join(" · "))}</div>
                </div>`
              : ""
          }
          ${
            r.meds?.length
              ? `<div class="cs-past-mini">
                  <div class="cs-past-mini-head"><span>Medicines (${r.meds.length})</span><button type="button" class="link-btn" data-cs-copymeds="${r.id}">Copy</button></div>
                  <div style="font-size:12px;color:var(--text-h2);">${r.meds.map((m) => `<strong>${escapeHtml(m.name)}</strong> (${escapeHtml(m.freq)}, ${escapeHtml(m.days)}d)`).join(" · ")}</div>
                </div>`
              : ""
          }
          ${
            r.labs?.length
              ? `<div class="cs-past-mini">
                  <div class="cs-past-mini-head"><span>Diagnostic Tests</span><button type="button" class="link-btn" data-cs-copy-sec="labs:${r.id}">Copy</button></div>
                  <div style="font-size:12px;color:var(--text-h2);">${escapeHtml(r.labs.join(" · "))}</div>
                </div>`
              : ""
          }
          ${
            r.advice
              ? `<div class="cs-past-mini">
                  <div class="cs-past-mini-head"><span>Advice</span><button type="button" class="link-btn" data-cs-copy-sec="advice:${r.id}">Copy</button></div>
                  <div style="font-size:12px;color:var(--text-h2);">${escapeHtml(r.advice)}</div>
                </div>`
              : ""
          }
        </div>
      `;
    })
    .join("");
}

function openEmrSettingsDrawer() {
  ensureCaseStudyDefaults();
  emrDraftSections = JSON.parse(JSON.stringify(state.emrSections));
  document.getElementById("emrSettingsToggleList").innerHTML = emrDraftSections
    .map(
      (s, i) => `
      <div class="cs-emr-row">
        <div>
          <div style="font-size:13px;font-weight:700;color:var(--text-h1);">${escapeHtml(s.label)}</div>
          <div class="row-sub">${escapeHtml(s.desc)}</div>
        </div>
        <label class="cfg-switch">
          <input type="checkbox" data-emr-vis="${i}" ${s.visible ? "checked" : ""} />
          <span class="cfg-slider"></span>
        </label>
      </div>
    `
    )
    .join("");
  document.getElementById("emrSettingsDrawerBackdrop").hidden = false;
}

function openTemplatesDrawer() {
  ensureCaseStudyDefaults();
  renderTemplatesDrawer();
  document.getElementById("templatesDrawerBackdrop").hidden = false;
}

function renderTemplatesDrawer() {
  const q = (document.getElementById("tplDrawerSearchInput").value || "").toLowerCase().trim();
  const list = state.csTemplates.filter(
    (t) =>
      !q ||
      t.title.toLowerCase().includes(q) ||
      (t.complaints || []).join(" ").toLowerCase().includes(q) ||
      (t.diagnosis || []).join(" ").toLowerCase().includes(q)
  );
  document.getElementById("tplDrawerList").innerHTML =
    list
      .map(
        (t) => `
        <div class="cs-tpl-card">
          <h3>Template Summary</h3>
          <div class="cs-tpl-line"><strong>Complaint / Symptoms -</strong> ${escapeHtml((t.complaints || []).join(", ") || "-")}</div>
          <div class="cs-tpl-line"><strong>Diagnosis -</strong> ${escapeHtml((t.diagnosis || []).join(", ") || "-")}</div>
          <div class="cs-tpl-line"><strong>Medicine -</strong> ${escapeHtml((t.meds || []).map((m) => m.name).join(", ") || "-")}</div>
          <div class="cs-tpl-line"><strong>Diagnostic -</strong> ${escapeHtml((t.diagnostics || []).join(", ") || "-")}</div>
          <div class="cs-tpl-line"><strong>Instruction -</strong> ${escapeHtml((t.advice || []).join(", ") || "-")}</div>
          <div style="display:flex;gap:8px;margin-top:8px;">
            <button type="button" class="btn-secondary sm" data-tpl-select="${t.id}">Select</button>
            <button type="button" class="btn-secondary sm" data-tpl-del="${t.id}" style="color:var(--error);">Delete</button>
          </div>
        </div>
      `
      )
      .join("") || `<p class="row-sub" style="text-align:center;padding:20px;">No templates match your search.</p>`;
}

function renderCasePreview() {
  ensureCaseStudyDefaults();
  const p = getPatient(profilePatientId) || state.patients[0];
  const clinic = activeClinic();
  if (!p || !csDraft) return;

  const refDoc = state.refDoctors.find((d) => d.id === csSelectedRefDocId) || state.refDoctors[0];
  const labels = {
    en: { symptoms: "SYMPTOMS", diagnosis: "DIAGNOSIS", summary: "SUMMARY", rxDrug: "Drug name", rxInst: "Instructions / Dosage", rxDur: "Duration" },
    hi: { symptoms: "लक्षण", diagnosis: "निदान", summary: "सारांश", rxDrug: "दवा का नाम", rxInst: "निर्देश / खुराक", rxDur: "अवधि" },
    mr: { symptoms: "लक्षणे", diagnosis: "निदान", summary: "सारांश", rxDrug: "औषधाचे नाव", rxInst: "सूचना / मात्रा", rxDur: "कालावधी" },
  }[csPreviewLang] || { symptoms: "SYMPTOMS", diagnosis: "DIAGNOSIS", summary: "SUMMARY", rxDrug: "Drug name", rxInst: "Instructions / Dosage", rxDur: "Duration" };

  const v = csDraft.vitals || {};
  const wt = Number(v.weight) || 65;
  const htCm = Number(v.height) || 178;
  const bmi = htCm > 0 ? (wt / Math.pow(htCm / 100, 2)).toFixed(2) : "—";
  const htFt = htCm > 0 ? `${(htCm / 30.48).toFixed(1)} ft` : "—";

  document.getElementById("cspPreviewSheetHost").innerHTML = `
    <div style="border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;">
      <div class="csp-navy-head">
        <div>
          <div style="font-size:17px;font-weight:700;">${escapeHtml(clinic.name)}</div>
          <div style="font-size:11px;opacity:0.85;margin-top:2px;">${escapeHtml(clinic.address)} · ${escapeHtml(clinic.phone)}</div>
          <span class="csp-spec-pill">GENERAL &amp; INTERNAL MEDICINE</span>
        </div>
        <div style="text-align:right;">
          <div style="font-size:16px;font-weight:700;">${escapeHtml(state.doctor.name)}</div>
          <div style="font-size:10.5px;opacity:0.85;margin-top:2px;">${escapeHtml(state.doctor.qualifications)}</div>
          <div style="font-size:10.5px;opacity:0.85;">Reg. No. ${escapeHtml(state.doctor.regNo)}</div>
        </div>
      </div>

      <div class="csp-barcode-row">
        <div>
          <div style="font-size:12px;font-weight:700;color:var(--text-h1);">Date - ${formatDate(todayISO())}</div>
          <div class="csp-barcode-bars" aria-hidden="true"></div>
          <div style="font-size:10px;color:var(--text-caption);">ABHA/UHID · ${escapeHtml(p.abhaNumber || p.uhid)}</div>
        </div>
        <div>
          <div class="rxp-meta-lbl">PATIENT NAME</div>
          <div class="rxp-meta-val">${escapeHtml(p.name)}</div>
          <div class="rxp-meta-lbl" style="margin-top:8px;">ADDRESS</div>
          <div style="font-size:11px;color:var(--text-h2);">${escapeHtml(clinic.address)}</div>
        </div>
        <div>
          <div class="rxp-meta-lbl">AGE / GENDER</div>
          <div class="rxp-meta-val">${p.age} Years / ${escapeHtml(p.gender)}</div>
          <div class="rxp-meta-lbl" style="margin-top:8px;">REFERRED BY</div>
          <div style="font-size:12px;font-weight:600;color:var(--brand);">${escapeHtml(refDoc?.name || state.doctor.name)}</div>
        </div>
      </div>

      <div class="rxp-vitals-strip" style="margin:12px 16px;">
        <div class="rxp-vital-box"><div class="rxp-vital-lbl">WEIGHT</div><div class="rxp-vital-val">${wt} kg</div></div>
        <div class="rxp-vital-box"><div class="rxp-vital-lbl">HEIGHT</div><div class="rxp-vital-val">${htFt}</div></div>
        <div class="rxp-vital-box"><div class="rxp-vital-lbl">TEMP</div><div class="rxp-vital-val">${escapeHtml(v.temp || "98.4")}°F</div></div>
        <div class="rxp-vital-box"><div class="rxp-vital-lbl">PULSE</div><div class="rxp-vital-val">${escapeHtml(v.pulse || "72")} bpm</div></div>
        <div class="rxp-vital-box"><div class="rxp-vital-lbl">BP</div><div class="rxp-vital-val">${escapeHtml(v.sys || 120)}/${escapeHtml(v.dia || 80)}</div></div>
        <div class="rxp-vital-box"><div class="rxp-vital-lbl">SPO2</div><div class="rxp-vital-val">${escapeHtml(v.spo2 || 98)}%</div></div>
        <div class="rxp-vital-box"><div class="rxp-vital-lbl">BLOOD GRP</div><div class="rxp-vital-val">${escapeHtml(p.blood || "O+")}</div></div>
        <div class="rxp-vital-box"><div class="rxp-vital-lbl">BMI</div><div class="rxp-vital-val">${bmi}</div></div>
      </div>

      <div class="rxp-clinical-grid" style="padding:0 16px 10px;">
        <div class="rxp-info-box"><div class="rxp-info-lbl">${labels.symptoms}</div><div class="rxp-info-val">${escapeHtml(csDraft.complaints.join(", ") || "—")}</div></div>
        <div class="rxp-info-box"><div class="rxp-info-lbl">${labels.diagnosis}</div><div class="rxp-info-val">${escapeHtml(csDraft.diagnosis.join(", ") || "General Consultation")}</div></div>
        <div class="rxp-info-box"><div class="rxp-info-lbl">${labels.summary}</div><div class="rxp-info-val">${escapeHtml(csDraft.summary || csDraft.diagnosis.join(", ") || "—")}</div></div>
      </div>

      <div style="padding:0 16px 18px;">
        <div class="rxp-rx-mark" style="margin-bottom:6px;">℞</div>
        <table class="rxp-drug-table">
          <thead>
            <tr>
              <th style="width:7%;">NO.</th>
              <th style="width:35%;">${labels.rxDrug}</th>
              <th style="width:43%;">${labels.rxInst}</th>
              <th style="width:15%;">${labels.rxDur}</th>
            </tr>
          </thead>
          <tbody>
            ${
              csDraft.meds.filter((m) => m.name?.trim()).length
                ? csDraft.meds
                    .filter((m) => m.name?.trim())
                    .map(
                      (m, i) => `
                      <tr>
                        <td><strong>${i + 1}</strong></td>
                        <td><div class="rxp-drug-name">${escapeHtml(m.name)}</div><div class="rxp-drug-sub">${escapeHtml(m.notes || "")}</div></td>
                        <td>(${escapeHtml(m.freq || "1-0-1")})<div class="rxp-drug-sub">Timing - ${escapeHtml(m.timing || "After Food")}</div></td>
                        <td class="rxp-drug-dur">${escapeHtml(m.days || 5)} Days</td>
                      </tr>
                    `
                    )
                    .join("")
                : `<tr><td colspan="4" style="text-align:center;color:var(--text-caption);padding:16px;">No medicines added yet.</td></tr>`
            }
          </tbody>
        </table>
        ${csDraft.advice.length ? `<div class="rxp-special-bar" style="margin-top:12px;"><strong>Advice:</strong> ${escapeHtml(csDraft.advice.join(" · "))}</div>` : ""}
      </div>
    </div>
  `;

  renderRefDoctorList();
}

function renderRefDoctorList() {
  const q = (document.getElementById("cspRefSearchInput").value || "").toLowerCase().trim();
  const list = state.refDoctors.filter((d) => !q || d.name.toLowerCase().includes(q) || d.qual.toLowerCase().includes(q) || d.hospital.toLowerCase().includes(q));
  document.getElementById("cspRefDoctorList").innerHTML = list
    .map(
      (d) => `
      <button type="button" class="csp-ref-card ${d.id === csSelectedRefDocId ? "active" : ""}" data-select-refdoc="${d.id}">
        <span class="csp-ref-avatar">${escapeHtml(getInitials(d.name.replace(/^Dr\.?\s*/i, "")))}</span>
        <div style="min-width:0;">
          <div style="font-size:13px;font-weight:700;color:var(--text-h1);">${escapeHtml(d.name)}</div>
          <span class="badge success" style="margin:2px 0;">${escapeHtml(d.qual)}</span>
          <div class="row-sub">${escapeHtml(d.distance)} · ☎ ${escapeHtml(d.phone)}</div>
          <div class="row-sub">${escapeHtml(d.hospital)}</div>
        </div>
      </button>
    `
    )
    .join("");
}

/* ==================== PATIENT PROFILE DASHBOARD ==================== */
function ensurePatientArrays(p) {
  if (!p.careContexts) p.careContexts = [];
  if (!p.abhaRecords) p.abhaRecords = [];
  if (!("consentRequest" in p)) p.consentRequest = null;
  if (!p.ehrDocs) p.ehrDocs = [];
  if (!p.vitalsHistory) p.vitalsHistory = [];
  if (!p.cbcHistory) p.cbcHistory = [];
  if (!p.vaccinations) p.vaccinations = [];
  if (!p.growthHistory) p.growthHistory = [];
  if (!p.dentalProcedures) p.dentalProcedures = [];
  if (!p.dentalMap) p.dentalMap = {};
}

function renderDentalChart(p) {
  const host = document.getElementById("ppDentalBody");
  if (!host) return;
  ensurePatientArrays(p);

  const procs = p.dentalProcedures || [];
  if (!procs.length) {
    host.innerHTML = `
      <div class="pp-empty-state" style="min-height:190px;">
        <span class="pp-empty-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M7.5 4.5C5.6 4.5 4.5 6 4.5 8.2c0 2.6.9 4.5 1.8 7.5.5 1.8 1.2 3.8 2.4 3.8 1 0 1.4-2.2 1.8-4 .3-1.2.8-1.8 1.5-1.8s1.2.6 1.5 1.8c.4 1.8.8 4 1.8 4 1.2 0 1.9-2 2.4-3.8.9-3 1.8-4.9 1.8-7.5 0-2.2-1.1-3.7-3-3.7-1.7 0-2.7.9-4.5.9s-2.8-.9-4.5-.9z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
          </svg>
        </span>
        <h3 class="pp-empty-title">No dental procedures recorded yet</h3>
        <p class="pp-empty-desc">Planned dental treatments and tooth status will appear here when added.</p>
      </div>
      <button type="button" class="pp-card-cta" id="ppOpenDentalModalBtn">Create Dental Chart ›</button>
    `;
    return;
  }

  const doneCount = procs.filter((d) => d.status === "completed").length;
  const totalCount = procs.length;
  const pct = Math.round((doneCount / totalCount) * 100);
  const circ = 2 * Math.PI * 24;
  const dashOffset = circ * (1 - pct / 100);

  host.innerHTML = `
    <div>
      <div class="pp-vax-summary">
        <div class="pp-ring-wrap">
          <svg width="60" height="60" viewBox="0 0 60 60">
            <circle cx="30" cy="30" r="24" fill="none" stroke="#D9E6EE" stroke-width="6" />
            <circle cx="30" cy="30" r="24" fill="none" stroke="#10B981" stroke-width="6"
              stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"
              stroke-linecap="round" transform="rotate(-90 30 30)" />
          </svg>
          <div class="pp-ring-label">${pct}%</div>
        </div>
        <div>
          <div style="font-size:14px;font-weight:700;color:var(--text-h1);line-height:1.25;">${doneCount} of ${totalCount} Planned Procedures Complete</div>
          <div class="row-sub" style="margin-top:3px;">${doneCount < totalCount ? "Next visit in 12 days" : "All procedures completed"}</div>
        </div>
      </div>

      <div class="pp-vax-timeline">
        ${procs
          .map(
            (d) => `
            <div class="pp-vax-item">
              <span class="pp-vax-dot ${d.status}"></span>
              <div>
                <div class="pp-vax-name">${escapeHtml(d.name)}</div>
                <div class="pp-vax-date">${escapeHtml(d.dateLabel)}</div>
              </div>
              <span class="badge ${d.status === "completed" ? "success" : "warning"}">${d.status === "completed" ? "Completed" : "Upcoming"}</span>
            </div>
          `
          )
          .join("")}
      </div>
    </div>
    <button type="button" class="pp-card-cta" id="ppOpenDentalModalBtn">Go to Dental Chart ›</button>
  `;
}

function renderDentalModalContent() {
  const p = getPatient(profilePatientId);
  if (!p) return;
  ensurePatientArrays(p);

  const upper = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
  const lower = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
  const renderRow = (nums) =>
    nums
      .map((n) => {
        const st = p.dentalMap[n] || "healthy";
        return `
          <button type="button" class="tooth-btn ${st}" data-tooth-num="${n}" title="Tooth #${n}: ${st.toUpperCase()} (click to change)">
            <span>${n}</span>
            <span class="tooth-dot"></span>
          </button>
        `;
      })
      .join("");

  const vals = Object.values(p.dentalMap);
  document.getElementById("dentalModalArchHost").innerHTML = `
    <div class="dental-arch-wrap">
      <div>
        <div class="dental-arch-label">Upper Arch (18–28)</div>
        <div class="dental-row">${renderRow(upper)}</div>
      </div>
      <div>
        <div class="dental-arch-label">Lower Arch (48–38)</div>
        <div class="dental-row">${renderRow(lower)}</div>
      </div>
      <div class="dental-legend">
        <div class="dental-legend-items">
          <span class="badge error">Caries: ${vals.filter((v) => v === "caries").length}</span>
          <span class="badge info">Filled: ${vals.filter((v) => v === "filled").length}</span>
          <span class="badge warning">Crown: ${vals.filter((v) => v === "crown").length}</span>
          <span class="badge muted">Missing: ${vals.filter((v) => v === "missing").length}</span>
        </div>
        ${vals.length ? '<button type="button" class="link-btn" id="ppResetDentalBtn">Reset Teeth</button>' : '<span>Click any tooth to mark Caries / Filled / Crown / Missing</span>'}
      </div>
    </div>
  `;

  const procs = p.dentalProcedures || [];
  document.getElementById("dentalProcCountPill").textContent = `${procs.length} total`;
  document.getElementById("dentalProcListHost").innerHTML =
    procs
      .map(
        (d) => `
        <div class="compact-row">
          <div>
            <div class="row-title">${escapeHtml(d.name)}</div>
            <div class="row-sub">${escapeHtml(d.dateLabel)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button type="button" class="badge ${d.status === "completed" ? "success" : "warning"}" style="cursor:pointer;" data-toggle-dental-proc="${d.id}" title="Click to toggle Completed / Upcoming">
              ${d.status === "completed" ? "Completed" : "Upcoming"}
            </button>
          </div>
        </div>
      `
      )
      .join("") || `<p class="row-sub">No procedures added yet.</p>`;
}

function openPatientProfile(patientId, queueId = null) {
  const p = getPatient(patientId);
  if (!p) return;
  profilePatientId = p.id;
  ppHistoryExpanded = false;
  if (queueId) {
    activeQueueId = queueId;
  } else {
    const matchQ = state.queue.find((q) => q.patientId === p.id);
    if (matchQ) activeQueueId = matchQ.id;
  }
  setView("patient-profile");
}

function buildVitalsSvgChart(points, isCbc) {
  const W = 680;
  const H = 205;
  const padL = 40;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const series = isCbc
    ? [
        { key: "hb", color: "#01549A", dash: "", label: "Hb (g/dL)" },
        { key: "wbc", color: "#22B8CF", dash: "", label: "WBC (k)" },
      ]
    : [
        { key: "sys", color: "#01549A", dash: "", label: "Systolic" },
        { key: "dia", color: "#22B8CF", dash: "", label: "Diastolic" },
        { key: "pulse", color: "#F472B6", dash: "5,4", label: "Pulse" },
      ];

  const vals = points.flatMap((pt) => series.map((s) => Number(pt[s.key] || 0)));
  const minVal = isCbc ? 0 : 0;
  const maxVal = isCbc ? Math.max(...vals, 20) : Math.max(140, ...vals);
  const yTicks = isCbc ? [0, 5, 10, 15, 20] : [0, 20, 40, 60, 80, 100, 120, 140];

  const xPos = (i) => (points.length === 1 ? padL + innerW / 2 : padL + (i / (points.length - 1)) * innerW);
  const yPos = (v) => padT + innerH - ((v - minVal) / (maxVal - minVal || 1)) * innerH;

  const gridLines = yTicks
    .map(
      (t) => `
      <line x1="${padL}" y1="${yPos(t).toFixed(1)}" x2="${W - padR}" y2="${yPos(t).toFixed(1)}" stroke="#E6EEF4" stroke-width="1" />
      <text x="${padL - 8}" y="${(yPos(t) + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#5D7A8A">${t}</text>
    `
    )
    .join("");

  const xLabels = points
    .map(
      (pt, i) => `
      <text x="${xPos(i).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10" fill="#5D7A8A">${escapeHtml(pt.date)}</text>
    `
    )
    .join("");

  const lineSvg = series
    .map((s) => {
      const coords = points.map((pt, i) => `${xPos(i).toFixed(1)},${yPos(Number(pt[s.key] || 0)).toFixed(1)}`);
      const d = `M ${coords.join(" L ")}`;
      const areaD = s.key === "sys" || s.key === "hb" ? `${d} L ${xPos(points.length - 1).toFixed(1)},${yPos(0).toFixed(1)} L ${xPos(0).toFixed(1)},${yPos(0).toFixed(1)} Z` : "";
      const dots = points
        .map(
          (pt, i) =>
            `<circle cx="${xPos(i).toFixed(1)}" cy="${yPos(Number(pt[s.key] || 0)).toFixed(1)}" r="4" fill="${s.color}" stroke="#FFFFFF" stroke-width="1.5"><title>${escapeHtml(pt.date)} · ${s.label}: ${pt[s.key]}</title></circle>`
        )
        .join("");
      return `
        ${areaD ? `<path d="${areaD}" fill="${s.color}" fill-opacity="0.06" />` : ""}
        <path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.2" ${s.dash ? `stroke-dasharray="${s.dash}"` : ""} stroke-linejoin="round" stroke-linecap="round" />
        ${dots}
      `;
    })
    .join("");

  return `<svg class="pp-svg-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Health trend line chart">${gridLines}${xLabels}${lineSvg}</svg>`;
}

function buildGrowthSvgChart(points) {
  const W = 320;
  const H = 175;
  const padL = 36;
  const padR = 14;
  const padT = 14;
  const padB = 24;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;
  const minY = 155;
  const maxY = Math.max(185, ...points.map((p) => Number(p.height) + 4));
  const ticks = [160, 165, 170, 175, 180, 185];

  const xPos = (i) => (points.length === 1 ? padL + innerW / 2 : padL + (i / (points.length - 1)) * innerW);
  const yPos = (v) => padT + innerH - ((v - minY) / (maxY - minY || 1)) * innerH;

  const grid = ticks
    .map(
      (t) => `
      <line x1="${padL}" y1="${yPos(t).toFixed(1)}" x2="${W - padR}" y2="${yPos(t).toFixed(1)}" stroke="#E6EEF4" stroke-width="1" />
      <text x="${padL - 6}" y="${(yPos(t) + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="#5D7A8A">${t}</text>
    `
    )
    .join("");

  const bandPath = `M ${padL},${yPos(170).toFixed(1)} L ${W - padR},${yPos(173).toFixed(1)} L ${W - padR},${yPos(185).toFixed(1)} L ${padL},${yPos(182).toFixed(1)} Z`;
  const pts = points.map((p, i) => `${xPos(i).toFixed(1)},${yPos(Number(p.height)).toFixed(1)}`);
  const line = `M ${pts.join(" L ")}`;
  const dots = points
    .map((p, i) => `<circle cx="${xPos(i).toFixed(1)}" cy="${yPos(Number(p.height)).toFixed(1)}" r="3.5" fill="#16A34A" stroke="#fff" stroke-width="1.2"><title>${escapeHtml(p.label)}: ${p.height} cm</title></circle>`)
    .join("");
  const labels = points
    .map((p, i) => `<text x="${xPos(i).toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="10" fill="#5D7A8A">${escapeHtml(p.label)}</text>`)
    .join("");

  return `<svg class="pp-svg-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Growth chart">${grid}<path d="${bandPath}" fill="#22C55E" fill-opacity="0.12" />${labels}<path d="${line}" fill="none" stroke="#16A34A" stroke-width="2" />${dots}</svg>`;
}

function renderPatientProfile() {
  const p = getPatient(profilePatientId) || state.patients[0];
  if (!p) return;
  profilePatientId = p.id;
  ensurePatientArrays(p);

  const qEntry = state.queue.find((q) => q.patientId === p.id);
  const paid = qEntry ? qEntry.paymentStatus === "paid" : false;
  const linked = Boolean(p.abhaNumber);
  const abhaCount = p.abhaRecords.length + p.ehrDocs.filter((d) => d.linkedAbha).length;
  const color = p.avatarColor || "blue";

  // Apply chosen 4-layout mode to #view-patient-profile
  document.getElementById("view-patient-profile").dataset.layout = ppLayoutMode;

  // Top Header Bar
  document.getElementById("ppTopbar").innerHTML = `
    <div class="pp-topbar-left">
      <button type="button" class="pp-back-btn" id="ppBackBtn" title="Back to Queue Board" aria-label="Back to Queue Board">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <div class="pp-avatar ${color}">${escapeHtml(getInitials(p.name))}</div>
      <div>
        <div class="pp-name-row">
          <h1 class="pp-patient-name">${escapeHtml(p.name)}</h1>
          <button type="button" class="pp-edit-btn" id="ppEditNameBtn" title="Edit patient details">✎</button>
        </div>
        <div class="pp-patient-meta">
          <span>${escapeHtml(p.gender)} | ${p.age} yrs</span>
          <span>abha address: <strong>${escapeHtml(p.abhaAddress || "not linked")}</strong></span>
        </div>
      </div>
      <div class="pp-header-pills">
        ${
          qEntry
            ? `<button type="button" class="qb-status-pill ${paid ? "paid" : "unpaid"}" data-pp-toggle-pay="${qEntry.id}" title="Click to toggle payment status">
                <span>${paid ? "Paid" : "Unpaid"}</span>
                <span style="font-size:10px;">▸</span>
              </button>`
            : ""
        }
        <button type="button" class="pp-count-badge" id="ppOpenCountModalBtn" title="ABHA Count & Linking Menu">
          <img src="assets/739c62987cb684f0.svg" alt="" width="16" height="14" />
          <span>${Math.max(abhaCount, linked ? 1 : 0)} Count</span>
          <span style="font-size:10px;">▸</span>
        </button>
      </div>
    </div>

    <div class="pp-topbar-actions">
      <!-- Manage Cards (Strictly Dental, Vaccination, Growth Charts) -->
      <div class="popover-anchor">
        <button type="button" class="pp-adjust-btn" id="ppManageCardsBtn" aria-haspopup="true" aria-expanded="false">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="3" width="8" height="8" rx="2" stroke="currentColor" stroke-width="1.8"/>
            <rect x="13" y="3" width="8" height="8" rx="2" stroke="currentColor" stroke-width="1.8"/>
            <rect x="3" y="13" width="8" height="8" rx="2" stroke="currentColor" stroke-width="1.8"/>
            <rect x="13" y="13" width="8" height="8" rx="2" stroke="currentColor" stroke-width="1.8"/>
          </svg>
          <span>Manage Cards</span>
        </button>
        <div class="pp-manage-menu" id="ppManageCardsMenu" hidden>
          <div class="pp-layout-head">
            <span>MANAGE CARDS</span>
            <button type="button" class="pp-blue-close" id="ppCloseManageCardsBtn" aria-label="Close">×</button>
          </div>
          <div class="pp-manage-list">
            <label class="pp-manage-row">
              <div>
                <div class="pp-manage-row-title">Dental Chart</div>
                <div class="pp-manage-row-sub">Interactive tooth status map</div>
              </div>
              <span class="cfg-switch">
                <input type="checkbox" data-manage-card="dental" ${ppManagedCards.dental ? "checked" : ""} />
                <span class="cfg-slider"></span>
              </span>
            </label>
            <label class="pp-manage-row">
              <div>
                <div class="pp-manage-row-title">Vaccination Chart</div>
                <div class="pp-manage-row-sub">Immunization ring &amp; timeline</div>
              </div>
              <span class="cfg-switch">
                <input type="checkbox" data-manage-card="vaccination" ${ppManagedCards.vaccination ? "checked" : ""} />
                <span class="cfg-slider"></span>
              </span>
            </label>
            <label class="pp-manage-row">
              <div>
                <div class="pp-manage-row-title">Growth Chart</div>
                <div class="pp-manage-row-sub">Height percentile progression</div>
              </div>
              <span class="cfg-switch">
                <input type="checkbox" data-manage-card="growth" ${ppManagedCards.growth ? "checked" : ""} />
                <span class="cfg-slider"></span>
              </span>
            </label>
          </div>
        </div>
      </div>

      <!-- Adjust View (4 Layout Presets) -->
      <div class="popover-anchor">
        <button type="button" class="pp-adjust-btn" id="ppAdjustBtn" aria-haspopup="true" aria-expanded="false">
          <img src="assets/101ac5db598ee930.svg" alt="" width="16" height="16" />
          <span>Adjust View</span>
        </button>
      <div class="pp-layout-menu" id="ppAdjustMenu" hidden>
        <div class="pp-layout-head">
          <span>CHOOSE A LAYOUT</span>
          <button type="button" class="pp-blue-close" id="ppCloseAdjustBtn" aria-label="Close">×</button>
        </div>
        <div class="pp-layout-grid">
          <button type="button" class="pp-layout-tile ${ppLayoutMode === "clinical" ? "active" : ""}" data-select-layout="clinical">
            <div class="pp-wf wf-clinical"><span class="w1"></span><span class="w2"></span><span class="w3"></span></div>
            <div class="pp-layout-title">Clinical Grid</div>
            <div class="pp-layout-desc">Actions &amp; records up top, trends wide, vaccination tall.</div>
          </button>
          <button type="button" class="pp-layout-tile ${ppLayoutMode === "analytics" ? "active" : ""}" data-select-layout="analytics">
            <div class="pp-wf wf-analytics"><span class="w1"></span><span class="w2"></span><span></span></div>
            <div class="pp-layout-title">Analytics Focus</div>
            <div class="pp-layout-desc">Charts take center stage, utility cards form a side rail.</div>
          </button>
          <button type="button" class="pp-layout-tile ${ppLayoutMode === "records" ? "active" : ""}" data-select-layout="records">
            <div class="pp-wf wf-records"><span class="w1"></span><span></span><span></span><span></span><span></span></div>
            <div class="pp-layout-title">Records First</div>
            <div class="pp-layout-desc">Visit History &amp; Documentation lead, charts follow below.</div>
          </button>
          <button type="button" class="pp-layout-tile ${ppLayoutMode === "compact" ? "active" : ""}" data-select-layout="compact">
            <div class="pp-wf wf-compact"><span></span><span></span><span></span><span></span></div>
            <div class="pp-layout-title">Compact Focus</div>
            <div class="pp-layout-desc">Two-Column Stack, ideal for a narrower Workspace.</div>
          </button>
        </div>
        <div class="pp-layout-foot">
          <button type="button" class="link-btn" id="ppToggleEmptyDemoBtn">
            ${p.vitalsHistory.length ? "Preview Empty State" : "Load Sample Data"}
          </button>
          <button type="button" class="link-btn" data-select-layout="clinical" style="text-decoration:underline;">Reset To Default</button>
        </div>
      </div>
    </div>
  </div>
  `;

  // Apply Manage Cards visibility strictly for Dental, Vaccination, and Growth charts
  const dentalEl = document.querySelector('#view-patient-profile [data-widget="dental-chart"]');
  const vaxEl = document.querySelector('#view-patient-profile [data-widget="vaccination-chart"]');
  const growthEl = document.querySelector('#view-patient-profile [data-widget="growth-chart"]');
  if (dentalEl) dentalEl.hidden = !ppManagedCards.dental;
  if (vaxEl) vaxEl.hidden = !ppManagedCards.vaccination;
  if (growthEl) growthEl.hidden = !ppManagedCards.growth;

  // Auto-reflow grid cleanly when Vaccination or Growth is disabled
  const bentoRow = document.querySelector("#view-patient-profile .pp-row-bento");
  const subRow = document.querySelector("#view-patient-profile .pp-sub-row");
  if (bentoRow) bentoRow.classList.toggle("no-vax", !ppManagedCards.vaccination);
  if (subRow) subRow.classList.toggle("single-card", !ppManagedCards.growth);

  if (ppManagedCards.dental) renderDentalChart(p);

  // ABHA Health Records Card (Linked / Pending Mobile Consent / Granted / Empty)
  const abhaBody = document.getElementById("ppAbhaRecordsBody");
  if (linked) {
    let innerHtml = "";
    if (p.consentRequest?.status === "pending") {
      innerHtml = `
        <div class="pp-consent-pending-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <strong style="font-size:12px;color:#92400E;">Consent Sent to Patient Mobile</strong>
            <span class="badge warning">Pending</span>
          </div>
          <div style="font-size:11.5px;color:#78350F;line-height:1.4;">
            Waiting for <strong>${escapeHtml(p.name)}</strong> to approve <strong>${escapeHtml(p.consentRequest.recordType)}</strong> (${escapeHtml(p.consentRequest.from)} → ${escapeHtml(p.consentRequest.to)}) on the ABHA mobile app.
          </div>
          <div style="display:flex;gap:8px;margin-top:4px;flex-wrap:wrap;">
            <button type="button" class="btn-primary sm" id="ppSimulateApproveConsentBtn">✓ Grant on Mobile</button>
            <button type="button" class="btn-secondary sm" id="ppDenyConsentBtn">Deny</button>
          </div>
        </div>
      `;
    } else if (p.abhaRecords.length > 0) {
      innerHtml = `
        <div class="pp-consent-granted-card">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <strong style="font-size:12px;color:#0D8A4E;">ABHA Consent Granted</strong>
            <span class="badge success">${p.abhaRecords.length} Records</span>
          </div>
          <div style="font-size:11.5px;color:#14532D;">Previous medical records synced from ABDM facilities.</div>
        </div>
        ${p.abhaRecords
          .slice(0, 2)
          .map(
            (rec) => `
            <div class="pp-record-mini">
              <div style="min-width:0;">
                <strong>${escapeHtml(rec.title)}</strong>
                <div class="row-sub">${escapeHtml(rec.facility)} · ${formatDate(rec.date)}</div>
              </div>
              <span class="badge info">${escapeHtml(rec.category.replace(/s$/, ""))}</span>
            </div>
          `
          )
          .join("")}
        <div style="display:flex;gap:8px;width:100%;margin-top:4px;">
          <button type="button" class="btn-primary sm full-width" id="ppOpenAbhaRecordsBtn">View All Records</button>
          <button type="button" class="btn-secondary sm" id="ppRequestAbdmBtn">New Request</button>
        </div>
      `;
    } else {
      innerHtml = `
        <svg width="38" height="32" viewBox="0 0 38 32" fill="none" aria-hidden="true">
          <path d="M3 7a3 3 0 0 1 3-3h9l3 4h14a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7z" fill="#3B82F6"/>
          <path d="M3 11h32v14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V11z" fill="#60A5FA"/>
        </svg>
        <p>No Care Context Yet Click Discover Records to Request access.</p>
        <button type="button" class="link-btn" id="ppRequestAbdmBtn">➤ Request Medical Records</button>
      `;
    }

    abhaBody.innerHTML = `
      <div class="pp-abha-status-row">
        <span class="badge success">Linked</span>
        <span class="pp-abha-addr-txt">${escapeHtml(p.abhaAddress || p.abhaNumber)}</span>
      </div>
      <div class="pp-care-label">CARE CONTEXT (VISITS)</div>
      <div class="pp-inner-box">
        ${innerHtml}
      </div>
    `;
  } else {
    abhaBody.innerHTML = `
      <div><span class="badge muted">Not linked</span></div>
      <div class="pp-divider"></div>
      <div class="pp-inner-box">
        <span class="pp-empty-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <rect x="5" y="3" width="14" height="18" rx="2" stroke="currentColor" stroke-width="1.8"/>
            <path d="M9 9h6M9 13h6M9 17h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
        </span>
        <h3>No ABHA linked</h3>
        <p>Link the patient's existing ABHA to request health records with their consent.</p>
        <button type="button" class="pp-card-cta" style="max-width:170px;margin-top:6px;" data-qb-abha="${p.id}">Link ABHA</button>
      </div>
    `;
  }

  // EHR Documents Card
  const docsBody = document.getElementById("ppEhrDocsBody");
  docsBody.innerHTML = `
    ${
      p.ehrDocs.length
        ? p.ehrDocs
            .map(
              (d) => `
              <div class="pp-doc-row">
                <div class="pp-doc-left">
                  <span class="pp-file-icon ${d.kind === "pdf" ? "pdf" : "img"}">${d.kind === "pdf" ? "PDF" : "IMG"}</span>
                  <div style="min-width:0;">
                    <div class="pp-doc-name">${escapeHtml(d.name)}</div>
                    <div class="pp-doc-meta">${escapeHtml(d.date)} · ${escapeHtml(d.type)}</div>
                  </div>
                </div>
                <button type="button" class="pp-export-btn" data-pp-export-doc="${escapeHtml(d.name)}">EXPORT</button>
              </div>
            `
            )
            .join("")
        : `
          <div class="pp-empty-state" style="min-height:110px;">
            <span class="pp-empty-icon" aria-hidden="true">📄</span>
            <p class="pp-empty-title">No documents uploaded yet</p>
            <p class="pp-empty-desc">Upload scans, lab reports, or external prescriptions.</p>
          </div>
        `
    }
    <button type="button" class="pp-card-cta" id="ppAddDocBtn">+ Add file</button>
  `;

  // Patient Health Trends Card
  document.querySelectorAll("#ppTrendTabs .tab-chip").forEach((b) => {
    b.classList.toggle("active", b.dataset.trendtab === ppTrendTab);
  });
  const isCbc = ppTrendTab === "cbc";
  const points = isCbc ? p.cbcHistory : p.vitalsHistory;
  const legendEl = document.getElementById("ppTrendLegend");
  const trendsBody = document.getElementById("ppTrendsBody");

  if (!points.length || ppTrendHidden) {
    legendEl.innerHTML = "";
    trendsBody.innerHTML = `
      <div class="pp-empty-state" style="min-height:190px;">
        <span class="pp-empty-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 20s-7-4.5-8.5-9A4.8 4.8 0 0 1 12 6.5 4.8 4.8 0 0 1 20.5 11C19 15.5 12 20 12 20z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M7.5 12h2.2l1.3-2.5 2 5 1.3-2.5h2.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
        <h3 class="pp-empty-title">${ppTrendHidden ? "Chart hidden" : isCbc ? "No CBC results recorded yet" : "No vitals recorded yet"}</h3>
        <p class="pp-empty-desc">${ppTrendHidden ? "Click the eye icon above to show the trend lines again." : isCbc ? "CBC investigation values will appear here once recorded." : "Blood pressure and pulse readings will appear here once recorded."}</p>
      </div>
    `;
  } else {
    legendEl.innerHTML = isCbc
      ? `
        <span class="pp-legend-item"><span class="pp-legend-dot" style="background:#01549A;"></span>Hb</span>
        <span class="pp-legend-item"><span class="pp-legend-dot" style="background:#22B8CF;"></span>WBC</span>
      `
      : `
        <span class="pp-legend-item"><span class="pp-legend-dot" style="background:#01549A;"></span>Systolic</span>
        <span class="pp-legend-item"><span class="pp-legend-dot" style="background:#22B8CF;"></span>Diastolic</span>
        <span class="pp-legend-item"><span class="pp-legend-dot" style="background:#F472B6;"></span>Pulse</span>
      `;
    trendsBody.innerHTML = buildVitalsSvgChart(points, isCbc);
  }

  // Growth Chart Card
  const growthBody = document.getElementById("ppGrowthBody");
  if (!p.growthHistory.length) {
    growthBody.innerHTML = `
      <div class="pp-empty-state">
        <span class="pp-empty-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M4 19h16M5 15l4-4 4 3 6-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M16 7h3v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
        <h3 class="pp-empty-title">No growth measurements yet</h3>
        <p class="pp-empty-desc">Growth measurements will appear here once recorded.</p>
      </div>
      <button type="button" class="pp-card-cta" id="ppOpenGrowthBtn">Go to Growth Chart ›</button>
    `;
  } else {
    growthBody.innerHTML = `
      ${buildGrowthSvgChart(p.growthHistory)}
      <button type="button" class="pp-card-cta" id="ppOpenGrowthBtn">Go to Growth Chart ›</button>
    `;
  }

  // Past History Card (Recent 3 visits + "View more records" scrollable expansion)
  const rxHistory = [...state.prescriptions]
    .filter((r) => r.patientId === p.id)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const histBody = document.getElementById("ppHistoryBody");
  if (!rxHistory.length) {
    histBody.innerHTML = `
      <div class="pp-empty-state">
        <span class="pp-empty-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 7v5l3 2M3.5 11a8.5 8.5 0 1 1 .8 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M3 6v5h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
        <h3 class="pp-empty-title">No past visits recorded</h3>
        <p class="pp-empty-desc">Records from past visits will appear here when available.</p>
      </div>
    `;
  } else {
    const visibleRows = ppHistoryExpanded ? rxHistory : rxHistory.slice(0, 3);
    const hasMore = rxHistory.length > 3;
    const fmtDDMMYYYY = (iso) => {
      const dt = new Date(iso + "T00:00:00");
      return Number.isNaN(dt.getTime()) ? iso : dt.toLocaleDateString("en-GB");
    };
    histBody.innerHTML = `
      <div class="pp-hist-list ${ppHistoryExpanded ? "expanded" : ""}">
        ${visibleRows
          .map(
            (r) => `
            <button type="button" class="pp-hist-row" data-print-rx="${r.id}">
              <div class="pp-doc-left">
                <span class="pp-file-icon pdf">PDF</span>
                <div class="pp-doc-name">${fmtDDMMYYYY(r.date)} · RX</div>
              </div>
              <span class="pp-hist-chevron" aria-hidden="true">›</span>
            </button>
          `
          )
          .join("")}
      </div>
      ${
        hasMore
          ? `<div class="pp-view-more-row">
              <button type="button" class="link-btn" id="ppToggleHistoryMoreBtn">
                ${ppHistoryExpanded ? "Show less" : "View more records"}
              </button>
            </div>`
          : ""
      }
    `;
  }

  // Vaccination Chart Card
  const vaxBody = document.getElementById("ppVaccinationBody");
  if (!p.vaccinations.length) {
    vaxBody.innerHTML = `
      <div class="pp-empty-state" style="min-height:260px;">
        <span class="pp-empty-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 3l7 3v5c0 4.8-3 8.5-7 10-4-1.5-7-5.2-7-10V6l7-3z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M9.5 12l1.8 1.8 3.5-3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
        <h3 class="pp-empty-title">No vaccinations recorded yet</h3>
        <p class="pp-empty-desc">Vaccination records and upcoming doses will appear here when available.</p>
      </div>
      <button type="button" class="pp-card-cta" id="ppOpenVaxBtn">Create Vaccination ›</button>
    `;
  } else {
    const done = p.vaccinations.filter((v) => v.status === "completed").length;
    const total = p.vaccinations.length;
    const pct = Math.round((done / total) * 100);
    const circ = 2 * Math.PI * 24;
    const dashOffset = circ * (1 - pct / 100);
    vaxBody.innerHTML = `
      <div>
        <div class="pp-vax-summary">
          <div class="pp-ring-wrap">
            <svg width="60" height="60" viewBox="0 0 60 60">
              <circle cx="30" cy="30" r="24" fill="none" stroke="#D9E6EE" stroke-width="6" />
              <circle cx="30" cy="30" r="24" fill="none" stroke="#22C55E" stroke-width="6"
                stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"
                stroke-linecap="round" transform="rotate(-90 30 30)" />
            </svg>
            <div class="pp-ring-label">${pct}%</div>
          </div>
          <div>
            <div style="font-size:14px;font-weight:700;color:var(--text-h1);">${done} of ${total} doses complete</div>
            <div class="row-sub">${done < total ? "Next due in under a year" : "All doses up to date"}</div>
          </div>
        </div>

        <div class="pp-vax-timeline">
          ${p.vaccinations
            .map(
              (v) => `
              <div class="pp-vax-item">
                <span class="pp-vax-dot ${v.status}"></span>
                <div>
                  <div class="pp-vax-name">${escapeHtml(v.name)}</div>
                  <div class="pp-vax-date">${formatDate(v.date)}</div>
                </div>
                <span class="badge ${v.status === "completed" ? "success" : "warning"}">${v.status === "completed" ? "Completed" : "Upcoming"}</span>
              </div>
            `
            )
            .join("")}
        </div>
      </div>
      <button type="button" class="pp-card-cta" id="ppOpenVaxBtn">Go to Vaccination Chart ›</button>
    `;
  }
}

/* ==================== PATIENT QUEUE BOARD (CARDS & DETAILS) ==================== */
const AVATAR_COLORS = ["pink", "orange", "purple", "blue", "rose"];

function getQueueBoardRecords() {
  const activeQueue = state.queue.filter((q) => q.status !== "done");
  const recentQueue = state.queue.filter((q) => q.status === "done");
  const delayedQueue = state.queue.filter((q) => q.status !== "done" && q.delayed);
  return { activeQueue, recentQueue, delayedQueue };
}

function formatIndianPhone(phone) {
  const clean = String(phone || "").replace(/\D/g, "");
  if (clean.length === 10) return `+91 ${clean}`;
  return phone ? `+91 ${phone}` : "—";
}

function renderQueueBoard() {
  const { activeQueue, recentQueue, delayedQueue } = getQueueBoardRecords();
  document.getElementById("qbDoctorName").textContent = state.doctor.name;
  document.getElementById("qbQueueCount").textContent = String(activeQueue.length);
  document.getElementById("qbRecentCount").textContent = String(recentQueue.length);
  document.getElementById("qbDelayCount").textContent = String(delayedQueue.length);

  const tabLabel = qbTab === "queue" ? "Queue" : qbTab === "recent" ? "Recent" : "Delay";
  const todayLabel = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  document.getElementById("qbSubtitle").textContent = `${todayLabel} (${tabLabel})`;

  document.querySelectorAll("#qbTabs .qb-tab").forEach((btn) => {
    const active = btn.dataset.qbtab === qbTab;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  document.querySelectorAll("#qbViewMenu .qb-view-option").forEach((opt) => {
    opt.classList.toggle("active", opt.dataset.qbmode === qbViewMode);
  });

  const rows = qbTab === "queue" ? activeQueue : qbTab === "recent" ? recentQueue : delayedQueue;

  const cardsEl = document.getElementById("qbCardsGrid");
  const detailsEl = document.getElementById("qbDetailsPanel");

  if (qbViewMode === "cards") {
    cardsEl.hidden = false;
    detailsEl.hidden = true;
    if (!rows.length) {
      cardsEl.innerHTML = `<div class="qb-empty-board">No patients in <strong>${tabLabel}</strong> right now.</div>`;
      return;
    }

    cardsEl.innerHTML = rows
      .map((q, idx) => {
        const p = getPatient(q.patientId);
        if (!p) return "";
        const linked = Boolean(p.abhaNumber);
        const color = p.avatarColor || AVATAR_COLORS[idx % AVATAR_COLORS.length];
        const visit = q.visitType || q.reason || "General Consultation";
        const displayAbha = p.abhaAddress || (p.abhaNumber ? `${p.abhaNumber}@abdm` : "Not assigned");

        return `
          <article class="qb-token-card" data-qb-open-rx="${q.id}" role="button" tabindex="0" aria-label="Open prescription for ${escapeHtml(p.name)}">
            <button
              type="button"
              class="qb-card-tab ${linked ? "linked" : "unlinked"}"
              data-qb-abha="${p.id}"
              title="${linked ? "View ABHA Card" : "Link ABHA ID"}"
            >
              <img src="assets/739c62987cb684f0.svg" alt="" width="20" height="17" />
              <span>${linked ? "ABHA Linked" : "Not Linked"}</span>
            </button>

            <div class="qb-token-label">TOKEN #${q.token}</div>

            <div class="qb-card-row">
              <div class="qb-avatar ${color}">${escapeHtml(getInitials(p.name))}</div>
              <div class="qb-card-info">
                <h3 class="qb-patient-name">${escapeHtml(p.name)}</h3>
                <div class="qb-abha-caption">Abha number :</div>
                <div class="qb-abha-addr">${escapeHtml(displayAbha)}</div>
                <div class="qb-visit-type">${escapeHtml(visit)}</div>
                ${q.delayed ? `<div class="qb-delay-note">⏱ ${escapeHtml(q.delayNote || "Delayed in queue")}</div>` : ""}
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  } else {
    cardsEl.hidden = true;
    detailsEl.hidden = false;
    const tbody = document.getElementById("qbTableBody");
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-caption);padding:32px;">No patients in <strong>${tabLabel}</strong> right now.</td></tr>`;
      return;
    }

    const doubleCheckSvg = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M1.5 8.5L4.5 11.5L10 5.5M6.5 8.5L9.5 11.5L14.5 5.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const unlinkSvg = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6.5 9.5L9.5 6.5M4 7.5L3 8.5a2.5 2.5 0 003.5 3.5l1-1M12 8.5l1-1A2.5 2.5 0 009.5 4l-1 1M2.5 2.5l11 11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;
    const unpaidSvg = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.4"/><path d="M6 6l4 4M10 6l-4 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;

    tbody.innerHTML = rows
      .map((q) => {
        const p = getPatient(q.patientId);
        if (!p) return "";
        const linked = Boolean(p.abhaNumber);
        const paid = q.paymentStatus === "paid";
        const visit = q.visitType || q.reason || "General Consultation";
        const displayAbha = p.abhaAddress || (p.abhaNumber ? `${p.abhaNumber}@abdm` : "Not assigned");

        return `
          <tr>
            <td class="qb-table-token">${q.token}</td>
            <td>
              <button type="button" class="qb-table-patient" data-qb-open-rx="${q.id}">${escapeHtml(p.name)}</button>
              <span class="qb-table-age">${p.age} Yrs</span>
            </td>
            <td>${escapeHtml(visit)}</td>
            <td>${escapeHtml(formatIndianPhone(p.phone))}</td>
            <td>${escapeHtml(displayAbha)}</td>
            <td>
              <button type="button" class="qb-status-pill ${linked ? "linked" : "unlinked"}" data-qb-abha="${p.id}">
                <img src="assets/739c62987cb684f0.svg" alt="" width="18" height="15" />
                <span>${linked ? "ABHA Linked" : "Not Linked"}</span>
                ${linked ? doubleCheckSvg : unlinkSvg}
              </button>
            </td>
            <td>
              <button type="button" class="qb-status-pill ${paid ? "paid" : "unpaid"}" data-qb-toggle-pay="${q.id}" title="Click to toggle Paid / Unpaid">
                ${paid ? `<span>Paid</span>${doubleCheckSvg}` : `${unpaidSvg}<span>Unpaid</span><span style="font-size:10px;">▸</span>`}
              </button>
            </td>
          </tr>
        `;
      })
      .join("");
  }
}

/* ==================== TOPBAR SYNC ==================== */
function syncChrome() {
  const clinic = activeClinic();
  const qbDoc = document.getElementById("qbDoctorName");
  if (qbDoc) qbDoc.textContent = state.doctor.name;
  document.getElementById("activeClinicName").textContent = clinic.name;
  document.getElementById("welcomeTitle").textContent = `Welcome to Welldone, ${state.doctor.name}`;
  document.getElementById("avatarInitials").textContent = state.doctor.initials;
  document.getElementById("profileInitialsSm").textContent = state.doctor.initials;
  document.getElementById("profileDoctorName").textContent = state.doctor.name;
  document.getElementById("profileDoctorMeta").textContent = `${state.doctor.qualifications.split(",")[0]} · Reg #${state.doctor.regNo}`;
  document.getElementById("dashboardSubtitle").textContent = `Overview for ${clinic.name}`;
  document.getElementById("rxClinicCaption").textContent = `${clinic.name} · Active Queue & Digital Rx`;
  document.getElementById("billingSubtitle").textContent = `Invoices, collections & receipts · ${clinic.name}`;

  // Notifications badge
  const unread = state.notifications.filter((n) => !n.read).length;
  const badge = document.getElementById("bellUnreadCount");
  badge.hidden = unread === 0;
  badge.textContent = unread > 9 ? "9+" : String(unread);
  document.getElementById("notifSummaryText").textContent = unread ? `${unread} unread alert${unread > 1 ? "s" : ""}` : "All caught up";
}

function renderNotifPopover() {
  const list = document.getElementById("notifList");
  if (!state.notifications.length) {
    list.innerHTML = `<p class="row-sub" style="padding:12px;">No notifications.</p>`;
    return;
  }
  list.innerHTML = state.notifications
    .map(
      (n) => `
      <button type="button" class="notif-item ${n.read ? "" : "unread"}" data-read-notif="${n.id}">
        <div class="notif-item-title">
          <span>${escapeHtml(n.title)}</span>
          ${n.read ? "" : '<span class="notif-dot"></span>'}
        </div>
        <p class="notif-item-desc">${escapeHtml(n.desc)}</p>
      </button>
    `
    )
    .join("");
}

function renderClinicPopover() {
  const list = document.getElementById("clinicOptionsList");
  list.innerHTML = state.clinics
    .map(
      (c) => `
      <button type="button" class="clinic-option ${c.id === state.activeClinicId ? "active" : ""}" data-select-clinic="${c.id}">
        <div>
          <div class="clinic-opt-name">${escapeHtml(c.name)}</div>
          <div class="clinic-opt-addr">${escapeHtml(c.address)}</div>
        </div>
        ${c.id === state.activeClinicId ? '<span class="clinic-check">✓</span>' : ""}
      </button>
    `
    )
    .join("");
}

/* ==================== DASHBOARD ==================== */
function renderDashboard() {
  const queue = state.queue.filter((q) => q.clinicId === state.activeClinicId || state.queue.length <= 6);
  const waiting = queue.filter((q) => q.status === "waiting").length;
  const done = queue.filter((q) => q.status === "done").length;
  const paidRevenue = state.invoices.filter((i) => i.status === "paid").reduce((s, i) => s + invoiceTotal(i), 0);
  const pendingRev = state.invoices.filter((i) => i.status !== "paid").reduce((s, i) => s + invoiceTotal(i), 0);
  const abhaLinked = state.patients.filter((p) => p.abhaNumber).length;
  const abhaPct = state.patients.length ? Math.round((abhaLinked / state.patients.length) * 100) : 0;

  document.getElementById("dashboardKpis").innerHTML = `
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">Active Queue</span><span class="kpi-dot info">Q</span></div>
      <div class="kpi-value">${waiting + queue.filter((q) => q.status === "in-consult").length}</div>
      <div class="kpi-foot">${waiting} waiting · ${done} completed</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">Prescriptions Saved</span><span class="kpi-dot info">Rx</span></div>
      <div class="kpi-value">${state.prescriptions.length}</div>
      <div class="kpi-foot">Digital Rx ready for print</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">Revenue Collected</span><span class="kpi-dot success">₹</span></div>
      <div class="kpi-value">${formatCurrency(paidRevenue)}</div>
      <div class="kpi-foot">${formatCurrency(pendingRev)} pending dues</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">ABHA Linked</span><span class="kpi-dot warning">ID</span></div>
      <div class="kpi-value">${abhaPct}%</div>
      <div class="kpi-foot">${abhaLinked} of ${state.patients.length} patients</div>
    </div>
  `;

  // Queue snapshot
  const dq = document.getElementById("dashQueueList");
  dq.innerHTML = queue
    .slice(0, 5)
    .map((q) => {
      const p = getPatient(q.patientId);
      if (!p) return "";
      const statusMap = {
        waiting: ["warning", "Waiting"],
        "in-consult": ["info", "In Consult"],
        done: ["success", "Completed"],
      };
      const [cls, lbl] = statusMap[q.status] || ["muted", q.status];
      return `
        <div class="compact-row">
          <div class="compact-row-main">
            <span class="token-pill">#${q.token}</span>
            <div>
              <div class="row-title">${escapeHtml(p.name)}</div>
              <div class="row-sub">${escapeHtml(q.reason || "General consultation")} · ${q.addedAt}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="badge ${cls}">${lbl}</span>
            <button type="button" class="btn-secondary sm" data-open-queue="${q.id}">Open Rx</button>
          </div>
        </div>
      `;
    })
    .join("") || `<p class="row-sub">No patients in queue yet.</p>`;

  // Mini bar chart
  const maxVal = Math.max(...state.weeklyStats.map((w) => w.count), 1);
  document.getElementById("dashChartContainer").innerHTML = state.weeklyStats
    .map(
      (w) => `
      <div class="chart-col">
        <span class="chart-val">${w.count}</span>
        <div class="chart-bar-wrap">
          <div class="chart-bar" style="height:${Math.round((w.count / maxVal) * 100)}%"></div>
        </div>
        <span class="chart-day">${w.day}</span>
      </div>
    `
    )
    .join("");
}

/* ==================== RXFLOW PRESCRIPTION WORKSPACE ==================== */
function loadDraftForPatient(patientId) {
  const existing = state.prescriptions.find((rx) => rx.patientId === patientId && rx.date === todayISO());
  if (existing) {
    rxDraft = JSON.parse(
      JSON.stringify({
        vitals: existing.vitals || { bp: "", pulse: "", temp: "", spo2: "", weight: "", height: "" },
        complaints: existing.complaints || [],
        diagnosis: existing.diagnosis || [],
        labs: existing.labs || [],
        meds: existing.meds || [],
        advice: existing.advice || "",
        followupDate: existing.followupDate || "",
      })
    );
  } else {
    rxDraft = {
      vitals: { bp: "120/80", pulse: "76", temp: "98.6", spo2: "98", weight: "", height: "" },
      complaints: [],
      diagnosis: [],
      labs: [],
      meds: [{ name: "", dose: "1 Tab", freq: "1-0-1", timing: "After Food", days: 5, notes: "" }],
      advice: "",
      followupDate: "",
    };
  }
}

function renderRxWorkspace() {
  // Populate medicine autocomplete datalist
  document.getElementById("medicineCatalogList").innerHTML = MEDICINE_CATALOG.map((m) => `<option value="${escapeHtml(m)}"></option>`).join("");

  // Populate template pills
  document.getElementById("rxTemplatesRow").innerHTML = RX_TEMPLATES.map(
    (t) => `<button type="button" class="chip-btn" data-apply-template="${t.id}">${escapeHtml(t.label)}</button>`
  ).join("");

  // Suggestion pills
  document.getElementById("complaintSuggestions").innerHTML = COMPLAINT_SUGGESTIONS.map(
    (s) => `<button type="button" class="suggest-pill" data-suggest-complaint="${escapeHtml(s)}">+ ${escapeHtml(s)}</button>`
  ).join("");
  document.getElementById("diagnosisSuggestions").innerHTML = DIAGNOSIS_SUGGESTIONS.map(
    (s) => `<button type="button" class="suggest-pill" data-suggest-diagnosis="${escapeHtml(s)}">+ ${escapeHtml(s)}</button>`
  ).join("");
  document.getElementById("labSuggestions").innerHTML = LAB_SUGGESTIONS.map(
    (s) => `<button type="button" class="suggest-pill" data-suggest-lab="${escapeHtml(s)}">+ ${escapeHtml(s)}</button>`
  ).join("");

  renderQueueList();

  const entry = getQueueEntry(activeQueueId);
  if (!entry || !getPatient(entry.patientId)) {
    document.getElementById("rxEmptyState").hidden = false;
    document.getElementById("rxEditorBody").hidden = true;
    return;
  }

  document.getElementById("rxEmptyState").hidden = true;
  document.getElementById("rxEditorBody").hidden = false;

  const patient = getPatient(entry.patientId);
  renderActivePatientBanner(patient, entry);
  syncDraftToInputs();
  renderRxChips();
  renderMedsTable();
  renderPastRx(patient.id);
}

function renderQueueList() {
  const query = (document.getElementById("queueSearchInput").value || "").toLowerCase().trim();
  const filtered = state.queue.filter((q) => {
    const p = getPatient(q.patientId);
    if (!p) return false;
    const matchFilter = queueFilter === "all" || q.status === queueFilter;
    const matchQuery = !query || p.name.toLowerCase().includes(query) || p.phone.includes(query) || p.uhid.toLowerCase().includes(query);
    return matchFilter && matchQuery;
  });

  document.getElementById("queueCountLabel").textContent = String(state.queue.length);
  const statusMap = {
    waiting: ["warning", "Waiting"],
    "in-consult": ["info", "Active"],
    done: ["success", "Done"],
  };

  const list = document.getElementById("queueList");
  if (!filtered.length) {
    list.innerHTML = `<p class="row-sub" style="padding:10px;text-align:center;">No matching patients in queue.</p>`;
    return;
  }

  list.innerHTML = filtered
    .map((q) => {
      const p = getPatient(q.patientId);
      const [cls, lbl] = statusMap[q.status] || ["muted", q.status];
      return `
        <button type="button" class="queue-item ${q.id === activeQueueId ? "active" : ""}" data-select-queue="${q.id}">
          <div class="queue-item-top">
            <span class="queue-item-name">#${q.token} · ${escapeHtml(p.name)}</span>
            <span class="badge ${cls}">${lbl}</span>
          </div>
          <div class="queue-item-meta">${p.age}y / ${p.gender[0]} · ${escapeHtml(q.reason || "Consultation")}</div>
        </button>
      `;
    })
    .join("");
}

function renderActivePatientBanner(p, entry) {
  const allergiesHtml =
    p.allergies && p.allergies.length
      ? p.allergies.map((a) => `<span class="badge error">Allergy: ${escapeHtml(a)}</span>`).join("")
      : `<span class="badge success">No Known Allergies</span>`;

  const abhaHtml = p.abhaNumber
    ? `<span class="badge success">ABHA: ${escapeHtml(p.abhaNumber)}</span>`
    : `<button type="button" class="btn-secondary sm" data-link-abha-patient="${p.id}">Link ABHA</button>`;

  document.getElementById("activePatientBanner").innerHTML = `
    <div class="pb-left">
      <div class="pb-avatar">${escapeHtml(getInitials(p.name))}</div>
      <div>
        <h2 class="pb-name">
          ${escapeHtml(p.name)}
          <span class="badge info">Token #${entry.token}</span>
        </h2>
        <div class="pb-meta">${p.age} yrs · ${p.gender} · ${escapeHtml(p.uhid)} · ${escapeHtml(p.phone)} · Blood: <strong>${escapeHtml(p.blood)}</strong></div>
      </div>
    </div>
    <div class="pb-right">
      ${allergiesHtml}
      ${abhaHtml}
    </div>
  `;
}

function syncDraftToInputs() {
  document.getElementById("vitalBP").value = rxDraft.vitals.bp || "";
  document.getElementById("vitalPulse").value = rxDraft.vitals.pulse || "";
  document.getElementById("vitalTemp").value = rxDraft.vitals.temp || "";
  document.getElementById("vitalSpo2").value = rxDraft.vitals.spo2 || "";
  document.getElementById("vitalWeight").value = rxDraft.vitals.weight || "";
  document.getElementById("vitalHeight").value = rxDraft.vitals.height || "";
  document.getElementById("rxAdviceInput").value = rxDraft.advice || "";
  document.getElementById("rxFollowupInput").value = rxDraft.followupDate || "";
  updateBmiReadout();
}

function updateBmiReadout() {
  const w = parseFloat(document.getElementById("vitalWeight").value);
  const h = parseFloat(document.getElementById("vitalHeight").value);
  const el = document.getElementById("bmiReadout");
  if (w > 0 && h > 0) {
    const bmi = w / ((h / 100) * (h / 100));
    el.textContent = `BMI: ${bmi.toFixed(1)}`;
  } else {
    el.textContent = "BMI: —";
  }
}

function renderRxChips() {
  const renderList = (id, arr, kind) => {
    document.getElementById(id).innerHTML = arr
      .map(
        (val, i) => `
        <span class="tag-chip">
          ${escapeHtml(val)}
          <button type="button" data-remove-tag="${kind}:${i}" aria-label="Remove">×</button>
        </span>
      `
      )
      .join("");
  };
  renderList("complaintChips", rxDraft.complaints, "complaints");
  renderList("diagnosisChips", rxDraft.diagnosis, "diagnosis");
  renderList("labChips", rxDraft.labs, "labs");
}

function renderMedsTable() {
  const tbody = document.getElementById("medsTableBody");
  if (!rxDraft.meds.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-caption);padding:16px;">No medicines added yet. Click "+ Add Medicine" or choose a Quick Template above.</td></tr>`;
    return;
  }

  const freqOptions = ["1-0-1", "1-1-1", "1-0-0", "0-0-1", "0-1-0", "1-1-1-1", "SOS", "Once Weekly"];
  const timingOptions = ["After Food", "Before Food", "With Food", "Empty Stomach", "Bedtime"];

  tbody.innerHTML = rxDraft.meds
    .map(
      (m, i) => `
      <tr>
        <td>
          <input type="text" list="medicineCatalogList" class="input-control sm" data-med-idx="${i}" data-med-field="name" value="${escapeHtml(m.name)}" placeholder="Search medicine..." />
        </td>
        <td>
          <input type="text" class="input-control sm" data-med-idx="${i}" data-med-field="dose" value="${escapeHtml(m.dose)}" placeholder="1 Tab" />
        </td>
        <td>
          <select class="input-control sm" data-med-idx="${i}" data-med-field="freq">
            ${freqOptions.map((f) => `<option value="${f}" ${m.freq === f ? "selected" : ""}>${f}</option>`).join("")}
          </select>
        </td>
        <td>
          <select class="input-control sm" data-med-idx="${i}" data-med-field="timing">
            ${timingOptions.map((t) => `<option value="${t}" ${m.timing === t ? "selected" : ""}>${t}</option>`).join("")}
          </select>
        </td>
        <td>
          <input type="number" min="1" class="input-control sm" data-med-idx="${i}" data-med-field="days" value="${escapeHtml(m.days)}" />
        </td>
        <td>
          <input type="text" class="input-control sm" data-med-idx="${i}" data-med-field="notes" value="${escapeHtml(m.notes)}" placeholder="Qty / notes" />
        </td>
        <td style="text-align:center;">
          <button type="button" class="row-delete-btn" data-remove-med="${i}" title="Remove row">×</button>
        </td>
      </tr>
    `
    )
    .join("");
}

function captureDraftFromInputs() {
  rxDraft.vitals = {
    bp: document.getElementById("vitalBP").value.trim(),
    pulse: document.getElementById("vitalPulse").value.trim(),
    temp: document.getElementById("vitalTemp").value.trim(),
    spo2: document.getElementById("vitalSpo2").value.trim(),
    weight: document.getElementById("vitalWeight").value.trim(),
    height: document.getElementById("vitalHeight").value.trim(),
  };
  rxDraft.advice = document.getElementById("rxAdviceInput").value.trim();
  rxDraft.followupDate = document.getElementById("rxFollowupInput").value;
}

function saveCurrentPrescription(silent = false) {
  const entry = getQueueEntry(activeQueueId);
  if (!entry) return null;
  captureDraftFromInputs();

  const cleanMeds = rxDraft.meds.filter((m) => m.name.trim());
  const existingIdx = state.prescriptions.findIndex((rx) => rx.patientId === entry.patientId && rx.date === todayISO());
  const record = {
    id: existingIdx >= 0 ? state.prescriptions[existingIdx].id : uid("rx"),
    patientId: entry.patientId,
    clinicId: state.activeClinicId,
    date: todayISO(),
    vitals: { ...rxDraft.vitals },
    complaints: [...rxDraft.complaints],
    diagnosis: [...rxDraft.diagnosis],
    labs: [...rxDraft.labs],
    meds: cleanMeds,
    advice: rxDraft.advice,
    followupDate: rxDraft.followupDate,
  };

  if (existingIdx >= 0) {
    state.prescriptions[existingIdx] = record;
  } else {
    state.prescriptions.unshift(record);
  }

  const p = getPatient(entry.patientId);
  if (p) p.lastVisit = todayISO();

  saveState();
  renderPastRx(entry.patientId);
  if (!silent) showToast(`Prescription saved for ${p?.name || "patient"}`, "success");
  return record;
}

function renderPastRx(patientId) {
  const history = state.prescriptions.filter((rx) => rx.patientId === patientId);
  document.getElementById("pastRxCount").textContent = `${history.length} saved`;
  const box = document.getElementById("pastRxList");
  if (!history.length) {
    box.innerHTML = `<p class="row-sub">No previous prescriptions for this patient yet.</p>`;
    return;
  }
  box.innerHTML = history
    .map(
      (rx) => `
      <div class="past-rx-item">
        <div>
          <div class="row-title">${formatDate(rx.date)} · ${escapeHtml((rx.diagnosis || []).join(", ") || "General Consultation")}</div>
          <div class="row-sub">${(rx.meds || []).length} medicine(s)${rx.labs?.length ? ` · Labs: ${escapeHtml(rx.labs.join(", "))}` : ""}</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn-secondary sm" data-load-rx="${rx.id}">Duplicate</button>
          <button type="button" class="btn-secondary sm" data-print-rx="${rx.id}">Print</button>
        </div>
      </div>
    `
    )
    .join("");
}

function openPrintPrescription(rx) {
  const p = getPatient(rx.patientId);
  const clinic = state.clinics.find((c) => c.id === rx.clinicId) || activeClinic();
  if (!p) return;

  const v = rx.vitals || {};
  const wtNum = parseFloat(v.weight) || 64;
  const htCm = parseFloat(v.height) || 178;
  const bmi = htCm > 0 ? (wtNum / Math.pow(htCm / 100, 2)).toFixed(2) : "—";
  const htFt = htCm > 0 ? (htCm / 30.48).toFixed(1) + " ft" : "—";
  const glucose = p.vitalsHistory?.[p.vitalsHistory.length - 1]?.sugar || 90;

  document.getElementById("printModalTitle").textContent = "Preview";
  document.getElementById("printPreviewArea").innerHTML = `
    <div class="rxp-sheet">
      <!-- Letterhead -->
      <div class="rxp-letterhead">
        <div class="rxp-doc-left">
          <h2 class="rxp-clinic-red">${escapeHtml(clinic.name)}</h2>
          <div class="rxp-cred">${escapeHtml(clinic.address)}</div>
          <div class="rxp-cred">Ph: ${escapeHtml(clinic.phone)}</div>
          <div class="rxp-cred">${escapeHtml(clinic.timings)}</div>
        </div>
        <div class="rxp-crest">
          <strong>WELLDONE</strong>
          <span>HEALTH &amp;</span>
          <span>MEDICAL CARE</span>
        </div>
        <div class="rxp-doc-right">
          <h2 class="rxp-clinic-red">${escapeHtml(state.doctor.name)}</h2>
          <div class="rxp-cred">${escapeHtml(state.doctor.qualifications)}</div>
          <div class="rxp-cred">Reg. No. ${escapeHtml(state.doctor.regNo)}</div>
        </div>
      </div>

      <!-- Patient / Visit Meta Grid -->
      <div class="rxp-meta-grid">
        <div class="rxp-meta-cell">
          <div class="rxp-meta-lbl">Reg No</div>
          <div class="rxp-meta-val">${escapeHtml(p.uhid)}</div>
        </div>
        <div class="rxp-meta-cell">
          <div class="rxp-meta-lbl">Date</div>
          <div class="rxp-meta-val">${formatDate(rx.date)}</div>
        </div>
        <div class="rxp-meta-cell">
          <div class="rxp-meta-lbl">Referred By</div>
          <div class="rxp-meta-val">${escapeHtml(state.doctor.name)}</div>
        </div>
        <div class="rxp-meta-cell">
          <div class="rxp-meta-lbl">Patient Name</div>
          <div class="rxp-meta-val">${escapeHtml(p.name)}</div>
        </div>
        <div class="rxp-meta-cell">
          <div class="rxp-meta-lbl">Age | Gender</div>
          <div class="rxp-meta-val">${p.age} / ${escapeHtml(p.gender.toUpperCase())}</div>
        </div>
        <div class="rxp-meta-cell">
          <div class="rxp-meta-lbl">Weight</div>
          <div class="rxp-meta-val">${wtNum} kg</div>
        </div>
      </div>

      <!-- 8-Box Blue Vitals Strip -->
      <div class="rxp-vitals-strip">
        <div class="rxp-vital-box"><div class="rxp-vital-lbl">TEMP</div><div class="rxp-vital-val">${escapeHtml(v.temp || "98.4")}°F</div></div>
        <div class="rxp-vital-box"><div class="rxp-vital-lbl">PULSE</div><div class="rxp-vital-val">${escapeHtml(v.pulse || "72")} bpm</div></div>
        <div class="rxp-vital-box"><div class="rxp-vital-lbl">BP</div><div class="rxp-vital-val">${escapeHtml(v.bp || "120/80")}</div></div>
        <div class="rxp-vital-box"><div class="rxp-vital-lbl">SPO2</div><div class="rxp-vital-val">${escapeHtml(v.spo2 || "98")}%</div></div>
        <div class="rxp-vital-box"><div class="rxp-vital-lbl">GLUCOSE</div><div class="rxp-vital-val">${glucose} mg/dL</div></div>
        <div class="rxp-vital-box"><div class="rxp-vital-lbl">BLOOD GRP</div><div class="rxp-vital-val">${escapeHtml(p.blood || "—")}</div></div>
        <div class="rxp-vital-box"><div class="rxp-vital-lbl">HEIGHT</div><div class="rxp-vital-val">${htFt}</div></div>
        <div class="rxp-vital-box"><div class="rxp-vital-lbl">BMI</div><div class="rxp-vital-val">${bmi}</div></div>
      </div>

      <!-- Symptoms / Diagnosis / Summary -->
      <div class="rxp-clinical-grid">
        <div class="rxp-info-box">
          <div class="rxp-info-lbl">SYMPTOMS</div>
          <div class="rxp-info-val">${escapeHtml((rx.complaints || []).join(", ") || "—")}</div>
        </div>
        <div class="rxp-info-box">
          <div class="rxp-info-lbl">DIAGNOSIS</div>
          <div class="rxp-info-val">${escapeHtml((rx.diagnosis || []).join(", ") || "General Consultation")}</div>
        </div>
        <div class="rxp-info-box">
          <div class="rxp-info-lbl">SUMMARY</div>
          <div class="rxp-info-val">${escapeHtml((rx.diagnosis || []).join(", ") || "OPD Visit Summary")}</div>
        </div>
      </div>

      <!-- Rx Table -->
      <div class="rxp-rx-mark">℞</div>
      <table class="rxp-drug-table">
        <thead>
          <tr>
            <th style="width:6%;">NO.</th>
            <th style="width:36%;">DRUG NAME</th>
            <th style="width:43%;">INSTRUCTION</th>
            <th style="width:15%;">DURATION</th>
          </tr>
        </thead>
        <tbody>
          ${
            (rx.meds || []).length
              ? (rx.meds || [])
                  .map(
                    (m, idx) => `
                    <tr>
                      <td><strong>${idx + 1}</strong></td>
                      <td>
                        <div class="rxp-drug-name">${escapeHtml(m.name)}</div>
                        <div class="rxp-drug-sub">${escapeHtml(m.notes || m.dose || "")}</div>
                      </td>
                      <td>(${escapeHtml(m.freq || "1-0-1")}) ${escapeHtml((m.timing || "After Food").toUpperCase())}</td>
                      <td class="rxp-drug-dur">${escapeHtml(m.days || 5)} Day(s)</td>
                    </tr>
                  `
                  )
                  .join("")
              : `<tr><td colspan="4" style="text-align:center;color:var(--text-caption);">No medications prescribed.</td></tr>`
          }
        </tbody>
      </table>

      <!-- Advice & Next Visit 2x2 Grid -->
      <div class="rxp-advice-grid">
        <div class="rxp-advice-cell">
          <div class="rxp-info-lbl">NEXT VISIT</div>
          <div class="rxp-info-val">${rx.followupDate ? formatDate(rx.followupDate) : "As required"}</div>
        </div>
        <div class="rxp-advice-cell">
          <div class="rxp-info-lbl">LAB TESTS</div>
          <div class="rxp-info-val">${escapeHtml((rx.labs || []).join(", ") || "None advised")}</div>
        </div>
        <div class="rxp-advice-cell">
          <div class="rxp-info-lbl">DIET ADVICE</div>
          <div class="rxp-info-val">Drink Adequate Water, Light Food</div>
        </div>
        <div class="rxp-advice-cell">
          <div class="rxp-info-lbl">MEDICAL ADVICE</div>
          <div class="rxp-info-val">${escapeHtml(rx.advice || "Plenty of rest, Avoid cold food")}</div>
        </div>
      </div>

      <!-- Special Instructions Bar -->
      <div class="rxp-special-bar">
        <strong>⚠ Special Instructions:</strong><br/>
        Avoid smoking, Avoid alcohol, Wash hands frequently. Monitor temperature regularly if febrile. Return immediately if symptoms worsen.
      </div>

      <!-- QR Code & Signature -->
      <div class="rxp-bottom-row">
        <div class="rxp-qr-frame" aria-label="Digital Prescription QR">
          <svg viewBox="0 0 60 60" width="66" height="66" fill="#0F2942">
            <rect x="2" y="2" width="18" height="18" rx="2" fill="none" stroke="#0F2942" stroke-width="4"/>
            <rect x="7" y="7" width="8" height="8"/>
            <rect x="40" y="2" width="18" height="18" rx="2" fill="none" stroke="#0F2942" stroke-width="4"/>
            <rect x="45" y="7" width="8" height="8"/>
            <rect x="2" y="40" width="18" height="18" rx="2" fill="none" stroke="#0F2942" stroke-width="4"/>
            <rect x="7" y="45" width="8" height="8"/>
            <rect x="26" y="6" width="6" height="6"/><rect x="26" y="16" width="6" height="6"/>
            <rect x="26" y="26" width="8" height="8"/><rect x="40" y="26" width="6" height="6"/>
            <rect x="50" y="34" width="6" height="6"/><rect x="34" y="44" width="8" height="8"/>
            <rect x="48" y="48" width="8" height="8"/><rect x="10" y="26" width="8" height="6"/>
          </svg>
        </div>
        <div class="rxp-sig-block">
          <strong>${escapeHtml(state.doctor.name)}</strong>
          <span>(Reg No : ${escapeHtml(state.doctor.regNo)})</span>
        </div>
      </div>
    </div>
  `;
  openModal("printModalBackdrop");
}

/* ==================== BILLING ==================== */
function renderBilling() {
  const paid = state.invoices.filter((i) => i.status === "paid").reduce((s, i) => s + invoiceTotal(i), 0);
  const pending = state.invoices.filter((i) => i.status !== "paid").reduce((s, i) => s + invoiceTotal(i), 0);
  const avg = state.invoices.length ? Math.round((paid + pending) / state.invoices.length) : 0;

  document.getElementById("billingKpis").innerHTML = `
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">Collected</span><span class="kpi-dot success">₹</span></div>
      <div class="kpi-value">${formatCurrency(paid)}</div>
      <div class="kpi-foot">${state.invoices.filter((i) => i.status === "paid").length} paid invoices</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">Pending Dues</span><span class="kpi-dot warning">!</span></div>
      <div class="kpi-value">${formatCurrency(pending)}</div>
      <div class="kpi-foot">${state.invoices.filter((i) => i.status !== "paid").length} awaiting payment</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">Total Invoices</span><span class="kpi-dot info">#</span></div>
      <div class="kpi-value">${state.invoices.length}</div>
      <div class="kpi-foot">All time in sandbox</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-top"><span class="kpi-label">Average Ticket</span><span class="kpi-dot info">Ø</span></div>
      <div class="kpi-value">${formatCurrency(avg)}</div>
      <div class="kpi-foot">Per consultation bill</div>
    </div>
  `;

  const q = (document.getElementById("billingSearchInput").value || "").toLowerCase().trim();
  const rows = state.invoices.filter((inv) => {
    const p = getPatient(inv.patientId);
    const matchStatus = billingFilter === "all" || inv.status === billingFilter;
    const matchQ = !q || inv.id.toLowerCase().includes(q) || (p && p.name.toLowerCase().includes(q));
    return matchStatus && matchQ;
  });

  const badgeMap = { paid: "success", pending: "warning", partial: "info" };
  document.getElementById("billingTableBody").innerHTML =
    rows
      .map((inv) => {
        const p = getPatient(inv.patientId);
        return `
        <tr>
          <td><strong>${escapeHtml(inv.id)}</strong></td>
          <td>${formatDate(inv.date)}</td>
          <td>${escapeHtml(p?.name || "Unknown")}</td>
          <td>${escapeHtml((inv.items || []).map((it) => it.desc).join(", "))}</td>
          <td>${escapeHtml(inv.mode)}</td>
          <td><strong>${formatCurrency(invoiceTotal(inv))}</strong></td>
          <td><span class="badge ${badgeMap[inv.status] || "muted"}">${inv.status.toUpperCase()}</span></td>
          <td>
            <div style="display:flex;gap:6px;">
              ${inv.status !== "paid" ? `<button type="button" class="btn-secondary sm" data-mark-paid="${inv.id}">Mark Paid</button>` : ""}
              <button type="button" class="btn-secondary sm" data-print-inv="${inv.id}">Receipt</button>
            </div>
          </td>
        </tr>
      `;
      })
      .join("") || `<tr><td colspan="8" style="text-align:center;color:var(--text-caption);padding:20px;">No invoices match this filter.</td></tr>`;
}

function openInvoiceModal(preselectedPatientId = null) {
  const select = document.getElementById("invPatientSelect");
  select.innerHTML = state.patients.map((p) => `<option value="${p.id}">${escapeHtml(p.name)} (${escapeHtml(p.uhid)})</option>`).join("");
  if (preselectedPatientId) select.value = preselectedPatientId;

  const container = document.getElementById("invoiceItemsContainer");
  container.innerHTML = "";
  addInvoiceLineRow("Consultation Fee", 1, activeClinic().fee || 500);
  document.getElementById("invDiscountInput").value = "0";
  recalcInvoiceTotal();
  openModal("invoiceModalBackdrop");
}

function addInvoiceLineRow(desc = "", qty = 1, rate = 0) {
  const row = document.createElement("div");
  row.className = "invoice-line";
  row.innerHTML = `
    <input type="text" class="input-control sm inv-desc" value="${escapeHtml(desc)}" placeholder="Service / Item" required />
    <input type="number" class="input-control sm inv-qty" value="${qty}" min="1" />
    <input type="number" class="input-control sm inv-rate" value="${rate}" min="0" />
    <button type="button" class="row-delete-btn" title="Remove item">×</button>
  `;
  row.querySelector(".row-delete-btn").addEventListener("click", () => {
    row.remove();
    recalcInvoiceTotal();
  });
  row.querySelectorAll(".inv-qty, .inv-rate").forEach((inp) => inp.addEventListener("input", recalcInvoiceTotal));
  document.getElementById("invoiceItemsContainer").appendChild(row);
}

function recalcInvoiceTotal() {
  let sub = 0;
  document.querySelectorAll("#invoiceItemsContainer .invoice-line").forEach((row) => {
    const qty = Number(row.querySelector(".inv-qty").value || 1);
    const rate = Number(row.querySelector(".inv-rate").value || 0);
    sub += qty * rate;
  });
  const disc = Number(document.getElementById("invDiscountInput").value || 0);
  document.getElementById("invGrandTotalLabel").textContent = formatCurrency(Math.max(0, sub - disc));
}

function openPrintInvoice(inv) {
  const p = getPatient(inv.patientId);
  const clinic = state.clinics.find((c) => c.id === inv.clinicId) || activeClinic();
  const sub = (inv.items || []).reduce((s, it) => s + Number(it.qty || 1) * Number(it.rate || 0), 0);
  document.getElementById("printModalTitle").textContent = `Receipt — ${inv.id}`;
  document.getElementById("printPreviewArea").innerHTML = `
    <div class="doc-sheet">
      <div class="doc-header">
        <div>
          <img src="assets/a82dac57b43d893c.png" alt="Welldone Health" style="height:40px;width:auto;margin-bottom:4px;" />
          <h2 class="doc-clinic-title">${escapeHtml(clinic.name)}</h2>
          <div class="doc-meta-line">${escapeHtml(clinic.address)} · ${escapeHtml(clinic.phone)}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:18px;font-weight:700;color:var(--brand);">TAX / PAYMENT RECEIPT</div>
          <div class="doc-meta-line"><strong>Invoice #:</strong> ${escapeHtml(inv.id)}</div>
          <div class="doc-meta-line"><strong>Date:</strong> ${formatDate(inv.date)}</div>
          <div class="doc-meta-line"><strong>Mode:</strong> ${escapeHtml(inv.mode)} · <strong>Status:</strong> ${inv.status.toUpperCase()}</div>
        </div>
      </div>

      <div class="doc-patient-bar">
        <div><strong>Billed To:</strong> ${escapeHtml(p?.name || "Patient")}</div>
        <div><strong>UHID:</strong> ${escapeHtml(p?.uhid || "—")}</div>
        <div><strong>Phone:</strong> ${escapeHtml(p?.phone || "—")}</div>
      </div>

      <table class="data-table" style="min-width:100%;">
        <thead><tr><th>#</th><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
        <tbody>
          ${(inv.items || [])
            .map(
              (it, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td>${escapeHtml(it.desc)}</td>
                <td>${it.qty}</td>
                <td>${formatCurrency(it.rate)}</td>
                <td><strong>${formatCurrency(Number(it.qty) * Number(it.rate))}</strong></td>
              </tr>
            `
            )
            .join("")}
        </tbody>
      </table>

      <div style="display:flex;justify-content:flex-end;margin-top:16px;">
        <div style="width:260px;font-size:14px;display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;"><span>Subtotal</span><span>${formatCurrency(sub)}</span></div>
          <div style="display:flex;justify-content:space-between;"><span>Discount</span><span>- ${formatCurrency(inv.discount || 0)}</span></div>
          <div style="display:flex;justify-content:space-between;border-top:2px solid var(--brand);padding-top:8px;font-size:17px;font-weight:700;color:var(--text-h1);">
            <span>Grand Total</span><span>${formatCurrency(invoiceTotal(inv))}</span>
          </div>
        </div>
      </div>

      <div class="doc-footer">
        <div>Thank you for visiting ${escapeHtml(clinic.name)}.</div>
        <div class="doc-sig">Authorized Signatory<br/><strong>${escapeHtml(state.doctor.name)}</strong></div>
      </div>
    </div>
  `;
  openModal("printModalBackdrop");
}

/* ==================== PATIENTS DIRECTORY ==================== */
function renderPatients() {
  const q = (document.getElementById("patientSearchInput").value || "").toLowerCase().trim();
  const inQueueIds = new Set(state.queue.map((e) => e.patientId));
  const filtered = state.patients.filter((p) => {
    const matchTab =
      patientFilter === "all" ||
      (patientFilter === "abha" && Boolean(p.abhaNumber)) ||
      (patientFilter === "queue" && inQueueIds.has(p.id));
    const matchQ =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.uhid.toLowerCase().includes(q) ||
      p.phone.includes(q) ||
      (p.abhaNumber || "").toLowerCase().includes(q);
    return matchTab && matchQ;
  });

  document.getElementById("patientsTableBody").innerHTML =
    filtered
      .map(
        (p) => `
      <tr>
        <td><strong>${escapeHtml(p.name)}</strong>${p.allergies?.length ? `<div class="row-sub" style="color:var(--error);">Allergy: ${escapeHtml(p.allergies.join(", "))}</div>` : ""}</td>
        <td>${escapeHtml(p.uhid)}</td>
        <td>${p.age}y / ${p.gender}</td>
        <td>${escapeHtml(p.phone)}</td>
        <td><span class="badge info">${escapeHtml(p.blood)}</span></td>
        <td>${p.abhaNumber ? `<span class="badge success">${escapeHtml(p.abhaNumber)}</span>` : `<span class="badge muted">Not Linked</span>`}</td>
        <td>${formatDate(p.lastVisit)}</td>
        <td>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn-secondary sm" data-view-patient="${p.id}">Profile</button>
            <button type="button" class="btn-primary sm" data-queue-patient="${p.id}">+ Queue</button>
          </div>
        </td>
      </tr>
    `
      )
      .join("") || `<tr><td colspan="8" style="text-align:center;color:var(--text-caption);padding:20px;">No patients match your search.</td></tr>`;
}

function openPatientDrawer(patientId) {
  const p = getPatient(patientId);
  if (!p) return;
  const rxHistory = state.prescriptions.filter((r) => r.patientId === p.id);
  const invHistory = state.invoices.filter((i) => i.patientId === p.id);

  document.getElementById("drawerPatientName").textContent = p.name;
  document.getElementById("drawerPatientSub").textContent = `${p.uhid} · ${p.age}y / ${p.gender} · ${p.phone}`;
  document.getElementById("patientDrawerBody").innerHTML = `
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <span class="badge info">Blood: ${escapeHtml(p.blood)}</span>
      ${p.abhaNumber ? `<span class="badge success">ABHA: ${escapeHtml(p.abhaNumber)}</span>` : `<span class="badge muted">No ABHA ID</span>`}
      ${p.allergies?.length ? `<span class="badge error">Allergies: ${escapeHtml(p.allergies.join(", "))}</span>` : `<span class="badge success">No Allergies</span>`}
    </div>

    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button type="button" class="btn-primary sm" data-queue-patient="${p.id}">+ Add to Queue &amp; Rx</button>
      <button type="button" class="btn-secondary sm" data-link-abha-patient="${p.id}">${p.abhaNumber ? "View ABHA Card" : "Link ABHA ID"}</button>
      <button type="button" class="btn-secondary sm" data-bill-patient="${p.id}">₹ New Bill</button>
    </div>

    <div class="panel-card inner-card">
      <h3 class="label-head">Prescriptions (${rxHistory.length})</h3>
      ${
        rxHistory.length
          ? rxHistory
              .map(
                (r) => `
              <div class="past-rx-item" style="margin-bottom:6px;">
                <div>
                  <div class="row-title">${formatDate(r.date)}</div>
                  <div class="row-sub">${escapeHtml((r.diagnosis || []).join(", ") || "Consultation")} · ${(r.meds || []).length} meds</div>
                </div>
                <button type="button" class="btn-secondary sm" data-print-rx="${r.id}">Print</button>
              </div>
            `
              )
              .join("")
          : `<p class="row-sub">No saved prescriptions yet.</p>`
      }
    </div>

    <div class="panel-card inner-card">
      <h3 class="label-head">Invoices (${invHistory.length})</h3>
      ${
        invHistory.length
          ? invHistory
              .map(
                (i) => `
              <div class="past-rx-item" style="margin-bottom:6px;">
                <div>
                  <div class="row-title">${escapeHtml(i.id)} · ${formatCurrency(invoiceTotal(i))}</div>
                  <div class="row-sub">${formatDate(i.date)} · ${i.status.toUpperCase()}</div>
                </div>
                <button type="button" class="btn-secondary sm" data-print-inv="${i.id}">Receipt</button>
              </div>
            `
              )
              .join("")
          : `<p class="row-sub">No invoices yet.</p>`
      }
    </div>
  `;
  document.getElementById("patientDrawerBackdrop").hidden = false;
}

/* ==================== ABHA STUDIO ==================== */
function openAbhaStudio(tab = "create", prefillPatientId = null) {
  abhaActiveTab = tab;
  if (prefillPatientId) {
    const p = getPatient(prefillPatientId);
    if (p && p.abhaNumber) {
      abhaActiveTab = "create";
      abhaWizard = {
        step: 3,
        mode: "aadhaar",
        idInput: "",
        name: p.name,
        mobile: p.phone,
        otp: "123456",
        generated: {
          abhaNumber: p.abhaNumber,
          abhaAddress: p.abhaAddress || `${p.name.toLowerCase().replace(/\s+/g, ".")}@abdm`,
          name: p.name,
          gender: p.gender,
          age: p.age,
          mobile: p.phone,
        },
      };
    } else if (p) {
      abhaWizard = { step: 1, mode: "aadhaar", idInput: "", name: p.name, mobile: p.phone, otp: "", generated: null };
    }
  }

  document.querySelectorAll("#abhaTabs .tab-chip").forEach((b) => {
    b.classList.toggle("active", b.dataset.abhatab === abhaActiveTab);
  });
  renderAbhaTabContent();
  openModal("abhaModalBackdrop");
}

function renderAbhaTabContent() {
  const host = document.getElementById("abhaTabContent");

  if (abhaActiveTab === "create") {
    const s = abhaWizard.step;
    const stepsHtml = `
      <div class="abha-steps-row">
        <div class="abha-step-pill ${s === 1 ? "active" : s > 1 ? "done" : ""}">1. Details</div>
        <div class="abha-step-pill ${s === 2 ? "active" : s > 2 ? "done" : ""}">2. Verify OTP</div>
        <div class="abha-step-pill ${s === 3 ? "active" : ""}">3. ABHA Card</div>
      </div>
    `;

    if (s === 1) {
      host.innerHTML = `
        ${stepsHtml}
        <div class="form-grid">
          <label class="field-stack">
            <span>KYC Method</span>
            <select id="abhaModeSel" class="input-control">
              <option value="aadhaar" ${abhaWizard.mode === "aadhaar" ? "selected" : ""}>Aadhaar Number (Demo)</option>
              <option value="dl" ${abhaWizard.mode === "dl" ? "selected" : ""}>Driving Licence</option>
              <option value="mobile" ${abhaWizard.mode === "mobile" ? "selected" : ""}>Mobile Number</option>
            </select>
          </label>
          <label class="field-stack">
            <span>Document / ID Number</span>
            <input type="text" id="abhaIdInput" class="input-control" value="${escapeHtml(abhaWizard.idInput)}" placeholder="e.g., 4512 8890 1234" />
          </label>
          <label class="field-stack">
            <span>Full Name *</span>
            <input type="text" id="abhaNameInput" class="input-control" value="${escapeHtml(abhaWizard.name)}" placeholder="Full Name as on ID" />
          </label>
          <label class="field-stack">
            <span>Mobile Number *</span>
            <input type="tel" id="abhaMobileInput" class="input-control" value="${escapeHtml(abhaWizard.mobile)}" placeholder="9876543210" />
          </label>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" data-close-modal="abhaModalBackdrop">Cancel</button>
          <button type="button" class="btn-primary" id="abhaNextStep1Btn">Send Demo OTP →</button>
        </div>
      `;
      document.getElementById("abhaNextStep1Btn").onclick = () => {
        const name = document.getElementById("abhaNameInput").value.trim();
        const mobile = document.getElementById("abhaMobileInput").value.trim();
        if (!name || !mobile) {
          showToast("Please enter full name and mobile number.", "warning");
          return;
        }
        abhaWizard.mode = document.getElementById("abhaModeSel").value;
        abhaWizard.idInput = document.getElementById("abhaIdInput").value.trim();
        abhaWizard.name = name;
        abhaWizard.mobile = mobile;
        abhaWizard.step = 2;
        showToast("Demo OTP sent: 123456", "info");
        renderAbhaTabContent();
      };
    } else if (s === 2) {
      host.innerHTML = `
        ${stepsHtml}
        <p class="screen-caption mb-12">Enter the 6-digit sandbox OTP sent to <strong>+91 ${escapeHtml(abhaWizard.mobile)}</strong>. (Use demo code <strong>123456</strong>)</p>
        <div style="display:flex;gap:10px;align-items:flex-end;max-width:340px;">
          <label class="field-stack" style="flex:1;">
            <span>Enter OTP</span>
            <input type="text" id="abhaOtpInput" class="input-control" maxlength="6" value="${escapeHtml(abhaWizard.otp)}" placeholder="123456" />
          </label>
          <button type="button" class="btn-secondary" id="autofillOtpBtn">Autofill</button>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" id="abhaBackStep1Btn">← Back</button>
          <button type="button" class="btn-primary" id="abhaVerifyOtpBtn">Verify &amp; Create ABHA</button>
        </div>
      `;
      document.getElementById("autofillOtpBtn").onclick = () => {
        document.getElementById("abhaOtpInput").value = "123456";
      };
      document.getElementById("abhaBackStep1Btn").onclick = () => {
        abhaWizard.step = 1;
        renderAbhaTabContent();
      };
      document.getElementById("abhaVerifyOtpBtn").onclick = () => {
        const otp = document.getElementById("abhaOtpInput").value.trim();
        if (otp.length < 4) {
          showToast("Please enter demo OTP 123456.", "warning");
          return;
        }
        const abhaNumber = generateAbhaNumber();
        const slug = abhaWizard.name.toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "") || "user";
        abhaWizard.generated = {
          abhaNumber,
          abhaAddress: `${slug}${Math.floor(10 + Math.random() * 89)}@abdm`,
          name: abhaWizard.name,
          mobile: abhaWizard.mobile,
        };

        // Attach to matching patient or create new patient
        const existing = state.patients.find(
          (p) => p.name.toLowerCase() === abhaWizard.name.toLowerCase() || p.phone === abhaWizard.mobile
        );
        if (existing) {
          existing.abhaNumber = abhaNumber;
          existing.abhaAddress = abhaWizard.generated.abhaAddress;
        } else {
          state.patients.unshift({
            id: uid("pat"),
            uhid: `WD-${1041 + state.patients.length + 1}`,
            name: abhaWizard.name,
            age: 30,
            gender: "Other",
            phone: abhaWizard.mobile,
            blood: "Unknown",
            allergies: [],
            abhaNumber,
            abhaAddress: abhaWizard.generated.abhaAddress,
            lastVisit: todayISO(),
          });
        }
        state.notifications.unshift({
          id: uid("n"),
          title: "New ABHA Health ID created",
          desc: `${abhaWizard.name} · ${abhaNumber}`,
          read: false,
        });
        saveState();
        syncChrome();
        if (currentView === "queue-board") renderQueueBoard();
        if (currentView === "patient-profile") renderPatientProfile();
        if (currentView === "rx") renderRxWorkspace();
        if (currentView === "patients") renderPatients();
        abhaWizard.step = 3;
        showToast("ABHA Health Card generated successfully!", "success");
        renderAbhaTabContent();
      };
    } else {
      const g = abhaWizard.generated;
      host.innerHTML = `
        ${stepsHtml}
        <div class="abha-card-preview">
          <div class="abha-card-top">
            <div style="display:flex;align-items:center;gap:8px;">
              <img src="assets/739c62987cb684f0.svg" alt="ABHA" width="28" height="24" />
              <div>
                <div style="font-size:13px;font-weight:700;">Ayushman Bharat Health Account</div>
                <div style="font-size:10px;opacity:0.85;">National Health Authority · Sandbox Demo</div>
              </div>
            </div>
            <span class="badge success" style="background:#fff;border:none;">VERIFIED</span>
          </div>
          <div class="abha-card-body">
            <div>
              <div style="font-size:11px;color:var(--text-caption);">NAME</div>
              <div style="font-size:16px;font-weight:700;color:var(--text-h1);">${escapeHtml(g.name)}</div>
              <div style="font-size:11px;color:var(--text-caption);margin-top:8px;">ABHA NUMBER</div>
              <div class="abha-number-big">${escapeHtml(g.abhaNumber)}</div>
              <div style="font-size:12px;color:var(--brand);font-weight:500;">${escapeHtml(g.abhaAddress)}</div>
              <div style="font-size:11px;color:var(--text-caption);margin-top:6px;">Mobile: +91 ${escapeHtml(g.mobile || "—")}</div>
            </div>
            <div class="abha-qr-box" aria-label="Demo QR Code">
              <svg viewBox="0 0 60 60" width="68" height="68" fill="#003056">
                <rect x="2" y="2" width="18" height="18" rx="2" fill="none" stroke="#003056" stroke-width="4"/>
                <rect x="7" y="7" width="8" height="8"/>
                <rect x="40" y="2" width="18" height="18" rx="2" fill="none" stroke="#003056" stroke-width="4"/>
                <rect x="45" y="7" width="8" height="8"/>
                <rect x="2" y="40" width="18" height="18" rx="2" fill="none" stroke="#003056" stroke-width="4"/>
                <rect x="7" y="45" width="8" height="8"/>
                <rect x="26" y="6" width="6" height="6"/><rect x="26" y="16" width="6" height="6"/>
                <rect x="26" y="26" width="8" height="8"/><rect x="40" y="26" width="6" height="6"/>
                <rect x="50" y="34" width="6" height="6"/><rect x="34" y="44" width="8" height="8"/>
                <rect x="48" y="48" width="8" height="8"/><rect x="10" y="26" width="8" height="6"/>
              </svg>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" id="abhaNewWizardBtn">Create Another</button>
          <button type="button" class="btn-primary" id="abhaPrintCardBtn">Print ABHA Card</button>
        </div>
      `;
      document.getElementById("abhaNewWizardBtn").onclick = () => {
        abhaWizard = { step: 1, mode: "aadhaar", idInput: "", name: "", mobile: "", otp: "", generated: null };
        renderAbhaTabContent();
      };
      document.getElementById("abhaPrintCardBtn").onclick = () => {
        document.getElementById("printModalTitle").textContent = `ABHA Card — ${g.name}`;
        document.getElementById("printPreviewArea").innerHTML = host.querySelector(".abha-card-preview").outerHTML;
        closeModal("abhaModalBackdrop");
        openModal("printModalBackdrop");
      };
    }
  } else if (abhaActiveTab === "link") {
    host.innerHTML = `
      <div class="form-grid">
        <label class="field-stack span-2">
          <span>Select Patient</span>
          <select id="linkAbhaPatSel" class="input-control">
            ${state.patients.map((p) => `<option value="${p.id}">${escapeHtml(p.name)} (${escapeHtml(p.uhid)}) ${p.abhaNumber ? "— Already Linked" : ""}</option>`).join("")}
          </select>
        </label>
        <label class="field-stack">
          <span>14-Digit ABHA Number</span>
          <input type="text" id="linkAbhaNum" class="input-control" placeholder="XX-XXXX-XXXX-XXXX" />
        </label>
        <label class="field-stack">
          <span>ABHA Address</span>
          <input type="text" id="linkAbhaAddr" class="input-control" placeholder="name@abdm" />
        </label>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn-secondary" id="genRandomAbhaBtn">Auto-Generate Demo ID</button>
        <button type="button" class="btn-primary" id="confirmLinkAbhaBtn">Link to Patient</button>
      </div>
    `;
    document.getElementById("genRandomAbhaBtn").onclick = () => {
      const p = getPatient(document.getElementById("linkAbhaPatSel").value);
      document.getElementById("linkAbhaNum").value = generateAbhaNumber();
      const slug = (p?.name || "patient").toLowerCase().replace(/[^a-z0-9]+/g, ".");
      document.getElementById("linkAbhaAddr").value = `${slug}@abdm`;
    };
    document.getElementById("confirmLinkAbhaBtn").onclick = () => {
      const p = getPatient(document.getElementById("linkAbhaPatSel").value);
      const num = document.getElementById("linkAbhaNum").value.trim();
      if (!p || !num) {
        showToast("Please select a patient and enter an ABHA number.", "warning");
        return;
      }
      p.abhaNumber = num;
      p.abhaAddress = document.getElementById("linkAbhaAddr").value.trim() || `${p.uhid.toLowerCase()}@abdm`;
      saveState();
      showToast(`ABHA linked to ${p.name}`, "success");
      if (currentView === "queue-board") renderQueueBoard();
      if (currentView === "patient-profile") renderPatientProfile();
      if (currentView === "rx") renderRxWorkspace();
      if (currentView === "patients") renderPatients();
      abhaActiveTab = "directory";
      document.querySelectorAll("#abhaTabs .tab-chip").forEach((b) => b.classList.toggle("active", b.dataset.abhatab === "directory"));
      renderAbhaTabContent();
    };
  } else {
    const linked = state.patients.filter((p) => p.abhaNumber);
    host.innerHTML = linked.length
      ? `
        <div class="table-scroll">
          <table class="data-table" style="min-width:100%;">
            <thead><tr><th>Patient</th><th>UHID</th><th>ABHA Number</th><th>Address</th><th>Action</th></tr></thead>
            <tbody>
              ${linked
                .map(
                  (p) => `
                  <tr>
                    <td><strong>${escapeHtml(p.name)}</strong></td>
                    <td>${escapeHtml(p.uhid)}</td>
                    <td><span class="badge success">${escapeHtml(p.abhaNumber)}</span></td>
                    <td>${escapeHtml(p.abhaAddress || "—")}</td>
                    <td><button type="button" class="btn-secondary sm" data-view-abha-card="${p.id}">View Card</button></td>
                  </tr>
                `
                )
                .join("")}
            </tbody>
          </table>
        </div>
      `
      : `<p class="row-sub">No ABHA-linked patients yet.</p>`;
  }
}

/* ==================== SETTINGS ==================== */
function renderSettings() {
  const c = activeClinic();
  document.getElementById("setDoctorName").value = state.doctor.name;
  document.getElementById("setDoctorInitials").value = state.doctor.initials;
  document.getElementById("setDoctorQual").value = state.doctor.qualifications;
  document.getElementById("setDoctorReg").value = state.doctor.regNo;
  document.getElementById("setFooterNote").value = state.doctor.footerNote;

  document.getElementById("setClinicName").value = c.name;
  document.getElementById("setConsultFee").value = c.fee;
  document.getElementById("setClinicAddress").value = c.address;
  document.getElementById("setClinicPhone").value = c.phone;
  document.getElementById("setClinicTimings").value = c.timings;

  document.getElementById("settingsClinicsList").innerHTML = state.clinics
    .map(
      (cl) => `
      <div class="clinic-card ${cl.id === state.activeClinicId ? "active" : ""}">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="color:var(--text-h1);">${escapeHtml(cl.name)}</strong>
          ${cl.id === state.activeClinicId ? '<span class="badge info">Active</span>' : ""}
        </div>
        <div class="row-sub">${escapeHtml(cl.address)}</div>
        <div class="row-sub">${escapeHtml(cl.phone)} · Fee: ${formatCurrency(cl.fee)}</div>
        ${cl.id !== state.activeClinicId ? `<button type="button" class="btn-secondary sm mt-8" data-select-clinic="${cl.id}">Switch Here</button>` : ""}
      </div>
    `
    )
    .join("");

  document.getElementById("designSwatchesGrid").innerHTML = DESIGN_FOUNDATION_SWATCHES.map(
    (sw) => `
      <div class="swatch-card" title="${escapeHtml(sw.name)}: ${sw.hex}">
        <div class="swatch-color" style="background:${sw.hex};"></div>
        <div class="swatch-meta">
          <div class="swatch-name">${escapeHtml(sw.name)}</div>
          <div class="swatch-hex">${sw.hex}</div>
        </div>
      </div>
    `
  ).join("");
}

/* ==================== QUEUE MODAL ==================== */
function openQueueModal() {
  const select = document.getElementById("existingQueuePatientSelect");
  select.innerHTML = state.patients.map((p) => `<option value="${p.id}">${escapeHtml(p.name)} (${escapeHtml(p.uhid)}) · ${escapeHtml(p.phone)}</option>`).join("");
  document.getElementById("queueReasonInput").value = "";
  openModal("queueModalBackdrop");
}

function addPatientToQueue(patientId, reason = "General Consultation") {
  const nextToken = state.queue.reduce((m, q) => Math.max(m, q.token), 0) + 1;
  const nowStr = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  const entry = {
    id: uid("q"),
    token: nextToken,
    patientId,
    clinicId: state.activeClinicId,
    status: "waiting",
    reason: reason || "General Consultation",
    addedAt: nowStr,
  };
  state.queue.push(entry);
  const p = getPatient(patientId);
  state.notifications.unshift({
    id: uid("n"),
    title: "Added to queue",
    desc: `${p?.name || "Patient"} (Token #${nextToken}) added at ${activeClinic().name}.`,
    read: false,
  });
  activeQueueId = entry.id;
  loadDraftForPatient(patientId);
  saveState();
  syncChrome();
  showToast(`${p?.name || "Patient"} added as Token #${nextToken}`, "success");
  setView("rx");
}

/* ==================== EVENT WIRING ==================== */
function initEvents() {
  // Add Enter/Space activation for Queue Board cards
  document.getElementById("qbCardsGrid").addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("qb-token-card")) {
      e.preventDefault();
      e.target.click();
    }
  });

  // Brand logo returns to exact Figma welcome screen
  document.getElementById("brandHomeBtn").addEventListener("click", () => setView("welcome"));
  // Get Started opens the Patient Queue Board (Cards & Details view)
  document.getElementById("getStartedBtn").addEventListener("click", () => setView("queue-board"));
  document.getElementById("rxBackToBoardBtn").addEventListener("click", () => setView("queue-board"));
  document.getElementById("rxBackToProfileBtn").addEventListener("click", () => {
    const entry = getQueueEntry(activeQueueId);
    openPatientProfile(entry?.patientId || profilePatientId);
  });

  // Patient Profile Dashboard events -> open New Case Study EMR!
  document.getElementById("ppNewCaseBtn").addEventListener("click", () => openNewCaseStudy(false));
  document.getElementById("ppFollowupBtn").addEventListener("click", () => openNewCaseStudy(true));

  // New Case Study EMR Drawers, Template search, Print Preview
  document.getElementById("tplDrawerSearchInput").addEventListener("input", renderTemplatesDrawer);
  document.getElementById("emrSettingsToggleList").addEventListener("change", (e) => {
    const idx = e.target.dataset.emrVis;
    if (idx !== undefined) emrDraftSections[Number(idx)].visible = e.target.checked;
  });
  document.getElementById("saveEmrSettingsBtn").addEventListener("click", () => {
    state.emrSections = JSON.parse(JSON.stringify(emrDraftSections));
    saveState();
    document.getElementById("emrSettingsDrawerBackdrop").hidden = true;
    renderCaseStudy();
    showToast("EMR section settings saved!", "success");
  });

  document.getElementById("cspEditAgainBtn").addEventListener("click", () => setView("case-study"));
  document.getElementById("cspLangSelect").addEventListener("change", (e) => {
    csPreviewLang = e.target.value;
    renderCasePreview();
  });
  document.getElementById("cspRefSearchInput").addEventListener("input", renderRefDoctorList);
  document.getElementById("cspAddRefDocBtn").addEventListener("click", () => {
    const name = prompt("Reference Doctor Name (e.g., Dr. Amit Patel):");
    if (!name || !name.trim()) return;
    const qual = prompt("Speciality / Degree:", "MBBS, MD") || "MBBS";
    const newDoc = { id: uid("ref"), name: name.trim(), qual, distance: "Nearby", phone: "9822000000", hospital: activeClinic().name };
    state.refDoctors.unshift(newDoc);
    csSelectedRefDocId = newDoc.id;
    saveState();
    renderCasePreview();
    showToast(`${newDoc.name} added as reference doctor.`, "success");
  });
  document.getElementById("cspSaveTemplateBtn").addEventListener("click", () => {
    const title = prompt("Save as Template Name:", csDraft?.diagnosis?.[0] || "Custom Rx Protocol");
    if (!title || !title.trim()) return;
    state.csTemplates.unshift({
      id: uid("cst"),
      title: title.trim(),
      complaints: [...(csDraft.complaints || [])],
      diagnosis: [...(csDraft.diagnosis || [])],
      meds: JSON.parse(JSON.stringify(csDraft.meds || [])),
      diagnostics: [...(csDraft.diagnostics || [])],
      advice: [...(csDraft.advice || [])],
    });
    saveState();
    showToast(`Template "${title.trim()}" saved!`, "success");
  });

  document.getElementById("cspSubmitPrintBtn").addEventListener("click", () => {
    const p = getPatient(profilePatientId);
    if (!p || !csDraft) return;
    const record = {
      id: uid("rx"),
      patientId: p.id,
      clinicId: state.activeClinicId,
      date: todayISO(),
      vitals: {
        bp: `${csDraft.vitals.sys || 120}/${csDraft.vitals.dia || 80}`,
        pulse: csDraft.vitals.pulse || "72",
        temp: csDraft.vitals.temp || "98.4",
        spo2: csDraft.vitals.spo2 || "98",
        weight: csDraft.vitals.weight || "66",
        height: csDraft.vitals.height || "176",
      },
      complaints: [...csDraft.complaints],
      diagnosis: [...csDraft.diagnosis],
      labs: [...csDraft.diagnostics],
      meds: JSON.parse(JSON.stringify(csDraft.meds.filter((m) => m.name?.trim()))),
      advice: csDraft.advice.join(", "),
      followupDate: csDraft.followupDate,
    };
    state.prescriptions.unshift(record);
    const q = state.queue.find((x) => x.patientId === p.id);
    if (q) q.status = "done";
    saveState();

    document.getElementById("printedSuccessMsg").innerHTML = `Prescription for <strong>${escapeHtml(p.name)}</strong> has been printed and saved to records.`;
    document.getElementById("printedSuccessTime").textContent = new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
    openModal("printedSuccessModalBackdrop");
  });

  document.getElementById("psPrintAgainBtn").addEventListener("click", () => {
    closeModal("printedSuccessModalBackdrop");
    window.print();
  });
  document.getElementById("psNextPatientBtn").addEventListener("click", () => {
    closeModal("printedSuccessModalBackdrop");
    setView("queue-board");
  });

  document.getElementById("csAccordion").addEventListener("input", (e) => {
    if (!csDraft) return;
    const vitKey = e.target.dataset.csVital;
    if (vitKey) csDraft.vitals[vitKey] = e.target.value;
    if (e.target.id === "csSummaryInput") csDraft.summary = e.target.value;
    const medRef = e.target.dataset.csMed;
    if (medRef) {
      const [i, f] = medRef.split(":");
      if (csDraft.meds[Number(i)]) csDraft.meds[Number(i)][f] = e.target.value;
    }
  });
  document.getElementById("csAccordion").addEventListener("change", (e) => {
    if (e.target.id === "csFollowupDateInput" && csDraft) {
      csDraft.followupDate = e.target.value;
      renderCaseStudy();
    }
  });
  document.getElementById("csAccordion").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.id?.startsWith("csInp_")) {
      e.preventDefault();
      const field = e.target.id.replace("csInp_", "");
      const val = e.target.value.trim();
      if (val && csDraft && Array.isArray(csDraft[field]) && !csDraft[field].includes(val)) {
        csDraft[field].push(val);
        csOpenSections.add(field);
        renderCaseStudy();
      }
    }
  });

  // Eye icon opens the Recent Values & 1400px Past Vitals History modal
  document.getElementById("ppToggleTrendVisBtn").addEventListener("click", () => {
    openVitalsHistoryModal();
  });

  // Plus icon opens full Vitals Entry modal (with Settings gear -> Configure Vitals)
  document.getElementById("ppAddVitalBtn").addEventListener("click", () => {
    openVitalsEntryModal();
  });

  document.getElementById("openConfigureVitalsBtn").addEventListener("click", () => {
    openConfigureVitalsModal();
  });

  document.getElementById("vitTabs").addEventListener("click", (e) => {
    const tab = e.target.closest("[data-vittab]");
    if (!tab) return;
    vitActiveTab = tab.dataset.vittab;
    document.querySelectorAll("#vitTabs .vit-tab").forEach((b) => b.classList.toggle("active", b === tab));
    document.getElementById("vitEntryPane").hidden = vitActiveTab !== "entry";
    document.getElementById("vitUploadPane").hidden = vitActiveTab !== "upload";
  });

  document.getElementById("vitJumpUploadDocBtn").addEventListener("click", () => {
    closeModal("vitalTrendModalBackdrop");
    openUploadDocModal();
  });

  document.getElementById("vitDynamicFields").addEventListener("input", () => {
    highlightAbnormalVitalInputs();
    updateLiveVitCalcs();
  });

  // Configure Vitals tabs, toggles, units, drag reorder & save
  document.getElementById("cfgVitalsTabs").addEventListener("click", (e) => {
    const tab = e.target.closest("[data-cfgtab]");
    if (!tab) return;
    cfgActiveTab = tab.dataset.cfgtab;
    renderConfigureVitalsModal();
  });

  document.getElementById("cfgVitalsBody").addEventListener("change", (e) => {
    const visIdx = e.target.dataset.cfgVis;
    if (visIdx !== undefined) {
      cfgDraftVitals[Number(visIdx)].visible = e.target.checked;
      return;
    }
    const unitIdx = e.target.dataset.cfgUnit;
    if (unitIdx !== undefined) {
      cfgDraftVitals[Number(unitIdx)].unit = e.target.value;
      return;
    }
    const calcIdx = e.target.dataset.cfgCalc;
    if (calcIdx !== undefined) {
      cfgDraftCalcs[Number(calcIdx)].enabled = e.target.checked;
    }
  });

  document.getElementById("cfgVitalsBody").addEventListener("dragstart", (e) => {
    const row = e.target.closest(".cfg-row");
    if (!row) return;
    cfgDragIdx = Number(row.dataset.cfgIdx);
    row.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
  });

  document.getElementById("cfgVitalsBody").addEventListener("dragover", (e) => {
    e.preventDefault();
  });

  document.getElementById("cfgVitalsBody").addEventListener("drop", (e) => {
    e.preventDefault();
    const targetRow = e.target.closest(".cfg-row");
    if (!targetRow || cfgDragIdx === null) return;
    const dropIdx = Number(targetRow.dataset.cfgIdx);
    if (dropIdx !== cfgDragIdx) {
      const list = cfgActiveTab === "vitals" ? cfgDraftVitals : cfgDraftCalcs;
      const [moved] = list.splice(cfgDragIdx, 1);
      list.splice(dropIdx, 0, moved);
      renderConfigureVitalsModal();
    }
    cfgDragIdx = null;
  });

  document.getElementById("cfgVitalsBody").addEventListener("dragend", (e) => {
    e.target.closest(".cfg-row")?.classList.remove("dragging");
    cfgDragIdx = null;
  });

  document.getElementById("saveConfigVitalsBtn").addEventListener("click", () => {
    state.vitalsConfig = JSON.parse(JSON.stringify(cfgDraftVitals));
    state.calcsConfig = JSON.parse(JSON.stringify(cfgDraftCalcs));
    saveState();
    closeModal("configVitalsModalBackdrop");
    const p = getPatient(profilePatientId);
    if (p && !document.getElementById("vitalTrendModalBackdrop").hidden) {
      renderVitalsDynamicFields(p);
      updateLiveVitCalcs();
    }
    showToast("Vitals configuration saved!", "success");
  });

  document.getElementById("ppTrendTabs").addEventListener("click", (e) => {
    const tab = e.target.closest("[data-trendtab]");
    if (!tab) return;
    ppTrendTab = tab.dataset.trendtab;
    renderPatientProfile();
  });

  document.getElementById("ppEhrFileInput").addEventListener("change", (e) => {
    const p = getPatient(profilePatientId);
    if (!p || !e.target.files?.length) return;
    ensurePatientArrays(p);
    Array.from(e.target.files).forEach((f) => {
      const isPdf = f.name.toLowerCase().endsWith(".pdf");
      p.ehrDocs.unshift({
        id: uid("doc"),
        name: f.name,
        date: new Date().toLocaleDateString("en-GB"),
        type: isPdf ? "Lab Report" : "RX",
        kind: isPdf ? "pdf" : "img",
      });
    });
    saveState();
    renderPatientProfile();
    showToast(`${e.target.files.length} file(s) added to EHR Documents.`, "success");
    e.target.value = "";
  });

  document.getElementById("vitalTrendForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const p = getPatient(profilePatientId);
    if (!p) return;
    ensurePatientArrays(p);
    const now = new Date();
    const shortDate = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
    const dtStr = `${todayISO()}  ${now.toTimeString().slice(0, 5)}`;
    const prev = p.vitalsHistory[p.vitalsHistory.length - 1] || {};

    const wEl = document.getElementById("vf_weight");
    let wt = wEl && wEl.value !== "" ? Number(wEl.value) : (prev.weight ?? 66);
    if (wEl?.dataset.unit === "lb") wt = Number((wt / 2.20462).toFixed(1));

    const tEl = document.getElementById("vf_temp");
    let temp = tEl && tEl.value !== "" ? Number(tEl.value) : (prev.temp ?? 98.4);
    if (tEl?.dataset.unit === "°C") temp = Number(((temp * 9) / 5 + 32).toFixed(1));

    const sEl = document.getElementById("vf_sugar");
    let sugar = sEl && sEl.value !== "" ? Number(sEl.value) : (prev.sugar ?? 96);
    if (sEl?.dataset.unit === "mmol/L") sugar = Math.round(sugar * 18);

    const hEl = document.getElementById("vf_height");
    if (hEl && hEl.value !== "") {
      const hCm = hEl.dataset.unit === "in" ? Number((Number(hEl.value) * 2.54).toFixed(1)) : Number(hEl.value);
      p.growthHistory.push({ label: shortDate, height: hCm });
    }

    const pulse = document.getElementById("vf_pulse")?.value !== "" && document.getElementById("vf_pulse") ? Number(document.getElementById("vf_pulse").value) : (prev.pulse ?? 72);
    const sys = document.getElementById("vf_sys")?.value !== "" && document.getElementById("vf_sys") ? Number(document.getElementById("vf_sys").value) : (prev.sys ?? 120);
    const dia = document.getElementById("vf_dia")?.value !== "" && document.getElementById("vf_dia") ? Number(document.getElementById("vf_dia").value) : (prev.dia ?? 80);
    const bpPos = document.getElementById("vf_bpPos")?.value || prev.bpPosition || "Sitting";
    const spo2 = document.getElementById("vf_spo2")?.value !== "" && document.getElementById("vf_spo2") ? Number(document.getElementById("vf_spo2").value) : (prev.spo2 ?? 98);
    const rr = document.getElementById("vf_rr")?.value !== "" && document.getElementById("vf_rr") ? Number(document.getElementById("vf_rr").value) : (prev.rr ?? 16);

    p.vitalsHistory.push({
      date: shortDate,
      dateTime: dtStr,
      weight: wt,
      pulse,
      sys,
      dia,
      bpPosition: bpPos,
      temp,
      spo2,
      rr,
      sugar,
    });

    ppTrendHidden = false;
    ppTrendTab = "vitals";
    saveState();
    closeModal("vitalTrendModalBackdrop");
    renderPatientProfile();
    showToast("Vitals saved — Trends & Recent values updated!", "success");
    // Refresh Recent values modal if it happens to be open
    if (!document.getElementById("vitalsHistoryModalBackdrop").hidden) {
      openVitalsHistoryModal();
    }
  });

  document.getElementById("vaxForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const p = getPatient(profilePatientId);
    if (!p) return;
    ensurePatientArrays(p);
    p.vaccinations.push({
      id: uid("v"),
      name: document.getElementById("vxName").value.trim(),
      date: document.getElementById("vxDate").value,
      status: document.getElementById("vxStatus").value,
    });
    saveState();
    closeModal("vaxModalBackdrop");
    e.target.reset();
    renderPatientProfile();
    showToast("Vaccination dose recorded!", "success");
  });

  document.getElementById("growthForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const p = getPatient(profilePatientId);
    if (!p) return;
    ensurePatientArrays(p);
    p.growthHistory.push({
      label: document.getElementById("grLabel").value.trim(),
      height: Number(document.getElementById("grHeight").value),
    });
    saveState();
    closeModal("growthModalBackdrop");
    e.target.reset();
    renderPatientProfile();
    showToast("Growth measurement added!", "success");
  });

  // Quick Pay tabs (always switchable so doctor can add extra charges anytime)
  document.getElementById("qpTabPayBtn").addEventListener("click", () => {
    qpState.tab = "pay";
    renderQuickPayModal();
  });
  document.getElementById("qpTabTxnsBtn").addEventListener("click", () => {
    qpState.tab = "txns";
    renderQuickPayModal();
  });

  document.getElementById("qpBody").addEventListener("input", (e) => {
    if (e.target.id === "qpServiceSearchInput") {
      qpState.search = e.target.value;
      const pos = e.target.selectionStart;
      renderQuickPayModal();
      const inp = document.getElementById("qpServiceSearchInput");
      if (inp) {
        inp.focus();
        inp.setSelectionRange(pos, pos);
      }
      return;
    }
    const custId = e.target.dataset.qpCustomPrice;
    if (custId) {
      const svc = qpState.services.find((s) => s.id === custId);
      if (svc) {
        svc.price = Number(e.target.value || 0);
        const total = qpTotalAmount();
        const opted = qpSelectedServices().length;
        const barStrong = document.querySelector("#qpBody .qp-summary-bar strong");
        const cta = document.getElementById("qpGoPaymentBtn");
        if (barStrong) barStrong.textContent = formatCurrency(total);
        if (cta) cta.textContent = opted > 0 ? `Choose Payment Option (${formatCurrency(total)})` : "Choose Payment Option";
      }
      return;
    }
    if (e.target.id === "qpCashInput") {
      qpState.cashCollected = Number(e.target.value || 0);
    }
  });

  document.getElementById("addDentalProcForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const p = getPatient(profilePatientId);
    if (!p) return;
    ensurePatientArrays(p);
    const status = document.getElementById("dpStatus").value;
    const rawDate = document.getElementById("dpDate").value.trim();
    p.dentalProcedures.push({
      id: uid("dp"),
      name: document.getElementById("dpName").value.trim(),
      dateLabel: `${status === "completed" ? "Started" : "Due"} ${rawDate}`,
      status,
    });
    saveState();
    e.target.reset();
    renderDentalModalContent();
    renderDentalChart(p);
    showToast("Dental procedure added!", "success");
  });

  // Upload Document modal events
  document.getElementById("uploadModalFileInput").addEventListener("change", (e) => {
    Array.from(e.target.files || []).forEach((f) => {
      const isPdf = f.name.toLowerCase().endsWith(".pdf");
      uploadDraftFiles.push({ name: f.name, kind: isPdf ? "pdf" : "img" });
    });
    renderUploadPreview();
    e.target.value = "";
  });

  document.getElementById("upTagInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const val = e.target.value.trim();
      if (!val) return;
      const palette = ["purple", "green", "orange", "blue"];
      uploadDraftTags.push({ label: val, color: palette[uploadDraftTags.length % palette.length] });
      e.target.value = "";
      renderUploadTags();
    }
  });

  document.getElementById("upSubmitDocBtn").addEventListener("click", () => {
    const p = getPatient(profilePatientId);
    if (!p) return;
    if (!uploadDraftFiles.length) {
      showToast("Please add at least one file.", "warning");
      return;
    }
    ensurePatientArrays(p);
    const type = document.getElementById("upReportType").value;
    const dateVal = document.getElementById("upReportDate").value || todayISO();
    const formattedDate = new Date(dateVal + "T00:00:00").toLocaleDateString("en-GB");
    const catMap = {
      "Lab Report": { cat: "Lab Reports", cls: "lab", emoji: "🧪" },
      Prescription: { cat: "Prescriptions", cls: "rx", emoji: "℞" },
      Imaging: { cat: "Imaging", cls: "imaging", emoji: "🖼" },
      Consultation: { cat: "Consultations", cls: "consult", emoji: "🩺" },
      "Discharge Summary": { cat: "Discharge Summary", cls: "discharge", emoji: "📋" },
    };
    const meta = catMap[type] || catMap["Lab Report"];

    uploadDraftFiles.forEach((f) => {
      p.ehrDocs.unshift({
        id: uid("doc"),
        name: f.name,
        date: formattedDate,
        type,
        kind: f.kind,
        linkedAbha: true,
        tags: uploadDraftTags.map((t) => t.label),
      });
      p.abhaRecords.unshift({
        id: uid("abrec"),
        category: meta.cat,
        iconClass: meta.cls,
        iconEmoji: meta.emoji,
        title: f.name.replace(/\.[^.]+$/, "").replace(/_/g, " "),
        facility: activeClinic().name,
        date: dateVal,
        time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
        summary: `Uploaded ${type} · Tags: ${uploadDraftTags.map((t) => t.label).join(", ") || "None"}.`,
      });
    });

    saveState();
    closeModal("uploadDocModalBackdrop");
    renderPatientProfile();
    showToast(`${uploadDraftFiles.length} document(s) uploaded & linked to ABHA!`, "success");
  });

  // Consent Form modal submit (sends to patient's mobile app!)
  document.getElementById("consentForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const p = getPatient(profilePatientId);
    if (!p) return;
    ensurePatientArrays(p);
    const req = {
      id: uid("con"),
      recordType: document.getElementById("cnRecordType").value,
      from: document.getElementById("cnRequestFrom").value,
      to: document.getElementById("cnReportTo").value,
      expires: document.getElementById("cnExpireDate").value,
      patientName: document.getElementById("cnPatientName").value.trim(),
      status: "pending",
    };
    p.consentRequest = req;
    state.notifications.unshift({
      id: uid("n"),
      title: "Consent request sent to mobile",
      desc: `Waiting for ${p.name} to approve ${req.recordType} on the ABHA app.`,
      read: false,
    });
    saveState();
    syncChrome();
    closeModal("consentModalBackdrop");
    renderPatientProfile();
    showToast(`Consent request sent to ${p.name}'s mobile app!`, "info");
  });

  // ABHA Records Viewer sort toggle
  document.getElementById("abhaRecSortBtn").addEventListener("click", () => {
    abhaRecSort = abhaRecSort === "newest" ? "oldest" : "newest";
    renderAbhaRecordsModal();
  });

  // Counter modal buttons
  document.getElementById("ppOpenAbhaRecordsFromCountBtn").addEventListener("click", () => {
    closeModal("abhaCountModalBackdrop");
    openAbhaRecordsModal();
  });
  document.getElementById("ppOpenUploadDocModalBtn").addEventListener("click", () => {
    closeModal("abhaCountModalBackdrop");
    openUploadDocModal();
  });
  document.getElementById("ppOpenConsentModalBtn").addEventListener("click", () => {
    closeModal("abhaCountModalBackdrop");
    openConsentFormModal();
  });
  document.getElementById("ppLinkCurrentVisitBtn").addEventListener("click", () => {
    showToast("Current Patient Visit / RX is already linked to ABHA.", "info");
  });

  // Queue Board segmented tabs & View dropdown
  document.getElementById("qbTabs").addEventListener("click", (e) => {
    const tab = e.target.closest("[data-qbtab]");
    if (!tab) return;
    qbTab = tab.dataset.qbtab;
    renderQueueBoard();
  });

  document.getElementById("qbViewDropdownBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    const menu = document.getElementById("qbViewMenu");
    const willOpen = menu.hidden;
    closeAllPopovers();
    if (willOpen) {
      menu.hidden = false;
      e.currentTarget.setAttribute("aria-expanded", "true");
    }
  });

  document.getElementById("qbViewMenu").addEventListener("click", (e) => {
    const opt = e.target.closest("[data-qbmode]");
    if (!opt) return;
    qbViewMode = opt.dataset.qbmode;
    localStorage.setItem("welldone_qb_mode", qbViewMode);
    closeAllPopovers();
    renderQueueBoard();
  });

  // Sidebar collapse/expand toggle
  document.getElementById("sidebarToggleBtn").addEventListener("click", () => {
    const sb = document.getElementById("sidebar");
    const expanded = sb.classList.toggle("expanded");
    document.getElementById("sidebarToggleBtn").setAttribute("aria-expanded", String(expanded));
  });

  // Sidebar quick search -> filters patients & opens view
  document.getElementById("sidebarSearchInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      document.getElementById("patientSearchInput").value = e.target.value;
      setView("patients");
    }
  });
  document.getElementById("sidebarAddQueueBtn").addEventListener("click", openQueueModal);

  // Sidebar nav items (Rx opens the Queue Board first)
  document.querySelectorAll(".sidebar .nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.view;
      setView(target === "rx" ? "queue-board" : target);
    });
  });

  // ABHA triggers
  document.getElementById("createAbhaHeaderBtn").addEventListener("click", () => openAbhaStudio("create"));
  document.getElementById("abhaSidebarBtn").addEventListener("click", () => openAbhaStudio("create"));
  document.getElementById("openAbhaFromProfileBtn").addEventListener("click", () => {
    closeAllPopovers();
    openAbhaStudio("create");
  });

  // Popover toggles
  const setupPopover = (btnId, popId, onOpen) => {
    document.getElementById(btnId).addEventListener("click", (e) => {
      e.stopPropagation();
      const pop = document.getElementById(popId);
      const willOpen = pop.hidden;
      closeAllPopovers();
      if (willOpen) {
        if (onOpen) onOpen();
        pop.hidden = false;
        e.currentTarget.setAttribute("aria-expanded", "true");
      }
    });
  };
  setupPopover("bellBtn", "notifPopover", renderNotifPopover);
  setupPopover("clinicSwitcherBtn", "clinicPopover", renderClinicPopover);
  setupPopover("profileBtn", "profilePopover");

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".popover-anchor")) closeAllPopovers();
  });

  document.getElementById("markAllReadBtn").addEventListener("click", () => {
    state.notifications.forEach((n) => (n.read = true));
    saveState();
    syncChrome();
    renderNotifPopover();
  });

  document.getElementById("addClinicFromMenuBtn").addEventListener("click", () => {
    closeAllPopovers();
    openModal("clinicModalBackdrop");
  });
  document.getElementById("settingsAddClinicBtn").addEventListener("click", () => openModal("clinicModalBackdrop"));

  document.getElementById("quickAddPatientBtn").addEventListener("click", () => {
    closeAllPopovers();
    openModal("patientModalBackdrop");
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    if (confirm("Reset all demo data back to the default Welldone Health sample records?")) {
      localStorage.removeItem(STORAGE_KEY);
      state = createDefaultState();
      activeQueueId = state.queue[0]?.id || null;
      if (activeQueueId) loadDraftForPatient(state.queue[0].patientId);
      syncChrome();
      setView("welcome");
      showToast("Demo data restored.", "info");
    }
  });

  // Queue Board bottom-right Reset Data button (restores all 5 tokens without leaving Queue Board)
  document.getElementById("qbResetDemoBtn").addEventListener("click", () => {
    if (confirm("Reset all token patient data back to the default state?")) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("welldone_qb_mode");
      localStorage.removeItem("welldone_pp_layout");
      localStorage.removeItem("welldone_pp_managed_cards");
      state = createDefaultState();
      qbTab = "queue";
      qbViewMode = "cards";
      ppLayoutMode = "clinical";
      ppManagedCards = { dental: false, vaccination: true, growth: true };
      activeQueueId = state.queue[0]?.id || null;
      profilePatientId = state.patients[0]?.id || null;
      if (activeQueueId) loadDraftForPatient(state.queue[0].patientId);
      syncChrome();
      renderQueueBoard();
      showToast("All token patient data has been reset!", "success");
    }
  });

  // Dashboard buttons
  document.getElementById("dashAddPatientBtn").addEventListener("click", () => openModal("patientModalBackdrop"));
  document.getElementById("dashStartRxBtn").addEventListener("click", () => setView("rx"));

  // Rx Workspace buttons
  document.getElementById("rxAddQueueBtn").addEventListener("click", openQueueModal);
  document.getElementById("queueMiniAddBtn").addEventListener("click", openQueueModal);
  document.getElementById("rxEmptyAddBtn").addEventListener("click", openQueueModal);
  document.getElementById("queueSearchInput").addEventListener("input", renderQueueList);
  document.getElementById("queueStatusTabs").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-qfilter]");
    if (!chip) return;
    queueFilter = chip.dataset.qfilter;
    document.querySelectorAll("#queueStatusTabs .tab-chip").forEach((b) => b.classList.toggle("active", b === chip));
    renderQueueList();
  });

  // Vitals live BMI
  ["vitalWeight", "vitalHeight"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateBmiReadout);
  });

  // Chip inputs
  const wireTagAdder = (inputId, btnId, kind) => {
    const addFn = () => {
      const inp = document.getElementById(inputId);
      const val = inp.value.trim();
      if (!val) return;
      if (!rxDraft[kind].includes(val)) rxDraft[kind].push(val);
      inp.value = "";
      renderRxChips();
    };
    document.getElementById(btnId).addEventListener("click", addFn);
    document.getElementById(inputId).addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addFn();
      }
    });
  };
  wireTagAdder("complaintInput", "addComplaintBtn", "complaints");
  wireTagAdder("diagnosisInput", "addDiagnosisBtn", "diagnosis");
  wireTagAdder("labInput", "addLabBtn", "labs");

  // Medications table edits
  document.getElementById("addMedRowBtn").addEventListener("click", () => {
    rxDraft.meds.push({ name: "", dose: "1 Tab", freq: "1-0-1", timing: "After Food", days: 5, notes: "" });
    renderMedsTable();
  });
  document.getElementById("medsTableBody").addEventListener("input", (e) => {
    const idx = e.target.dataset.medIdx;
    const field = e.target.dataset.medField;
    if (idx !== undefined && field && rxDraft.meds[idx]) {
      rxDraft.meds[idx][field] = e.target.value;
    }
  });
  document.getElementById("medsTableBody").addEventListener("change", (e) => {
    const idx = e.target.dataset.medIdx;
    const field = e.target.dataset.medField;
    if (idx !== undefined && field && rxDraft.meds[idx]) {
      rxDraft.meds[idx][field] = e.target.value;
    }
  });

  // Rx save/print/complete
  document.getElementById("rxSaveBtn").addEventListener("click", () => saveCurrentPrescription(false));
  document.getElementById("rxPrintBtn").addEventListener("click", () => {
    const rx = saveCurrentPrescription(true);
    if (rx) openPrintPrescription(rx);
  });
  document.getElementById("rxSaveAndPrintBtn").addEventListener("click", () => {
    const rx = saveCurrentPrescription(false);
    if (rx) openPrintPrescription(rx);
  });
  document.getElementById("rxCompleteConsultBtn").addEventListener("click", () => {
    const entry = getQueueEntry(activeQueueId);
    if (!entry) return;
    saveCurrentPrescription(true);
    entry.status = "done";
    saveState();
    renderQueueList();
    showToast("Consultation marked as completed.", "success");
  });
  document.getElementById("rxCreateBillBtn").addEventListener("click", () => {
    const entry = getQueueEntry(activeQueueId);
    openInvoiceModal(entry?.patientId || null);
  });
  document.getElementById("rxClearDraftBtn").addEventListener("click", () => {
    rxDraft = {
      vitals: { bp: "", pulse: "", temp: "", spo2: "", weight: "", height: "" },
      complaints: [],
      diagnosis: [],
      labs: [],
      meds: [{ name: "", dose: "1 Tab", freq: "1-0-1", timing: "After Food", days: 5, notes: "" }],
      advice: "",
      followupDate: "",
    };
    syncDraftToInputs();
    renderRxChips();
    renderMedsTable();
    showToast("Prescription form cleared.", "info");
  });

  // Billing
  document.getElementById("newInvoiceBtn").addEventListener("click", () => openInvoiceModal());
  document.getElementById("addInvoiceLineBtn").addEventListener("click", () => addInvoiceLineRow("", 1, 200));
  document.getElementById("invDiscountInput").addEventListener("input", recalcInvoiceTotal);
  document.getElementById("billingSearchInput").addEventListener("input", renderBilling);
  document.getElementById("billingFilterTabs").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-bfilter]");
    if (!chip) return;
    billingFilter = chip.dataset.bfilter;
    document.querySelectorAll("#billingFilterTabs .tab-chip").forEach((b) => b.classList.toggle("active", b === chip));
    renderBilling();
  });
  document.getElementById("exportInvoicesCsvBtn").addEventListener("click", () => {
    const lines = [["Invoice#", "Date", "Patient", "Mode", "Status", "Total"]];
    state.invoices.forEach((inv) => {
      const p = getPatient(inv.patientId);
      lines.push([inv.id, inv.date, `"${p?.name || ""}"`, inv.mode, inv.status, invoiceTotal(inv)]);
    });
    const blob = new Blob([lines.map((l) => l.join(",")).join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `welldone-invoices-${todayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Invoices exported to CSV.", "success");
  });

  document.getElementById("invoiceForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const items = [];
    document.querySelectorAll("#invoiceItemsContainer .invoice-line").forEach((row) => {
      const desc = row.querySelector(".inv-desc").value.trim();
      const qty = Number(row.querySelector(".inv-qty").value || 1);
      const rate = Number(row.querySelector(".inv-rate").value || 0);
      if (desc) items.push({ desc, qty, rate });
    });
    if (!items.length) {
      showToast("Add at least one billing item.", "warning");
      return;
    }
    const inv = {
      id: `INV-2026-${101 + state.invoices.length}`,
      date: todayISO(),
      patientId: document.getElementById("invPatientSelect").value,
      clinicId: state.activeClinicId,
      items,
      discount: Number(document.getElementById("invDiscountInput").value || 0),
      mode: document.getElementById("invModeSelect").value,
      status: document.getElementById("invStatusSelect").value,
    };
    state.invoices.unshift(inv);
    saveState();
    closeModal("invoiceModalBackdrop");
    showToast(`Invoice ${inv.id} created!`, "success");
    if (currentView === "billing") renderBilling();
    openPrintInvoice(inv);
  });

  // Patients directory
  document.getElementById("registerPatientBtn").addEventListener("click", () => openModal("patientModalBackdrop"));
  document.getElementById("patientSearchInput").addEventListener("input", renderPatients);
  document.getElementById("patientFilterTabs").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-pfilter]");
    if (!chip) return;
    patientFilter = chip.dataset.pfilter;
    document.querySelectorAll("#patientFilterTabs .tab-chip").forEach((b) => b.classList.toggle("active", b === chip));
    renderPatients();
  });

  // Register patient form
  document.getElementById("patientForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const allergiesRaw = document.getElementById("pfAllergies").value.trim();
    const p = {
      id: uid("pat"),
      uhid: `WD-${1041 + state.patients.length + 1}`,
      name: document.getElementById("pfName").value.trim(),
      age: Number(document.getElementById("pfAge").value),
      gender: document.getElementById("pfGender").value,
      phone: document.getElementById("pfPhone").value.trim(),
      blood: document.getElementById("pfBlood").value,
      allergies: allergiesRaw ? allergiesRaw.split(",").map((s) => s.trim()).filter(Boolean) : [],
      abhaNumber: document.getElementById("pfAbha").value.trim(),
      abhaAddress: "",
      lastVisit: todayISO(),
    };
    const shouldAddToQueue = document.getElementById("pfAddToQueue").checked;
    state.patients.unshift(p);
    saveState();
    closeModal("patientModalBackdrop");
    e.target.reset();
    document.getElementById("pfAddToQueue").checked = true;
    showToast(`Registered ${p.name} (${p.uhid})`, "success");
    if (shouldAddToQueue) {
      addPatientToQueue(p.id, "New Registration");
    } else if (currentView === "patients") {
      renderPatients();
    }
  });

  // Queue modal buttons
  document.getElementById("confirmAddQueueBtn").addEventListener("click", () => {
    const patId = document.getElementById("existingQueuePatientSelect").value;
    const reason = document.getElementById("queueReasonInput").value.trim();
    closeModal("queueModalBackdrop");
    addPatientToQueue(patId, reason);
  });
  document.getElementById("switchToRegisterPatientBtn").addEventListener("click", () => {
    closeModal("queueModalBackdrop");
    openModal("patientModalBackdrop");
  });

  // Clinic form
  document.getElementById("clinicForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const cl = {
      id: uid("clinic"),
      name: document.getElementById("cfName").value.trim(),
      address: document.getElementById("cfAddress").value.trim(),
      phone: document.getElementById("cfPhone").value.trim(),
      fee: Number(document.getElementById("cfFee").value || 500),
      timings: "Mon–Sat · 9:30 AM – 7:30 PM",
    };
    state.clinics.push(cl);
    state.activeClinicId = cl.id;
    saveState();
    syncChrome();
    closeModal("clinicModalBackdrop");
    e.target.reset();
    showToast(`Switched to ${cl.name}`, "success");
    if (currentView === "settings") renderSettings();
  });

  // Settings save & backup
  document.getElementById("saveSettingsBtn").addEventListener("click", () => {
    state.doctor.name = document.getElementById("setDoctorName").value.trim() || "Dr. Waghmare";
    state.doctor.initials = (document.getElementById("setDoctorInitials").value.trim() || "DW").toUpperCase();
    state.doctor.qualifications = document.getElementById("setDoctorQual").value.trim();
    state.doctor.regNo = document.getElementById("setDoctorReg").value.trim();
    state.doctor.footerNote = document.getElementById("setFooterNote").value.trim();

    const c = activeClinic();
    c.name = document.getElementById("setClinicName").value.trim() || c.name;
    c.fee = Number(document.getElementById("setConsultFee").value || 500);
    c.address = document.getElementById("setClinicAddress").value.trim();
    c.phone = document.getElementById("setClinicPhone").value.trim();
    c.timings = document.getElementById("setClinicTimings").value.trim();

    saveState();
    syncChrome();
    renderSettings();
    showToast("Settings saved successfully!", "success");
  });

  document.getElementById("exportBackupBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `welldone-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("JSON backup downloaded.", "success");
  });

  // ABHA tabs
  document.getElementById("abhaTabs").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-abhatab]");
    if (!chip) return;
    abhaActiveTab = chip.dataset.abhatab;
    document.querySelectorAll("#abhaTabs .tab-chip").forEach((b) => b.classList.toggle("active", b === chip));
    renderAbhaTabContent();
  });

  // Print trigger
  document.getElementById("triggerPrintBtn").addEventListener("click", () => window.print());

  // Drawer close
  document.getElementById("closePatientDrawerBtn").addEventListener("click", () => {
    document.getElementById("patientDrawerBackdrop").hidden = true;
  });
  document.getElementById("patientDrawerBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "patientDrawerBackdrop") e.target.hidden = true;
  });

  // Modal close buttons & backdrops
  document.addEventListener("click", (e) => {
    const closeId = e.target.dataset.closeModal;
    if (closeId) closeModal(closeId);
    if (e.target.classList.contains("modal-backdrop")) e.target.hidden = true;
  });

  // Delegated dynamic clicks
  document.addEventListener("click", (e) => {
    const qbAbhaPatId = e.target.closest("[data-qb-abha]")?.dataset.qbAbha;
    if (qbAbhaPatId) {
      e.stopPropagation();
      openAbhaStudio("create", qbAbhaPatId);
      return;
    }

    // Open Quick Pay (if Unpaid) or ONLY Transactions History (if Paid)
    const qbTogglePayId = e.target.closest("[data-qb-toggle-pay]")?.dataset.qbTogglePay;
    if (qbTogglePayId) {
      e.stopPropagation();
      openQuickPayModal(qbTogglePayId);
      return;
    }

    const ppPayId = e.target.closest("[data-pp-toggle-pay]")?.dataset.ppTogglePay;
    if (ppPayId) {
      e.stopPropagation();
      openQuickPayModal(ppPayId);
      return;
    }

    if (e.target.closest("#qpClearSearchBtn")) {
      qpState.search = "";
      renderQuickPayModal();
      return;
    }

    if (e.target.closest("#qpAddCustomSvcBtn")) {
      const name = qpState.search.trim();
      if (name) {
        const newSvc = { id: uid("svc"), name, price: 0, custom: true };
        qpState.services.push(newSvc);
        qpState.selectedIds.push(newSvc.id);
        qpState.search = "";
        renderQuickPayModal();
        showToast(`Added custom service "${name}"`, "info");
      }
      return;
    }

    const svcToggleId = e.target.closest("[data-qp-toggle-svc]")?.dataset.qpToggleSvc;
    if (svcToggleId && !e.target.closest("[data-qp-custom-price]")) {
      const idx = qpState.selectedIds.indexOf(svcToggleId);
      if (idx >= 0) qpState.selectedIds.splice(idx, 1);
      else qpState.selectedIds.push(svcToggleId);
      renderQuickPayModal();
      return;
    }

    if (e.target.closest("#qpGoPaymentBtn")) {
      if (qpSelectedServices().length > 0) {
        qpState.cashCollected = qpTotalAmount();
        qpState.step = 2;
        renderQuickPayModal();
      }
      return;
    }

    if (e.target.closest("#qpBackToSvcBtn")) {
      qpState.step = 1;
      renderQuickPayModal();
      return;
    }

    const payMode = e.target.closest("[data-qp-paymode]")?.dataset.qpPaymode;
    if (payMode) {
      qpState.payMode = payMode;
      renderQuickPayModal();
      return;
    }

    if (e.target.closest("#qpConfirmPayBtn")) {
      const selected = qpSelectedServices();
      const amount = qpTotalAmount();
      const modeLabel = qpState.payMode === "cash" ? "Credit by Cash" : "Credit by Scanner";
      const txnNum = 429 + (state.transactions?.length || 0);
      const txn = {
        id: `TXN-0${txnNum}`,
        patientId: qpState.patientId,
        queueId: qpState.queueId,
        date: todayISO(),
        mode: modeLabel,
        amount,
        items: selected.map((s) => ({ name: s.name, price: Number(s.price || 0) })),
      };
      if (!state.transactions) state.transactions = [];
      state.transactions.unshift(txn);
      state.invoices.unshift({
        id: `INV-2026-${101 + state.invoices.length}`,
        date: todayISO(),
        patientId: qpState.patientId,
        clinicId: state.activeClinicId,
        items: selected.map((s) => ({ desc: s.name, qty: 1, rate: Number(s.price || 0) })),
        discount: 0,
        mode: modeLabel,
        status: "paid",
      });
      const entry = getQueueEntry(qpState.queueId);
      if (entry) entry.paymentStatus = "paid";
      state.notifications.unshift({
        id: uid("n"),
        title: "Payment recorded",
        desc: `#${txn.id} · ${formatCurrency(amount)} received via ${modeLabel}.`,
        read: false,
      });
      qpState.lastTxn = txn;
      qpState.step = 3;
      saveState();
      syncChrome();
      if (currentView === "queue-board") renderQueueBoard();
      if (currentView === "patient-profile") renderPatientProfile();
      if (currentView === "billing") renderBilling();
      renderQuickPayModal();
      showToast(`Payment complete — #${txn.id}`, "success");
      return;
    }

    if (e.target.closest("#qpViewReceiptBtn")) {
      if (qpState.lastTxn) openPrintTransaction(qpState.lastTxn);
      return;
    }

    if (e.target.closest("#qpDoneBtn")) {
      closeModal("quickPayModalBackdrop");
      return;
    }

    const togTxnId = e.target.closest("[data-qp-toggle-txn]")?.dataset.qpToggleTxn;
    if (togTxnId) {
      qpState.expandedTxnId = qpState.expandedTxnId === togTxnId ? null : togTxnId;
      renderQuickPayModal();
      return;
    }

    const printTxnId = e.target.closest("[data-qp-print-txn]")?.dataset.qpPrintTxn;
    if (printTxnId) {
      const t = (state.transactions || []).find((x) => x.id === printTxnId);
      if (t) openPrintTransaction(t);
      return;
    }

    const qbOpenRxId = e.target.closest("[data-qb-open-rx]")?.dataset.qbOpenRx;
    if (qbOpenRxId) {
      const entry = getQueueEntry(qbOpenRxId);
      if (entry) {
        if (entry.status === "waiting") entry.status = "in-consult";
        saveState();
        openPatientProfile(entry.patientId, entry.id);
      }
      return;
    }

    if (e.target.closest("#ppBackBtn")) {
      setView("queue-board");
      return;
    }

    if (e.target.closest("#ppManageCardsBtn")) {
      e.stopPropagation();
      const menu = document.getElementById("ppManageCardsMenu");
      const willOpen = menu.hidden;
      closeAllPopovers();
      menu.hidden = !willOpen;
      document.getElementById("ppManageCardsBtn").setAttribute("aria-expanded", String(willOpen));
      return;
    }

    if (e.target.closest("#ppCloseManageCardsBtn")) {
      closeAllPopovers();
      return;
    }

    const manageCardKey = e.target.dataset?.manageCard;
    if (manageCardKey) {
      ppManagedCards[manageCardKey] = e.target.checked;
      localStorage.setItem("welldone_pp_managed_cards", JSON.stringify(ppManagedCards));
      renderPatientProfile();
      const nameMap = { dental: "Dental Chart", vaccination: "Vaccination Chart", growth: "Growth Chart" };
      showToast(`${nameMap[manageCardKey]} ${e.target.checked ? "enabled" : "disabled"}.`, "info");
      return;
    }

    // New Case Study delegated interactions
    if (e.target.closest("#csBackBtn")) {
      setView("patient-profile");
      return;
    }
    if (e.target.closest("#csAnatomyBtn")) {
      showToast("Anatomy viewer opened (sandbox placeholder).", "info");
      return;
    }
    if (e.target.closest("#csOpenTemplatesBtn")) {
      openTemplatesDrawer();
      return;
    }
    if (e.target.closest("#csOpenEmrSettingsBtn")) {
      openEmrSettingsDrawer();
      return;
    }
    if (e.target.closest("#csOpenPreviewBtn")) {
      setView("case-preview");
      return;
    }
    const csMin = e.target.closest("[data-cs-min]")?.dataset.csMin;
    if (csMin) {
      csOpenSections.delete(csMin);
      csOpenGroupMenuKey = null;
      renderCaseStudy();
      return;
    }

    const csClearSec = e.target.closest("[data-cs-clear-sec]")?.dataset.csClearSec;
    if (csClearSec) {
      clearCsSectionData(csClearSec);
      renderCaseStudy();
      showToast("Section data cleared.", "info");
      return;
    }

    const csPvRm = e.target.closest("[data-cs-pv-rm]")?.dataset.csPvRm;
    if (csPvRm) {
      e.stopPropagation();
      const [secKey, idxOrField] = csPvRm.split(":");
      if (secKey === "vitals") {
        csDraft.vitals[idxOrField] = "";
      } else if (secKey === "summary") {
        csDraft.summary = "";
      } else if (secKey === "followup") {
        csDraft.followupDate = "";
      } else if (secKey === "medicines") {
        csDraft.meds.splice(Number(idxOrField), 1);
      } else if (secKey === "investigation") {
        csDraft.investigations.splice(Number(idxOrField), 1);
      } else if (Array.isArray(csDraft[secKey])) {
        csDraft[secKey].splice(Number(idxOrField), 1);
      }
      renderCaseStudy();
      return;
    }

    const csSecHist = e.target.closest("[data-cs-sec-history]")?.dataset.csSecHistory;
    if (csSecHist) {
      const p = getPatient(profilePatientId);
      const latest = [...state.prescriptions]
        .filter((r) => r.patientId === p?.id)
        .sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
      if (!latest) {
        showToast("No past visit history found for this patient.", "warning");
        return;
      }
      if (csSecHist === "medicines") {
        csDraft.meds = JSON.parse(JSON.stringify(latest.meds || []));
      } else if (csSecHist === "diagnostics") {
        csDraft.diagnostics = [...(latest.labs || [])];
      } else if (csSecHist === "advice") {
        csDraft.advice = Array.isArray(latest.advice) ? [...latest.advice] : latest.advice ? [String(latest.advice)] : [];
      } else if (csSecHist === "complaints") {
        csDraft.complaints = [...(latest.complaints || [])];
      } else if (csSecHist === "diagnosis") {
        csDraft.diagnosis = [...(latest.diagnosis || [])];
      } else {
        showToast("No previous entries for this section.", "info");
        return;
      }
      renderCaseStudy();
      showToast(`Loaded ${csSecHist} from ${formatDate(latest.date)}.`, "success");
      return;
    }

    const csCreateGrp = e.target.closest("[data-cs-create-group]")?.dataset.csCreateGroup;
    if (csCreateGrp) {
      const items = getSectionItemsForGroup(csCreateGrp);
      if (!items.length) {
        showToast("Add at least one item before creating a group.", "warning");
        return;
      }
      const name = prompt(`Save current ${csCreateGrp} as a Group (e.g., "Round 2 Set" or "xyz"):`);
      if (!name || !name.trim()) return;
      if (!state.csGroups) state.csGroups = {};
      if (!state.csGroups[csCreateGrp]) state.csGroups[csCreateGrp] = [];
      state.csGroups[csCreateGrp].unshift({
        id: uid("grp"),
        name: name.trim(),
        items,
      });
      saveState();
      renderCaseStudy();
      showToast(`Group "${name.trim()}" saved!`, "success");
      return;
    }

    const csGrpTog = e.target.closest("[data-cs-group-toggle]")?.dataset.csGroupToggle;
    if (csGrpTog) {
      csOpenGroupMenuKey = csOpenGroupMenuKey === csGrpTog ? null : csGrpTog;
      renderCaseStudy();
      return;
    }

    const csGrpApply = e.target.closest("[data-cs-group-apply]")?.dataset.csGroupApply;
    if (csGrpApply) {
      const [secKey, gId] = csGrpApply.split(":");
      const grp = (state.csGroups?.[secKey] || []).find((g) => g.id === gId);
      if (grp) {
        applyGroupToSection(secKey, grp.items);
        csOpenGroupMenuKey = null;
        renderCaseStudy();
        showToast(`Loaded group "${grp.name}"!`, "success");
      }
      return;
    }

    const csGrpDel = e.target.closest("[data-cs-group-del]")?.dataset.csGroupDel;
    if (csGrpDel) {
      const [secKey, gId] = csGrpDel.split(":");
      state.csGroups[secKey] = (state.csGroups?.[secKey] || []).filter((g) => g.id !== gId);
      saveState();
      renderCaseStudy();
      showToast("Group deleted.", "info");
      return;
    }

    const csTog = e.target.closest("[data-cs-toggle]")?.dataset.csToggle;
    if (csTog) {
      if (e.target.closest(".cs-sec-tools")) return;
      if (csOpenSections.has(csTog)) csOpenSections.delete(csTog);
      else csOpenSections.add(csTog);
      csOpenGroupMenuKey = null;
      renderCaseStudy();
      return;
    }

    // Close Select Group menu if clicking outside it
    if (csOpenGroupMenuKey && !e.target.closest(".cs-group-anchor")) {
      csOpenGroupMenuKey = null;
      renderCaseStudy();
    }
    const csAddField = e.target.closest("[data-cs-add]")?.dataset.csAdd;
    if (csAddField) {
      const inp = document.getElementById(`csInp_${csAddField}`);
      const val = inp?.value.trim();
      if (val && !csDraft[csAddField].includes(val)) {
        csDraft[csAddField].push(val);
        renderCaseStudy();
      }
      return;
    }
    const csSug = e.target.closest("[data-cs-sug]")?.dataset.csSug;
    if (csSug) {
      const idx = csSug.indexOf(":");
      const field = csSug.slice(0, idx);
      const val = csSug.slice(idx + 1);
      if (!csDraft[field].includes(val)) {
        csDraft[field].push(val);
        renderCaseStudy();
      }
      return;
    }
    const csRm = e.target.closest("[data-cs-rm]")?.dataset.csRm;
    if (csRm) {
      const [field, idx] = csRm.split(":");
      csDraft[field].splice(Number(idx), 1);
      renderCaseStudy();
      return;
    }
    if (e.target.closest("#csAutoSummaryBtn")) {
      csDraft.summary = [csDraft.complaints.length && `Complaints: ${csDraft.complaints.join(", ")}`, csDraft.diagnosis.length && `Dx: ${csDraft.diagnosis.join(", ")}`].filter(Boolean).join(" · ") || "General OPD Consultation";
      renderCaseStudy();
      return;
    }
    if (e.target.closest("#csAddMedBtn")) {
      csDraft.meds.push({ name: "", freq: "1-0-1", timing: "After Food", days: 5, notes: "" });
      renderCaseStudy();
      return;
    }
    const rmCsMed = e.target.closest("[data-cs-rmmed]")?.dataset.csRmmed;
    if (rmCsMed !== undefined) {
      csDraft.meds.splice(Number(rmCsMed), 1);
      renderCaseStudy();
      return;
    }
    if (e.target.closest("#csAddInvBtn")) {
      const name = document.getElementById("csInvName").value.trim();
      if (!name) return;
      csDraft.investigations.push({
        name,
        result: document.getElementById("csInvRes").value.trim() || "—",
        unit: document.getElementById("csInvUnit").value.trim(),
        ref: document.getElementById("csInvRef").value.trim() || "—",
      });
      renderCaseStudy();
      return;
    }
    const rmCsInv = e.target.closest("[data-cs-rminv]")?.dataset.csRminv;
    if (rmCsInv !== undefined) {
      csDraft.investigations.splice(Number(rmCsInv), 1);
      renderCaseStudy();
      return;
    }
    const fupDays = e.target.closest("[data-cs-fupdays]")?.dataset.csFupdays;
    if (fupDays) {
      const d = new Date();
      d.setDate(d.getDate() + Number(fupDays));
      csDraft.followupDate = d.toISOString().slice(0, 10);
      renderCaseStudy();
      return;
    }
    // Calendar date thread click -> show ONLY that date's records & auto-hide previous date
    const selectDate = e.target.closest("[data-cs-select-date]")?.dataset.csSelectDate;
    if (selectDate) {
      csSelectedVisitId = csSelectedVisitId === selectDate ? null : selectDate;
      renderCaseStudy();
      if (csSelectedVisitId) {
        const listEl = document.getElementById("csPastVisitsList");
        if (listEl) listEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      return;
    }

    if (e.target.closest("#csThreadMoreBtn")) {
      csShowAllVisits = !csShowAllVisits;
      renderCaseStudy();
      return;
    }

    const copyVisitId = e.target.closest("[data-cs-copy-visit]")?.dataset.csCopyVisit;
    if (copyVisitId) {
      const old = state.prescriptions.find((r) => r.id === copyVisitId);
      if (old) {
        applyVisitToCsDraft(old);
        renderCaseStudy();
        const cardEl = document.getElementById("view-case-study");
        if (cardEl) cardEl.scrollTo({ top: 0, behavior: "smooth" });
        showToast(`Copied visit (${formatDate(old.date)}) — all filled sections opened!`, "success");
      }
      return;
    }
    const copySecRef = e.target.closest("[data-cs-copy-sec]")?.dataset.csCopySec;
    if (copySecRef) {
      const [sec, rxId] = copySecRef.split(":");
      const old = state.prescriptions.find((r) => r.id === rxId);
      if (old && csDraft) {
        if (sec === "vitals" && old.vitals) {
          const bpParts = String(old.vitals.bp || "").split("/");
          csDraft.vitals = {
            ...csDraft.vitals,
            weight: old.vitals.weight ?? csDraft.vitals.weight,
            height: old.vitals.height ?? csDraft.vitals.height,
            temp: old.vitals.temp ?? csDraft.vitals.temp,
            pulse: old.vitals.pulse ?? csDraft.vitals.pulse,
            spo2: old.vitals.spo2 ?? csDraft.vitals.spo2,
            sys: bpParts[0]?.trim() || csDraft.vitals.sys,
            dia: bpParts[1]?.trim() || csDraft.vitals.dia,
          };
          csOpenSections.add("vitals");
          showToast("Vitals copied & opened!", "success");
        } else if (sec === "cdx") {
          csDraft.complaints = [...(old.complaints || [])];
          csDraft.diagnosis = [...(old.diagnosis || [])];
          if (old.complaints?.length) csOpenSections.add("complaints");
          if (old.diagnosis?.length) csOpenSections.add("diagnosis");
          showToast("Complaints & Diagnosis copied & opened!", "success");
        } else if (sec === "labs") {
          csDraft.diagnostics = [...(old.labs || [])];
          csOpenSections.add("diagnostics");
          showToast("Diagnostic Tests copied & opened!", "success");
        } else if (sec === "advice") {
          csDraft.advice = Array.isArray(old.advice) ? [...old.advice] : old.advice ? [String(old.advice)] : [];
          csOpenSections.add("advice");
          showToast("Advice copied & opened!", "success");
        }
        renderCaseStudy();
        const cardEl = document.getElementById("view-case-study");
        if (cardEl) cardEl.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }
    const copyMedsId = e.target.closest("[data-cs-copymeds]")?.dataset.csCopymeds;
    if (copyMedsId) {
      const old = state.prescriptions.find((r) => r.id === copyMedsId);
      if (old) {
        csDraft.meds = JSON.parse(JSON.stringify(old.meds || []));
        csOpenSections.add("medicines");
        renderCaseStudy();
        const cardEl = document.getElementById("view-case-study");
        if (cardEl) cardEl.scrollTo({ top: 0, behavior: "smooth" });
        showToast("Medicines copied & opened!", "success");
      }
      return;
    }
    const tplSelId = e.target.closest("[data-tpl-select]")?.dataset.tplSelect;
    if (tplSelId) {
      const t = state.csTemplates.find((x) => x.id === tplSelId);
      if (t) {
        csDraft.complaints = [...(t.complaints || [])];
        csDraft.diagnosis = [...(t.diagnosis || [])];
        csDraft.meds = JSON.parse(JSON.stringify(t.meds || []));
        csDraft.diagnostics = [...(t.diagnostics || [])];
        csDraft.advice = [...(t.advice || [])];
        expandPopulatedCsSections();
        document.getElementById("templatesDrawerBackdrop").hidden = true;
        renderCaseStudy();
        showToast(`Applied template "${t.title}" — sections opened!`, "success");
      }
      return;
    }
    const tplDelId = e.target.closest("[data-tpl-del]")?.dataset.tplDel;
    if (tplDelId) {
      state.csTemplates = state.csTemplates.filter((x) => x.id !== tplDelId);
      saveState();
      renderTemplatesDrawer();
      showToast("Template deleted.", "info");
      return;
    }
    const refDocId = e.target.closest("[data-select-refdoc]")?.dataset.selectRefdoc;
    if (refDocId) {
      csSelectedRefDocId = refDocId;
      renderCasePreview();
      return;
    }

    if (e.target.closest("#ppOpenDentalModalBtn")) {
      renderDentalModalContent();
      openModal("dentalModalBackdrop");
      return;
    }

    const togDpId = e.target.closest("[data-toggle-dental-proc]")?.dataset.toggleDentalProc;
    if (togDpId) {
      const p = getPatient(profilePatientId);
      const proc = p?.dentalProcedures?.find((x) => x.id === togDpId);
      if (proc) {
        proc.status = proc.status === "completed" ? "upcoming" : "completed";
        saveState();
        renderDentalModalContent();
        renderDentalChart(p);
      }
      return;
    }

    const toothBtn = e.target.closest("[data-tooth-num]");
    if (toothBtn) {
      const p = getPatient(profilePatientId);
      if (p) {
        ensurePatientArrays(p);
        const num = toothBtn.dataset.toothNum;
        const cycle = ["healthy", "caries", "filled", "crown", "missing"];
        const curr = p.dentalMap[num] || "healthy";
        const next = cycle[(cycle.indexOf(curr) + 1) % cycle.length];
        if (next === "healthy") delete p.dentalMap[num];
        else p.dentalMap[num] = next;
        saveState();
        renderDentalModalContent();
      }
      return;
    }

    if (e.target.closest("#ppResetDentalBtn")) {
      const p = getPatient(profilePatientId);
      if (p) {
        p.dentalMap = {};
        saveState();
        renderDentalModalContent();
        showToast("Dental teeth reset.", "info");
      }
      return;
    }

    if (e.target.closest("#ppAdjustBtn")) {
      e.stopPropagation();
      const menu = document.getElementById("ppAdjustMenu");
      const willOpen = menu.hidden;
      closeAllPopovers();
      menu.hidden = !willOpen;
      document.getElementById("ppAdjustBtn").setAttribute("aria-expanded", String(willOpen));
      return;
    }

    if (e.target.closest("#ppToggleEmptyDemoBtn")) {
      const p = getPatient(profilePatientId);
      if (p) {
        ensurePatientArrays(p);
        if (p.vitalsHistory.length) {
          p.vitalsHistory = [];
          p.cbcHistory = [];
          p.vaccinations = [];
          p.growthHistory = [];
          p.dentalProcedures = [];
          p.dentalMap = {};
          p.ehrDocs = [];
          showToast("Switched to empty state preview.", "info");
        } else {
          p.vitalsHistory = [
            { date: "12 Jan", dateTime: "2026-01-12  09:30", weight: 65, pulse: 88, sys: 130, dia: 80, bpPosition: "Sitting", temp: 98.8, spo2: 97, rr: 17, sugar: 98 },
            { date: "15 Feb", dateTime: "2026-02-15  10:15", weight: 65.5, pulse: 78, sys: 122, dia: 76, bpPosition: "Sitting", temp: 98.4, spo2: 98, rr: 16, sugar: 95 },
            { date: "20 Mar", dateTime: "2026-03-20  11:00", weight: 66, pulse: 74, sys: 118, dia: 74, bpPosition: "Sitting", temp: 98.4, spo2: 99, rr: 16, sugar: 92 },
            { date: "20 Apr", dateTime: "2026-04-20  09:45", weight: 66, pulse: 72, sys: 120, dia: 76, bpPosition: "Sitting", temp: 98.4, spo2: 98, rr: 16, sugar: 96 },
          ];
          p.cbcHistory = [
            { date: "12 Jan", hb: 13.2, wbc: 6.5, plt: 245 },
            { date: "20 Apr", hb: 14.0, wbc: 6.0, plt: 260 },
          ];
          p.vaccinations = [
            { id: uid("v"), name: "Influenza (annual)", date: "2025-11-05", status: "completed" },
            { id: uid("v"), name: "Tdap Booster", date: "2026-11-05", status: "upcoming" },
          ];
          p.growthHistory = [
            { label: "Jan", height: 162 },
            { label: "Mar", height: 168 },
            { label: "Apr", height: 174 },
          ];
          p.dentalProcedures = [
            { id: uid("dp"), name: "Root canal Therapy - Tooth 16", dateLabel: "Started 12 Apr 2026", status: "completed" },
            { id: uid("dp"), name: "Braces Adjustment - Visit 3 of 12", dateLabel: "Due 18 May 2026", status: "upcoming" },
          ];
          p.dentalMap = { 16: "crown", 24: "filled" };
          p.ehrDocs = [{ id: uid("doc"), name: "Prescription_Scan.jpg", date: "25/04/2026", type: "RX", kind: "img" }];
          showToast("Sample patient records loaded!", "success");
        }
        saveState();
        renderPatientProfile();
      }
      return;
    }

    if (e.target.closest("#ppEditNameBtn")) {
      const p = getPatient(profilePatientId);
      if (p) {
        const nextName = prompt("Update patient name:", p.name);
        if (nextName && nextName.trim()) {
          p.name = nextName.trim();
          saveState();
          renderPatientProfile();
          showToast("Patient name updated.", "success");
        }
      }
      return;
    }

    const exportDoc = e.target.closest("[data-pp-export-doc]")?.dataset.ppExportDoc;
    if (exportDoc) {
      showToast(`Exported ${exportDoc}`, "success");
      return;
    }

    if (e.target.closest("#vhAddFirstVitalBtn")) {
      closeModal("vitalsHistoryModalBackdrop");
      openVitalsEntryModal();
      return;
    }

    if (e.target.closest("#ppOpenCountModalBtn")) {
      openAbhaCountModal();
      return;
    }

    if (e.target.closest("#ppCloseAdjustBtn")) {
      closeAllPopovers();
      return;
    }

    const layoutChoice = e.target.closest("[data-select-layout]")?.dataset.selectLayout;
    if (layoutChoice) {
      ppLayoutMode = layoutChoice;
      localStorage.setItem("welldone_pp_layout", ppLayoutMode);
      closeAllPopovers();
      renderPatientProfile();
      showToast(`Layout switched to ${layoutChoice.charAt(0).toUpperCase() + layoutChoice.slice(1)}`, "info");
      return;
    }

    if (e.target.closest("#ppAddDocBtn")) {
      openUploadDocModal();
      return;
    }

    if (e.target.closest("#upPickMoreFilesBtn")) {
      document.getElementById("uploadModalFileInput").click();
      return;
    }

    const delUpFile = e.target.closest("[data-del-upfile]")?.dataset.delUpfile;
    if (delUpFile !== undefined) {
      uploadDraftFiles.splice(Number(delUpFile), 1);
      renderUploadPreview();
      return;
    }

    const delUpTag = e.target.closest("[data-del-uptag]")?.dataset.delUptag;
    if (delUpTag !== undefined) {
      uploadDraftTags.splice(Number(delUpTag), 1);
      renderUploadTags();
      return;
    }

    if (e.target.closest("#ppSimulateApproveConsentBtn")) {
      const p = getPatient(profilePatientId);
      if (p) {
        ensurePatientArrays(p);
        p.consentRequest = { ...p.consentRequest, status: "granted" };
        // Pull realistic ABHA medical records if not already populated
        const existingIds = new Set(p.abhaRecords.map((r) => r.id));
        SAMPLE_ABHA_RECORDS.forEach((rec) => {
          if (!existingIds.has(rec.id)) p.abhaRecords.push({ ...rec });
        });
        state.notifications.unshift({
          id: uid("n"),
          title: "ABHA consent granted!",
          desc: `${p.name} approved medical records sharing. ${p.abhaRecords.length} records pulled.`,
          read: false,
        });
        saveState();
        syncChrome();
        renderPatientProfile();
        showToast("Consent granted on mobile — ABHA records synced!", "success");
        openAbhaRecordsModal();
      }
      return;
    }

    if (e.target.closest("#ppDenyConsentBtn")) {
      const p = getPatient(profilePatientId);
      if (p) {
        p.consentRequest = null;
        saveState();
        renderPatientProfile();
        showToast("Consent request cancelled.", "warning");
      }
      return;
    }

    if (e.target.closest("#ppOpenAbhaRecordsBtn")) {
      openAbhaRecordsModal();
      return;
    }

    if (e.target.closest("#abhaRecTriggerConsentBtn")) {
      closeModal("abhaRecordsModalBackdrop");
      openConsentFormModal();
      return;
    }

    const recCat = e.target.closest("[data-rec-cat]")?.dataset.recCat;
    if (recCat) {
      abhaRecCategory = recCat;
      renderAbhaRecordsModal();
      return;
    }

    const previewAbRecId = e.target.closest("[data-preview-abrec]")?.dataset.previewAbrec;
    if (previewAbRecId) {
      const p = getPatient(profilePatientId);
      const rec = p?.abhaRecords?.find((r) => r.id === previewAbRecId);
      if (rec) {
        document.getElementById("printModalTitle").textContent = rec.title;
        document.getElementById("printPreviewArea").innerHTML = `
          <div class="doc-sheet">
            <div class="doc-header">
              <div>
                <h2 class="doc-clinic-title">${escapeHtml(rec.title)}</h2>
                <div class="doc-meta-line">${escapeHtml(rec.facility)} · ${formatDate(rec.date)} · ${escapeHtml(rec.time || "")}</div>
              </div>
              <span class="badge success">ABDM Verified</span>
            </div>
            <div class="doc-patient-bar">
              <div><strong>Patient:</strong> ${escapeHtml(p.name)}</div>
              <div><strong>ABHA:</strong> ${escapeHtml(p.abhaAddress || p.abhaNumber)}</div>
              <div><strong>Category:</strong> ${escapeHtml(rec.category)}</div>
            </div>
            <p style="font-size:14px;line-height:1.6;color:var(--text-body);">${escapeHtml(rec.summary)}</p>
          </div>
        `;
        openModal("printModalBackdrop");
      }
      return;
    }

    if (e.target.closest("#ppRequestAbdmBtn")) {
      openConsentFormModal();
      return;
    }

    if (e.target.closest("#ppToggleHistoryMoreBtn")) {
      ppHistoryExpanded = !ppHistoryExpanded;
      renderPatientProfile();
      return;
    }

    if (e.target.closest("#ppOpenVaxBtn")) {
      document.getElementById("vxDate").value = todayISO();
      openModal("vaxModalBackdrop");
      return;
    }

    if (e.target.closest("#ppOpenGrowthBtn")) {
      openModal("growthModalBackdrop");
      return;
    }

    const goView = e.target.closest("[data-go-view]")?.dataset.goView;
    if (goView) setView(goView);

    const action = e.target.closest("[data-action]")?.dataset.action;
    if (action === "new-queue") openQueueModal();
    if (action === "open-rx") setView("rx");
    if (action === "new-invoice") openInvoiceModal();
    if (action === "open-abha") openAbhaStudio("create");

    const clinicId = e.target.closest("[data-select-clinic]")?.dataset.selectClinic;
    if (clinicId) {
      state.activeClinicId = clinicId;
      saveState();
      syncChrome();
      closeAllPopovers();
      if (currentView === "settings") renderSettings();
      if (currentView === "dashboard") renderDashboard();
      if (currentView === "rx") renderRxWorkspace();
      showToast(`Switched to ${activeClinic().name}`, "info");
    }

    const readNotifId = e.target.closest("[data-read-notif]")?.dataset.readNotif;
    if (readNotifId) {
      const n = state.notifications.find((x) => x.id === readNotifId);
      if (n) n.read = true;
      saveState();
      syncChrome();
      renderNotifPopover();
    }

    const qId = e.target.closest("[data-select-queue]")?.dataset.selectQueue;
    if (qId) {
      activeQueueId = qId;
      const entry = getQueueEntry(qId);
      if (entry) {
        if (entry.status === "waiting") entry.status = "in-consult";
        loadDraftForPatient(entry.patientId);
        saveState();
      }
      renderRxWorkspace();
    }

    const openQId = e.target.closest("[data-open-queue]")?.dataset.openQueue;
    if (openQId) {
      activeQueueId = openQId;
      const entry = getQueueEntry(openQId);
      if (entry) loadDraftForPatient(entry.patientId);
      setView("rx");
    }

    const tplId = e.target.closest("[data-apply-template]")?.dataset.applyTemplate;
    if (tplId) {
      const tpl = RX_TEMPLATES.find((t) => t.id === tplId);
      if (tpl) {
        rxDraft.complaints = [...tpl.complaints];
        rxDraft.diagnosis = [...tpl.diagnosis];
        rxDraft.labs = [...tpl.labs];
        rxDraft.meds = JSON.parse(JSON.stringify(tpl.meds));
        rxDraft.advice = tpl.advice;
        syncDraftToInputs();
        renderRxChips();
        renderMedsTable();
        showToast(`Applied "${tpl.label}" template`, "info");
      }
    }

    const sc = e.target.closest("[data-suggest-complaint]")?.dataset.suggestComplaint;
    if (sc && !rxDraft.complaints.includes(sc)) {
      rxDraft.complaints.push(sc);
      renderRxChips();
    }
    const sd = e.target.closest("[data-suggest-diagnosis]")?.dataset.suggestDiagnosis;
    if (sd && !rxDraft.diagnosis.includes(sd)) {
      rxDraft.diagnosis.push(sd);
      renderRxChips();
    }
    const sl = e.target.closest("[data-suggest-lab]")?.dataset.suggestLab;
    if (sl && !rxDraft.labs.includes(sl)) {
      rxDraft.labs.push(sl);
      renderRxChips();
    }

    const rmTag = e.target.closest("[data-remove-tag]")?.dataset.removeTag;
    if (rmTag) {
      const [kind, idxStr] = rmTag.split(":");
      rxDraft[kind].splice(Number(idxStr), 1);
      renderRxChips();
    }

    const rmMed = e.target.closest("[data-remove-med]")?.dataset.removeMed;
    if (rmMed !== undefined) {
      rxDraft.meds.splice(Number(rmMed), 1);
      renderMedsTable();
    }

    const loadRxId = e.target.closest("[data-load-rx]")?.dataset.loadRx;
    if (loadRxId) {
      const old = state.prescriptions.find((r) => r.id === loadRxId);
      if (old) {
        rxDraft = JSON.parse(
          JSON.stringify({
            vitals: old.vitals || {},
            complaints: old.complaints || [],
            diagnosis: old.diagnosis || [],
            labs: old.labs || [],
            meds: old.meds || [],
            advice: old.advice || "",
            followupDate: "",
          })
        );
        syncDraftToInputs();
        renderRxChips();
        renderMedsTable();
        showToast("Past prescription duplicated into editor.", "info");
      }
    }

    const printRxId = e.target.closest("[data-print-rx]")?.dataset.printRx;
    if (printRxId) {
      const rx = state.prescriptions.find((r) => r.id === printRxId);
      if (rx) openPrintPrescription(rx);
    }

    const markPaidId = e.target.closest("[data-mark-paid]")?.dataset.markPaid;
    if (markPaidId) {
      const inv = state.invoices.find((i) => i.id === markPaidId);
      if (inv) {
        inv.status = "paid";
        saveState();
        renderBilling();
        showToast(`${inv.id} marked as Paid.`, "success");
      }
    }

    const printInvId = e.target.closest("[data-print-inv]")?.dataset.printInv;
    if (printInvId) {
      const inv = state.invoices.find((i) => i.id === printInvId);
      if (inv) openPrintInvoice(inv);
    }

    const viewPatId = e.target.closest("[data-view-patient]")?.dataset.viewPatient;
    if (viewPatId) openPatientProfile(viewPatId);

    const queuePatId = e.target.closest("[data-queue-patient]")?.dataset.queuePatient;
    if (queuePatId) {
      document.getElementById("patientDrawerBackdrop").hidden = true;
      addPatientToQueue(queuePatId, "Walk-in Consultation");
    }

    const linkAbhaPatId = e.target.closest("[data-link-abha-patient]")?.dataset.linkAbhaPatient;
    if (linkAbhaPatId) {
      document.getElementById("patientDrawerBackdrop").hidden = true;
      openAbhaStudio("create", linkAbhaPatId);
    }

    const viewAbhaCardId = e.target.closest("[data-view-abha-card]")?.dataset.viewAbhaCard;
    if (viewAbhaCardId) openAbhaStudio("create", viewAbhaCardId);

    const billPatId = e.target.closest("[data-bill-patient]")?.dataset.billPatient;
    if (billPatId) {
      document.getElementById("patientDrawerBackdrop").hidden = true;
      openInvoiceModal(billPatId);
    }
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllPopovers();
      document.querySelectorAll(".modal-backdrop, .drawer-backdrop").forEach((m) => (m.hidden = true));
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      const sb = document.getElementById("sidebar");
      if (!sb.classList.contains("expanded")) sb.classList.add("expanded");
      document.getElementById("sidebarSearchInput").focus();
    }
  });
}

/* ==================== BOOTSTRAP ==================== */
if (activeQueueId) {
  const firstEntry = getQueueEntry(activeQueueId);
  if (firstEntry) loadDraftForPatient(firstEntry.patientId);
}
syncChrome();
initEvents();
setView("welcome");
