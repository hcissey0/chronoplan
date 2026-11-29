import React, { useState, useRef, useEffect } from "react";
import { 
  Project, Class, Teacher, Subject, Room, LessonAllocation, Lesson 
} from "../types";
import { 
  Plus, Trash2, GraduationCap, Users, BookOpen, MapPin, 
  Calendar, Download, Upload, Copy, Save, Sparkles, Check, HelpCircle, X, Moon, Sun, Clock, AlertCircle, Search, Pencil
} from "lucide-react";
import { translations, Language, WEEKDAYS, getLocalizedDayName, getLocalizedSlotName, getCanonicalDayId, formatTimeTo12Hour } from "../utils/translations";

interface SidebarProps {
  project: Project;
  projects: Project[];
  onSelectProject: (id: string) => void;
  onCreateProject: (name: string, desc: string) => void;
  onUpdateProject: (updated: Project) => void;
  onDeleteProject: (id: string) => void;
  onImportProject: (imported: Project) => void;
  activeEntityTab: string;
  setActiveEntityTab: (tab: string) => void;
  lang: Language;
  theme: "light" | "dark";
  onDragStart?: (item: any) => void;
  onDragEnd?: () => void;
}

const COLORS = [
  "indigo", "emerald", "violet", "sky", "amber", "rose", "cyan", "orange", "teal", "fuchsia"
];

export const COLOR_CLASSES: {
  [key: string]: {
    bg: string;
    text: string;
    border: string;
    darkBg: string;
    darkText: string;
    darkBorder: string;
    accent: string;
  };
} = {
  indigo: {
    bg: "bg-indigo-50/90",
    text: "text-indigo-700",
    border: "border-indigo-200/90",
    darkBg: "dark:bg-indigo-950/45",
    darkText: "dark:text-indigo-300",
    darkBorder: "dark:border-indigo-800/70",
    accent: "bg-indigo-600 dark:bg-indigo-500",
  },
  emerald: {
    bg: "bg-emerald-50/90",
    text: "text-emerald-700",
    border: "border-emerald-200/90",
    darkBg: "dark:bg-emerald-950/45",
    darkText: "dark:text-emerald-300",
    darkBorder: "dark:border-emerald-800/70",
    accent: "bg-emerald-600 dark:bg-emerald-500",
  },
  violet: {
    bg: "bg-violet-50/90",
    text: "text-violet-700",
    border: "border-violet-200/90",
    darkBg: "dark:bg-violet-950/45",
    darkText: "dark:text-violet-300",
    darkBorder: "dark:border-violet-800/70",
    accent: "bg-violet-600 dark:bg-violet-500",
  },
  sky: {
    bg: "bg-sky-50/90",
    text: "text-sky-700",
    border: "border-sky-200/90",
    darkBg: "dark:bg-sky-950/45",
    darkText: "dark:text-sky-300",
    darkBorder: "dark:border-sky-800/70",
    accent: "bg-sky-600 dark:bg-sky-500",
  },
  amber: {
    bg: "bg-amber-50/90",
    text: "text-amber-700",
    border: "border-amber-200/90",
    darkBg: "dark:bg-amber-950/45",
    darkText: "dark:text-amber-300",
    darkBorder: "dark:border-amber-800/70",
    accent: "bg-amber-600 dark:bg-amber-500",
  },
  rose: {
    bg: "bg-rose-50/90",
    text: "text-rose-700",
    border: "border-rose-200/90",
    darkBg: "dark:bg-rose-950/45",
    darkText: "dark:text-rose-300",
    darkBorder: "dark:border-rose-800/70",
    accent: "bg-rose-600 dark:bg-rose-500",
  },
  cyan: {
    bg: "bg-cyan-50/90",
    text: "text-cyan-700",
    border: "border-cyan-200/90",
    darkBg: "dark:bg-cyan-950/45",
    darkText: "dark:text-cyan-300",
    darkBorder: "dark:border-cyan-800/70",
    accent: "bg-cyan-600 dark:bg-cyan-500",
  },
  orange: {
    bg: "bg-orange-50/90",
    text: "text-orange-700",
    border: "border-orange-200/90",
    darkBg: "dark:bg-orange-950/45",
    darkText: "dark:text-orange-300",
    darkBorder: "dark:border-orange-800/70",
    accent: "bg-orange-600 dark:bg-orange-500",
  },
  teal: {
    bg: "bg-teal-50/90",
    text: "text-teal-700",
    border: "border-teal-200/90",
    darkBg: "dark:bg-teal-950/45",
    darkText: "dark:text-teal-300",
    darkBorder: "dark:border-teal-800/70",
    accent: "bg-teal-600 dark:bg-teal-500",
  },
  fuchsia: {
    bg: "bg-fuchsia-50/90",
    text: "text-fuchsia-700",
    border: "border-fuchsia-200/90",
    darkBg: "dark:bg-fuchsia-950/45",
    darkText: "dark:text-fuchsia-300",
    darkBorder: "dark:border-fuchsia-800/70",
    accent: "bg-fuchsia-600 dark:bg-fuchsia-500",
  },
};

