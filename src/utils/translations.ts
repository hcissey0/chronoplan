export type Language = "en" | "ar";

export const translations = {
  en: {
    appName: "ChronoPlan",
    subTitle: "Multi-Project Drag-and-Drop Scheduler • Powered by Gemini AI",
    workspace: "Workspace",
    classes: "Classes",
    teachers: "Teachers",
    subjects: "Subjects",
    rooms: "Rooms",
    scheduled: "Scheduled",
    allocatedHrs: "Allocated Hrs",
    conflicts: "Conflicts",
    lessonPool: "Lesson Pool",
    setup: "Setup",
    allocations: "Allocations",
    addTeacher: "Add Teacher",
    addClass: "Add Class",
    addSubject: "Add Subject",
    addRoom: "Add Room",
    addAllocation: "Add Allocation",
    manageDaysPeriods: "Manage Days & Periods",
    backupJson: "Backup JSON",
    restore: "Restore",
    copyString: "Copy String",
    copied: "Copied!",
    unassignedLessons: "Pending Lesson Allocations",
    noAllocationsPlaced: "All Allocations Fully Placed!",
    addMoreAllocations: "Add more allocations in the tab above to schedule more courses.",
    dragLessonsTip: "Drag lessons onto the board!",
    dragLessonsDesc: "These are outstanding lessons calculated from your Allocations. Simply drag a card onto any class-specific grid cell, or use the interactive click selector on the grid.",
    teacherRoster: "Teacher Roster",
    setAvailability: "Set Availability",
    alwaysAvailable: "Always Available",
    availabilitySlots: "slots specified",
    newAllocation: "New Allocation Requirement",
    allocationDesc: "Setup subject session targets per class. For example: Math 4 times a week for Grade 10-A.",
    targetClass: "Target Class *",
    selectClass: "-- Select Class --",
    targetSubject: "Target Subject *",
    selectSubject: "-- Select Subject --",
    assignedTeacher: "Assigned Teacher *",
    selectTeacher: "-- Select Teacher --",
    defaultRoom: "Default Room (Optional)",
    noRoomVirtual: "-- No Room / Virtual --",
    weeklySessions: "Weekly Sessions (Hours)",
    saveAllocation: "Save Allocation",
    definedAllocations: "Defined Allocations",
    noAllocationsYet: "No allocations declared yet.",
    classCohorts: "Class Cohorts",
    noClassesDefined: "No classes defined.",
    subjectsRegistry: "Subjects Registry",
    noSubjectsDefined: "No subjects defined.",
    physicalClassrooms: "Physical Classrooms",
    noRoomsDefined: "No rooms defined.",
    code: "Code",
    fullName: "Full Name",
    add: "Add",
    delete: "Delete",
    cancel: "Cancel",
    save: "Save",
    renameProject: "Rename Project",
    createNewProject: "Create New Project",
    deleteProject: "Delete Project",
    projectDescriptionPlaceholder: "Description (optional)",
    currentWorkspaceProject: "Current Workspace Project",
    availabilityTitle: "Set Availability",
    availabilityDesc: "Uncheck time slots where this teacher is busy or unavailable. Green represents available hours.",
    available: "Available",
    unavailable: "Unavailable",
    availabilityTip: "Tip: If a teacher is available all week, do not toggle any slots (keep them all \"Available\"). If they have specific teaching hour preferences (e.g. they only teach Tuesday afternoons), mark those slots as \"Available\" and the others as \"Unavailable\".",
    resetAlwaysAvailable: "Reset to Always Available",
    closeSave: "Close & Save",
    classSchedule: "Class Schedule",
    teacherSchedule: "Teacher Schedule",
    roomBooking: "Room Booking",
    for: "For",
    aiScheduler: "AI Scheduler",
    exportWord: "Export Word",
    exportEverything: "Export Full Report",
    exportImage: "Export PNG",
    printPdf: "Print / PDF",
    timeSlot: "Time Slot",
    recessBreak: "Break",
    recessBreakLabel: "Break / Recess",
    manageDaysPeriodsTitle: "Manage Days & Time Slots",
    manageDaysPeriodsDesc: "Add or remove school days, define lesson periods, and set custom school breaks (such as Recess or Lunch).",
    schoolDays: "School Days",
    addDay: "Add Day",
    addDayPlaceholder: "e.g., Saturday",
    lessonPeriodsAndBreaks: "Lesson Periods & Breaks",
    addNewPeriodBreak: "Add New Slot (Period/Break)",
    slotName: "Slot Name",
    slotNamePlaceholder: "e.g., Period 7, Lunch, Recess",
    startTime: "Start Time",
    endTime: "End Time",
    isBreakSlot: "Is this a school Break? (e.g., Lunch, Recess)",
    yesBreak: "Yes, this is a break",
    noPeriod: "No, this is a study period",
    saveSettings: "Save Settings",
    noConflicts: "No scheduling conflicts detected!",
    noConflictsDesc: "Every class, teacher, room booking, and availability rule is perfectly balanced and aligned.",
    conflictsWarning: "Auto Conflict Check",
    warnings: "warnings",
    deconflictTooltip: "De-conflict this slot by clearing scheduled lessons",
    previewScheduledLessons: "Preview Scheduled Lessons",
    timetableGenerated: "Timetable Generated Successfully!",
    timetableGeneratedDesc: "Gemini successfully constructed a conflict-free roster placing lessons. All requested teacher availability constraints have been honored.",
    importantNotice: "Important Notice:",
    applyNoticeText: "Clicking \"Apply Schedule\" will replace any lessons currently placed on your timetable board. We recommend copying your project JSON string as a backup before executing.",
    howAiSchedulerWorks: "How the AI Scheduler Works:",
    aiSchedulerDesc: "Gemini AI maps all defined Class Cohorts, Teacher constraints, and Room rules. It resolves combinatorial constraints to yield a completely conflict-free weekly calendar.",
    aiSchedulerConfigDetails: "Currently configured in your workspace: {classes} classes, {teachers} teachers, and {allocations} total weekly lesson allocations requested.",
    customSchedulingDirectives: "Add Custom Scheduling Directives / Constraints (Optional)",
    customSchedulingPlaceholder: "e.g., 'Try to put core classes like Maths and Science in the mornings. Do not schedule classes for Mrs. Henderson on Thursday periods 1-3. Ensure Grade 10-A has Chemistry scheduled in the Chemistry Lab.'",
    aiSchedulerHelpText: "Speak in simple, clear English or Arabic constraints. Gemini will read them and do its absolute best to accommodate!",
    generationFailed: "Scheduling Generation Failed",
    goBackRefine: "Go Back / Refine",
    applyOverwriteTimetable: "Apply & Overwrite Timetable",
    generateAiSchedule: "Generate AI Schedule",
    loadingSteps: [
      "Parsing teacher rosters and availability preferences...",
      "Analyzing class cohort size constraints...",
      "Running combinatorial conflict optimization checks...",
      "Aligning classroom room allocations...",
      "Resolving double-booking bottleneck overlaps...",
      "Synthesizing pristine, conflict-free timetable grids..."
    ],
    geminiScheduleOptimizer: "Gemini AI Schedule Optimizer",
    geminiScheduleOptimizerSub: "Auto-generate a complete, conflict-free weekly timetable",
    emptyCellHint: "Click to select lesson",
    clearSlot: "Clear Slot",
    selectLessonToPlace: "Select Lesson to Place",
    selectLessonToPlaceDesc: "Choose an outstanding lesson allocation to assign to {day} at {slot} for {entityName}",
    noPendingAllocations: "No pending allocations available for this view.",
    viewWorkspaceDetails: "Workspace details",
    changeLang: "العربية",
    toggleDark: "Dark Mode",
    toggleLight: "Light Mode",
    activeWorkspace: "Active Workspace",
    gridSize: "Grid Dimensions",
    cellWidth: "Column Width",
    cellHeight: "Row Height",
    resetSize: "Reset Zoom"
  },
  ar: {
    appName: "كرونوبلان",
    subTitle: "مجدول الحصص التفاعلي بالسحب والإفلات • مدعوم بالذكاء الاصطناعي من جيميناي",
    workspace: "مساحة العمل",
    classes: "الفصول",
    teachers: "المعلمون",
    subjects: "المواد",
    rooms: "القاعات",
    scheduled: "المجدولة",
    allocatedHrs: "الساعات الموزعة",
    conflicts: "التعارضات",
    lessonPool: "حصيلة الحصص",
    setup: "الإعدادات",
    allocations: "التوزيعات",
    addTeacher: "إضافة معلم",
    addClass: "إضافة فصل",
    addSubject: "إضافة مادة",
    addRoom: "إضافة قاعة",
    addAllocation: "إضافة توزيع",
    manageDaysPeriods: "إدارة الأيام والفترات",
    backupJson: "نسخة احتياطية",
    restore: "استعادة",
    copyString: "نسخ النص",
    copied: "تم النسخ!",
    unassignedLessons: "الحصص غير الموزعة بعد",
    noAllocationsPlaced: "تم توزيع جميع الحصص بالكامل!",
    addMoreAllocations: "أضف المزيد من توزيع الحصص في علامة التبويب أعلاه لجدولتها.",
    dragLessonsTip: "اسحب الحصص إلى الجدول!",
    dragLessonsDesc: "هذه الحصص المتبقية المحسوبة من توزيعاتك. ما عليك سوى سحب بطاقة إلى أي خلية في الجدول، أو انقر على الخلية لاختيارها.",
    teacherRoster: "قائمة المعلمين",
    setAvailability: "تحديد المواعيد المتاحة",
    alwaysAvailable: "متاح دائمًا",
    availabilitySlots: "فترات محددة",
    newAllocation: "طلب توزيع حصص جديد",
    allocationDesc: "حدد الحصص المطلوبة لكل مادة وفصل. مثال: الرياضيات 4 مرات في الأسبوع لـ الصف العاشر-أ.",
    targetClass: "الفصل المستهدف *",
    selectClass: "-- اختر الفصل --",
    targetSubject: "المادة المستهدفة *",
    selectSubject: "-- اختر المادة --",
    assignedTeacher: "المعلم المعين *",
    selectTeacher: "-- اختر المعلم --",
    defaultRoom: "القاعة الافتراضية (اختياري)",
    noRoomVirtual: "-- بدون قاعة / افتراضي --",
    weeklySessions: "عدد الحصص الأسبوعية",
    saveAllocation: "حفظ التوزيع",
    definedAllocations: "التوزيعات المحددة",
    noAllocationsYet: "لم يتم تحديد أي توزيعات بعد.",
    classCohorts: "الفصول الدراسية",
    noClassesDefined: "لا توجد فصول محددة بعد.",
    subjectsRegistry: "سجل المواد",
    noSubjectsDefined: "لا توجد مواد محددة بعد.",
    physicalClassrooms: "القاعات الدراسية الفزيائية",
    noRoomsDefined: "لا توجد قاعات محددة بعد.",
    code: "الرمز",
    fullName: "الاسم الكامل",
    add: "إضافة",
    delete: "حذف",
    cancel: "إلغاء",
    save: "حفظ",
    renameProject: "إعادة تسمية المشروع",
    createNewProject: "إنشاء مشروع جديد",
    deleteProject: "حذف المشروع",
    projectDescriptionPlaceholder: "الوصف (اختياري)",
    currentWorkspaceProject: "مشروع مساحة العمل الحالي",
    availabilityTitle: "تحديد توفر المعلم",
    availabilityDesc: "قم بإلغاء تحديد الأوقات التي يكون فيها المعلم مشغولاً أو غير متاح. يمثل اللون الأخضر الساعات المتاحة.",
    available: "متاح",
    unavailable: "غير متاح",
    availabilityTip: "تلميح: إذا كان المعلم متاحاً طوال الأسبوع، فلا تغير أي فترات (اتركها جميعاً \"متاح\"). إذا كان لديه أوقات تدريس معينة (مثال: يدرس فقط بعد ظهر الثلاثاء)، فحدد تلك الفترات بـ \"متاح\" والآخرين بـ \"غير متاح\".",
    resetAlwaysAvailable: "إعادة تعيين كمتاح دائمًا",
    closeSave: "إغلاق وحفظ",
    classSchedule: "جدول الفصول",
    teacherSchedule: "جدول المعلمين",
    roomBooking: "حجز القاعات",
    for: "لـ",
    aiScheduler: "مجدول الذكاء الاصطناعي",
    exportWord: "تصدير Word",
    exportEverything: "التقرير الشامل (Word)",
    exportImage: "تصدير صورة PNG",
    printPdf: "طباعة / PDF",
    timeSlot: "الفترة الزمنية",
    recessBreak: "استراحة",
    recessBreakLabel: "استراحة / فسحة",
    manageDaysPeriodsTitle: "إدارة الأيام والفترات الزمنية",
    manageDaysPeriodsDesc: "أضف أو احذف أيام الدراسة، وحدد فترات الحصص، وقم بتعيين فترات الاستراحة المخصصة (مثل الفسحة أو الغداء).",
    schoolDays: "أيام الدراسة",
    addDay: "إضافة يوم",
    addDayPlaceholder: "مثال: السبت",
    lessonPeriodsAndBreaks: "فترات الحصص والاستراحات",
    addNewPeriodBreak: "إضافة فترة / استراحة جديدة",
    slotName: "اسم الفترة/الاستراحة",
    slotNamePlaceholder: "مثال: الحصة 1، الغداء، الفسحة",
    startTime: "وقت البدء",
    endTime: "وقت الانتهاء",
    isBreakSlot: "هل هذه فترة استراحة مدرسية؟ (مثال: الغداء، الفسحة)",
    yesBreak: "نعم، هذه استراحة",
    noPeriod: "لا، هذه حصة دراسية",
    saveSettings: "حفظ الإعدادات",
    noConflicts: "لم يتم اكتشاف أي تعارضات في الجدول!",
    noConflictsDesc: "كل فصل، معلم، حجز قاعة، وقواعد توفر المعلمين متوازنة ومتوافقة تماماً.",
    conflictsWarning: "فحص التعارضات التلقائي",
    warnings: "تنبيهات",
    deconflictTooltip: "حل هذا التعارض عن طريق مسح الحصص المجدولة",
    previewScheduledLessons: "معاينة الحصص المجدولة",
    timetableGenerated: "تم إنشاء الجدول بنجاح!",
    timetableGeneratedDesc: "نجح الذكاء الاصطناعي من جيميناي في بناء جدول خالٍ من التعارضات وتوزيع الحصص مع احترام شروط توفر المعلمين.",
    importantNotice: "تنبيه هام:",
    applyNoticeText: "النقر على \"تطبيق الجدول\" سيستبدل أي حصص موجودة حالياً على لوحة الجدول. ننصح بأخذ نسخة احتياطية أولاً.",
    howAiSchedulerWorks: "كيف يعمل مجدول الذكاء الاصطناعي:",
    aiSchedulerDesc: "يقوم الذكاء الاصطناعي جيميناي برسم خرائط لجميع الفصول والمعلمين والقاعات وشروط توفرهم وحل التعارضات المعقدة لتقديم جدول مثالي وخالٍ تماماً من المشاكل.",
    aiSchedulerConfigDetails: "تم إعداد مسبق في مساحة العمل الخاصة بك: {classes} فصول، {teachers} معلمين، و {allocations} إجمالي الحصص المطلوبة توزيعها أسبوعياً.",
    customSchedulingDirectives: "إضافة توجيهات / شروط جدولة مخصصة (اختياري)",
    customSchedulingPlaceholder: "مثال: 'حاول وضع المواد الأساسية مثل الرياضيات والعلوم في الصباح. لا تقم بجدولة حصص للأستاذة هند يوم الخميس في الحصص الثلاث الأولى.'",
    aiSchedulerHelpText: "تحدث باللغة الإنجليزية أو العربية البسيطة. سيقرأ جيميناي شروطك ويبذل قصارى جهده لتطبيقها!",
    generationFailed: "فشل إنشاء الجدول",
    goBackRefine: "رجوع وتعديل",
    applyOverwriteTimetable: "تطبيق واستبدال الجدول",
    generateAiSchedule: "إنشاء الجدول بالذكاء الاصطناعي",
    loadingSteps: [
      "جاري تحليل تفضيلات المعلمين وتوفرهم...",
      "جاري دراسة قيود وأحجام الفصول الدراسية...",
      "جاري تشغيل خوارزميات فحص وحل التعارضات...",
      "جاري مواءمة توزيع القاعات المدرسية الفزيائية...",
      "جاري فك تشابك تداخل الحصص المزدوجة...",
      "جاري إخراج جدول دراسي منسق وخالٍ من التعارضات..."
    ],
    geminiScheduleOptimizer: "مجدول جيميناي الذكي",
    geminiScheduleOptimizerSub: "توليد تلقائي لجدول أسبوعي متكامل خالٍ من التعارضات",
    emptyCellHint: "انقر لاختيار حصة",
    clearSlot: "مسح الخلية",
    selectLessonToPlace: "اختر حصة لوضعها",
    selectLessonToPlaceDesc: "اختر من الحصص غير المجدولة لتعيينها في يوم {day} فترة {slot} لـ {entityName}",
    noPendingAllocations: "لا توجد حصص متبقية للتوزيع في هذا العرض.",
    viewWorkspaceDetails: "تفاصيل مساحة العمل",
    changeLang: "English",
    toggleDark: "الوضع الداكن",
    toggleLight: "الوضع المضيء",
    activeWorkspace: "مساحة العمل النشطة",
    gridSize: "أبعاد الجدول",
    cellWidth: "عرض العمود",
    cellHeight: "ارتفاع الصف",
    resetSize: "إعادة تعيين الحجم"
  }
};

