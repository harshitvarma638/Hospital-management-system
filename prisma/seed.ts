import {
  PrismaClient,
  DepartmentType,
  Gender,
  AppointmentStatus,
  BillStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...\n");

  // ─── DEPARTMENTS ─────────────────────────────────────────────────────────────
  await Promise.all([
    prisma.department.upsert({ where: { id: "dept-01" }, update: {}, create: { id: "dept-01", name: "Cardiology",       type: DepartmentType.CARDIOLOGY,   description: "Heart and cardiovascular diseases" } }),
    prisma.department.upsert({ where: { id: "dept-02" }, update: {}, create: { id: "dept-02", name: "Neurology",        type: DepartmentType.NEUROLOGY,    description: "Brain, spine and nervous system disorders" } }),
    prisma.department.upsert({ where: { id: "dept-03" }, update: {}, create: { id: "dept-03", name: "Orthopedics",      type: DepartmentType.ORTHOPEDICS,  description: "Bone, joint and musculoskeletal care" } }),
    prisma.department.upsert({ where: { id: "dept-04" }, update: {}, create: { id: "dept-04", name: "Pediatrics",       type: DepartmentType.PEDIATRICS,   description: "Child health and development" } }),
    prisma.department.upsert({ where: { id: "dept-05" }, update: {}, create: { id: "dept-05", name: "General Medicine", type: DepartmentType.GENERAL,      description: "Primary and general medical care" } }),
    prisma.department.upsert({ where: { id: "dept-06" }, update: {}, create: { id: "dept-06", name: "Emergency",        type: DepartmentType.EMERGENCY,    description: "Emergency and critical care unit" } }),
    prisma.department.upsert({ where: { id: "dept-07" }, update: {}, create: { id: "dept-07", name: "Surgery",          type: DepartmentType.SURGERY,      description: "Surgical procedures and operative care" } }),
    prisma.department.upsert({ where: { id: "dept-08" }, update: {}, create: { id: "dept-08", name: "Radiology",        type: DepartmentType.RADIOLOGY,    description: "Medical imaging and diagnostics" } }),
    prisma.department.upsert({ where: { id: "dept-09" }, update: {}, create: { id: "dept-09", name: "Laboratory",       type: DepartmentType.LABORATORY,   description: "Pathology and clinical lab testing" } }),
    prisma.department.upsert({ where: { id: "dept-10" }, update: {}, create: { id: "dept-10", name: "Pharmacy",         type: DepartmentType.PHARMACY,     description: "Medication dispensing and counselling" } }),
  ]);
  console.log("✅ 10 departments created");

  // ─── USERS — Admin & Receptionist ────────────────────────────────────────────
  const adminHash = await bcrypt.hash("Admin@123", 10);
  const recHash   = await bcrypt.hash("Reception@123", 10);
  const docHash   = await bcrypt.hash("Doctor@123", 10);
  const patHash   = await bcrypt.hash("Patient@123", 10);

  await prisma.user.upsert({
    where: { email: "admin@medicare.com" },
    update: {},
    create: { id: "u-admin", name: "Admin User", email: "admin@medicare.com", password: adminHash, role: "ADMIN" },
  });
  await prisma.user.upsert({
    where: { email: "reception@medicare.com" },
    update: {},
    create: { id: "u-rec", name: "Emily Clark", email: "reception@medicare.com", password: recHash, role: "RECEPTIONIST" },
  });
  console.log("✅ Admin and receptionist created");

  // ─── DOCTORS ─────────────────────────────────────────────────────────────────
  const doctorSeeds = [
    { uid: "u-doc1", did: "doc-001", name: "Dr. Sarah Johnson",  email: "sarah.johnson@medicare.com",  empId: "DOC00001", dept: "dept-01", spec: "Cardiologist",       phone: "+1 (555) 100-2001", qual: "MBBS, MD (Cardiology), DM",         exp: 12, fee: 250 },
    { uid: "u-doc2", did: "doc-002", name: "Dr. Michael Chen",   email: "michael.chen@medicare.com",   empId: "DOC00002", dept: "dept-02", spec: "Neurologist",         phone: "+1 (555) 100-2002", qual: "MBBS, MD (Neurology), DM",          exp:  9, fee: 300 },
    { uid: "u-doc3", did: "doc-003", name: "Dr. Priya Patel",    email: "priya.patel@medicare.com",    empId: "DOC00003", dept: "dept-03", spec: "Orthopedic Surgeon",  phone: "+1 (555) 100-2003", qual: "MBBS, MS (Orthopedics)",            exp:  7, fee: 220 },
    { uid: "u-doc4", did: "doc-004", name: "Dr. James Wilson",   email: "james.wilson@medicare.com",   empId: "DOC00004", dept: "dept-04", spec: "Pediatrician",        phone: "+1 (555) 100-2004", qual: "MBBS, DCH, MD (Pediatrics)",        exp: 15, fee: 180 },
    { uid: "u-doc5", did: "doc-005", name: "Dr. Aisha Rahman",   email: "aisha.rahman@medicare.com",   empId: "DOC00005", dept: "dept-05", spec: "General Physician",   phone: "+1 (555) 100-2005", qual: "MBBS, MD (Internal Medicine)",      exp:  6, fee: 150 },
    { uid: "u-doc6", did: "doc-006", name: "Dr. Carlos Rivera",  email: "carlos.rivera@medicare.com",  empId: "DOC00006", dept: "dept-07", spec: "General Surgeon",     phone: "+1 (555) 100-2006", qual: "MBBS, MS (Surgery), FRCS",          exp: 11, fee: 350 },
    { uid: "u-doc7", did: "doc-007", name: "Dr. Linda Park",     email: "linda.park@medicare.com",     empId: "DOC00007", dept: "dept-08", spec: "Radiologist",         phone: "+1 (555) 100-2007", qual: "MBBS, MD (Radiology)",              exp:  8, fee: 200 },
    { uid: "u-doc8", did: "doc-008", name: "Dr. Samuel Osei",    email: "samuel.osei@medicare.com",    empId: "DOC00008", dept: "dept-06", spec: "Emergency Physician", phone: "+1 (555) 100-2008", qual: "MBBS, MD (Emergency Medicine)",     exp:  5, fee: 280 },
  ];

  for (const d of doctorSeeds) {
    await prisma.user.upsert({
      where: { email: d.email },
      update: {},
      create: { id: d.uid, name: d.name, email: d.email, password: docHash, role: "DOCTOR" },
    });
    await prisma.doctor.upsert({
      where: { userId: d.uid },
      update: {},
      create: { id: d.did, userId: d.uid, employeeId: d.empId, departmentId: d.dept, specialization: d.spec, phone: d.phone, qualification: d.qual, experience: d.exp, consultationFee: d.fee, isAvailable: true },
    });
  }
  console.log(`✅ ${doctorSeeds.length} doctors created`);

  // ─── DOCTOR SCHEDULES (Mon–Fri, Sat half-day for selected) ───────────────────
  for (const d of doctorSeeds) {
    for (const day of [1, 2, 3, 4, 5]) {
      await prisma.doctorSchedule.upsert({
        where: { doctorId_dayOfWeek: { doctorId: d.did, dayOfWeek: day } },
        update: {},
        create: { doctorId: d.did, dayOfWeek: day, startTime: "09:00", endTime: "17:00", slotDuration: 30 },
      });
    }
    if (d.did === "doc-001" || d.did === "doc-002") {
      await prisma.doctorSchedule.upsert({
        where: { doctorId_dayOfWeek: { doctorId: d.did, dayOfWeek: 6 } },
        update: {},
        create: { doctorId: d.did, dayOfWeek: 6, startTime: "09:00", endTime: "13:00", slotDuration: 30 },
      });
    }
  }
  console.log("✅ Doctor schedules created");

  // ─── PATIENTS ────────────────────────────────────────────────────────────────
  const patientSeeds = [
    { uid: "u-pat01", pid: "pat-001", name: "John Smith",        email: "john.smith@email.com",      patNo: "PAT00001", dob: "1985-06-15", gender: Gender.MALE,   blood: "O+",  phone: "+1 (555) 200-3001", address: "123 Main St, New York, NY 10001",         ec: "Mary Smith: +1 (555) 200-3002",        allergies: "Penicillin",      history: "Hypertension diagnosed 2018. On Amlodipine 5mg daily." },
    { uid: "u-pat02", pid: "pat-002", name: "Emily Davis",       email: "emily.davis@email.com",     patNo: "PAT00002", dob: "1992-03-22", gender: Gender.FEMALE, blood: "A+",  phone: "+1 (555) 200-3002", address: "456 Oak Ave, Brooklyn, NY 11201",         ec: "Robert Davis: +1 (555) 200-3003",      allergies: "None",            history: "Mild persistent asthma. On Salbutamol inhaler PRN." },
    { uid: "u-pat03", pid: "pat-003", name: "Carlos Nguyen",     email: "carlos.nguyen@email.com",   patNo: "PAT00003", dob: "1978-11-08", gender: Gender.MALE,   blood: "B+",  phone: "+1 (555) 200-3003", address: "789 Pine Rd, Queens, NY 11354",           ec: "Linh Nguyen: +1 (555) 200-3004",       allergies: "Sulfa drugs",     history: "Type 2 Diabetes Mellitus. HbA1c 7.2%. On Metformin 1000mg BD." },
    { uid: "u-pat04", pid: "pat-004", name: "Grace Kim",         email: "grace.kim@email.com",       patNo: "PAT00004", dob: "2001-08-30", gender: Gender.FEMALE, blood: "AB-", phone: "+1 (555) 200-3004", address: "321 Elm St, Manhattan, NY 10025",         ec: "David Kim: +1 (555) 200-3005",         allergies: "Aspirin",         history: "Migraine without aura. On Sumatriptan 50mg PRN." },
    { uid: "u-pat05", pid: "pat-005", name: "Marcus Thompson",   email: "marcus.thompson@email.com", patNo: "PAT00005", dob: "1965-02-14", gender: Gender.MALE,   blood: "O-",  phone: "+1 (555) 200-3005", address: "654 Maple Ln, Bronx, NY 10451",           ec: "Sandra Thompson: +1 (555) 200-3006",   allergies: "Latex",           history: "Coronary artery disease. Post-CABG 2019. On Aspirin 75mg, Atorvastatin 40mg." },
    { uid: "u-pat06", pid: "pat-006", name: "Fatima Al-Hassan",  email: "fatima.alhassan@email.com", patNo: "PAT00006", dob: "1995-05-19", gender: Gender.FEMALE, blood: "A-",  phone: "+1 (555) 200-3006", address: "987 Cedar Blvd, Staten Island, NY 10301", ec: "Ahmed Al-Hassan: +1 (555) 200-3007",   allergies: "None",            history: "No significant past medical history. Healthy." },
    { uid: "u-pat07", pid: "pat-007", name: "Robert Chang",      email: "robert.chang@email.com",    patNo: "PAT00007", dob: "1955-09-25", gender: Gender.MALE,   blood: "B-",  phone: "+1 (555) 200-3007", address: "147 Willow Way, Jersey City, NJ 07302",  ec: "Linda Chang: +1 (555) 200-3008",       allergies: "Codeine, NSAIDs", history: "COPD Stage II. On Tiotropium inhaler. Ex-smoker (10 years)." },
    { uid: "u-pat08", pid: "pat-008", name: "Sofia Martinez",    email: "sofia.martinez@email.com",  patNo: "PAT00008", dob: "1988-12-03", gender: Gender.FEMALE, blood: "O+",  phone: "+1 (555) 200-3008", address: "258 Birch Ave, Hoboken, NJ 07030",        ec: "Luis Martinez: +1 (555) 200-3009",     allergies: "None",            history: "Hypothyroidism. On Levothyroxine 75mcg daily. TSH well controlled." },
    { uid: "u-pat09", pid: "pat-009", name: "David Okonkwo",     email: "david.okonkwo@email.com",   patNo: "PAT00009", dob: "1975-04-07", gender: Gender.MALE,   blood: "A+",  phone: "+1 (555) 200-3009", address: "369 Spruce St, Newark, NJ 07102",         ec: "Adaeze Okonkwo: +1 (555) 200-3010",   allergies: "Amoxicillin",     history: "Hypertension and hypercholesterolaemia. On Lisinopril 10mg, Rosuvastatin 10mg." },
    { uid: "u-pat10", pid: "pat-010", name: "Mei Lin",           email: "mei.lin@email.com",         patNo: "PAT00010", dob: "2010-07-18", gender: Gender.FEMALE, blood: "AB+", phone: "+1 (555) 200-3010", address: "741 Poplar Ct, Flushing, NY 11355",       ec: "Wei Lin: +1 (555) 200-3011",           allergies: "Eggs (mild)",     history: "Atopic eczema since childhood. Uses emollient and topical steroids PRN." },
    { uid: "u-pat11", pid: "pat-011", name: "Thomas Hardy",      email: "thomas.hardy@email.com",    patNo: "PAT00011", dob: "1960-01-30", gender: Gender.MALE,   blood: "A+",  phone: "+1 (555) 200-3011", address: "852 Juniper Rd, Newark, NJ 07103",        ec: "Helen Hardy: +1 (555) 200-3012",       allergies: "Tetracycline",    history: "Chronic kidney disease Stage III. On Amlodipine, restricted protein diet." },
    { uid: "u-pat12", pid: "pat-012", name: "Olivia Bennett",    email: "olivia.bennett@email.com",  patNo: "PAT00012", dob: "1999-09-09", gender: Gender.FEMALE, blood: "O+",  phone: "+1 (555) 200-3012", address: "963 Magnolia St, Brooklyn, NY 11220",     ec: "James Bennett: +1 (555) 200-3013",     allergies: "None",            history: "Polycystic ovary syndrome (PCOS). On Metformin 500mg OD." },
  ];

  for (const p of patientSeeds) {
    await prisma.user.upsert({
      where: { email: p.email },
      update: {},
      create: { id: p.uid, name: p.name, email: p.email, password: patHash, role: "PATIENT" },
    });
    await prisma.patient.upsert({
      where: { userId: p.uid },
      update: {},
      create: { id: p.pid, userId: p.uid, patientId: p.patNo, dateOfBirth: new Date(p.dob), gender: p.gender, bloodGroup: p.blood, phone: p.phone, address: p.address, emergencyContact: p.ec, allergies: p.allergies, medicalHistory: p.history },
    });
  }
  console.log(`✅ ${patientSeeds.length} patients created`);

  // ─── APPOINTMENTS ─────────────────────────────────────────────────────────────
  const appts = [
    // COMPLETED (past)
    { id: "appt-001", pid: "pat-001", did: "doc-001", date: "2026-01-10", s: "09:00", e: "09:30", status: AppointmentStatus.COMPLETED, reason: "Chest pain on exertion",            notes: "Stable angina. ECG normal. Nitrates PRN prescribed. Treadmill test ordered." },
    { id: "appt-002", pid: "pat-002", did: "doc-005", date: "2026-01-12", s: "10:30", e: "11:00", status: AppointmentStatus.COMPLETED, reason: "Routine asthma review",             notes: "Asthma well controlled. Spirometry: FEV1/FVC 0.74. Continue inhalers." },
    { id: "appt-003", pid: "pat-003", did: "doc-005", date: "2026-01-15", s: "14:00", e: "14:30", status: AppointmentStatus.COMPLETED, reason: "Diabetes follow-up",                notes: "HbA1c 7.2%. Blood sugar controlled. Continue Metformin 1000mg BD." },
    { id: "appt-004", pid: "pat-004", did: "doc-002", date: "2026-01-20", s: "11:00", e: "11:30", status: AppointmentStatus.COMPLETED, reason: "Severe migraine episodes",           notes: "Migraine without aura. MRI brain ordered. Start Topiramate 25mg nocte." },
    { id: "appt-005", pid: "pat-005", did: "doc-001", date: "2026-01-22", s: "09:30", e: "10:00", status: AppointmentStatus.COMPLETED, reason: "Post-CABG cardiac review",           notes: "Echo: EF 55%. Stable. Continue Aspirin, Atorvastatin, Metoprolol." },
    { id: "appt-006", pid: "pat-006", did: "doc-005", date: "2026-01-25", s: "15:00", e: "15:30", status: AppointmentStatus.COMPLETED, reason: "Annual health check",                notes: "All vitals normal. BMI 22.4. CBC, LFT, RFT ordered. No concerns." },
    { id: "appt-007", pid: "pat-007", did: "doc-005", date: "2026-01-28", s: "10:00", e: "10:30", status: AppointmentStatus.COMPLETED, reason: "Breathlessness and productive cough", notes: "COPD exacerbation. CXR hyperinflation. Prednisolone 30mg x5d, Amoxicillin 7d." },
    { id: "appt-008", pid: "pat-008", did: "doc-005", date: "2026-02-02", s: "11:30", e: "12:00", status: AppointmentStatus.COMPLETED, reason: "Thyroid function review",             notes: "TSH 2.1 mIU/L. Well controlled. Continue Levothyroxine 75mcg." },
    { id: "appt-009", pid: "pat-009", did: "doc-001", date: "2026-02-05", s: "09:00", e: "09:30", status: AppointmentStatus.COMPLETED, reason: "Hypertension check",                 notes: "BP 126/80. Good control. Lipid profile satisfactory. Continue current meds." },
    { id: "appt-010", pid: "pat-010", did: "doc-004", date: "2026-02-08", s: "14:30", e: "15:00", status: AppointmentStatus.COMPLETED, reason: "Eczema flare-up",                    notes: "Moderate flare on flexures. Betamethasone 0.1% BD x2wks. Cetirizine nocte." },
    { id: "appt-011", pid: "pat-001", did: "doc-006", date: "2026-02-10", s: "10:00", e: "10:30", status: AppointmentStatus.COMPLETED, reason: "RIF pain — possible appendicitis",    notes: "Acute appendicitis confirmed. Consented for laparoscopic appendectomy." },
    { id: "appt-012", pid: "pat-003", did: "doc-003", date: "2026-02-14", s: "13:00", e: "13:30", status: AppointmentStatus.COMPLETED, reason: "Right knee pain",                     notes: "OA knee Grade II. X-ray: mild joint space narrowing. Physio + Diclofenac gel." },
    { id: "appt-013", pid: "pat-002", did: "doc-007", date: "2026-02-18", s: "09:00", e: "09:30", status: AppointmentStatus.COMPLETED, reason: "CXR review",                          notes: "CXR clear. Asthma confirmed. No changes to management." },
    { id: "appt-014", pid: "pat-005", did: "doc-006", date: "2026-02-20", s: "11:00", e: "11:30", status: AppointmentStatus.COMPLETED, reason: "Pre-op for hernia repair",            notes: "Right inguinal hernia. Pre-op assessment done. Cleared for GA." },
    { id: "appt-015", pid: "pat-004", did: "doc-007", date: "2026-02-22", s: "14:00", e: "14:30", status: AppointmentStatus.COMPLETED, reason: "MRI brain results",                   notes: "MRI brain normal. Migraine without aura confirmed. Topiramate increased to 50mg." },
    { id: "appt-016", pid: "pat-011", did: "doc-005", date: "2026-02-25", s: "10:30", e: "11:00", status: AppointmentStatus.COMPLETED, reason: "Kidney function review",              notes: "eGFR 42 ml/min. Stable CKD Stage III. Dietary advice. Nephrology referral." },
    { id: "appt-017", pid: "pat-012", did: "doc-005", date: "2026-02-27", s: "15:00", e: "15:30", status: AppointmentStatus.COMPLETED, reason: "PCOS follow-up",                      notes: "Regular cycles on Metformin. Weight stable. Continue current management." },
    { id: "appt-018", pid: "pat-009", did: "doc-003", date: "2026-03-01", s: "09:30", e: "10:00", status: AppointmentStatus.COMPLETED, reason: "Low back pain",                       notes: "Lumbar spondylosis L4-L5. Physio + NSAIDs. MRI if no improvement 6 wks." },
    { id: "appt-019", pid: "pat-006", did: "doc-004", date: "2026-03-03", s: "14:00", e: "14:30", status: AppointmentStatus.COMPLETED, reason: "Child wellness check",                 notes: "Healthy child. Growth charts normal. Milestones appropriate. MMR booster due." },
    // CANCELLED
    { id: "appt-020", pid: "pat-006", did: "doc-002", date: "2026-02-26", s: "10:00", e: "10:30", status: AppointmentStatus.CANCELLED, reason: "Headache evaluation",   notes: "Patient cancelled — rescheduled to next week." },
    { id: "appt-021", pid: "pat-007", did: "doc-003", date: "2026-03-02", s: "15:30", e: "16:00", status: AppointmentStatus.CANCELLED, reason: "Hip pain evaluation",   notes: "Doctor unavailable. Patient rescheduled." },
    // NO SHOW
    { id: "appt-022", pid: "pat-008", did: "doc-004", date: "2026-03-01", s: "09:30", e: "10:00", status: AppointmentStatus.NO_SHOW,   reason: "Thyroid follow-up",     notes: "Patient did not attend. SMS reminder had been sent." },
    { id: "appt-023", pid: "pat-011", did: "doc-001", date: "2026-03-04", s: "11:00", e: "11:30", status: AppointmentStatus.NO_SHOW,   reason: "Cardiology consult",    notes: "Patient did not attend. Follow-up call made." },
    // CONFIRMED
    { id: "appt-024", pid: "pat-009", did: "doc-002", date: "2026-03-12", s: "10:00", e: "10:30", status: AppointmentStatus.CONFIRMED, reason: "Headache and dizziness", notes: null },
    { id: "appt-025", pid: "pat-010", did: "doc-005", date: "2026-03-13", s: "11:30", e: "12:00", status: AppointmentStatus.CONFIRMED, reason: "Skin rash evaluation",  notes: null },
    { id: "appt-026", pid: "pat-001", did: "doc-001", date: "2026-03-14", s: "09:00", e: "09:30", status: AppointmentStatus.CONFIRMED, reason: "Palpitations review",   notes: null },
    { id: "appt-027", pid: "pat-002", did: "doc-003", date: "2026-03-15", s: "14:00", e: "14:30", status: AppointmentStatus.CONFIRMED, reason: "Shoulder pain",         notes: null },
    { id: "appt-028", pid: "pat-003", did: "doc-005", date: "2026-03-17", s: "10:30", e: "11:00", status: AppointmentStatus.CONFIRMED, reason: "HbA1c review",          notes: null },
    { id: "appt-029", pid: "pat-012", did: "doc-002", date: "2026-03-18", s: "14:00", e: "14:30", status: AppointmentStatus.CONFIRMED, reason: "Recurrent headaches",   notes: null },
    // SCHEDULED
    { id: "appt-030", pid: "pat-004", did: "doc-001", date: "2026-03-20", s: "09:30", e: "10:00", status: AppointmentStatus.SCHEDULED, reason: "Chest tightness",            notes: null },
    { id: "appt-031", pid: "pat-005", did: "doc-006", date: "2026-03-22", s: "11:00", e: "11:30", status: AppointmentStatus.SCHEDULED, reason: "Post-op follow-up",           notes: null },
    { id: "appt-032", pid: "pat-006", did: "doc-004", date: "2026-03-25", s: "14:30", e: "15:00", status: AppointmentStatus.SCHEDULED, reason: "MMR booster vaccination",     notes: null },
    { id: "appt-033", pid: "pat-007", did: "doc-002", date: "2026-03-28", s: "10:00", e: "10:30", status: AppointmentStatus.SCHEDULED, reason: "Hand tremor evaluation",       notes: null },
    { id: "appt-034", pid: "pat-008", did: "doc-005", date: "2026-04-01", s: "15:00", e: "15:30", status: AppointmentStatus.SCHEDULED, reason: "General check-up",             notes: null },
    { id: "appt-035", pid: "pat-011", did: "doc-008", date: "2026-04-03", s: "09:00", e: "09:30", status: AppointmentStatus.SCHEDULED, reason: "Emergency walk-in follow-up",  notes: null },
    { id: "appt-036", pid: "pat-012", did: "doc-007", date: "2026-04-05", s: "11:00", e: "11:30", status: AppointmentStatus.SCHEDULED, reason: "Pelvic ultrasound review",     notes: null },
  ];

  for (const a of appts) {
    await prisma.appointment.upsert({
      where: { id: a.id },
      update: {},
      create: { id: a.id, patientId: a.pid, doctorId: a.did, date: new Date(a.date), startTime: a.s, endTime: a.e, status: a.status, reason: a.reason, notes: a.notes },
    });
  }
  console.log(`✅ ${appts.length} appointments created`);

  // ─── MEDICAL RECORDS ─────────────────────────────────────────────────────────
  const records = [
    { id: "rec-001", pid: "pat-001", appt: "appt-001", date: "2026-01-10", diag: "Stable Angina Pectoris",                    symp: "Chest pain on exertion, mild dyspnoea",               presc: "GTN spray 400mcg SL PRN; Aspirin 75mg OD; Atorvastatin 20mg nocte",                                                              notes: "Resting ECG normal. Treadmill test scheduled in 4 weeks." },
    { id: "rec-002", pid: "pat-002", appt: "appt-002", date: "2026-01-12", diag: "Mild Persistent Asthma",                    symp: "Wheeze, cough, mild dyspnoea on exertion",             presc: "Salbutamol 100mcg inhaler 2 puffs PRN; Budesonide 200mcg inhaler BD",                                                            notes: "Spirometry: FEV1/FVC ratio 0.74. Peak flow 390 L/min. Well controlled." },
    { id: "rec-003", pid: "pat-003", appt: "appt-003", date: "2026-01-15", diag: "Type 2 Diabetes Mellitus",                  symp: "Fatigue, mild polyuria",                               presc: "Metformin 1000mg BD with meals",                                                                                                 notes: "HbA1c 7.2%. FBS 115 mg/dL. Eye exam and foot exam scheduled." },
    { id: "rec-004", pid: "pat-004", appt: "appt-004", date: "2026-01-20", diag: "Migraine without Aura",                    symp: "Severe unilateral headache, photophobia, nausea",       presc: "Topiramate 25mg nocte (prophylaxis); Sumatriptan 50mg SL PRN acute",                                                             notes: "MRI brain ordered to exclude secondary causes. Headache diary advised." },
    { id: "rec-005", pid: "pat-005", appt: "appt-005", date: "2026-01-22", diag: "Ischaemic Heart Disease — Post-CABG",       symp: "Mild exertional dyspnoea, no chest pain",              presc: "Aspirin 75mg OD; Atorvastatin 40mg nocte; Metoprolol succinate 25mg OD",                                                         notes: "Echocardiogram: EF 55%, no wall motion abnormalities. Stable." },
    { id: "rec-006", pid: "pat-006", appt: "appt-006", date: "2026-01-25", diag: "Healthy Adult — Routine Screening",         symp: "No complaints",                                        presc: "Folic acid 400mcg OD; lifestyle advice (diet, exercise)",                                                                        notes: "BMI 22.4. BP 118/74. CBC, LFT, RFT, lipid profile ordered." },
    { id: "rec-007", pid: "pat-007", appt: "appt-007", date: "2026-01-28", diag: "Acute Exacerbation of COPD",                symp: "Increased breathlessness, purulent sputum, wheeze",    presc: "Prednisolone 30mg OD x5d; Amoxicillin-clavulanate 625mg TDS x7d; Salbutamol nebulisation 2.5mg QID",                             notes: "O2 sat 92% RA. CXR: hyperinflation, no consolidation. Stable." },
    { id: "rec-008", pid: "pat-008", appt: "appt-008", date: "2026-02-02", diag: "Hypothyroidism (controlled)",               symp: "Mild fatigue",                                         presc: "Levothyroxine 75mcg OD before breakfast",                                                                                        notes: "TSH 2.1 mIU/L. Free T4 within normal range. Recheck TFTs in 6 months." },
    { id: "rec-009", pid: "pat-009", appt: "appt-009", date: "2026-02-05", diag: "Essential Hypertension (controlled)",       symp: "Asymptomatic — routine review",                        presc: "Lisinopril 10mg OD; Rosuvastatin 10mg nocte",                                                                                    notes: "BP 126/80 mmHg. Good control. eGFR normal. LDL 2.1 mmol/L." },
    { id: "rec-010", pid: "pat-010", appt: "appt-010", date: "2026-02-08", diag: "Atopic Eczema — Moderate Flare",           symp: "Intense pruritus, erythema, excoriation on flexures",  presc: "Betamethasone valerate 0.1% cream BD x2wks; Cetirizine 10mg nocte; Emollient QDS",                                              notes: "Avoid soap and bubble baths. Wet-wrapping technique advised." },
    { id: "rec-011", pid: "pat-001", appt: "appt-011", date: "2026-02-10", diag: "Acute Appendicitis",                        symp: "RIF pain, fever 38.4°C, nausea, rebound tenderness",   presc: "Paracetamol 1g QDS; Co-amoxiclav 1.2g IV TDS pre-op; NBM from midnight",                                                        notes: "USS: inflamed appendix 9mm, no perforation. Consented for laparoscopic appendectomy." },
    { id: "rec-012", pid: "pat-003", appt: "appt-012", date: "2026-02-14", diag: "Osteoarthritis — Right Knee (Grade II)",   symp: "Medial knee pain, morning stiffness <30min",           presc: "Diclofenac sodium 1% gel TDS; Paracetamol 1g TDS; Glucosamine 1500mg OD",                                                       notes: "X-ray: mild medial joint space narrowing. Physiotherapy referral sent." },
    { id: "rec-013", pid: "pat-002", appt: "appt-013", date: "2026-02-18", diag: "Mild Persistent Asthma — Stable",          symp: "No acute symptoms at review",                          presc: "Continue current inhaler regimen",                                                                                               notes: "CXR clear. No change in management. Next review 6 months." },
    { id: "rec-014", pid: "pat-005", appt: "appt-014", date: "2026-02-20", diag: "Right Inguinal Hernia",                    symp: "Groin lump, mild dragging discomfort on exertion",      presc: "NBM from midnight pre-op; Post-op analgesia: Paracetamol + Ibuprofen",                                                          notes: "Reducible hernia confirmed on examination. Cleared for laparoscopic repair under GA." },
    { id: "rec-015", pid: "pat-004", appt: "appt-015", date: "2026-02-22", diag: "Migraine without Aura (confirmed)",        symp: "Recurring unilateral headaches 2-3 per month",         presc: "Topiramate 50mg nocte (increased); Sumatriptan 50mg SL PRN acute attack",                                                        notes: "MRI brain with contrast: normal study. Secondary causes excluded." },
    { id: "rec-016", pid: "pat-011", appt: "appt-016", date: "2026-02-25", diag: "Chronic Kidney Disease Stage III",         symp: "Mild ankle oedema, fatigue",                           presc: "Amlodipine 5mg OD; low-protein diet (<0.8g/kg/d); avoid NSAIDs",                                                                notes: "eGFR 42 ml/min/1.73m2. Stable over 6 months. Nephrology referral made." },
    { id: "rec-017", pid: "pat-012", appt: "appt-017", date: "2026-02-27", diag: "Polycystic Ovary Syndrome (PCOS)",         symp: "Irregular cycles, mild acne",                          presc: "Metformin 500mg OD; lifestyle measures (weight management, exercise)",                                                           notes: "USS pelvis: multiple follicles bilaterally. LH/FSH ratio 2.8. Continue follow-up." },
    { id: "rec-018", pid: "pat-009", appt: "appt-018", date: "2026-03-01", diag: "Lumbar Spondylosis",                       symp: "Low back pain radiating to left buttock, stiffness",   presc: "Naproxen 500mg BD with food; Omeprazole 20mg OD; Physiotherapy x6 sessions",                                                    notes: "X-ray lumbar spine: disc space narrowing L4-L5, L5-S1. MRI if no improvement 6 wks." },
    { id: "rec-019", pid: "pat-006", appt: "appt-019", date: "2026-03-03", diag: "Well Child — Routine Check (Age 4)",       symp: "No complaints; developmental assessment",              presc: "MMR booster due next visit",                                                                                                     notes: "Growth: weight 18kg (50th centile), height 103cm (50th centile). Milestones appropriate." },
  ];

  for (const r of records) {
    await prisma.medicalRecord.upsert({
      where: { id: r.id },
      update: {},
      create: { id: r.id, patientId: r.pid, appointmentId: r.appt, diagnosis: r.diag, symptoms: r.symp, prescription: r.presc, notes: r.notes, recordDate: new Date(r.date) },
    });
  }
  console.log(`✅ ${records.length} medical records created`);

  // ─── BILLS & BILL ITEMS ───────────────────────────────────────────────────────
  type BillSeed = {
    id: string; num: string; pid: string; appt: string; status: BillStatus;
    discount: number; tax: number; dueOffsetDays: number;
    items: { desc: string; qty: number; price: number }[];
  };

  const bills: BillSeed[] = [
    { id: "bill-001", num: "BILL-2026-001", pid: "pat-001", appt: "appt-001", status: BillStatus.PAID,           discount:   0, tax:  25, dueOffsetDays: 30,
      items: [{ desc: "Consultation — Cardiology", qty: 1, price: 250 }, { desc: "ECG (12-lead)", qty: 1, price: 80 }, { desc: "Blood Panel (CBC, Lipid Profile)", qty: 1, price: 120 }] },
    { id: "bill-002", num: "BILL-2026-002", pid: "pat-002", appt: "appt-002", status: BillStatus.PAID,           discount:   0, tax:  15, dueOffsetDays: 30,
      items: [{ desc: "Consultation — General Medicine", qty: 1, price: 150 }, { desc: "Spirometry", qty: 1, price: 90 }] },
    { id: "bill-003", num: "BILL-2026-003", pid: "pat-003", appt: "appt-003", status: BillStatus.PAID,           discount:  10, tax:  15, dueOffsetDays: 30,
      items: [{ desc: "Consultation — General Medicine", qty: 1, price: 150 }, { desc: "HbA1c Test", qty: 1, price: 60 }, { desc: "Fasting Blood Sugar", qty: 1, price: 30 }] },
    { id: "bill-004", num: "BILL-2026-004", pid: "pat-004", appt: "appt-004", status: BillStatus.PAID,           discount:   0, tax:  30, dueOffsetDays: 30,
      items: [{ desc: "Consultation — Neurology", qty: 1, price: 300 }, { desc: "MRI Brain (with contrast)", qty: 1, price: 850 }] },
    { id: "bill-005", num: "BILL-2026-005", pid: "pat-005", appt: "appt-005", status: BillStatus.PAID,           discount:  50, tax:  20, dueOffsetDays: 30,
      items: [{ desc: "Consultation — Cardiology", qty: 1, price: 250 }, { desc: "Echocardiogram (2D + Doppler)", qty: 1, price: 400 }] },
    { id: "bill-006", num: "BILL-2026-006", pid: "pat-006", appt: "appt-006", status: BillStatus.PAID,           discount:   0, tax:  15, dueOffsetDays: 30,
      items: [{ desc: "Consultation — General Medicine", qty: 1, price: 150 }, { desc: "Routine Blood Panel (CBC, LFT, RFT, Lipids)", qty: 1, price: 130 }] },
    { id: "bill-007", num: "BILL-2026-007", pid: "pat-007", appt: "appt-007", status: BillStatus.PAID,           discount:   0, tax:  20, dueOffsetDays: 30,
      items: [{ desc: "Consultation — General Medicine", qty: 1, price: 150 }, { desc: "Chest X-Ray (PA view)", qty: 1, price: 120 }, { desc: "Salbutamol Nebulisation", qty: 3, price: 40 }] },
    { id: "bill-008", num: "BILL-2026-008", pid: "pat-008", appt: "appt-008", status: BillStatus.PAID,           discount:   0, tax:  10, dueOffsetDays: 30,
      items: [{ desc: "Consultation — General Medicine", qty: 1, price: 150 }, { desc: "Thyroid Function Tests (T3, T4, TSH)", qty: 1, price: 75 }] },
    { id: "bill-009", num: "BILL-2026-009", pid: "pat-009", appt: "appt-009", status: BillStatus.PENDING,        discount:   0, tax:  15, dueOffsetDays: 14,
      items: [{ desc: "Consultation — Cardiology", qty: 1, price: 250 }, { desc: "Lipid Profile", qty: 1, price: 65 }, { desc: "Renal Function Tests", qty: 1, price: 55 }] },
    { id: "bill-010", num: "BILL-2026-010", pid: "pat-010", appt: "appt-010", status: BillStatus.PENDING,        discount:   0, tax:  10, dueOffsetDays: 14,
      items: [{ desc: "Consultation — Pediatrics", qty: 1, price: 180 }, { desc: "Prescription (Betamethasone cream)", qty: 1, price: 25 }] },
    { id: "bill-011", num: "BILL-2026-011", pid: "pat-001", appt: "appt-011", status: BillStatus.PAID,           discount:   0, tax:  50, dueOffsetDays: 30,
      items: [{ desc: "Consultation — Surgery", qty: 1, price: 350 }, { desc: "Laparoscopic Appendectomy", qty: 1, price: 3500 }, { desc: "General Anaesthesia", qty: 1, price: 800 }, { desc: "Hospital Stay (2 nights)", qty: 2, price: 500 }, { desc: "Post-operative Medications", qty: 1, price: 120 }] },
    { id: "bill-012", num: "BILL-2026-012", pid: "pat-003", appt: "appt-012", status: BillStatus.PENDING,        discount:   0, tax:  20, dueOffsetDays: 14,
      items: [{ desc: "Consultation — Orthopedics", qty: 1, price: 220 }, { desc: "X-Ray Knee (AP & Lateral)", qty: 1, price: 100 }, { desc: "Physiotherapy Session", qty: 3, price: 80 }] },
    { id: "bill-013", num: "BILL-2026-013", pid: "pat-002", appt: "appt-013", status: BillStatus.PARTIALLY_PAID, discount:   0, tax:  20, dueOffsetDays: 14,
      items: [{ desc: "Consultation — Radiology", qty: 1, price: 200 }, { desc: "Chest X-Ray (PA + Lateral)", qty: 1, price: 130 }] },
    { id: "bill-014", num: "BILL-2026-014", pid: "pat-005", appt: "appt-014", status: BillStatus.PENDING,        discount: 100, tax:  40, dueOffsetDays: 14,
      items: [{ desc: "Consultation — Surgery (Pre-op)", qty: 1, price: 350 }, { desc: "Pre-operative Blood Tests", qty: 1, price: 200 }, { desc: "ECG (Pre-operative)", qty: 1, price: 80 }] },
    { id: "bill-015", num: "BILL-2026-015", pid: "pat-004", appt: "appt-015", status: BillStatus.PAID,           discount:   0, tax:  30, dueOffsetDays: 30,
      items: [{ desc: "Consultation — Radiology", qty: 1, price: 200 }, { desc: "MRI Brain (without contrast)", qty: 1, price: 700 }, { desc: "Radiologist Report Fee", qty: 1, price: 100 }] },
    { id: "bill-016", num: "BILL-2026-016", pid: "pat-011", appt: "appt-016", status: BillStatus.PAID,           discount:   0, tax:  15, dueOffsetDays: 30,
      items: [{ desc: "Consultation — General Medicine", qty: 1, price: 150 }, { desc: "Renal Function Panel (eGFR, Creatinine, Urea)", qty: 1, price: 90 }, { desc: "Urine Albumin-Creatinine Ratio", qty: 1, price: 50 }] },
    { id: "bill-017", num: "BILL-2026-017", pid: "pat-012", appt: "appt-017", status: BillStatus.PAID,           discount:   0, tax:  10, dueOffsetDays: 30,
      items: [{ desc: "Consultation — General Medicine", qty: 1, price: 150 }, { desc: "Hormonal Assay (LH, FSH, Testosterone)", qty: 1, price: 110 }, { desc: "Pelvic Ultrasound", qty: 1, price: 180 }] },
    { id: "bill-018", num: "BILL-2026-018", pid: "pat-009", appt: "appt-018", status: BillStatus.PENDING,        discount:   0, tax:  15, dueOffsetDays: 14,
      items: [{ desc: "Consultation — Orthopedics", qty: 1, price: 220 }, { desc: "X-Ray Lumbar Spine (AP & Lateral)", qty: 1, price: 110 }] },
    { id: "bill-019", num: "BILL-2026-019", pid: "pat-006", appt: "appt-019", status: BillStatus.PAID,           discount:   0, tax:   0, dueOffsetDays: 30,
      items: [{ desc: "Consultation — Pediatrics (Well Child)", qty: 1, price: 180 }] },
  ];

  for (const b of bills) {
    const subtotal    = b.items.reduce((s, i) => s + i.qty * i.price, 0);
    const totalAmount = subtotal - b.discount + b.tax;
    const paidAmount  = b.status === BillStatus.PAID           ? totalAmount
                      : b.status === BillStatus.PARTIALLY_PAID ? Math.floor(totalAmount / 2)
                      : 0;
    const paidAt      = b.status === BillStatus.PAID ? new Date(appts.find(a => a.id === b.appt)!.date) : null;
    const dueDate     = new Date(Date.now() + b.dueOffsetDays * 86400000);

    await prisma.bill.upsert({
      where: { id: b.id },
      update: {},
      create: {
        id: b.id, billNumber: b.num, patientId: b.pid, appointmentId: b.appt,
        amount: subtotal, discount: b.discount, tax: b.tax, totalAmount, paidAmount, status: b.status, dueDate, paidAt,
        items: { create: b.items.map(i => ({ description: i.desc, quantity: i.qty, unitPrice: i.price, total: i.qty * i.price })) },
      },
    });
  }
  console.log(`✅ ${bills.length} bills created (with line items)`);

  // ─── SUMMARY ─────────────────────────────────────────────────────────────────
  console.log("\n🎉 Database fully seeded!\n");
  console.log("📋 Summary:");
  console.log("   10 Departments   (all 10 types)");
  console.log("    8 Doctors       (Cardiology, Neurology, Ortho, Peds, General, Surgery, Radiology, Emergency)");
  console.log("   12 Patients      (diverse demographics and medical histories)");
  console.log(`   ${appts.length} Appointments   (Completed, Confirmed, Scheduled, Cancelled, No-show)`);
  console.log(`   ${records.length} Medical Records  (diagnoses, prescriptions, clinical notes)`);
  console.log(`   ${bills.length} Bills          (Paid, Pending, Partially Paid — with line items)\n`);
  console.log("🔐 Login credentials:");
  console.log("   Admin       admin@medicare.com          Admin@123");
  console.log("   Reception   reception@medicare.com      Reception@123");
  console.log("   Doctor      sarah.johnson@medicare.com  Doctor@123");
  console.log("   Doctor      michael.chen@medicare.com   Doctor@123");
  console.log("   Patient     john.smith@email.com        Patient@123");
  console.log("   Patient     emily.davis@email.com       Patient@123");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