export default function Sidebar({
  project,
  projects,
  onSelectProject,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
  onImportProject,
  activeEntityTab,
  setActiveEntityTab,
  lang,
  theme,
  onDragStart,
  onDragEnd
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[lang];
  const isRtl = lang === "ar";
  
  // Project Admin States
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProjName, setNewProjName] = useState("");
  const [newProjDesc, setNewProjDesc] = useState("");
  const [isEditingProjDetails, setIsEditingProjDetails] = useState(false);
  const [editProjName, setEditProjName] = useState(project.name);
  const [editProjDesc, setEditProjDesc] = useState(project.description);

  // Custom iframe-safe dialog states
  const [confirmModal, setConfirmModal] = useState<{ message: string; onConfirm: () => void } | null>(null);
  const [alertModal, setAlertModal] = useState<{ message: string } | null>(null);

  // Modal Open States (Transforms in-page forms into elegant modals)
  const [showAddTeacherModal, setShowAddTeacherModal] = useState(false);
  const [showAddAllocationModal, setShowAddAllocationModal] = useState(false);
  const [showAddClassModal, setShowAddClassModal] = useState(false);
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [showManageDaysPeriodsModal, setShowManageDaysPeriodsModal] = useState(false);

  // Forms Input States
  const [classInput, setClassInput] = useState("");
  
  const [teacherName, setTeacherName] = useState("");
  const [teacherColor, setTeacherColor] = useState("indigo");
  const [selectedTeacherForAvail, setSelectedTeacherForAvail] = useState<Teacher | null>(null);

  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");

  const [roomName, setRoomName] = useState("");

  // Allocation States
  const [allocClassId, setAllocClassId] = useState("");
  const [allocJointClassIds, setAllocJointClassIds] = useState<string[]>([]);
  const [allocSubjectId, setAllocSubjectId] = useState("");
  const [allocTeacherId, setAllocTeacherId] = useState("");
  const [allocRoomId, setAllocRoomId] = useState("");
  const [allocCount, setAllocCount] = useState(2);
  const [allocCountInput, setAllocCountInput] = useState("2");

  // Days & Periods management state
  const [newDayInput, setNewDayInput] = useState("");
  const [newPeriodName, setNewPeriodName] = useState("");
  const [newPeriodStart, setNewPeriodStart] = useState("");
  const [newPeriodEnd, setNewPeriodEnd] = useState("");
  const [newPeriodIsBreak, setNewPeriodIsBreak] = useState(false);

  // JSON copy state
  const [copied, setCopied] = useState(false);

  // Search & Filter States
  const [poolSearch, setPoolSearch] = useState("");
  const [teacherSearch, setTeacherSearch] = useState("");
  const [allocSearch, setAllocSearch] = useState("");

  // Edit Entity States
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [editClassNameInput, setEditClassNameInput] = useState("");

  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [editTeacherNameInput, setEditTeacherNameInput] = useState("");
  const [editTeacherColorInput, setEditTeacherColorInput] = useState("indigo");

  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [editSubjectNameInput, setEditSubjectNameInput] = useState("");
  const [editSubjectCodeInput, setEditSubjectCodeInput] = useState("");

  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [editRoomNameInput, setEditRoomNameInput] = useState("");

  const [editingAllocation, setEditingAllocation] = useState<LessonAllocation | null>(null);
  const [editAllocClassId, setEditAllocClassId] = useState("");
  const [editAllocJointClassIds, setEditAllocJointClassIds] = useState<string[]>([]);
  const [editAllocSubjectId, setEditAllocSubjectId] = useState("");
  const [editAllocTeacherId, setEditAllocTeacherId] = useState("");
  const [editAllocRoomId, setEditAllocRoomId] = useState("");
  const [editAllocCount, setEditAllocCount] = useState(2);
  const [editAllocCountInput, setEditAllocCountInput] = useState("2");
  const [inlineEditingAllocId, setInlineEditingAllocId] = useState<string | null>(null);
  const [inlineAllocCountInput, setInlineAllocCountInput] = useState("");

  useEffect(() => {
    if (showManageDaysPeriodsModal && project.timeSlots.length > 0) {
      const lastSlot = project.timeSlots[project.timeSlots.length - 1];
      if (lastSlot && lastSlot.endTime && !newPeriodStart) {
        setNewPeriodStart(lastSlot.endTime);
      }
    }
  }, [showManageDaysPeriodsModal, project.timeSlots, newPeriodStart]);

  useEffect(() => {
    const addedDayIds = new Set(project.days.map(d => getCanonicalDayId(d)));
    const availableDaysToAdd = WEEKDAYS.filter(w => !addedDayIds.has(w.id));
    if (availableDaysToAdd.length > 0) {
      const isCurrentInputValid = availableDaysToAdd.some(w => w.id === newDayInput);
      if (!isCurrentInputValid) {
        setNewDayInput(availableDaysToAdd[0].id);
      }
    } else {
      setNewDayInput("");
    }
  }, [showManageDaysPeriodsModal, project.days, newDayInput]);

  // -------------------------------------------------------------
  // Event Handlers for Projects
  // -------------------------------------------------------------
  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) return;
    onCreateProject(newProjName, newProjDesc);
    setNewProjName("");
    setNewProjDesc("");
    setShowNewProject(false);
  };

  const handleSaveProjDetails = () => {
    onUpdateProject({
      ...project,
      name: editProjName,
      description: editProjDesc
    });
    setIsEditingProjDetails(false);
  };

  const exportProjectJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(project, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${project.name.replace(/\s+/g, '_')}_timetable_backup.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importProjectJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && parsed.name && Array.isArray(parsed.classes)) {
          onImportProject(parsed);
          setAlertModal({
            message: lang === "ar" ? "تم استيراد المشروع بنجاح!" : "Project imported successfully!"
          });
        } else {
          setAlertModal({
            message: lang === "ar" ? "تنسيق غير صالح." : "Invalid file format. Please import a valid Timetable Project JSON backup."
          });
        }
      } catch (err) {
        setAlertModal({
          message: "Error parsing JSON file: " + err
        });
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const copyJSONToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(project, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // -------------------------------------------------------------
  // Handlers for Classes
  // -------------------------------------------------------------
  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classInput.trim()) return;
    
    if (project.classes.some(c => c.name.toLowerCase() === classInput.trim().toLowerCase())) {
      setAlertModal({
        message: lang === "ar" ? "هذا الفصل موجود بالفعل." : "A class with this name already exists."
      });
      return;
    }

    const newClass: Class = {
      id: `class-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      name: classInput.trim()
    };

    onUpdateProject({
      ...project,
      classes: [...project.classes, newClass]
    });
    setClassInput("");
    setShowAddClassModal(false);
  };

  const handleDeleteClass = (id: string) => {
    setConfirmModal({
      message: lang === "ar" ? "هل أنت متأكد؟ سيؤدي ذلك أيضاً لحذف الحصص الموزعة له." : "Are you sure? Removing this class will also delete any associated allocations and scheduled lessons.",
      onConfirm: () => {
        onUpdateProject({
          ...project,
          classes: project.classes.filter(c => c.id !== id),
          allocations: project.allocations.filter(a => a.classId !== id),
          lessons: project.lessons.filter(l => l.classId !== id)
        });
      }
    });
  };

  // -------------------------------------------------------------
  // Handlers for Teachers
  // -------------------------------------------------------------
  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherName.trim()) return;

    const newTeacher: Teacher = {
      id: `teacher-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      name: teacherName.trim(),
      color: teacherColor,
      availability: []
    };

    onUpdateProject({
      ...project,
      teachers: [...project.teachers, newTeacher]
    });
    setTeacherName("");
    setShowAddTeacherModal(false);
  };

  const handleDeleteTeacher = (id: string) => {
    setConfirmModal({
      message: lang === "ar" ? "هل أنت متأكد؟ سيتم حذف توزيعاته وجدوله." : "Are you sure? Removing this teacher will also delete any associated allocations and scheduled lessons.",
      onConfirm: () => {
        onUpdateProject({
          ...project,
          teachers: project.teachers.filter(t => t.id !== id),
          allocations: project.allocations.filter(a => a.teacherId !== id),
          lessons: project.lessons.filter(l => l.teacherId !== id)
        });
      }
    });
  };

  const getSanitizedAvailability = (avail: string[]) => {
    // 1. Filter out obsolete slots
    const activeAvail = (avail || []).filter(slotKey => {
      const parts = slotKey.split("-");
      if (parts.length !== 2) return false;
      const [dayId, periodId] = parts;
      const dayExists = project.days.includes(dayId);
      const slotExists = project.timeSlots.some(s => s.id === periodId && !s.isBreak);
      return dayExists && slotExists;
    });

    // 2. Count total active non-break slots
    const allActiveSlots: string[] = [];
    project.days.forEach(d => {
      project.timeSlots.filter(s => !s.isBreak).forEach(s => {
        allActiveSlots.push(`${d}-${s.id}`);
      });
    });

    // 3. If fully available, return []
    const isFullyAvailable = allActiveSlots.every(slot => activeAvail.includes(slot));
    if (isFullyAvailable) {
      return [];
    }
    return activeAvail;
  };

  const handleToggleAvailability = (teacherId: string, day: string, periodId: string) => {
    const slotKey = `${day}-${periodId}`;
    const updatedTeachers = project.teachers.map(t => {
      if (t.id === teacherId) {
        const currentAvail = t.availability || [];
        const isCurrentlyAvailable = currentAvail.includes(slotKey);
        
        let newAvail = [];
        if (isCurrentlyAvailable) {
          newAvail = currentAvail.filter(slot => slot !== slotKey);
        } else {
          newAvail = [...currentAvail, slotKey];
        }
        return { ...t, availability: getSanitizedAvailability(newAvail) };
      }
      return t;
    });

    onUpdateProject({
      ...project,
      teachers: updatedTeachers
    });

    const updatedT = updatedTeachers.find(t => t.id === teacherId);
    if (updatedT) setSelectedTeacherForAvail(updatedT);
  };

  // -------------------------------------------------------------
  // Handlers for Subjects
  // -------------------------------------------------------------
  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectName.trim() || !subjectCode.trim()) return;

    const code = subjectCode.trim().toUpperCase();
    if (project.subjects.some(s => s.code === code)) {
      setAlertModal({
        message: lang === "ar" ? "رمز المادة هذا مسجل بالفعل." : "A subject with this code already exists."
      });
      return;
    }

    const newSubject: Subject = {
      id: `subject-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      name: subjectName.trim(),
      code: code
    };

    onUpdateProject({
      ...project,
      subjects: [...project.subjects, newSubject]
    });
    setSubjectName("");
    setSubjectCode("");
    setShowAddSubjectModal(false);
  };

  const handleDeleteSubject = (id: string) => {
    setConfirmModal({
      message: lang === "ar" ? "هل أنت متأكد؟ سيتم حذف حصص المادة وجدولها." : "Are you sure? Removing this subject will also delete any associated allocations and scheduled lessons.",
      onConfirm: () => {
        onUpdateProject({
          ...project,
          subjects: project.subjects.filter(s => s.id !== id),
          allocations: project.allocations.filter(a => a.subjectId !== id),
          lessons: project.lessons.filter(l => l.subjectId !== id)
        });
      }
    });
  };

  // -------------------------------------------------------------
  // Handlers for Rooms
  // -------------------------------------------------------------
  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomName.trim()) return;

    const newRoom: Room = {
      id: `room-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      name: roomName.trim()
    };

    onUpdateProject({
      ...project,
      rooms: [...project.rooms, newRoom]
    });
    setRoomName("");
    setShowAddRoomModal(false);
  };

  const handleDeleteRoom = (id: string) => {
    setConfirmModal({
      message: lang === "ar" ? "إزالة القاعة ستلغي تعيينها من الجدول. متابعة؟" : "Removing this room will unassign it from existing allocations and lessons. Continue?",
      onConfirm: () => {
        onUpdateProject({
          ...project,
          rooms: project.rooms.filter(r => r.id !== id),
          allocations: project.allocations.map(a => a.roomId === id ? { ...a, roomId: undefined } : a),
          lessons: project.lessons.map(l => l.roomId === id ? { ...l, roomId: undefined } : l)
        });
      }
    });
  };

  // -------------------------------------------------------------
  // Handlers for Allocations
  // -------------------------------------------------------------
  const handleAddAllocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocClassId || !allocSubjectId || !allocTeacherId) {
      setAlertModal({
        message: lang === "ar" ? "يرجى تحديد الفصل والمادة والمعلم أولاً." : "Please select a Class, Subject, and Teacher."
      });
      return;
    }

    const existingIndex = project.allocations.findIndex(
      a => a.classId === allocClassId && 
           a.subjectId === allocSubjectId && 
           a.teacherId === allocTeacherId &&
           JSON.stringify(a.jointClassIds || []) === JSON.stringify(allocJointClassIds)
    );

    const parsedInput = parseInt(allocCountInput, 10);
    const sanitizedCount = !Number.isNaN(parsedInput) && parsedInput >= 1 ? parsedInput : 1;

    if (existingIndex > -1) {
      const updatedAllocations = [...project.allocations];
      updatedAllocations[existingIndex].weeklyCount = sanitizedCount;
      if (allocRoomId) updatedAllocations[existingIndex].roomId = allocRoomId;
      onUpdateProject({ ...project, allocations: updatedAllocations });
    } else {
      const newAlloc: LessonAllocation = {
        id: `alloc-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        classId: allocClassId,
        jointClassIds: allocJointClassIds.length > 0 ? allocJointClassIds : undefined,
        subjectId: allocSubjectId,
        teacherId: allocTeacherId,
        roomId: allocRoomId || undefined,
        weeklyCount: sanitizedCount
      };
      onUpdateProject({
        ...project,
        allocations: [...project.allocations, newAlloc]
      });
    }

    setAllocClassId("");
    setAllocJointClassIds([]);
    setAllocSubjectId("");
    setAllocTeacherId("");
    setAllocRoomId("");
    setAllocCount(2);
    setAllocCountInput("2");
    setShowAddAllocationModal(false);
  };

  const handleDeleteAllocation = (id: string) => {
    setConfirmModal({
      message: lang === "ar" ? "حذف التوزيع لن يزيل الحصص المجدولة بالفعل ولكنه سيلغي تتبعها." : "Are you sure? Removing this allocation will NOT delete lessons already placed on the grid, but they will no longer be tracked as an allocation.",
      onConfirm: () => {
        onUpdateProject({
          ...project,
          allocations: project.allocations.filter(a => a.id !== id)
        });
      }
    });
  };

  // -------------------------------------------------------------
  // Handlers for Editing Entities
  // -------------------------------------------------------------
  const handleSaveClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClass || !editClassNameInput.trim()) return;

    if (project.classes.some(c => c.id !== editingClass.id && c.name.toLowerCase() === editClassNameInput.trim().toLowerCase())) {
      setAlertModal({
        message: lang === "ar" ? "هذا الاسم مستخدم بالفعل لفصل آخر." : "Another class with this name already exists."
      });
      return;
    }

    onUpdateProject({
      ...project,
      classes: project.classes.map(c => c.id === editingClass.id ? { ...c, name: editClassNameInput.trim() } : c)
    });
    setEditingClass(null);
    setEditClassNameInput("");
  };

  const handleSaveTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeacher || !editTeacherNameInput.trim()) return;

    onUpdateProject({
      ...project,
      teachers: project.teachers.map(t => t.id === editingTeacher.id ? { ...t, name: editTeacherNameInput.trim(), color: editTeacherColorInput } : t)
    });
    setEditingTeacher(null);
    setEditTeacherNameInput("");
  };

  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubject || !editSubjectNameInput.trim() || !editSubjectCodeInput.trim()) return;

    const code = editSubjectCodeInput.trim().toUpperCase();
    if (project.subjects.some(s => s.id !== editingSubject.id && s.code === code)) {
      setAlertModal({
        message: lang === "ar" ? "رمز المادة هذا مسجل بالفعل لمادة أخرى." : "Another subject already uses this code."
      });
      return;
    }

    onUpdateProject({
      ...project,
      subjects: project.subjects.map(s => s.id === editingSubject.id ? { ...s, name: editSubjectNameInput.trim(), code } : s)
    });
    setEditingSubject(null);
    setEditSubjectNameInput("");
    setEditSubjectCodeInput("");
  };

  const handleSaveRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoom || !editRoomNameInput.trim()) return;

    onUpdateProject({
      ...project,
      rooms: project.rooms.map(r => r.id === editingRoom.id ? { ...r, name: editRoomNameInput.trim() } : r)
    });
    setEditingRoom(null);
    setEditRoomNameInput("");
  };

  const handleSaveAllocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAllocation || !editAllocClassId || !editAllocSubjectId || !editAllocTeacherId) return;

    const oldClassId = editingAllocation.classId;
    const oldSubjectId = editingAllocation.subjectId;
    const oldTeacherId = editingAllocation.teacherId;
    const oldJointClassIds = editingAllocation.jointClassIds || [];

    // Check if another allocation with these new identifiers already exists
    const duplicate = project.allocations.find(
      a => a.id !== editingAllocation.id &&
           a.classId === editAllocClassId &&
           a.subjectId === editAllocSubjectId &&
           a.teacherId === editAllocTeacherId &&
           JSON.stringify(a.jointClassIds || []) === JSON.stringify(editAllocJointClassIds)
    );
    if (duplicate) {
      setAlertModal({
        message: lang === "ar" 
          ? "توجد حصة توزيع مطابقة لهذا الفصل والمادة والمعلم بالفعل بنفس الفصول المشتركة." 
          : "An allocation with this combination of class, subject, teacher, and joint classes already exists."
      });
      return;
    }

    // Update matching lessons
    const updatedLessons = project.lessons.map(l => {
      const matchClass = l.classId === oldClassId;
      const matchSubject = l.subjectId === oldSubjectId;
      const matchTeacher = l.teacherId === oldTeacherId;
      const matchJoints = JSON.stringify(l.jointClassIds || []) === JSON.stringify(oldJointClassIds);
      if (matchClass && matchSubject && matchTeacher && matchJoints) {
        return {
          ...l,
          classId: editAllocClassId,
          jointClassIds: editAllocJointClassIds.length > 0 ? editAllocJointClassIds : undefined,
          subjectId: editAllocSubjectId,
          teacherId: editAllocTeacherId,
          roomId: editAllocRoomId || undefined
        };
      }
      return l;
    });

    const parsedInput = parseInt(editAllocCountInput, 10);
    const sanitizedCount = !Number.isNaN(parsedInput) && parsedInput >= 1 ? parsedInput : 1;

    const updatedAllocations = project.allocations.map(a => {
      if (a.id === editingAllocation.id) {
        return {
          ...a,
          classId: editAllocClassId,
          jointClassIds: editAllocJointClassIds.length > 0 ? editAllocJointClassIds : undefined,
          subjectId: editAllocSubjectId,
          teacherId: editAllocTeacherId,
          roomId: editAllocRoomId || undefined,
          weeklyCount: sanitizedCount
        };
      }
      return a;
    });

    onUpdateProject({
      ...project,
      allocations: updatedAllocations,
      lessons: updatedLessons
    });

    setEditingAllocation(null);
  };

  const handleInlineWeeklyCountChange = (allocId: string, nextCount: number) => {
    const sanitizedCount = Math.max(1, Math.floor(nextCount));
    const current = project.allocations.find(a => a.id === allocId);
    if (!current || current.weeklyCount === sanitizedCount) return;
    onUpdateProject({
      ...project,
      allocations: project.allocations.map(a =>
        a.id === allocId ? { ...a, weeklyCount: sanitizedCount } : a
      )
    });
  };

  // -------------------------------------------------------------
  // Days and Periods settings
  // -------------------------------------------------------------
  const handleAddDay = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanDay = getCanonicalDayId(newDayInput.trim());
    if (!cleanDay) return;

    const canonicalDays = project.days.map(d => getCanonicalDayId(d));
    if (canonicalDays.includes(cleanDay)) {
      setAlertModal({
        message: lang === "ar" ? "هذا اليوم مضاف بالفعل" : "This day is already added"
      });
      return;
    }

    onUpdateProject({
      ...project,
      days: [...project.days, cleanDay]
    });
    // Auto reset to next available day is handled by useEffect
  };

  const handleDeleteDay = (dayToDelete: string) => {
    if (project.days.length <= 1) {
      setAlertModal({
        message: lang === "ar" ? "يجب بقاء يوم واحد على الأقل" : "At least one day must remain"
      });
      return;
    }
    setConfirmModal({
      message: lang === "ar" ? `هل ترغب بحذف يوم ${dayToDelete}؟ سيتم حذف الحصص المقترنة به.` : `Are you sure you want to delete ${dayToDelete}? All scheduled lessons on this day will be removed.`,
      onConfirm: () => {
        onUpdateProject({
          ...project,
          days: project.days.filter(d => d !== dayToDelete),
          lessons: project.lessons.filter(l => l.day !== dayToDelete)
        });
      }
    });
  };

  const handleAddPeriod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPeriodName.trim() || !newPeriodStart || !newPeriodEnd) return;

    if (newPeriodStart >= newPeriodEnd) {
      setAlertModal({
        message: lang === "ar"
          ? "يجب أن يكون وقت البدء قبل وقت الانتهاء."
          : "Start time must be before end time."
      });
      return;
    }

    // Check for overlap: slotA.start < slotB.end AND slotB.start < slotA.end
    const overlaps = project.timeSlots.some(slot => {
      return newPeriodStart < slot.endTime && slot.startTime < newPeriodEnd;
    });

    if (overlaps) {
      setAlertModal({
        message: lang === "ar"
          ? "عذراً، هذا الوقت يتداخل مع فترة زمنية مضافة بالفعل."
          : "This period overlaps with an existing time slot."
      });
      return;
    }

    const newSlot = {
      id: `slot-${Date.now()}`,
      name: newPeriodName.trim(),
      startTime: newPeriodStart,
      endTime: newPeriodEnd,
      isBreak: newPeriodIsBreak,
      breakName: newPeriodIsBreak ? newPeriodName.trim() : undefined
    };

    // Sort chronologically by startTime
    const sortedSlots = [...project.timeSlots, newSlot].sort((a, b) => {
      return a.startTime.localeCompare(b.startTime);
    });

    onUpdateProject({
      ...project,
      timeSlots: sortedSlots
    });

    // UX: auto-set next start time to this end time
    setNewPeriodName("");
    setNewPeriodStart(newPeriodEnd);
    setNewPeriodEnd("");
    setNewPeriodIsBreak(false);
  };

  const handleDeletePeriod = (slotId: string) => {
    if (project.timeSlots.length <= 1) {
      setAlertModal({
        message: lang === "ar" ? "يجب بقاء فترة زمنية واحدة على الأقل" : "At least one period must remain"
      });
      return;
    }
    setConfirmModal({
      message: lang === "ar" ? "هل ترغب بحذف هذه الفترة؟ سيتم مسح أي حصص مجدولة بها." : "Are you sure you want to delete this slot? Any lessons scheduled in this slot will be removed.",
      onConfirm: () => {
        onUpdateProject({
          ...project,
          timeSlots: project.timeSlots.filter(s => s.id !== slotId),
          lessons: project.lessons.filter(l => l.periodId !== slotId)
        });
      }
    });
  };

  // Helper mapping
  const classMap = new Map(project.classes.map(c => [c.id, c]));
  const teacherMap = new Map(project.teachers.map(t => [t.id, t]));
  const subjectMap = new Map(project.subjects.map(s => [s.id, s]));
  const roomMap = new Map(project.rooms.map(r => [r.id, r]));

  // Draggable calculations
  const getDraggableUnassignedLessons = () => {
    const pool: Array<{
      allocationId: string;
      classId: string;
      jointClassIds?: string[];
      subjectId: string;
      teacherId: string;
      roomId?: string;
      remaining: number;
      total: number;
    }> = [];

    project.allocations.forEach(alloc => {
      const scheduledCount = project.lessons.filter(
        l => l.classId === alloc.classId && 
             l.subjectId === alloc.subjectId && 
             l.teacherId === alloc.teacherId &&
             JSON.stringify(l.jointClassIds || []) === JSON.stringify(alloc.jointClassIds || [])
      ).length;

      const remaining = alloc.weeklyCount - scheduledCount;
      if (remaining > 0) {
        pool.push({
          allocationId: alloc.id,
          classId: alloc.classId,
          jointClassIds: alloc.jointClassIds,
          subjectId: alloc.subjectId,
          teacherId: alloc.teacherId,
          roomId: alloc.roomId,
          remaining,
          total: alloc.weeklyCount
        });
      }
    });

    return pool;
  };

  const unassignedPool = getDraggableUnassignedLessons();

  // Filtered lists for Real-time Search and Filter UX
  const filteredUnassignedPool = unassignedPool.filter(item => {
    if (!poolSearch.trim()) return true;
    const query = poolSearch.toLowerCase();
    const clsName = classMap.get(item.classId)?.name.toLowerCase() || "";
    const subjectCode = subjectMap.get(item.subjectId)?.code.toLowerCase() || "";
    const subjectName = subjectMap.get(item.subjectId)?.name.toLowerCase() || "";
    const teacherName = teacherMap.get(item.teacherId)?.name.toLowerCase() || "";
    const roomName = item.roomId ? roomMap.get(item.roomId)?.name.toLowerCase() || "" : "";

    return clsName.includes(query) || 
           subjectCode.includes(query) || 
           subjectName.includes(query) || 
           teacherName.includes(query) || 
           roomName.includes(query);
  });

  const filteredTeachers = project.teachers.filter(tData => {
    if (!teacherSearch.trim()) return true;
    return tData.name.toLowerCase().includes(teacherSearch.toLowerCase());
  });

  const filteredAllocations = project.allocations.filter(a => {
    if (!allocSearch.trim()) return true;
    const query = allocSearch.toLowerCase();
    const clsName = classMap.get(a.classId)?.name.toLowerCase() || "";
    const subjectCode = subjectMap.get(a.subjectId)?.code.toLowerCase() || "";
    const subjectName = subjectMap.get(a.subjectId)?.name.toLowerCase() || "";
    const teacherName = teacherMap.get(a.teacherId)?.name.toLowerCase() || "";
    const roomName = a.roomId ? roomMap.get(a.roomId)?.name.toLowerCase() || "" : "";

    return clsName.includes(query) || 
           subjectCode.includes(query) || 
           subjectName.includes(query) || 
           teacherName.includes(query) || 
           roomName.includes(query);
  });

  const totalTargetSessions = project.allocations.reduce((acc, a) => acc + a.weeklyCount, 0);
  const scheduledSessions = project.lessons.length;
  const progressPercent = totalTargetSessions > 0 ? Math.round((scheduledSessions / totalTargetSessions) * 100) : 0;

  return (
    <div className="w-full lg:w-96 bg-white dark:bg-zinc-950 border-r dark:border-l border-emerald-950/10 dark:border-emerald-500/15 flex flex-col h-full overflow-hidden shrink-0" id="dashboard_sidebar">
      
      {/* Workspace Selector */}
      <div className="p-4 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/80 dark:bg-zinc-900/40">
        <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-1.5">
          {t.currentWorkspaceProject}
        </label>
        
        {isEditingProjDetails ? (
          <div className="space-y-3 p-3 bg-white dark:bg-zinc-900 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/80 shadow-xs">
            <input 
              type="text" 
              className="w-full text-xs font-bold px-3 py-2 border border-zinc-200 dark:border-zinc-800 dark:bg-zinc-950 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none dark:text-white"
              value={editProjName}
              onChange={e => setEditProjName(e.target.value)}
              placeholder="Project Name"
            />
            <textarea 
              className="w-full text-xs px-3 py-2 border border-zinc-200 dark:border-zinc-800 dark:bg-zinc-950 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none dark:text-white"
              value={editProjDesc}
              onChange={e => setEditProjDesc(e.target.value)}
              placeholder="Description"
              rows={2}
            />
            <div className="flex gap-2 justify-end">
              <button 
                onClick={() => setIsEditingProjDetails(false)}
                className="text-xs px-3 py-1.5 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition"
              >
                {t.cancel}
              </button>
              <button 
                onClick={handleSaveProjDetails}
                className="text-xs px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Save className="w-3.5 h-3.5" /> {t.save}
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between gap-2">
              <select 
                className="font-extrabold text-zinc-900 dark:text-zinc-100 bg-transparent py-1 border-b border-dashed border-emerald-300 dark:border-emerald-800 hover:border-emerald-500 focus:outline-none text-base cursor-pointer max-w-[200px] truncate"
                value={project.id}
                onChange={e => {
                  onSelectProject(e.target.value);
                  const selected = projects.find(p => p.id === e.target.value);
                  if (selected) {
                    setEditProjName(selected.name);
                    setEditProjDesc(selected.description);
                  }
                }}
              >
                {projects.map(p => (
                  <option key={p.id} value={p.id} className="dark:bg-zinc-900 dark:text-white font-medium">{p.name}</option>
                ))}
              </select>

              <div className="flex items-center gap-1">
                <button 
                  onClick={() => setIsEditingProjDetails(true)}
                  className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl transition"
                  title={t.renameProject}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={() => setShowNewProject(!showNewProject)}
                  className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl transition"
                  title={t.createNewProject}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                {projects.length > 1 && (
                  <button 
                    onClick={() => onDeleteProject(project.id)}
                    className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition"
                    title={t.deleteProject}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed">{project.description || "No description provided."}</p>
          </div>
        )}

        {/* New Project Form */}
        {showNewProject && (
          <form onSubmit={handleCreateProject} className="mt-4 p-3 bg-white dark:bg-zinc-900 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/80 shadow-xs space-y-3">
            <h3 className="text-xs font-extrabold text-zinc-800 dark:text-zinc-200">{t.createNewProject}</h3>
            <input 
              type="text" 
              placeholder="e.g., Fall Semester 2026"
              className="w-full text-xs px-3 py-2 border border-zinc-200 dark:border-zinc-800 dark:bg-zinc-950 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none dark:text-white"
              value={newProjName}
              onChange={e => setNewProjName(e.target.value)}
              required
            />
            <input 
              type="text" 
              placeholder={t.projectDescriptionPlaceholder}
              className="w-full text-xs px-3 py-2 border border-zinc-200 dark:border-zinc-800 dark:bg-zinc-950 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none dark:text-white"
              value={newProjDesc}
              onChange={e => setNewProjDesc(e.target.value)}
            />
            <div className="flex justify-end gap-2 text-xs">
              <button 
                type="button" 
                onClick={() => setShowNewProject(false)} 
                className="px-3 py-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl"
              >
                {t.cancel}
              </button>
              <button 
                type="submit" 
                className="px-4 py-1.5 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 shadow-xs"
              >
                {t.add}
              </button>
            </div>
          </form>
        )}

        {/* JSON Import/Export Actions */}
        <div className="mt-3 pt-3 border-t border-zinc-200/80 dark:border-zinc-800/80 flex flex-wrap gap-2 text-xs">
          <button 
            onClick={exportProjectJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 text-zinc-700 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl shadow-2xs transition font-semibold"
            title="Download full project backup file"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> {t.backupJson}
          </button>
          
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-zinc-700 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl shadow-2xs transition font-semibold"
            title="Restore workspace from a JSON file"
          >
            <Upload className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> {t.restore}
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={importProjectJSON} 
            className="hidden" 
            accept=".json" 
          />

          <button 
            onClick={copyJSONToClipboard}
            className="flex items-center gap-1.5 px-3 py-1.5 text-zinc-700 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl shadow-2xs transition font-semibold"
            title="Copy JSON string to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />} 
            {copied ? t.copied : t.copyString}
          </button>
        </div>
      </div>

      {/* Global Timetable Progress Panel */}
      <div className="px-4 py-3 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-emerald-50/30 dark:bg-emerald-950/10">
        <div className="flex justify-between items-center mb-1.5 text-xs font-bold text-zinc-800 dark:text-zinc-200">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            {lang === "ar" ? "نسبة إنجاز الجدول" : "Schedule Completion"}
          </span>
          <span className="font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
            {progressPercent}%
          </span>
        </div>
        <div className="w-full bg-zinc-200 dark:bg-zinc-800 rounded-full h-2 overflow-hidden shadow-inner flex p-0.5">
          <div 
            className={`h-full transition-all duration-500 ease-out rounded-full ${
              progressPercent === 100 
                ? "bg-emerald-500" 
                : "bg-emerald-600 dark:bg-emerald-500"
            }`}
            style={{ width: `${Math.min(progressPercent, 100)}%` }}
          />
        </div>
        <div className="flex justify-between items-center mt-1.5 text-[10px] text-zinc-500 dark:text-zinc-400 font-medium tabular-nums">
          <span>{scheduledSessions} / {totalTargetSessions} {lang === "ar" ? "حصة مجدولة" : "lessons scheduled"}</span>
          {progressPercent === 100 && (
            <span className="text-emerald-600 dark:text-emerald-400 font-extrabold flex items-center gap-1">
              <Check className="w-3 h-3" /> {lang === "ar" ? "مكتمل بالكامل!" : "Complete"}
            </span>
          )}
        </div>
      </div>

      {/* Main Registries Tabs */}
      <div className="flex border-b border-zinc-200/80 dark:border-zinc-800/80 text-xs font-bold bg-zinc-50/60 dark:bg-zinc-900/60 p-2 shrink-0 gap-1.5">
        <button 
          onClick={() => setActiveEntityTab("pool")}
          className={`flex-1 py-2 text-center rounded-xl transition-all ${activeEntityTab === "pool" ? "bg-white dark:bg-zinc-800 text-emerald-700 dark:text-emerald-400 shadow-xs border border-emerald-200/80 dark:border-emerald-800/60" : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"}`}
        >
          {t.lessonPool}
        </button>
        <button 
          onClick={() => setActiveEntityTab("teachers")}
          className={`flex-1 py-2 text-center rounded-xl transition-all ${activeEntityTab === "teachers" ? "bg-white dark:bg-zinc-800 text-emerald-700 dark:text-emerald-400 shadow-xs border border-emerald-200/80 dark:border-emerald-800/60" : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"}`}
        >
          {t.teachers}
        </button>
        <button 
          onClick={() => setActiveEntityTab("allocations")}
          className={`flex-1 py-2 text-center rounded-xl transition-all ${activeEntityTab === "allocations" ? "bg-white dark:bg-zinc-800 text-emerald-700 dark:text-emerald-400 shadow-xs border border-emerald-200/80 dark:border-emerald-800/60" : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"}`}
        >
          {t.allocations}
        </button>
        <button 
          onClick={() => setActiveEntityTab("entities")}
          className={`flex-1 py-2 text-center rounded-xl transition-all ${activeEntityTab === "entities" ? "bg-white dark:bg-zinc-800 text-emerald-700 dark:text-emerald-400 shadow-xs border border-emerald-200/80 dark:border-emerald-800/60" : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"}`}
        >
          {t.setup}
        </button>
      </div>

      {/* Tab Panels */}
      <div className="flex-1 overflow-hidden p-4 dark:bg-zinc-950">
        
        {/* TAB 1: Draggable Lesson Pool */}
        {activeEntityTab === "pool" && (
          <div 
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (onDragEnd) onDragEnd();
              try {
                const dragDataStr = e.dataTransfer.getData("application/json");
                if (!dragDataStr) return;
                const dragData = JSON.parse(dragDataStr);
                if (dragData.existingLessonId) {
                  onUpdateProject({
                    ...project,
                    lessons: project.lessons.filter(l => l.id !== dragData.existingLessonId)
                  });
                }
              } catch (err) {
                console.error("Sidebar unassign drop error:", err);
              }
            }}
            className="h-full flex flex-col gap-3 min-h-0"
          >
            {/* Fixed Header & Search */}
            <div className="shrink-0 space-y-3">
              <div className="p-3 bg-emerald-50/60 dark:bg-emerald-950/20 rounded-xl border border-emerald-200/80 dark:border-emerald-900/40 text-xs text-emerald-900 dark:text-emerald-300 space-y-1.5">
                <p className="font-extrabold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> {t.dragLessonsTip}
                </p>
                <p className="text-[11px] leading-relaxed text-emerald-800/90 dark:text-emerald-400/80">
                  {t.dragLessonsDesc}
                </p>
              </div>

              {unassignedPool.length > 0 && (
                <div className="relative">
                  <input
                    type="text"
                    placeholder={lang === "ar" ? "بحث في الحصص غير المجدولة..." : "Search pending lessons..."}
                    className={`w-full text-xs py-2 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none dark:text-white ${isRtl ? "pr-8 pl-8" : "pl-8 pr-8"}`}
                    value={poolSearch}
                    onChange={e => setPoolSearch(e.target.value)}
                  />
                  <span className={`absolute ${isRtl ? "right-2.5" : "left-2.5"} top-2.5 text-zinc-400 dark:text-zinc-500`}>
                    <Search className="w-3.5 h-3.5" />
                  </span>
                  {poolSearch && (
                    <button 
                      onClick={() => setPoolSearch("")}
                      className={`absolute ${isRtl ? "left-2.5" : "right-2.5"} top-2 py-0.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 text-sm font-bold`}
                    >
                      &times;
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Scrollable Lesson Pool List */}
            <div className="flex-1 overflow-y-auto min-h-0 pr-1 space-y-2">
              {unassignedPool.length === 0 ? (
                <div className="text-center py-10 text-zinc-400 dark:text-zinc-500 text-xs space-y-2 bg-zinc-50 dark:bg-zinc-900/30 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 p-4">
                  <Check className="w-8 h-8 mx-auto text-emerald-500 dark:text-emerald-400" />
                  <p className="font-extrabold text-zinc-700 dark:text-zinc-300">{t.noAllocationsPlaced}</p>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500">{t.addMoreAllocations}</p>
                </div>
              ) : filteredUnassignedPool.length === 0 ? (
                <div className="text-center py-8 text-zinc-400 dark:text-zinc-500 text-xs bg-zinc-50 dark:bg-zinc-900/30 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 p-4">
                  <p className="font-semibold">{lang === "ar" ? "لا توجد نتائج تطابق بحثك" : "No lessons match your search"}</p>
                  <button onClick={() => setPoolSearch("")} className="text-emerald-600 dark:text-emerald-400 mt-1 font-bold text-[11px] underline">
                    {lang === "ar" ? "مسح البحث" : "Clear search"}
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs font-extrabold text-zinc-600 dark:text-zinc-400">{t.unassignedLessons} ({filteredUnassignedPool.reduce((acc, c) => acc + c.remaining, 0)})</p>
                  <div className="grid grid-cols-1 gap-2">
                    {filteredUnassignedPool.map((item, idx) => {
                      const cls = classMap.get(item.classId);
                      const subject = subjectMap.get(item.subjectId);
                      const teacher = teacherMap.get(item.teacherId);
                      const room = item.roomId ? roomMap.get(item.roomId) : null;
                      
                      const tColor = COLOR_CLASSES[teacher?.color || "indigo"];

                      const dragStartHandler = (e: React.DragEvent) => {
                        const dragData = {
                          classId: item.classId,
                          jointClassIds: item.jointClassIds,
                          subjectId: item.subjectId,
                          teacherId: item.teacherId,
                          roomId: item.roomId,
                          allocationId: item.allocationId
                        };
                        e.dataTransfer.setData("application/json", JSON.stringify(dragData));
                        e.dataTransfer.effectAllowed = "move";
                        if (onDragStart) onDragStart(dragData);
                      };

                      const dragEndHandler = () => {
                        if (onDragEnd) onDragEnd();
                      };

                      return (
                        <div 
                          key={`${item.allocationId}-${idx}`}
                          draggable
                          onDragStart={dragStartHandler}
                          onDragEnd={dragEndHandler}
                          className={`p-3 rounded-xl border ${tColor.border} ${tColor.darkBorder} bg-white dark:bg-zinc-900 shadow-2xs hover:shadow-xs cursor-grab active:cursor-grabbing transition duration-150 relative overflow-hidden group ${isRtl ? "text-right" : "text-left"}`}
                          dir={isRtl ? "rtl" : "ltr"}
                        >
                          <div className={`absolute top-0 bottom-0 ${isRtl ? "right-0 left-auto" : "left-0 right-auto"} w-1 h-full ${tColor.text.replace("text-", "bg-")}`}></div>
                          <div className={`flex justify-between items-start ${isRtl ? "pr-2 pl-0" : "pl-2 pr-0"}`}>
                            <div className="min-w-0 flex-1">
                              <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 mb-1" dir="auto">
                                {t.classes}: <bdi>{[cls?.name || "Unknown", ...(item.jointClassIds || []).map(id => classMap.get(id)?.name || id)].join(" + ")}</bdi>
                              </span>
                              <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200" dir="auto">
                                {subject ? (
                                  <span className="inline-flex items-center gap-1 max-w-full">
                                    <bdi className="truncate">{subject.code}</bdi>
                                    <span className="text-zinc-400 dark:text-zinc-500 font-normal shrink-0">-</span>
                                    <bdi className="truncate">{subject.name}</bdi>
                                  </span>
                                ) : (
                                  "Unknown Subject"
                                )}
                              </h4>
                              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-1 font-medium" dir="auto">
                                <span className={`inline-block w-2 h-2 rounded-full ${tColor.text.replace("text-", "bg-")}`}></span>
                                <span className="truncate"><bdi>{teacher ? teacher.name : "Unassigned Teacher"}</bdi></span>
                              </p>
                              {room && (
                                <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-1 flex items-center gap-1" dir="auto">
                                  <MapPin className="w-3 h-3" /> <span className="truncate">{t.rooms} <bdi>{room.name}</bdi></span>
                                </p>
                              )}
                            </div>
                            
                            <div className={`shrink-0 ${isRtl ? "mr-2 text-left" : "ml-2 text-right"}`}>
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50">
                                {item.remaining}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Teachers & Availability */}
        {activeEntityTab === "teachers" && (
          <div className="h-full flex flex-col gap-3 min-h-0">
            
            {/* Fixed Header & Search */}
            <div className="shrink-0 space-y-3">
              <button 
                onClick={() => setShowAddTeacherModal(true)}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" /> {t.addTeacher}
              </button>

              {project.teachers.length > 0 && (
                <div className="relative">
                  <input
                    type="text"
                    placeholder={lang === "ar" ? "بحث عن معلم بالاسم..." : "Search teachers by name..."}
                    className={`w-full text-xs py-2 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none dark:text-white ${isRtl ? "pr-8 pl-8" : "pl-8 pr-8"}`}
                    value={teacherSearch}
                    onChange={e => setTeacherSearch(e.target.value)}
                  />
                  <span className={`absolute ${isRtl ? "right-2.5" : "left-2.5"} top-2.5 text-zinc-400 dark:text-zinc-500`}>
                    <Search className="w-3.5 h-3.5" />
                  </span>
                  {teacherSearch && (
                    <button 
                      onClick={() => setTeacherSearch("")}
                      className={`absolute ${isRtl ? "left-2.5" : "right-2.5"} top-2 py-0.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 text-sm font-bold`}
                    >
                      &times;
                    </button>
                  )}
                </div>
              )}

              <h3 className="text-xs font-extrabold text-zinc-700 dark:text-zinc-300">
                {t.teacherRoster} ({project.teachers.length})
              </h3>
            </div>

            {/* Scrollable Teachers List */}
            <div className="flex-1 overflow-y-auto min-h-0 pr-1 space-y-2">
              {project.teachers.length === 0 ? (
                <p className="text-xs text-zinc-400 italic dark:text-zinc-500 p-2">No teachers defined yet.</p>
              ) : filteredTeachers.length === 0 ? (
                <div className="text-center py-6 text-zinc-400 dark:text-zinc-500 text-xs bg-zinc-50 dark:bg-zinc-900/30 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 p-4">
                  <p>{lang === "ar" ? "لا يوجد معلم يطابق بحثك" : "No teachers match your search"}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredTeachers.map(tData => {
                    const classesColor = COLOR_CLASSES[tData.color] || COLOR_CLASSES.indigo;
                    const availCount = tData.availability?.length || 0;
                    return (
                      <div key={tData.id} className={`p-2.5 rounded-xl border ${classesColor.border} ${classesColor.darkBorder} ${classesColor.bg} ${classesColor.darkBg} flex justify-between items-center`}>
                        <div className="flex-1 min-w-0 pr-2 pl-2">
                          <h4 className={`text-xs font-bold ${classesColor.text} ${classesColor.darkText} truncate`}>{tData.name}</h4>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                            {availCount > 0 
                              ? `${t.availabilityTitle}: ${availCount} ${t.availabilitySlots}` 
                              : `${t.availabilityTitle}: ${t.alwaysAvailable}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTeacher(tData);
                              setEditTeacherNameInput(tData.name);
                              setEditTeacherColorInput(tData.color || "indigo");
                            }}
                            className="p-1 text-zinc-400 hover:text-emerald-600 dark:text-zinc-500 dark:hover:text-emerald-400 rounded-lg"
                            title={lang === "ar" ? "تعديل المعلم" : "Edit Teacher"}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedTeacherForAvail(tData)}
                            className="text-[10px] px-2 py-1 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600 rounded-lg font-bold text-zinc-600 dark:text-zinc-300 transition"
                            title="Configure teaching availability hours"
                          >
                            {t.setAvailability}
                          </button>
                          <button 
                            type="button"
                            onClick={() => handleDeleteTeacher(tData.id)}
                            className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Lesson Allocations */}
        {activeEntityTab === "allocations" && (
          <div className="h-full flex flex-col gap-3 min-h-0">
            
            {/* Fixed Header & Search */}
            <div className="shrink-0 space-y-3">
              <button 
                onClick={() => {
                  setAllocCount(2);
                  setAllocCountInput("2");
                  setShowAddAllocationModal(true);
                }}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" /> {t.addAllocation}
              </button>

              {project.allocations.length > 0 && (
                <div className="relative">
                  <input
                    type="text"
                    placeholder={lang === "ar" ? "بحث في التوزيعات..." : "Search allocations..."}
                    className={`w-full text-xs py-2 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none dark:text-white ${isRtl ? "pr-8 pl-8" : "pl-8 pr-8"}`}
                    value={allocSearch}
                    onChange={e => setAllocSearch(e.target.value)}
                  />
                  <span className={`absolute ${isRtl ? "right-2.5" : "left-2.5"} top-2.5 text-zinc-400 dark:text-zinc-500`}>
                    <Search className="w-3.5 h-3.5" />
                  </span>
                  {allocSearch && (
                    <button 
                      onClick={() => setAllocSearch("")}
                      className={`absolute ${isRtl ? "left-2.5" : "right-2.5"} top-2 py-0.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 text-sm font-bold`}
                    >
                      &times;
                    </button>
                  )}
                </div>
              )}

              <h3 className="text-xs font-extrabold text-zinc-700 dark:text-zinc-300">
                {t.definedAllocations} ({project.allocations.length})
              </h3>
            </div>

            {/* Scrollable Allocations list */}
            <div className="flex-1 overflow-y-auto min-h-0 pr-1 space-y-2">
              {project.allocations.length === 0 ? (
                <p className="text-xs text-zinc-400 italic dark:text-zinc-500 p-2">{t.noAllocationsYet}</p>
              ) : filteredAllocations.length === 0 ? (
                <div className="text-center py-6 text-zinc-400 dark:text-zinc-500 text-xs bg-zinc-50 dark:bg-zinc-900/30 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 p-4">
                  <p>{lang === "ar" ? "لا توجد توزيعات تطابق بحثك" : "No allocations match your search"}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredAllocations.map(a => {
                    const cls = classMap.get(a.classId);
                    const subject = subjectMap.get(a.subjectId);
                    const teacher = teacherMap.get(a.teacherId);
                    const room = a.roomId ? roomMap.get(a.roomId) : null;
                    
                    const scheduledCount = project.lessons.filter(
                      l => l.classId === a.classId && 
                           l.subjectId === a.subjectId && 
                           l.teacherId === a.teacherId &&
                           JSON.stringify(l.jointClassIds || []) === JSON.stringify(a.jointClassIds || [])
                    ).length;

                    const isOverScheduled = scheduledCount > a.weeklyCount;
                    const isFullyPlaced = scheduledCount >= a.weeklyCount;
                    const statusColorClass = isOverScheduled
                      ? "text-rose-600 dark:text-rose-400"
                      : isFullyPlaced
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400";

                    return (
                      <div key={a.id} className="p-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200/80 dark:border-zinc-800 flex justify-between items-start text-xs group hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors shadow-2xs">
                        <div className={`flex-1 min-w-0 ${isRtl ? "text-right" : "text-left"}`}>
                          <p className="font-extrabold text-zinc-800 dark:text-zinc-200 truncate">
                            <bdi>{[cls?.name || "Class?", ...(a.jointClassIds || []).map(id => classMap.get(id)?.name || id)].join(" + ")}</bdi> &bull; <bdi>{subject ? (subject.code ? `${subject.code} - ${subject.name}` : subject.name) : "Subject?"}</bdi>
                          </p>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                            <span>{t.teachers}: </span>
                            <bdi>{teacher ? teacher.name : "Unassigned"}</bdi>
                            {room && (
                              <>
                                <span className="mx-1">|</span>
                                <span>{t.rooms}: </span>
                                <bdi>{room.name}</bdi>
                              </>
                            )}
                          </p>
                          <div className="text-[10px] mt-1.5 font-bold flex items-center gap-1.5 flex-wrap tabular-nums">
                            <span className={statusColorClass}>{scheduledCount} /</span>
                            <input
                              type="number"
                              min={1}
                              step={1}
                              inputMode="numeric"
                              dir="ltr"
                              aria-label={t.weeklySessions}
                              title={lang === "ar" ? "تعديل عدد الحصص الأسبوعية" : "Edit weekly sessions"}
                              value={inlineEditingAllocId === a.id ? inlineAllocCountInput : String(a.weeklyCount)}
                              onFocus={() => {
                                setInlineEditingAllocId(a.id);
                                setInlineAllocCountInput(String(a.weeklyCount));
                              }}
                              onKeyDown={e => {
                                if (["e", "E", "+", "-", ".", ","].includes(e.key)) {
                                  e.preventDefault();
                                } else if (e.key === "Enter") {
                                  e.currentTarget.blur();
                                } else if (e.key === "Escape") {
                                  setInlineEditingAllocId(null);
                                  setInlineAllocCountInput(String(a.weeklyCount));
                                  e.currentTarget.blur();
                                }
                              }}
                              onChange={e => {
                                const digitsOnly = e.target.value.replace(/[^\d]/g, "");
                                setInlineEditingAllocId(a.id);
                                setInlineAllocCountInput(digitsOnly);
                                if (digitsOnly !== "") {
                                  const parsed = parseInt(digitsOnly, 10);
                                  if (!Number.isNaN(parsed) && parsed >= 1) {
                                    handleInlineWeeklyCountChange(a.id, parsed);
                                  }
                                }
                              }}
                              onBlur={() => {
                                if (inlineEditingAllocId === a.id) {
                                  const parsed = parseInt(inlineAllocCountInput, 10);
                                  if (!Number.isNaN(parsed) && parsed >= 1) {
                                    handleInlineWeeklyCountChange(a.id, parsed);
                                  }
                                  setInlineEditingAllocId(null);
                                }
                              }}
                              className="w-14 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-center rounded border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 hover:border-indigo-400 dark:hover:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-colors"
                            />
                            <span className={statusColorClass}>{t.scheduled}</span>
                            {isOverScheduled && (
                              <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                                ({lang === "ar" ? "يتجاوز المستهدف" : "over target"})
                              </span>
                            )}
                          </div>
                          
                          {/* Linear progress bar for allocation workload */}
                          <div className="mt-2 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className={`h-full transition-all duration-300 rounded-full ${isOverScheduled ? "bg-rose-500" : isFullyPlaced ? "bg-emerald-500" : "bg-emerald-600 dark:bg-emerald-500"}`}
                              style={{ width: `${Math.min((scheduledCount / a.weeklyCount) * 100, 100)}%` }}
                              id={`progress_${a.id}`}
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAllocation(a);
                              setEditAllocClassId(a.classId);
                              setEditAllocJointClassIds(a.jointClassIds || []);
                              setEditAllocSubjectId(a.subjectId);
                              setEditAllocTeacherId(a.teacherId);
                              setEditAllocRoomId(a.roomId || "");
                              setEditAllocCount(a.weeklyCount);
                              setEditAllocCountInput(String(a.weeklyCount));
                            }}
                            className="text-zinc-400 hover:text-emerald-600 p-1.5 rounded-lg"
                            title={lang === "ar" ? "تعديل التوزيع" : "Edit Allocation"}
                            id={`edit_alloc_${a.id}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            type="button"
                            onClick={() => handleDeleteAllocation(a.id)}
                            className="text-zinc-400 hover:text-rose-500 p-1.5 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: Standard Entities Setup */}
        {activeEntityTab === "entities" && (
          <div className="h-full flex flex-col gap-3 min-h-0">
            
            {/* Manage Days and Periods Button - prominent static header */}
            <div className="shrink-0">
              <button
                onClick={() => setShowManageDaysPeriodsModal(true)}
                className="w-full py-3 bg-gradient-to-r from-emerald-50 to-emerald-100/60 dark:from-emerald-950/40 dark:to-emerald-900/40 hover:from-emerald-100 dark:hover:from-emerald-900/60 text-emerald-900 dark:text-emerald-200 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 border border-emerald-200/80 dark:border-emerald-800/60 shadow-2xs transition-all"
              >
                <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{t.manageDaysPeriods}</span>
              </button>
            </div>

            {/* Scrollable Registries (Classes, Subjects, Rooms) */}
            <div className="flex-1 overflow-y-auto min-h-0 pr-1 space-y-4">
              
              {/* CLASSES REGISTRY */}
              <div className="space-y-2 p-3 bg-zinc-50/80 dark:bg-zinc-900/40 rounded-xl border border-zinc-200/80 dark:border-zinc-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> {t.classCohorts}
                  </h3>
                  <button
                    onClick={() => setShowAddClassModal(true)}
                    className="p-1 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg shadow-2xs"
                    title={t.addClass}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {project.classes.length === 0 ? (
                    <p className="text-[11px] text-zinc-400 italic">{t.noClassesDefined}</p>
                  ) : (
                    project.classes.map(c => (
                      <span 
                        key={c.id} 
                        className="inline-flex items-center gap-1 text-[11px] font-bold bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 pl-2.5 pr-1.5 py-1 rounded-full border border-zinc-200 dark:border-zinc-700 shadow-2xs"
                      >
                        <span className="truncate max-w-[100px]">{c.name}</span>
                        <button 
                          type="button" 
                          onClick={() => {
                            setEditingClass(c);
                            setEditClassNameInput(c.name);
                          }}
                          className="w-4 h-4 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-full flex items-center justify-center text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400"
                          title={lang === "ar" ? "تعديل الفصل" : "Edit Class"}
                        >
                          <Pencil className="w-2.5 h-2.5" />
                        </button>
                        <button 
                          type="button" 
                          onClick={() => handleDeleteClass(c.id)}
                          className="w-4 h-4 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-full flex items-center justify-center text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 font-bold text-xs"
                        >
                          &times;
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* SUBJECTS REGISTRY */}
              <div className="space-y-2 p-3 bg-zinc-50/80 dark:bg-zinc-900/40 rounded-xl border border-zinc-200/80 dark:border-zinc-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> {t.subjectsRegistry}
                  </h3>
                  <button
                    onClick={() => setShowAddSubjectModal(true)}
                    className="p-1 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg shadow-2xs"
                    title={t.addSubject}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="pt-2 space-y-1.5">
                  {project.subjects.length === 0 ? (
                    <p className="text-[11px] text-zinc-400 italic">{t.noSubjectsDefined}</p>
                  ) : (
                    project.subjects.map(s => (
                      <div key={s.id} className="flex justify-between items-center text-[11px] bg-white dark:bg-zinc-900 p-2 rounded-xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs">
                        <span className="font-extrabold text-zinc-800 dark:text-zinc-200">{s.code} <span className="font-normal text-zinc-500 dark:text-zinc-400">- {s.name}</span></span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSubject(s);
                              setEditSubjectNameInput(s.name);
                              setEditSubjectCodeInput(s.code);
                            }}
                            className="text-emerald-600 hover:text-emerald-800 dark:text-emerald-400 font-bold px-1.5 py-0.5 rounded text-[10px]"
                          >
                            {lang === "ar" ? "تعديل" : "Edit"}
                          </button>
                          <button 
                            type="button" 
                            onClick={() => handleDeleteSubject(s.id)}
                            className="text-rose-500 hover:text-rose-700 font-bold px-1.5 py-0.5 rounded text-[10px]"
                          >
                            {t.delete}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* ROOMS REGISTRY */}
              <div className="space-y-2 p-3 bg-zinc-50/80 dark:bg-zinc-900/40 rounded-xl border border-zinc-200/80 dark:border-zinc-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> {t.physicalClassrooms}
                  </h3>
                  <button
                    onClick={() => setShowAddRoomModal(true)}
                    className="p-1 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg shadow-2xs"
                    title={t.addRoom}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {project.rooms.length === 0 ? (
                    <p className="text-[11px] text-zinc-400 italic">{t.noRoomsDefined}</p>
                  ) : (
                    project.rooms.map(r => (
                      <span 
                        key={r.id} 
                        className="inline-flex items-center gap-1 text-[11px] font-bold bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 pl-2.5 pr-1.5 py-1 rounded-full border border-zinc-200 dark:border-zinc-700 shadow-2xs"
                      >
                        <span className="truncate max-w-[100px]">{r.name}</span>
                        <button 
                          type="button" 
                          onClick={() => {
                            setEditingRoom(r);
                            setEditRoomNameInput(r.name);
                          }}
                          className="w-4 h-4 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-full flex items-center justify-center text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400"
                          title={lang === "ar" ? "تعديل القاعة" : "Edit Room"}
                        >
                          <Pencil className="w-2.5 h-2.5" />
                        </button>
                        <button 
                          type="button" 
                          onClick={() => handleDeleteRoom(r.id)}
                          className="w-4 h-4 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-full flex items-center justify-center text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 font-bold text-xs"
                        >
                          &times;
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

            </div>
          </div>
        )}
      </div>

      {/* -------------------------------------------------------------
          MODALS OVERLAYS (FOR CLEAN BORDERLESS MULTI-TAB DISPLAY)
         ------------------------------------------------------------- */}

      {/* 1. Add Teacher Modal */}
      {showAddTeacherModal && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h3 className="font-bold text-slate-950 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-700 dark:text-emerald-400" /> {t.addTeacher}
              </h3>
              <button onClick={() => setShowAddTeacherModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddTeacher} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.teachers}</label>
                <input 
                  type="text" 
                  placeholder="e.g., Prof. Rosalind Franklin"
                  className="w-full text-xs px-3 py-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-none dark:text-white"
                  value={teacherName}
                  onChange={e => setTeacherName(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Color Code Label</label>
                <div className="flex flex-wrap gap-2.5">
                  {COLORS.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setTeacherColor(c)}
                      className={`w-6 h-6 rounded-full transition-transform ${COLOR_CLASSES[c].accent} ${teacherColor === c ? "scale-110 ring-2 ring-emerald-600 dark:ring-emerald-400 ring-offset-2 dark:ring-offset-zinc-900" : "opacity-85 hover:opacity-100 hover:scale-105"}`}
                      title={c}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowAddTeacherModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {t.cancel}
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
                >
                  {t.add}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Add Allocation Modal */}
      {showAddAllocationModal && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h3 className="font-bold text-slate-950 dark:text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-emerald-700 dark:text-emerald-400" /> {t.addAllocation}
              </h3>
              <button onClick={() => setShowAddAllocationModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddAllocation} className="p-5 space-y-4">
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal mb-2">{t.allocationDesc}</p>
              
              <div className="space-y-3">
                {/* Target Class */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.targetClass}</label>
                  <select 
                    className="w-full p-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:outline-none text-xs dark:text-white"
                    value={allocClassId}
                    onChange={e => {
                      setAllocClassId(e.target.value);
                      setAllocJointClassIds(prev => prev.filter(id => id !== e.target.value));
                    }}
                    required
                  >
                    <option value="">{t.selectClass}</option>
                    {project.classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Joint Classes (Multi-select / Checkboxes) */}
                {allocClassId && (
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      {lang === "ar" ? "الفصول المشتركة (اختياري)" : "Joint Classes (Optional)"}
                    </label>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      {lang === "ar" ? "اختر فصلاً أو أكثر لدمج هذه الحصة معهم" : "Select one or more classes to merge this lesson with"}
                    </p>
                    <div className="max-h-24 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-lg p-2 space-y-1.5 bg-slate-50 dark:bg-slate-950">
                      {project.classes
                        .filter(c => c.id !== allocClassId)
                        .map(c => {
                          const isChecked = allocJointClassIds.includes(c.id);
                          return (
                            <label key={c.id} className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                              <input 
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {
                                  if (isChecked) {
                                    setAllocJointClassIds(prev => prev.filter(id => id !== c.id));
                                  } else {
                                    setAllocJointClassIds(prev => [...prev, c.id]);
                                  }
                                }}
                                className="rounded accent-emerald-600 focus:ring-1 focus:ring-emerald-500"
                              />
                              <span>{c.name}</span>
                            </label>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* Subject */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.targetSubject}</label>
                  <select 
                    className="w-full p-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:outline-none text-xs dark:text-white"
                    value={allocSubjectId}
                    onChange={e => setAllocSubjectId(e.target.value)}
                    required
                  >
                    <option value="">{t.selectSubject}</option>
                    {project.subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
                    ))}
                  </select>
                </div>

                {/* Teacher */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.assignedTeacher}</label>
                  <select 
                    className="w-full p-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:outline-none text-xs dark:text-white"
                    value={allocTeacherId}
                    onChange={e => setAllocTeacherId(e.target.value)}
                    required
                  >
                    <option value="">{t.selectTeacher}</option>
                    {project.teachers.map(tData => (
                      <option key={tData.id} value={tData.id}>{tData.name}</option>
                    ))}
                  </select>
                </div>

                {/* Room */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.defaultRoom}</label>
                  <select 
                    className="w-full p-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:outline-none text-xs dark:text-white"
                    value={allocRoomId}
                    onChange={e => setAllocRoomId(e.target.value)}
                  >
                    <option value="">{t.noRoomVirtual}</option>
                    {project.rooms.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>

                {/* Weekly Count */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                    <label htmlFor="add-weekly-sessions-number">{t.weeklySessions}</label>
                    {allocCount > 10 && (
                      <span className="text-[11px] font-medium normal-case tracking-normal text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {lang === "ar" ? "عدد مخصص" : "Custom"}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <input 
                      type="range" 
                      min={1} 
                      max={10} 
                      value={Math.min(Math.max(allocCount, 1), 10)} 
                      onChange={e => {
                        const val = parseInt(e.target.value, 10);
                        setAllocCount(val);
                        setAllocCountInput(String(val));
                      }}
                      aria-label={t.weeklySessions}
                      className="flex-1 accent-emerald-600 dark:bg-slate-950 rounded cursor-pointer"
                    />
                    <input
                      id="add-weekly-sessions-number"
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      dir="ltr"
                      value={allocCountInput}
                      onKeyDown={e => {
                        if (["e", "E", "+", "-", ".", ","].includes(e.key)) {
                          e.preventDefault();
                        }
                      }}
                      onChange={e => {
                        const digitsOnly = e.target.value.replace(/[^\d]/g, "");
                        setAllocCountInput(digitsOnly);
                        if (digitsOnly !== "") {
                          const parsed = parseInt(digitsOnly, 10);
                          if (!Number.isNaN(parsed) && parsed >= 1) {
                            setAllocCount(parsed);
                          }
                        }
                      }}
                      onBlur={() => {
                        const parsed = parseInt(allocCountInput, 10);
                        const normalized = !Number.isNaN(parsed) && parsed >= 1 ? parsed : 1;
                        setAllocCount(normalized);
                        setAllocCountInput(String(normalized));
                      }}
                      className="w-20 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg text-sm font-bold text-center tabular-nums text-emerald-700 dark:text-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowAddAllocationModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {t.cancel}
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
                >
                  {t.saveAllocation}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Add Class Modal */}
      {showAddClassModal && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h3 className="font-bold text-slate-950 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-700 dark:text-emerald-400" /> {t.addClass}
              </h3>
              <button onClick={() => setShowAddClassModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddClass} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.classCohorts}</label>
                <input 
                  type="text" 
                  placeholder="e.g. Grade 10-A"
                  className="w-full text-xs px-3 py-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-none dark:text-white"
                  value={classInput}
                  onChange={e => setClassInput(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowAddClassModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {t.cancel}
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
                >
                  {t.add}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Add Subject Modal */}
      {showAddSubjectModal && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h3 className="font-bold text-slate-950 dark:text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-700 dark:text-emerald-400" /> {t.addSubject}
              </h3>
              <button onClick={() => setShowAddSubjectModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubject} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.code}</label>
                <input 
                  type="text" 
                  placeholder="e.g. MATH"
                  className="w-full text-xs px-3 py-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-none dark:text-white"
                  value={subjectCode}
                  onChange={e => setSubjectCode(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.fullName}</label>
                <input 
                  type="text" 
                  placeholder="e.g. Mathematics"
                  className="w-full text-xs px-3 py-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-none dark:text-white"
                  value={subjectName}
                  onChange={e => setSubjectName(e.target.value)}
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowAddSubjectModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {t.cancel}
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
                >
                  {t.add}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Add Room Modal */}
      {showAddRoomModal && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h3 className="font-bold text-slate-950 dark:text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-700 dark:text-emerald-400" /> {t.addRoom}
              </h3>
              <button onClick={() => setShowAddRoomModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddRoom} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.physicalClassrooms}</label>
                <input 
                  type="text" 
                  placeholder="e.g. Room 301"
                  className="w-full text-xs px-3 py-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-none dark:text-white"
                  value={roomName}
                  onChange={e => setRoomName(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowAddRoomModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {t.cancel}
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
                >
                  {t.add}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. MANAGE DAYS, PERIODS, & BREAKS MODAL (NEW COMPREHENSIVE REQUEST) */}
      {showManageDaysPeriodsModal && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in" id="manage-days-periods-modal">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <div>
                <h3 className="font-bold text-slate-950 dark:text-white text-base">{t.manageDaysPeriodsTitle}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.manageDaysPeriodsDesc}</p>
              </div>
              <button onClick={() => setShowManageDaysPeriodsModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* School Days Panel */}
                <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-indigo-500" /> {t.schoolDays}
                  </h4>
                  <form onSubmit={handleAddDay} className="flex gap-1.5">
                    {(() => {
                      const addedDayIds = new Set(project.days.map(d => getCanonicalDayId(d)));
                      const availableDaysToAdd = WEEKDAYS.filter(w => !addedDayIds.has(w.id));
                      if (availableDaysToAdd.length > 0) {
                        return (
                          <>
                            <select
                              className="flex-1 text-xs px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 dark:bg-slate-900 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:text-white"
                              value={newDayInput}
                              onChange={e => setNewDayInput(e.target.value)}
                              required
                            >
                              {availableDaysToAdd.map(w => (
                                <option key={w.id} value={w.id}>
                                  {lang === "ar" ? w.ar : w.en}
                                </option>
                              ))}
                            </select>
                            <button type="submit" className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors shrink-0">
                              {t.add}
                            </button>
                          </>
                        );
                      } else {
                        return (
                          <span className="text-xs text-slate-400 dark:text-slate-500 italic py-1 text-center w-full block">
                            {lang === "ar" ? "تمت إضافة جميع أيام الأسبوع" : "All days of the week added"}
                          </span>
                        );
                      }
                    })()}
                  </form>
                  <div className="space-y-1.5 overflow-y-auto pr-1">
                    {project.days.map(d => (
                      <div key={d} className="flex items-center justify-between text-xs bg-white dark:bg-slate-900 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{getLocalizedDayName(d, lang)}</span>
                        <button 
                          type="button"
                          onClick={() => handleDeleteDay(d)}
                          className="text-slate-400 hover:text-rose-500 p-0.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Lesson Periods & Breaks Panel */}
                <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <Clock className="w-4 h-4 text-indigo-500" /> {t.lessonPeriodsAndBreaks}
                  </h4>
                  <form onSubmit={handleAddPeriod} className="space-y-2 p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t.addNewPeriodBreak}</span>
                    <input 
                      type="text"
                      className="w-full text-xs px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 dark:bg-slate-900 rounded-lg focus:outline-none dark:text-white"
                      placeholder={t.slotNamePlaceholder}
                      value={newPeriodName}
                      onChange={e => setNewPeriodName(e.target.value)}
                      required
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-0.5">
                        <label className="text-[10px] text-slate-400 font-medium">{t.startTime}</label>
                        <input 
                          type="time" 
                          className="w-full text-xs px-2 py-1 border border-slate-200 dark:border-slate-700 dark:bg-slate-900 rounded focus:outline-none dark:text-white"
                          value={newPeriodStart}
                          onChange={e => setNewPeriodStart(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-0.5">
                        <label className="text-[10px] text-slate-400 font-medium">{t.endTime}</label>
                        <input 
                          type="time" 
                          className="w-full text-xs px-2 py-1 border border-slate-200 dark:border-slate-700 dark:bg-slate-900 rounded focus:outline-none dark:text-white"
                          value={newPeriodEnd}
                          onChange={e => setNewPeriodEnd(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="pt-1 flex items-center gap-2">
                      <input 
                        type="checkbox"
                        id="new-period-is-break"
                        checked={newPeriodIsBreak}
                        onChange={e => setNewPeriodIsBreak(e.target.checked)}
                        className="rounded accent-emerald-600 focus:ring-1 focus:ring-emerald-500"
                      />
                      <label htmlFor="new-period-is-break" className="text-[11px] font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                        {t.isBreakSlot}
                      </label>
                    </div>
                    <button type="submit" className="w-full py-1.5 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded text-xs font-bold transition-colors">
                      {t.add}
                    </button>
                  </form>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {project.timeSlots.map(slot => (
                      <div key={slot.id} className="flex items-center justify-between text-xs bg-white dark:bg-slate-900 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800">
                        <div>
                          <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            {getLocalizedSlotName(slot.name, lang)}
                            {slot.isBreak && (
                              <span className="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-full font-bold text-[9px] border border-amber-100 dark:border-amber-900/40">
                                {t.recessBreak}
                              </span>
                            )}
                          </span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-0.5">{formatTimeTo12Hour(slot.startTime, lang)} - {formatTimeTo12Hour(slot.endTime, lang)}</span>
                        </div>
                        <button 
                          type="button"
                          onClick={() => handleDeletePeriod(slot.id)}
                          className="text-slate-400 hover:text-rose-500 p-0.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
            
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end">
              <button 
                onClick={() => setShowManageDaysPeriodsModal(false)}
                className="px-5 py-2 bg-slate-900 dark:bg-slate-800 text-white hover:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-xs font-semibold shadow-xs transition-colors"
              >
                {t.closeSave}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Teacher Availability Sub-Modal */}
      {selectedTeacherForAvail && (() => {
        const teacher = project.teachers.find(t => t.id === selectedTeacherForAvail.id) || selectedTeacherForAvail;
        const currentAvail = teacher.availability || [];
        const hasRestrictedAvail = currentAvail.length > 0;

        return (
          <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4" id="teacher-avail-modal">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-white">{t.availabilityTitle}: {teacher.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t.availabilityDesc}</p>
                </div>
                <button 
                  onClick={() => setSelectedTeacherForAvail(null)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-2xl font-semibold leading-none p-1"
                >
                  &times;
                </button>
              </div>
              
              <div className="flex-1 overflow-auto p-4">
                <div className="overflow-x-auto max-w-full">
                  <div className="table w-full min-w-[500px] text-xs border-collapse">
                    <div className="table-header-group">
                      <div className="table-row">
                        <div className="table-cell font-bold p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-center border dark:border-slate-700">{lang === "ar" ? "اليوم \\ الفترة" : "Day \\ Period"}</div>
                        {project.timeSlots.map(slot => (
                          <div key={slot.id} className="table-cell font-bold p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-center border dark:border-slate-700 min-w-[100px]">
                            <div>{getLocalizedSlotName(slot.name, lang)}</div>
                            <div className="text-[9px] font-normal text-slate-400 dark:text-slate-500 font-mono mt-0.5">{formatTimeTo12Hour(slot.startTime, lang)} - {formatTimeTo12Hour(slot.endTime, lang)}</div>
                            {slot.isBreak && (
                              <span className="inline-block px-1 py-0.5 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-full font-bold text-[8px] mt-1 border border-amber-100 dark:border-amber-900/40">
                                {t.recessBreak}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="table-row-group">
                      {project.days.map(day => (
                        <div className="table-row" key={day}>
                          <div className="table-cell p-2 font-bold bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-center border dark:border-slate-700 whitespace-nowrap">
                            {getLocalizedDayName(day, lang)}
                          </div>
                          {project.timeSlots.map(slot => {
                            const slotKey = `${day}-${slot.id}`;
                            const isAvailable = !hasRestrictedAvail || currentAvail.includes(slotKey);

                            if (slot.isBreak) {
                              return (
                                <div key={slot.id} className="table-cell p-2 border dark:border-slate-700 text-center bg-slate-100/50 dark:bg-slate-950/50 text-slate-400 italic">
                                  {t.recessBreak}
                                </div>
                              );
                            }

                            return (
                              <div key={slot.id} className="table-cell p-2 border dark:border-slate-700 text-center">
                                <button
                                  type="button"
                                  onClick={() => {
                                    let newAvail: string[] = [];
                                    if (hasRestrictedAvail) {
                                      if (currentAvail.includes(slotKey)) {
                                        newAvail = currentAvail.filter(s => s !== slotKey);
                                      } else {
                                        newAvail = [...currentAvail, slotKey];
                                      }
                                    } else {
                                      const allActiveSlots: string[] = [];
                                      project.days.forEach(d => {
                                        project.timeSlots.filter(s => !s.isBreak).forEach(s => {
                                          allActiveSlots.push(`${d}-${s.id}`);
                                        });
                                      });
                                      newAvail = allActiveSlots.filter(s => s !== slotKey);
                                    }

                                    const sanitized = getSanitizedAvailability(newAvail);
                                    
                                    onUpdateProject({
                                      ...project,
                                      teachers: project.teachers.map(tData => 
                                        tData.id === teacher.id ? { ...tData, availability: sanitized } : tData
                                      )
                                    });

                                    setSelectedTeacherForAvail({
                                      ...teacher,
                                      availability: sanitized
                                    });
                                  }}
                                  className={`w-full py-1.5 rounded text-[11px] font-medium transition-all ${isAvailable ? "bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900/40 text-emerald-800" : "bg-rose-50 hover:bg-rose-100 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-900/40 text-rose-700"}`}
                                >
                                  {isAvailable ? t.available : t.unavailable}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-800 dark:text-indigo-300 rounded-lg text-xs leading-relaxed border border-indigo-100 dark:border-indigo-900/30">
                  <b>Tip:</b> {t.availabilityTip}
                </div>
              </div>
              
              <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-2">
                <button 
                  onClick={() => {
                    onUpdateProject({
                      ...project,
                      teachers: project.teachers.map(tData => tData.id === teacher.id ? { ...tData, availability: [] } : tData)
                    });
                    setSelectedTeacherForAvail({
                      ...teacher,
                      availability: []
                    });
                  }}
                  className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300 text-xs font-medium"
                >
                  {t.resetAlwaysAvailable}
                </button>
                <button 
                  onClick={() => setSelectedTeacherForAvail(null)}
                  className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-xs"
                >
                  {t.closeSave}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Edit Class Modal */}
      {editingClass && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h3 className="font-bold text-slate-950 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-700 dark:text-emerald-400" /> {lang === "ar" ? "تعديل الفصل" : "Edit Class"}
              </h3>
              <button onClick={() => setEditingClass(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveClass} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.classCohorts}</label>
                <input 
                  type="text" 
                  className="w-full text-xs px-3 py-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-none dark:text-white"
                  value={editClassNameInput}
                  onChange={e => setEditClassNameInput(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => setEditingClass(null)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {t.cancel}
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
                >
                  {t.closeSave || (lang === "ar" ? "حفظ التغييرات" : "Save Changes")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Teacher Modal */}
      {editingTeacher && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h3 className="font-bold text-slate-950 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-700 dark:text-emerald-400" /> {lang === "ar" ? "تعديل المعلم" : "Edit Teacher"}
              </h3>
              <button onClick={() => setEditingTeacher(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveTeacher} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.teachers}</label>
                <input 
                  type="text" 
                  className="w-full text-xs px-3 py-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-none dark:text-white"
                  value={editTeacherNameInput}
                  onChange={e => setEditTeacherNameInput(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Color Code Label</label>
                <div className="flex flex-wrap gap-2.5">
                  {COLORS.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setEditTeacherColorInput(c)}
                      className={`w-6 h-6 rounded-full transition-transform ${COLOR_CLASSES[c].accent} ${editTeacherColorInput === c ? "scale-110 ring-2 ring-emerald-600 dark:ring-emerald-400 ring-offset-2 dark:ring-offset-zinc-900" : "opacity-85 hover:opacity-100 hover:scale-105"}`}
                      title={c}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => setEditingTeacher(null)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {t.cancel}
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
                >
                  {t.closeSave || (lang === "ar" ? "حفظ التغييرات" : "Save Changes")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Subject Modal */}
      {editingSubject && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h3 className="font-bold text-slate-950 dark:text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-700 dark:text-emerald-400" /> {lang === "ar" ? "تعديل المادة" : "Edit Subject"}
              </h3>
              <button onClick={() => setEditingSubject(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveSubject} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.code}</label>
                <input 
                  type="text" 
                  className="w-full text-xs px-3 py-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-none dark:text-white"
                  value={editSubjectCodeInput}
                  onChange={e => setEditSubjectCodeInput(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.fullName}</label>
                <input 
                  type="text" 
                  className="w-full text-xs px-3 py-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-none dark:text-white"
                  value={editSubjectNameInput}
                  onChange={e => setEditSubjectNameInput(e.target.value)}
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => setEditingSubject(null)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {t.cancel}
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
                >
                  {t.closeSave || (lang === "ar" ? "حفظ التغييرات" : "Save Changes")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Room Modal */}
      {editingRoom && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h3 className="font-bold text-slate-950 dark:text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-emerald-700 dark:text-emerald-400" /> {lang === "ar" ? "تعديل القاعة" : "Edit Room"}
              </h3>
              <button onClick={() => setEditingRoom(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveRoom} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.physicalClassrooms}</label>
                <input 
                  type="text" 
                  className="w-full text-xs px-3 py-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:outline-none dark:text-white"
                  value={editRoomNameInput}
                  onChange={e => setEditRoomNameInput(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button"
                  onClick={() => setEditingRoom(null)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {t.cancel}
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
                >
                  {t.closeSave || (lang === "ar" ? "حفظ التغييرات" : "Save Changes")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Allocation Modal */}
      {editingAllocation && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h3 className="font-bold text-slate-950 dark:text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-emerald-700 dark:text-emerald-400" /> {lang === "ar" ? "تعديل التوزيع" : "Edit Allocation"}
              </h3>
              <button onClick={() => setEditingAllocation(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveAllocation} className="p-5 space-y-4">
              <div className="space-y-3">
                {/* Target Class */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.targetClass}</label>
                  <select 
                    className="w-full p-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:outline-none text-xs dark:text-white"
                    value={editAllocClassId}
                    onChange={e => {
                      setEditAllocClassId(e.target.value);
                      setEditAllocJointClassIds(prev => prev.filter(id => id !== e.target.value));
                    }}
                    required
                  >
                    {project.classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Joint Classes (Multi-select / Checkboxes) */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {lang === "ar" ? "الفصول المشتركة (اختياري)" : "Joint Classes (Optional)"}
                  </label>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    {lang === "ar" ? "اختر فصلاً أو أكثر لدمج هذه الحصة معهم" : "Select one or more classes to merge this lesson with"}
                  </p>
                  <div className="max-h-24 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-lg p-2 space-y-1.5 bg-slate-50 dark:bg-slate-950">
                    {project.classes
                      .filter(c => c.id !== editAllocClassId)
                      .map(c => {
                        const isChecked = editAllocJointClassIds.includes(c.id);
                        return (
                          <label key={c.id} className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                            <input 
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                        if (isChecked) {
                                          setEditAllocJointClassIds(prev => prev.filter(id => id !== c.id));
                                        } else {
                                          setEditAllocJointClassIds(prev => [...prev, c.id]);
                                        }
                                      }}
                              className="rounded accent-emerald-600 focus:ring-1 focus:ring-emerald-500"
                            />
                            <span>{c.name}</span>
                          </label>
                        );
                      })}
                  </div>
                </div>

                {/* Subject */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.targetSubject}</label>
                  <select 
                    className="w-full p-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:outline-none text-xs dark:text-white"
                    value={editAllocSubjectId}
                    onChange={e => setEditAllocSubjectId(e.target.value)}
                    required
                  >
                    {project.subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
                    ))}
                  </select>
                </div>

                {/* Teacher */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.assignedTeacher}</label>
                  <select 
                    className="w-full p-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:outline-none text-xs dark:text-white"
                    value={editAllocTeacherId}
                    onChange={e => setEditAllocTeacherId(e.target.value)}
                    required
                  >
                    {project.teachers.map(tData => (
                      <option key={tData.id} value={tData.id}>{tData.name}</option>
                    ))}
                  </select>
                </div>

                {/* Room */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.defaultRoom}</label>
                  <select 
                    className="w-full p-2 border border-slate-200 dark:border-slate-700 dark:bg-slate-950 rounded-lg focus:outline-none text-xs dark:text-white"
                    value={editAllocRoomId}
                    onChange={e => setEditAllocRoomId(e.target.value)}
                  >
                    <option value="">{t.noRoomVirtual}</option>
                    {project.rooms.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>

                {/* Weekly Count */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                    <label htmlFor="edit-weekly-sessions-number">{t.weeklySessions}</label>
                    {editAllocCount > 10 && (
                      <span className="text-[11px] font-medium normal-case tracking-normal text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {lang === "ar" ? "عدد مخصص" : "Custom"}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <input 
                      type="range" 
                      min={1} 
                      max={10} 
                      value={Math.min(Math.max(editAllocCount, 1), 10)} 
                      onChange={e => {
                        const val = parseInt(e.target.value, 10);
                        setEditAllocCount(val);
                        setEditAllocCountInput(String(val));
                      }}
                      aria-label={t.weeklySessions}
                      className="flex-1 accent-emerald-600 dark:bg-slate-950 rounded cursor-pointer"
                    />
                    <input
                      id="edit-weekly-sessions-number"
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      dir="ltr"
                      value={editAllocCountInput}
                      onKeyDown={e => {
                        if (["e", "E", "+", "-", ".", ","].includes(e.key)) {
                          e.preventDefault();
                        }
                      }}
                      onChange={e => {
                        const digitsOnly = e.target.value.replace(/[^\d]/g, "");
                        setEditAllocCountInput(digitsOnly);
                        if (digitsOnly !== "") {
                          const parsed = parseInt(digitsOnly, 10);
                          if (!Number.isNaN(parsed) && parsed >= 1) {
                            setEditAllocCount(parsed);
                          }
                        }
                      }}
                      onBlur={() => {
                        const parsed = parseInt(editAllocCountInput, 10);
                        const normalized = !Number.isNaN(parsed) && parsed >= 1 ? parsed : 1;
                        setEditAllocCount(normalized);
                        setEditAllocCountInput(String(normalized));
                      }}
                      className="w-20 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 rounded-lg text-sm font-bold text-center tabular-nums text-emerald-700 dark:text-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button 
                  type="button"
                  onClick={() => setEditingAllocation(null)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {t.cancel}
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
                >
                  {t.closeSave || (lang === "ar" ? "حفظ التغييرات" : "Save Changes")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CUSTOM CONFIRM MODAL (IFRAME-SAFE) */}
      {confirmModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-sm overflow-hidden p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-lg">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 dark:text-white text-sm">
                  {lang === "ar" ? "تأكيد الإجراء" : "Confirm Action"}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {confirmModal.message}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 text-xs font-semibold pt-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-slate-700 dark:text-slate-300"
              >
                {lang === "ar" ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal(null);
                }}
                className="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg shadow-sm"
              >
                {lang === "ar" ? "تأكيد" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM ALERT MODAL (IFRAME-SAFE) */}
      {alertModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 w-full max-w-sm overflow-hidden p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 rounded-lg">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 dark:text-white text-sm">
                  {lang === "ar" ? "تنبيه" : "Alert"}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {alertModal.message}
                </p>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setAlertModal(null)}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow-sm"
              >
                {lang === "ar" ? "حسناً" : "OK"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