export const WEEKDAYS = [
  { id: "Monday", en: "Monday", ar: "الاثنين" },
  { id: "Tuesday", en: "Tuesday", ar: "الثلاثاء" },
  { id: "Wednesday", en: "Wednesday", ar: "الأربعاء" },
  { id: "Thursday", en: "Thursday", ar: "الخميس" },
  { id: "Friday", en: "Friday", ar: "الجمعة" },
  { id: "Saturday", en: "Saturday", ar: "السبت" },
  { id: "Sunday", en: "Sunday", ar: "الأحد" }
];

export function parseTimeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const clean = timeStr.trim().toLowerCase();
  
  // Match patterns like "08:30 pm", "8 am", "14:25", "8:00"
  const match = clean.match(/^(\d+)(?::(\d+))?\s*(am|pm|ص|م)?/i);
  if (!match) return 0;
  
  let hours = parseInt(match[1], 10);
  let minutes = match[2] ? parseInt(match[2], 10) : 0;
  const ampm = match[3];
  
  if (ampm) {
    const ampmLower = ampm.toLowerCase();
    if (ampmLower === "pm" || ampmLower === "م") {
      if (hours < 12) hours += 12;
    } else if (ampmLower === "am" || ampmLower === "ص") {
      if (hours === 12) hours = 0;
    }
  }
  
  return hours * 60 + minutes;
}

export function formatTimeTo12Hour(timeStr: string, lang: Language): string {
  if (!timeStr) return "";
  const totalMinutes = parseTimeToMinutes(timeStr);
  let hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  
  const isPM = hours >= 12;
  let displayHours = hours % 12;
  if (displayHours === 0) displayHours = 12;
  
  const ampm = isPM 
    ? (lang === "ar" ? "م" : "PM") 
    : (lang === "ar" ? "ص" : "AM");
  
  const minuteStr = minutes.toString().padStart(2, "0");
  return `${displayHours}:${minuteStr} ${ampm}`;
}

export function sortDays(days: string[]): string[] {
  if (!days) return [];
  return [...days].sort((a, b) => {
    const indexA = WEEKDAYS.findIndex(w => 
      w.id.toLowerCase() === a.trim().toLowerCase() ||
      w.en.toLowerCase() === a.trim().toLowerCase() ||
      w.ar === a.trim()
    );
    const indexB = WEEKDAYS.findIndex(w => 
      w.id.toLowerCase() === b.trim().toLowerCase() ||
      w.en.toLowerCase() === b.trim().toLowerCase() ||
      w.ar === b.trim()
    );
    const valA = indexA === -1 ? 999 : indexA;
    const valB = indexB === -1 ? 999 : indexB;
    return valA - valB;
  });
}

export function sortTimeSlots<T extends { startTime: string }>(slots: T[]): T[] {
  if (!slots) return [];
  return [...slots].sort((a, b) => {
    return parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime);
  });
}

export function getLocalizedDayName(dayStr: string, lang: Language): string {
  if (!dayStr) return "";
  const cleanStr = dayStr.trim();
  const weekday = WEEKDAYS.find(w => 
    w.id.toLowerCase() === cleanStr.toLowerCase() ||
    w.en.toLowerCase() === cleanStr.toLowerCase() ||
    w.ar === cleanStr
  );
  if (weekday) {
    return lang === "ar" ? weekday.ar : weekday.en;
  }
  return dayStr;
}

export function getCanonicalDayId(dayStr: string): string {
  if (!dayStr) return "";
  const cleanStr = dayStr.trim();
  const weekday = WEEKDAYS.find(w => 
    w.id.toLowerCase() === cleanStr.toLowerCase() ||
    w.en.toLowerCase() === cleanStr.toLowerCase() ||
    w.ar === cleanStr
  );
  return weekday ? weekday.id : dayStr;
}

export function getLocalizedSlotName(slotName: string, lang: Language): string {
  if (!slotName) return "";
  const cleanName = slotName.trim();
  const lower = cleanName.toLowerCase();
  
  if (lower === "break" || lower === "recess" || lower === "recess / break" || lower === "recess break" || cleanName === "استراحة" || cleanName === "فسحة") {
    return lang === "ar" ? "استراحة" : "Break";
  }
  if (lower === "lunch" || cleanName === "غداء") {
    return lang === "ar" ? "غداء" : "Lunch";
  }
  
  const periodMatch = cleanName.match(/(?:Period|period|الحصة)\s*(\d+)/i);
  if (periodMatch) {
    const num = periodMatch[1];
    return lang === "ar" ? `الحصة ${num}` : `Period ${num}`;
  }
  
  const ordinals: Array<{ en: string; ar: string }> = [
    { en: "Period 1", ar: "الحصة 1" },
    { en: "Period 2", ar: "الحصة 2" },
    { en: "Period 3", ar: "الحصة 3" },
    { en: "Period 4", ar: "الحصة 4" },
    { en: "Period 5", ar: "الحصة 5" },
    { en: "Period 6", ar: "الحصة 6" },
    { en: "Period 7", ar: "الحصة 7" },
    { en: "Period 8", ar: "الحصة 8" },
    { en: "Period 9", ar: "الحصة 9" },
    { en: "Period 10", ar: "الحصة 10" },
    { en: "First Period", ar: "الحصة الأولى" },
    { en: "Second Period", ar: "الحصة الثانية" },
    { en: "Third Period", ar: "الحصة الثالثة" },
    { en: "Fourth Period", ar: "الحصة الرابعة" },
    { en: "Fifth Period", ar: "الحصة الخامسة" },
    { en: "Sixth Period", ar: "الحصة السادسة" },
    { en: "Seventh Period", ar: "الحصة السابعة" },
    { en: "Eighth Period", ar: "الحصة الثامنة" },
  ];
  
  const found = ordinals.find(o => 
    o.en.toLowerCase() === lower || 
    o.ar === cleanName
  );
  if (found) {
    return lang === "ar" ? found.ar : found.en;
  }
  
  return slotName;
}

