import React, { useState, useEffect, useRef } from "react";
import { 
  Project, TimeSlot, Lesson, Class, Teacher, Subject, Room, TimetableConflict 
} from "../types";
import { 
  AlertCircle, Trash2, Printer, FileText, Sparkles, User, MapPin, Layers, RefreshCw, X, Clock, Image as ImageIcon, Sliders, Check
} from "lucide-react";
import { toPng } from "html-to-image";
import { COLOR_CLASSES } from "./Sidebar";
import { translations, Language, getLocalizedDayName, getLocalizedSlotName, formatTimeTo12Hour, sortDays, sortTimeSlots } from "../utils/translations";

interface TimetableGridProps {
  project: Project;
  conflicts: TimetableConflict[];
  onUpdateLessons: (updatedLessons: Lesson[]) => void;
  onOpenAIScheduler: () => void;
  onExportWord: (type: "all" | "class" | "teacher" | "everything", id?: string) => void;
  onPrint: () => void;
  lang: Language;
  theme: "light" | "dark";
  draggedItem?: any | null;
  onDragStart?: (item: any) => void;
  onDragEnd?: () => void;
}

type CardFieldKey = "subject" | "teacher" | "class" | "room";
type FieldTypographyConfig = Record<CardFieldKey, { size: number; bold: boolean }>;

const DEFAULT_FIELD_TYPOGRAPHY: FieldTypographyConfig = {
  subject: { size: 11, bold: true },
  teacher: { size: 10, bold: false },
  class: { size: 10, bold: false },
  room: { size: 10, bold: false },
};

const FONT_SIZE_PRESETS = [
  { id: "sm", en: "Small", ar: "صغير", sizes: { subject: 10, teacher: 9, class: 9, room: 9 } },
  { id: "md", en: "Standard", ar: "قياسي", sizes: { subject: 11, teacher: 10, class: 10, room: 10 } },
  { id: "lg", en: "Large", ar: "كبير", sizes: { subject: 14, teacher: 12, class: 11, room: 12 } },
  { id: "xl", en: "XL", ar: "كبير جداً", sizes: { subject: 18, teacher: 15, class: 13, room: 15 } },
  { id: "2xl", en: "2XL", ar: "ضخم", sizes: { subject: 22, teacher: 18, class: 16, room: 18 } },
] as const;

export default function TimetableGrid({
  project,
  conflicts,
  onUpdateLessons,
  onOpenAIScheduler,
  onExportWord,
  onPrint,
  lang,
  theme,
  draggedItem,
  onDragStart,
  onDragEnd
}: TimetableGridProps) {
  // Localization dictionaries
  const t = translations[lang];
  const isRtl = lang === "ar";

  // Selection States
  const [viewType, setViewType] = useState<"class" | "teacher" | "room">("class");
  const [selectedClassId, setSelectedClassId] = useState<string>(project.classes[0]?.id || "");
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(project.teachers[0]?.id || "");
  const [selectedRoomId, setSelectedRoomId] = useState<string>(project.rooms[0]?.id || "");

  // Always resolve to a valid existing entity ID so single-option or newly-populated projects render immediately
  const effectiveClassId = project.classes.some(c => c.id === selectedClassId)
    ? selectedClassId
    : (project.classes[0]?.id || "");
  const effectiveTeacherId = project.teachers.some(t => t.id === selectedTeacherId)
    ? selectedTeacherId
    : (project.teachers[0]?.id || "");
  const effectiveRoomId = project.rooms.some(r => r.id === selectedRoomId)
    ? selectedRoomId
    : (project.rooms[0]?.id || "");

  useEffect(() => {
    if (effectiveClassId !== selectedClassId) {
      setSelectedClassId(effectiveClassId);
    }
  }, [effectiveClassId, selectedClassId]);

  useEffect(() => {
    if (effectiveTeacherId !== selectedTeacherId) {
      setSelectedTeacherId(effectiveTeacherId);
    }
  }, [effectiveTeacherId, selectedTeacherId]);

  useEffect(() => {
    if (effectiveRoomId !== selectedRoomId) {
      setSelectedRoomId(effectiveRoomId);
    }
  }, [effectiveRoomId, selectedRoomId]);

  // Interactive Quick Assign Popover/Modal State
  const [activeCell, setActiveCell] = useState<{ day: string; periodId: string } | null>(null);

  // Custom iframe-safe Dialog States
  const [confirmModal, setConfirmModal] = useState<{ message: string; onConfirm: () => void } | null>(null);
  const [alertModal, setAlertModal] = useState<{ message: string } | null>(null);

  // Persistent cell size options for custom zoom level
  const [cellWidth, setCellWidth] = useState<number>(() => {
    const saved = localStorage.getItem("aistudio_timetable_cell_width");
    return saved ? parseInt(saved, 10) : 180;
  });
  const [cellHeight, setCellHeight] = useState<number>(() => {
    const saved = localStorage.getItem("aistudio_timetable_cell_height");
    return saved ? parseInt(saved, 10) : 120;
  });
  const [fitToWidth, setFitToWidth] = useState<boolean>(() => {
    const saved = localStorage.getItem("aistudio_timetable_fit_width");
    return saved === "true"; // default to false so Column Width strictly applies
  });

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_cell_width", cellWidth.toString());
  }, [cellWidth]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_cell_height", cellHeight.toString());
  }, [cellHeight]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_fit_width", fitToWidth.toString());
  }, [fitToWidth]);

  // Persistent Display & Detail Settings
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);

  const [showSubjectCode, setShowSubjectCode] = useState<boolean>(() => {
    const saved = localStorage.getItem("aistudio_timetable_show_subject_code");
    return saved !== "false"; // default to true
  });
  const [showSubjectName, setShowSubjectName] = useState<boolean>(() => {
    const saved = localStorage.getItem("aistudio_timetable_show_subject_name");
    return saved !== "false"; // default to true
  });
  const [showTeacherName, setShowTeacherName] = useState<boolean>(() => {
    const saved = localStorage.getItem("aistudio_timetable_show_teacher_name");
    return saved !== "false"; // default to true
  });
  const [showClassName, setShowClassName] = useState<boolean>(() => {
    const saved = localStorage.getItem("aistudio_timetable_show_class_name");
    return saved !== "false"; // default to true
  });
  const [showRoomName, setShowRoomName] = useState<boolean>(() => {
    const saved = localStorage.getItem("aistudio_timetable_show_room_name");
    return saved !== "false"; // default to true
  });
  const [compactMode, setCompactMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("aistudio_timetable_compact_mode");
    return saved === "true"; // default to false
  });
  const [cardStyle, setCardStyle] = useState<"bordered-accent" | "top-band" | "pastel-fill" | "white-clean" | "borderless">(
    () => {
      const saved = localStorage.getItem("aistudio_timetable_card_style");
      return (saved as any) || "bordered-accent";
    }
  );
  const [gridTheme, setGridTheme] = useState<"emerald" | "slate" | "warm" | "ocean">(() => {
    const saved = localStorage.getItem("aistudio_timetable_grid_theme");
    return (saved as any) || "emerald";
  });
  const [gridLineStyle, setGridLineStyle] = useState<"crisp" | "soft" | "zebra">(() => {
    const saved = localStorage.getItem("aistudio_timetable_grid_lines");
    return (saved as any) || "crisp";
  });
  const [cardRadius, setCardRadius] = useState<"sharp" | "rounded" | "soft">(() => {
    const saved = localStorage.getItem("aistudio_timetable_card_radius");
    return (saved as any) || "rounded";
  });
  const [fieldTypography, setFieldTypography] = useState<FieldTypographyConfig>(() => {
    try {
      const saved = localStorage.getItem("aistudio_timetable_field_typography");
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          subject: {
            size: Math.min(28, Math.max(8, Number(parsed?.subject?.size) || DEFAULT_FIELD_TYPOGRAPHY.subject.size)),
            bold: typeof parsed?.subject?.bold === "boolean" ? parsed.subject.bold : DEFAULT_FIELD_TYPOGRAPHY.subject.bold,
          },
          teacher: {
            size: Math.min(28, Math.max(8, Number(parsed?.teacher?.size) || DEFAULT_FIELD_TYPOGRAPHY.teacher.size)),
            bold: typeof parsed?.teacher?.bold === "boolean" ? parsed.teacher.bold : DEFAULT_FIELD_TYPOGRAPHY.teacher.bold,
          },
          class: {
            size: Math.min(28, Math.max(8, Number(parsed?.class?.size) || DEFAULT_FIELD_TYPOGRAPHY.class.size)),
            bold: typeof parsed?.class?.bold === "boolean" ? parsed.class.bold : DEFAULT_FIELD_TYPOGRAPHY.class.bold,
          },
          room: {
            size: Math.min(28, Math.max(8, Number(parsed?.room?.size) || DEFAULT_FIELD_TYPOGRAPHY.room.size)),
            bold: typeof parsed?.room?.bold === "boolean" ? parsed.room.bold : DEFAULT_FIELD_TYPOGRAPHY.room.bold,
          },
        };
      }
      const legacyScale = localStorage.getItem("aistudio_timetable_font_scale");
      if (legacyScale === "sm") {
        return { subject: { size: 10, bold: true }, teacher: { size: 9, bold: false }, class: { size: 9, bold: false }, room: { size: 9, bold: false } };
      }
      if (legacyScale === "lg") {
        return { subject: { size: 14, bold: true }, teacher: { size: 12, bold: false }, class: { size: 11, bold: false }, room: { size: 12, bold: false } };
      }
    } catch {
      // Ignore malformed localStorage
    }
    return DEFAULT_FIELD_TYPOGRAPHY;
  });
  const [showPeriodTimes, setShowPeriodTimes] = useState<boolean>(() => {
    const saved = localStorage.getItem("aistudio_timetable_show_times");
    return saved !== "false";
  });
  const [showEmptyHints, setShowEmptyHints] = useState<boolean>(() => {
    const saved = localStorage.getItem("aistudio_timetable_show_empty_hints");
    return saved !== "false";
  });
  const [settingsTab, setSettingsTab] = useState<"style" | "layout" | "details">("style");
  const [highlightConflicts, setHighlightConflicts] = useState<boolean>(() => {
    const saved = localStorage.getItem("aistudio_timetable_highlight_conflicts");
    return saved !== "false"; // default to true
  });
  const [showRecessColumns, setShowRecessColumns] = useState<boolean>(() => {
    const saved = localStorage.getItem("aistudio_timetable_show_recess");
    return saved !== "false"; // default to true
  });
  const [showJointBadge, setShowJointBadge] = useState<boolean>(() => {
    const saved = localStorage.getItem("aistudio_timetable_show_joint");
    return saved !== "false"; // default to true
  });

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_show_subject_code", showSubjectCode.toString());
  }, [showSubjectCode]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_show_subject_name", showSubjectName.toString());
  }, [showSubjectName]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_show_teacher_name", showTeacherName.toString());
  }, [showTeacherName]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_show_class_name", showClassName.toString());
  }, [showClassName]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_show_room_name", showRoomName.toString());
  }, [showRoomName]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_compact_mode", compactMode.toString());
  }, [compactMode]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_card_style", cardStyle);
  }, [cardStyle]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_grid_theme", gridTheme);
  }, [gridTheme]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_grid_lines", gridLineStyle);
  }, [gridLineStyle]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_card_radius", cardRadius);
  }, [cardRadius]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_field_typography", JSON.stringify(fieldTypography));
  }, [fieldTypography]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_show_times", showPeriodTimes.toString());
  }, [showPeriodTimes]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_show_empty_hints", showEmptyHints.toString());
  }, [showEmptyHints]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_highlight_conflicts", highlightConflicts.toString());
  }, [highlightConflicts]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_show_recess", showRecessColumns.toString());
  }, [showRecessColumns]);

  useEffect(() => {
    localStorage.setItem("aistudio_timetable_show_joint", showJointBadge.toString());
  }, [showJointBadge]);

  const visibleTimeSlots = showRecessColumns 
    ? project.timeSlots 
    : project.timeSlots.filter(s => !s.isBreak);

  const GRID_THEMES = {
    emerald: {
      canvas: "bg-[#F3F5F2] dark:bg-zinc-950",
      card: "bg-white dark:bg-zinc-900 border-emerald-950/10 dark:border-zinc-800",
      headerBg: "bg-emerald-50/60 dark:bg-emerald-950/25",
      cornerBg: "bg-emerald-50/90 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200",
      dayBg: "bg-zinc-50/90 dark:bg-zinc-900/95",
      dayAccent: "text-emerald-700 dark:text-emerald-400",
      periodTitle: "text-zinc-900 dark:text-zinc-100",
      bannerAccent: "text-emerald-800 dark:text-emerald-300",
      swatch: "bg-emerald-600",
      exportLight: "#F3F5F2",
      exportDark: "#09090b",
    },
    slate: {
      canvas: "bg-zinc-100 dark:bg-zinc-950",
      card: "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800",
      headerBg: "bg-zinc-100/90 dark:bg-zinc-900",
      cornerBg: "bg-zinc-200/70 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100",
      dayBg: "bg-zinc-50 dark:bg-zinc-900/95",
      dayAccent: "text-zinc-600 dark:text-zinc-400",
      periodTitle: "text-zinc-900 dark:text-zinc-100",
      bannerAccent: "text-zinc-700 dark:text-zinc-300",
      swatch: "bg-zinc-800 dark:bg-zinc-300",
      exportLight: "#f4f4f5",
      exportDark: "#09090b",
    },
    warm: {
      canvas: "bg-[#F7F4EE] dark:bg-[#141311]",
      card: "bg-[#FFFEFB] dark:bg-zinc-900 border-stone-200/90 dark:border-stone-800",
      headerBg: "bg-amber-50/55 dark:bg-stone-900",
      cornerBg: "bg-amber-100/60 dark:bg-amber-950/35 text-amber-950 dark:text-amber-200",
      dayBg: "bg-[#FAF8F3] dark:bg-zinc-900/95",
      dayAccent: "text-amber-800 dark:text-amber-400",
      periodTitle: "text-stone-900 dark:text-stone-100",
      bannerAccent: "text-amber-900 dark:text-amber-300",
      swatch: "bg-amber-600",
      exportLight: "#F7F4EE",
      exportDark: "#141311",
    },
    ocean: {
      canvas: "bg-[#F1F6F7] dark:bg-[#0B1215]",
      card: "bg-white dark:bg-zinc-900 border-cyan-950/10 dark:border-zinc-800",
      headerBg: "bg-cyan-50/60 dark:bg-cyan-950/25",
      cornerBg: "bg-cyan-100/60 dark:bg-cyan-950/45 text-cyan-950 dark:text-cyan-200",
      dayBg: "bg-slate-50/90 dark:bg-zinc-900/95",
      dayAccent: "text-teal-700 dark:text-teal-400",
      periodTitle: "text-zinc-900 dark:text-zinc-100",
      bannerAccent: "text-teal-800 dark:text-teal-300",
      swatch: "bg-teal-600",
      exportLight: "#F1F6F7",
      exportDark: "#0B1215",
    },
  } as const;

  const activeGridTheme = GRID_THEMES[gridTheme] || GRID_THEMES.emerald;

  const radiusClass =
    cardRadius === "sharp" ? "rounded-md" : cardRadius === "soft" ? "rounded-2xl" : "rounded-xl";

  const dividerBorderClass =
    gridLineStyle === "soft"
      ? "border-zinc-100 dark:border-zinc-800/50 divide-zinc-100 dark:divide-zinc-800/50"
      : "border-zinc-200/90 dark:border-zinc-800 divide-zinc-200/90 dark:divide-zinc-800";

  // Maps for efficient lookup
  const classMap = new Map(project.classes.map(c => [c.id, c]));
  const teacherMap = new Map(project.teachers.map(t => [t.id, t]));
  const subjectMap = new Map(project.subjects.map(s => [s.id, s]));
  const roomMap = new Map(project.rooms.map(r => [r.id, r]));

  // Get active entity id
  const getActiveEntityId = () => {
    if (viewType === "class") return effectiveClassId;
    if (viewType === "teacher") return effectiveTeacherId;
    return effectiveRoomId;
  };

  const activeEntityId = getActiveEntityId();
  const selectedTeacher = project.teachers.find(t => t.id === effectiveTeacherId);

  // Filter lessons belonging to the currently selected view/entity
  const getFilteredLessons = () => {
    return project.lessons.filter(l => {
      if (viewType === "class") {
        return !!effectiveClassId && (l.classId === effectiveClassId || (l.jointClassIds || []).includes(effectiveClassId));
      }
      if (viewType === "teacher") return !!effectiveTeacherId && l.teacherId === effectiveTeacherId;
      if (viewType === "room") return !!effectiveRoomId && l.roomId === effectiveRoomId;
      return false;
    });
  };

  const filteredLessons = getFilteredLessons();

  const gridRef = useRef<HTMLDivElement>(null);
  const [isExportingImage, setIsExportingImage] = useState(false);
  const [isDragOverDelete, setIsDragOverDelete] = useState(false);

  const getActiveEntityName = () => {
    if (viewType === "class") {
      return classMap.get(effectiveClassId)?.name || "class";
    } else if (viewType === "teacher") {
      return teacherMap.get(effectiveTeacherId)?.name || "teacher";
    } else {
      return roomMap.get(effectiveRoomId)?.name || "room";
    }
  };

  const handleExportImage = () => {
    if (!gridRef.current) return;
    setIsExportingImage(true);

    const bg = theme === "dark" ? activeGridTheme.exportDark : activeGridTheme.exportLight;
    const activeName = getActiveEntityName();
    const cleanName = activeName.replace(/[^a-zA-Z0-9\u0600-\u06FF_-]/g, "_");
    const filename = `timetable-${viewType}-${cleanName}.png`;

    toPng(gridRef.current, {
      backgroundColor: bg,
      style: {
        color: theme === "dark" ? "#f8fafc" : "#0f172a",
      },
      pixelRatio: 2,
    })
      .then((dataUrl) => {
        const link = document.createElement("a");
        link.download = filename;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error("Failed to export image", err);
        setAlertModal({
          message: lang === "ar" 
            ? "عذرًا، حدث خطأ أثناء تصدير الجدول كصورة. يرجى المحاولة مرة أخرى."
            : "Sorry, an error occurred while exporting the timetable as an image. Please try again."
        });
      })
      .finally(() => {
        setIsExportingImage(false);
      });
  };

  // -------------------------------------------------------------
  // Drag & Drop Handlers
  // -------------------------------------------------------------
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, day: string, periodId: string) => {
    e.preventDefault();
    if (onDragEnd) onDragEnd();
    try {
      const dragDataStr = e.dataTransfer.getData("application/json");
      if (!dragDataStr) return;
      const dragData = JSON.parse(dragDataStr);

      // Scenario A: Dragging from Unassigned Lesson Pool
      if (dragData.allocationId) {
        // Validation: If viewing a specific Class, the lesson being dropped must match this class or its joint classes!
        const hasMatchingClass = dragData.classId === effectiveClassId || (dragData.jointClassIds || []).includes(effectiveClassId);
        if (viewType === "class" && !hasMatchingClass) {
          setAlertModal({
            message: lang === "ar" ? "يمكنك فقط سحب حصة مخصصة للفصل المحدد حالياً." : `You can only drop lessons for ${classMap.get(effectiveClassId)?.name} when in Class view.`
          });
          return;
        }
        // Validation: If viewing a Teacher, lesson must match this teacher!
        if (viewType === "teacher" && dragData.teacherId !== effectiveTeacherId) {
          setAlertModal({
            message: lang === "ar" ? "يمكنك فقط سحب حصة مخصصة للمعلم المحدد حالياً." : `You can only drop lessons for ${teacherMap.get(effectiveTeacherId)?.name} when in Teacher view.`
          });
          return;
        }
        // Validation: If viewing a Room, lesson must match this room!
        if (viewType === "room" && dragData.roomId !== effectiveRoomId) {
          setAlertModal({
            message: lang === "ar" ? "يمكنك فقط سحب حصة مخصصة للقاعة المحددة حالياً." : `You can only drop lessons for ${roomMap.get(effectiveRoomId)?.name} when in Room view.`
          });
          return;
        }

        // Check if there is already a lesson scheduled in this slot for any of these cohorts (only for class view)
        const classesToAssign = [dragData.classId, ...(dragData.jointClassIds || [])];
        const alreadyScheduledForClassInSlot = project.lessons.some(
          l => l.day === day && l.periodId === periodId && (
            classesToAssign.includes(l.classId) ||
            (l.jointClassIds || []).some(jc => classesToAssign.includes(jc))
          )
        );

        const createLesson = () => {
          const newLesson: Lesson = {
            id: `lesson-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            classId: dragData.classId,
            jointClassIds: dragData.jointClassIds || undefined,
            subjectId: dragData.subjectId,
            teacherId: dragData.teacherId,
            roomId: dragData.roomId || undefined,
            day,
            periodId
          };
          onUpdateLessons([...project.lessons, newLesson]);
        };

        if (alreadyScheduledForClassInSlot) {
          const confirmMsg = lang === "ar" 
            ? `تنبيه: هناك حصة مجدولة بالفعل لأحد فصول هذه المجموعة في هذه الفترة. جدولة حصة أخرى ستسبب تعارضاً. هل ترغب بالاستمرار؟`
            : `Warning: A lesson is already scheduled for one of the classes in this joint group in this slot. Scheduling another will create a Class booking conflict. Do you want to schedule it anyway?`;
          setConfirmModal({
            message: confirmMsg,
            onConfirm: createLesson
          });
        } else {
          createLesson();
        }
      } 
      // Scenario B: Rescheduling an existing lesson (move from one cell to another)
      else if (dragData.existingLessonId) {
        const updated = project.lessons.map(l => {
          if (l.id === dragData.existingLessonId) {
            return { ...l, day, periodId };
          }
          return l;
        });
        onUpdateLessons(updated);
      }
    } catch (err) {
      console.error("Drop error:", err);
    }
  };

  const handleLessonDragStart = (e: React.DragEvent, lessonId: string) => {
    const dragData = { existingLessonId: lessonId };
    e.dataTransfer.setData("application/json", JSON.stringify(dragData));
    e.dataTransfer.effectAllowed = "move";
    if (onDragStart) onDragStart(dragData);
  };

  const handleLessonDragEnd = () => {
    if (onDragEnd) onDragEnd();
  };

  const handleUnassignLesson = (lessonId: string) => {
    if (onDragEnd) onDragEnd();
    onUpdateLessons(project.lessons.filter(l => l.id !== lessonId));
  };

  const handleClearAllLessons = () => {
    const confirmMsg = lang === "ar"
      ? "هل أنت متأكد من رغبتك في مسح الجدول بالكامل؟ لا يمكن التراجع عن هذا الإجراء."
      : "Are you sure you want to clear the entire timetable? This action cannot be undone.";
    setConfirmModal({
      message: confirmMsg,
      onConfirm: () => onUpdateLessons([])
    });
  };

  // -------------------------------------------------------------
  // Quick Click Allocations (Mobile & Click accessibility)
  // -------------------------------------------------------------
  const getEligibleUnassignedAllocationsForCell = (day: string, periodId: string) => {
    return project.allocations.filter(alloc => {
      const hasMatchingClass = alloc.classId === effectiveClassId || (alloc.jointClassIds || []).includes(effectiveClassId);
      if (viewType === "class" && !hasMatchingClass) return false;
      if (viewType === "teacher" && alloc.teacherId !== effectiveTeacherId) return false;
      if (viewType === "room" && alloc.roomId !== effectiveRoomId) return false;

      const placedCount = project.lessons.filter(
        l => l.classId === alloc.classId && 
             l.subjectId === alloc.subjectId && 
             l.teacherId === alloc.teacherId &&
             JSON.stringify(l.jointClassIds || []) === JSON.stringify(alloc.jointClassIds || [])
      ).length;

      return placedCount < alloc.weeklyCount;
    });
  };

  const handleQuickAssign = (alloc: any, day: string, periodId: string) => {
    const newLesson: Lesson = {
      id: `lesson-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      classId: alloc.classId,
      jointClassIds: alloc.jointClassIds || undefined,
      subjectId: alloc.subjectId,
      teacherId: alloc.teacherId,
      roomId: alloc.roomId || undefined,
      day,
      periodId
    };
    onUpdateLessons([...project.lessons, newLesson]);
    setActiveCell(null);
  };

  // -------------------------------------------------------------
  // Conflict Lookups for Visual Alerts
  // -------------------------------------------------------------
  const getConflictsForCell = (day: string, periodId: string) => {
    const cellLessons = filteredLessons.filter(l => l.day === day && l.periodId === periodId);
    const cellLessonIds = new Set(cellLessons.map(l => l.id));

    return conflicts.filter(c => 
      c.day === day && 
      c.periodId === periodId && 
      c.affectedLessonIds.some(id => cellLessonIds.has(id))
    );
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#F5F5F2] dark:bg-zinc-950 h-full overflow-hidden" id="timetable_grid_container">
      
      {/* Dashboard Top Toolbar */}
      <div className="px-4 py-3 border-b border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex flex-col xl:flex-row xl:items-center justify-between gap-3 shrink-0">
        
        {/* Left Side: Perspective Toggles */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl flex items-center text-xs gap-1 border border-zinc-200/80 dark:border-zinc-800">
            <button 
              onClick={() => setViewType("class")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${viewType === "class" ? "bg-white dark:bg-zinc-800 text-emerald-700 dark:text-emerald-400 shadow-2xs border border-emerald-200/80 dark:border-emerald-800/60" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"}`}
              title="Filter schedule by Class group"
            >
              <Layers className="w-3.5 h-3.5" /> {t.classSchedule}
            </button>
            <button 
              onClick={() => setViewType("teacher")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${viewType === "teacher" ? "bg-white dark:bg-zinc-800 text-emerald-700 dark:text-emerald-400 shadow-2xs border border-emerald-200/80 dark:border-emerald-800/60" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"}`}
              title="Filter schedule by Teacher"
            >
              <User className="w-3.5 h-3.5" /> {t.teacherSchedule}
            </button>
            <button 
              onClick={() => setViewType("room")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap ${viewType === "room" ? "bg-white dark:bg-zinc-800 text-emerald-700 dark:text-emerald-400 shadow-2xs border border-emerald-200/80 dark:border-emerald-800/60" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"}`}
              title="Filter schedule by Physical Room"
            >
              <MapPin className="w-3.5 h-3.5" /> {t.roomBooking}
            </button>
          </div>

          {/* Selector Dropdown based on active perspective */}
          <div className="flex items-center gap-2">
            <span className="text-zinc-400 dark:text-zinc-500 text-xs font-semibold">{t.for}</span>
            {viewType === "class" && (
              <select
                className="text-xs font-bold bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 focus:outline-none cursor-pointer"
                value={effectiveClassId}
                onChange={e => setSelectedClassId(e.target.value)}
              >
                {project.classes.length === 0 ? (
                  <option value="">{lang === "ar" ? "-- لا توجد فصول بعد --" : "-- No Classes Setup --"}</option>
                ) : (
                  project.classes.map(c => (
                    <option key={c.id} value={c.id} className="dark:bg-zinc-900 dark:text-white font-medium">{c.name}</option>
                  ))
                )}
              </select>
            )}

            {viewType === "teacher" && (
              <select
                className="text-xs font-bold bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 focus:outline-none cursor-pointer"
                value={effectiveTeacherId}
                onChange={e => setSelectedTeacherId(e.target.value)}
              >
                {project.teachers.length === 0 ? (
                  <option value="">{lang === "ar" ? "-- لا يوجد معلمون بعد --" : "-- No Teachers Setup --"}</option>
                ) : (
                  project.teachers.map(t => (
                    <option key={t.id} value={t.id} className="dark:bg-zinc-900 dark:text-white font-medium">{t.name}</option>
                  ))
                )}
              </select>
            )}

            {viewType === "room" && (
              <select
                className="text-xs font-bold bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 focus:outline-none cursor-pointer"
                value={effectiveRoomId}
                onChange={e => setSelectedRoomId(e.target.value)}
              >
                {project.rooms.length === 0 ? (
                  <option value="">{lang === "ar" ? "-- لا توجد قاعات بعد --" : "-- No Rooms Setup --"}</option>
                ) : (
                  project.rooms.map(r => (
                    <option key={r.id} value={r.id} className="dark:bg-zinc-900 dark:text-white font-medium">{r.name}</option>
                  ))
                )}
              </select>
            )}
          </div>
        </div>

        {/* Right Side: Exporters & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* AI Generator button */}
          <button
            onClick={onOpenAIScheduler}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-2xs transition-colors whitespace-nowrap"
            title="Auto-Schedule lessons with Gemini AI generator"
          >
            <Sparkles className="w-3.5 h-3.5" /> {t.aiScheduler}
          </button>

          {/* Export MS Word */}
          <button
            onClick={() => onExportWord(viewType, activeEntityId)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-colors whitespace-nowrap"
            title="Export this schedule view to editable Word document"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" /> {t.exportWord}
          </button>

          {/* Export Everything Doc */}
          <button
            onClick={() => onExportWord("everything")}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/70 rounded-lg text-xs font-semibold text-emerald-900 dark:text-emerald-200 transition-colors whitespace-nowrap"
            title="Export comprehensive report including registry details, course allocations, and all timetables"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" /> {t.exportEverything || (lang === "ar" ? "التقرير الشامل (Word)" : "Export Full Report")}
          </button>

          {/* Export PNG Image */}
          <button
            onClick={handleExportImage}
            disabled={isExportingImage}
            className={`flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-colors whitespace-nowrap ${isExportingImage ? "opacity-60 cursor-not-allowed" : ""}`}
            title="Export schedule as PNG image"
          >
            <ImageIcon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" /> {isExportingImage ? (lang === "ar" ? "جاري التصدير..." : "Exporting...") : t.exportImage}
          </button>

          {/* Export PDF via Browser Print */}
          <button
            onClick={onPrint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-colors whitespace-nowrap"
            title="Print schedule or save as PDF"
          >
            <Printer className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" /> {t.printPdf}
          </button>

          {/* Grid Display Settings Button */}
          <button
            onClick={() => setShowSettingsModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/60 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 rounded-lg text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors whitespace-nowrap"
            title="Customize grid size, theme, card styles, and visible details"
          >
            <Sliders className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span>{lang === "ar" ? "خيارات العرض" : "Grid Settings"}</span>
          </button>

          {project.lessons.length > 0 && (
            <button
              onClick={handleClearAllLessons}
              className="flex items-center gap-1 px-2.5 py-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg text-xs font-semibold transition whitespace-nowrap"
              title="Clear all lessons from grid"
            >
              {lang === "ar" ? "مسح الكل" : "Clear All"}
            </button>
          )}
        </div>
      </div>

      {/* Contextual Drag-to-Unassign Drop Bar — appears smoothly when dragging a placed lesson */}
      {draggedItem?.existingLessonId && (
        <div 
          onDragOver={(e) => {
            handleDragOver(e);
            setIsDragOverDelete(true);
          }}
          onDragLeave={() => setIsDragOverDelete(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOverDelete(false);
            if (onDragEnd) onDragEnd();
            try {
              const dragDataStr = e.dataTransfer.getData("application/json");
              if (!dragDataStr) return;
              const dragData = JSON.parse(dragDataStr);
              if (dragData.existingLessonId) {
                handleUnassignLesson(dragData.existingLessonId);
              }
            } catch (err) {
              console.error("Unassign drop error:", err);
            }
          }}
          className={`mx-4 mt-3 p-2.5 border-2 border-dashed rounded-xl text-center text-xs transition-all duration-150 flex items-center justify-center gap-2 select-none ${
            isDragOverDelete 
              ? "bg-rose-600 text-white border-rose-700 shadow-md" 
              : "bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-800"
          }`}
        >
          <Trash2 className={`w-4 h-4 ${isDragOverDelete ? "text-white" : "text-rose-600 dark:text-rose-400"}`} />
          <span className="font-semibold">
            {lang === "ar" ? "أفلت الحصة هنا لإزالتها من الجدول" : "Drop lesson here to remove from timetable"}
          </span>
        </div>
      )}

      {/* Main Grid Viewport */}
      <div className="flex-1 overflow-auto p-4 sm:p-5">
        <div 
          ref={gridRef} 
          className={`p-5 sm:p-6 ${activeGridTheme.canvas} rounded-2xl inline-block ${fitToWidth ? "min-w-full" : "w-fit"} space-y-4 transition-colors`}
        >
          {/* Timetable Banner */}
          <div className="flex flex-wrap items-end justify-between gap-6 px-1">
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
                <bdi>{project.name || (lang === "ar" ? "الجدول المدرسي" : "School Timetable")}</bdi>
              </h2>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-0.5 flex items-center gap-2">
                <span>
                  {viewType === "class" && `${t.classes}: ${classMap.get(effectiveClassId)?.name || ""}`}
                  {viewType === "teacher" && `${t.teachers}: ${teacherMap.get(effectiveTeacherId)?.name || ""}`}
                  {viewType === "room" && `${t.rooms}: ${roomMap.get(effectiveRoomId)?.name || ""}`}
                </span>
                <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">·</span>
                <span className="tabular-nums font-mono text-[11px]">
                  {filteredLessons.length} {lang === "ar" ? "حصة" : filteredLessons.length === 1 ? "session" : "sessions"}
                </span>
              </p>
            </div>
            <div className={`text-xs font-semibold ${activeGridTheme.bannerAccent}`}>
              {lang === "ar" ? "جدول الحصص الأسبوعي" : "Weekly Schedule"}
            </div>
          </div>

          {/* Timetable Card */}
          <div className={`${activeGridTheme.card} rounded-2xl border shadow-2xs overflow-hidden inline-block ${fitToWidth ? "min-w-full" : "w-fit"}`}>
          
          {/* Table Header: Periods (Columns) */}
          <div className={`sticky top-0 z-20 flex ${fitToWidth ? "min-w-full" : "w-fit"} border-b ${dividerBorderClass} ${activeGridTheme.headerBg} backdrop-blur-sm text-xs font-bold text-center divide-x`}>
            {/* Top Left corner cell */}
            <div className={`sticky start-0 z-30 p-3.5 flex-shrink-0 flex items-center justify-center font-display font-bold text-xs tracking-tight border-r dark:border-l ${dividerBorderClass} ${activeGridTheme.cornerBg}`} style={{ width: "132px" }}>
              {lang === "ar" ? "اليوم / الحصة" : "Day / Period"}
            </div>
            
            {/* Period columns */}
            {visibleTimeSlots.map(slot => (
              <div 
                key={slot.id} 
                className={`p-2.5 ${fitToWidth ? "flex-1 min-w-0" : "shrink-0"} overflow-hidden flex flex-col justify-center items-center text-center border-r dark:border-l ${dividerBorderClass} last:border-r-0 last:border-l-0`} 
                style={fitToWidth ? { minWidth: `${cellWidth}px` } : { width: `${cellWidth}px`, minWidth: `${cellWidth}px`, maxWidth: `${cellWidth}px` }}
              >
                <span className={`font-display font-bold tracking-tight text-xs w-full truncate ${activeGridTheme.periodTitle}`}>
                  {getLocalizedSlotName(slot.name, lang)}
                </span>
                {showPeriodTimes && (
                  <span className="text-[10px] mt-0.5 text-zinc-500 dark:text-zinc-400 font-mono tabular-nums max-w-full truncate" dir="ltr">
                    {formatTimeTo12Hour(slot.startTime, lang)} - {formatTimeTo12Hour(slot.endTime, lang)}
                  </span>
                )}
                {slot.isBreak && (
                  <span className="mt-1 text-[10px] font-semibold text-amber-700 dark:text-amber-400 max-w-full truncate">
                    {t.recessBreak}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Table Rows: Days (Rows) */}
          <div className={`divide-y ${dividerBorderClass}`}>
            {project.days.map((day, dayIdx) => {
              const dayLessonCount = filteredLessons.filter(l => l.day === day).length;
              const zebraRowClass =
                gridLineStyle === "zebra" && dayIdx % 2 === 1
                  ? "bg-zinc-50/75 dark:bg-zinc-900/50"
                  : "";

              return (
              <div key={day} className={`flex ${fitToWidth ? "min-w-full" : "w-fit"} divide-x ${dividerBorderClass} items-stretch ${zebraRowClass}`} style={{ minHeight: `${cellHeight}px` }}>
                
                {/* Day Name row header */}
                <div className={`sticky start-0 z-10 p-3.5 ${activeGridTheme.dayBg} flex flex-col justify-center items-center text-center flex-shrink-0 select-none border-r dark:border-l ${dividerBorderClass}`} style={{ width: "132px" }}>
                  <span className="font-display text-xs font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                    {getLocalizedDayName(day, lang)}
                  </span>
                  <span className={`text-[10px] mt-0.5 font-medium tabular-nums ${activeGridTheme.dayAccent}`}>
                    {dayLessonCount} {lang === "ar" ? "حصص" : dayLessonCount === 1 ? "class" : "classes"}
                  </span>
                </div>

                {/* Period Cells for this Day */}
                {visibleTimeSlots.map(slot => {
                  // If this is a school Break slot, render a clean Recess cell
                  if (slot.isBreak) {
                    return (
                      <div 
                        key={slot.id} 
                        className={`p-2 border-r dark:border-l ${dividerBorderClass} last:border-r-0 last:border-l-0 relative flex flex-col justify-center items-center overflow-hidden bg-amber-50/35 dark:bg-amber-950/15 text-amber-700 dark:text-amber-400 font-semibold select-none ${fitToWidth ? "flex-1 min-w-0" : "shrink-0"} transition duration-150 ${draggedItem ? "opacity-40 bg-rose-500/5 cursor-not-allowed border-dashed border-2 border-rose-300 dark:border-rose-900/40" : ""}`}
                        style={fitToWidth ? { minWidth: `${cellWidth}px` } : { width: `${cellWidth}px`, minWidth: `${cellWidth}px`, maxWidth: `${cellWidth}px` }}
                      >
                        <Clock className="w-3.5 h-3.5 opacity-60 mb-1 shrink-0" />
                        <span className="text-xs max-w-full truncate text-center">{getLocalizedSlotName(slot.breakName || slot.name, lang)}</span>
                        {draggedItem && (
                          <span className="text-[9px] uppercase tracking-wider text-rose-500 font-bold mt-1">
                            {lang === "ar" ? "غير متاح" : "Blocked"}
                          </span>
                        )}
                      </div>
                    );
                  }

                  const cellLessons = filteredLessons.filter(l => l.day === day && l.periodId === slot.id);
                  const cellConflicts = getConflictsForCell(day, slot.id);
                  const hasConflict = highlightConflicts && cellConflicts.length > 0;

                  const slotKey = `${day}-${slot.id}`;
                  const isTeacherView = viewType === "teacher";
                  const hasRestrictedAvail = isTeacherView && selectedTeacher && (selectedTeacher.availability || []).length > 0;
                  const isAvailable = !isTeacherView || !selectedTeacher || !hasRestrictedAvail || (selectedTeacher.availability || []).includes(slotKey);

                  let cellBgClass = "";
                  if (hasConflict) {
                    cellBgClass = "bg-rose-50/40 dark:bg-rose-950/15 border-rose-300 dark:border-rose-900";
                  } else if (isTeacherView && !isAvailable) {
                    cellBgClass = "bg-[repeating-linear-gradient(-45deg,rgba(244,63,94,0.03),rgba(244,63,94,0.03)_6px,transparent_6px,transparent_12px)] dark:bg-[repeating-linear-gradient(-45deg,rgba(244,63,94,0.06),rgba(244,63,94,0.06)_6px,transparent_6px,transparent_12px)] bg-rose-50/10 dark:bg-rose-950/5 border-rose-200/40 dark:border-rose-900/20";
                  } else {
                    cellBgClass = "hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40";
                  }

                  // Interactive Drag-and-Drop Highlighting & Guidance
                  let dragOverlayClass = "";
                  let dragOverlayBadge = null;

                  if (draggedItem) {
                    const classId = draggedItem.classId;
                    const teacherId = draggedItem.teacherId;
                    const roomId = draggedItem.roomId;
                    const existingLessonId = draggedItem.existingLessonId;

                    let targetClassId = classId;
                    let targetTeacherId = teacherId;
                    let targetRoomId = roomId;
                    let isCurrentSlot = false;

                    if (existingLessonId) {
                      const lesson = project.lessons.find(l => l.id === existingLessonId);
                      if (lesson) {
                        targetClassId = lesson.classId;
                        targetTeacherId = lesson.teacherId;
                        targetRoomId = lesson.roomId;
                        if (lesson.day === day && lesson.periodId === slot.id) {
                          isCurrentSlot = true;
                        }
                      }
                    }

                    if (isCurrentSlot) {
                      dragOverlayClass = "ring-2 ring-dashed ring-indigo-500 bg-indigo-500/10 dark:bg-indigo-500/15";
                      dragOverlayBadge = (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-indigo-500/15 dark:bg-indigo-500/25 backdrop-blur-[1px] rounded-lg text-indigo-700 dark:text-indigo-300 text-[10px] font-extrabold tracking-wider uppercase select-none animate-pulse">
                          <span>{lang === "ar" ? "الموقع الحالي" : "Current Slot"}</span>
                        </div>
                      );
                    } else {
                      // Check conflicts
                      const draggedClasses = [targetClassId, ...(draggedItem.jointClassIds || [])];
                      const hasClassConflict = project.lessons.some(l => {
                        if (l.id === existingLessonId || l.day !== day || l.periodId !== slot.id) return false;
                        const lessonClasses = [l.classId, ...(l.jointClassIds || [])];
                        return draggedClasses.some(cId => lessonClasses.includes(cId));
                      });

                      const hasTeacherConflict = project.lessons.some(l => 
                        l.id !== existingLessonId && 
                        l.day === day && 
                        l.periodId === slot.id && 
                        l.teacherId === targetTeacherId
                      );

                      const hasRoomConflict = targetRoomId ? project.lessons.some(l => 
                        l.id !== existingLessonId && 
                        l.day === day && 
                        l.periodId === slot.id && 
                        l.roomId === targetRoomId
                      ) : false;

                      const teacherObj = project.teachers.find(t => t.id === targetTeacherId);
                      const isTeacherUnavailable = teacherObj && 
                        teacherObj.availability && 
                        teacherObj.availability.length > 0 && 
                        !teacherObj.availability.includes(`${day}-${slot.id}`);

                      if (hasClassConflict || hasTeacherConflict || hasRoomConflict || isTeacherUnavailable) {
                        dragOverlayClass = "ring-2 ring-dashed ring-rose-500 bg-rose-500/10 dark:bg-rose-500/15";
                        
                        const reasons: string[] = [];
                        if (hasClassConflict) reasons.push(lang === "ar" ? "الفصل مشغول" : "Class busy");
                        if (hasTeacherConflict) reasons.push(lang === "ar" ? "المعلم مشغول" : "Teacher busy");
                        if (hasRoomConflict) reasons.push(lang === "ar" ? "القاعة محجوزة" : "Room busy");
                        if (isTeacherUnavailable) reasons.push(lang === "ar" ? "غير متاح" : "Unavailable");

                        dragOverlayBadge = (
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-rose-500/10 dark:bg-rose-500/15 backdrop-blur-[1.5px] rounded-lg text-rose-600 dark:text-rose-400 text-[10px] font-extrabold select-none p-1 text-center z-10">
                            <AlertCircle className="w-4 h-4 mb-1 text-rose-500" />
                            <span className="leading-tight text-[9px] uppercase tracking-wider">{reasons.join(" | ")}</span>
                          </div>
                        );
                      } else {
                        dragOverlayClass = "ring-2 ring-dashed ring-emerald-500 bg-emerald-500/5 dark:bg-emerald-500/10 hover:bg-emerald-500/10 dark:hover:bg-emerald-500/15";
                        dragOverlayBadge = (
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-emerald-500/5 dark:bg-emerald-500/10 backdrop-blur-[0.5px] rounded-lg text-emerald-600 dark:text-emerald-400 text-[10px] font-extrabold select-none animate-pulse z-10">
                            <span>{lang === "ar" ? "إفلات للتعيين" : "Drop here"}</span>
                          </div>
                        );
                      }
                    }
                  }

                  return (
                    <div
                      key={slot.id}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, day, slot.id)}
                      className={`p-2 border-r dark:border-l ${dividerBorderClass} last:border-r-0 last:border-l-0 relative flex flex-col justify-center gap-1.5 overflow-hidden transition duration-150 group ${fitToWidth ? "flex-1 min-w-0" : "shrink-0"} ${cellBgClass} ${dragOverlayClass}`}
                      style={fitToWidth ? { minWidth: `${cellWidth}px` } : { width: `${cellWidth}px`, minWidth: `${cellWidth}px`, maxWidth: `${cellWidth}px` }}
                    >
                      {/* Drag overlay visual indicator */}
                      {dragOverlayBadge}
                      {/* Cell Lessons Renders */}
                      {cellLessons.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-zinc-300 dark:text-zinc-600 py-3 select-none">
                          {isTeacherView && !isAvailable ? (
                            <div className="flex flex-col items-center justify-center text-center p-2 text-rose-500/75 dark:text-rose-400/65">
                              <AlertCircle className="w-3.5 h-3.5 mb-1 text-rose-400 dark:text-rose-500" />
                              <span className="text-[9px] uppercase font-bold tracking-wider">
                                {lang === "ar" ? "غير متاح" : "Unavailable"}
                              </span>
                            </div>
                          ) : showEmptyHints ? (
                            <>
                              <span className="text-[10px] font-medium text-zinc-400 dark:text-zinc-500 opacity-0 group-hover:opacity-100 transition duration-150">
                                {lang === "ar" ? "اسحب الحصة هنا" : "Drop lesson"}
                              </span>
                              <button
                                onClick={() => setActiveCell({ day, periodId: slot.id })}
                                className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 mt-1 opacity-0 group-hover:opacity-100 transition duration-150 hover:underline"
                              >
                                + {lang === "ar" ? "انقر للتعيين" : "Click to assign"}
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => setActiveCell({ day, periodId: slot.id })}
                              aria-label={lang === "ar" ? "تعيين حصة" : "Assign lesson"}
                              className="w-full h-full min-h-[32px] opacity-0 group-hover:opacity-100 flex items-center justify-center text-emerald-700 dark:text-emerald-400 text-xs font-bold transition"
                            >
                              +
                            </button>
                          )}
                        </div>
                      ) : (
                        cellLessons.map(lesson => {
                          const subject = subjectMap.get(lesson.subjectId);
                          const teacher = teacherMap.get(lesson.teacherId);
                          const room = lesson.roomId ? roomMap.get(lesson.roomId) : null;
                          const cls = classMap.get(lesson.classId);

                          const tColor = COLOR_CLASSES[teacher?.color || "indigo"] || COLOR_CLASSES.indigo;

                          // Calculate customized subject display text
                          const displaySubject = (() => {
                            if (!subject) return "Unknown";
                            const hasCode = showSubjectCode;
                            const hasName = showSubjectName;
                            if (hasCode && hasName) return `${subject.code} - ${subject.name}`;
                            if (hasCode) return subject.code;
                            if (hasName) return subject.name;
                            return subject.code;
                          })();

                          const cardBgClass = (() => {
                            if (cardStyle === "borderless") {
                              return "bg-transparent border-0 shadow-none hover:bg-emerald-500/5 dark:hover:bg-emerald-500/10";
                            } else if (cardStyle === "pastel-fill") {
                              return `${tColor.bg} ${tColor.darkBg} ${tColor.border} ${tColor.darkBorder} border shadow-2xs hover:shadow-xs`;
                            } else if (cardStyle === "top-band") {
                              return `bg-white dark:bg-zinc-900 ${tColor.border} ${tColor.darkBorder} border shadow-2xs hover:shadow-xs`;
                            } else if (cardStyle === "white-clean") {
                              return "bg-white dark:bg-zinc-900 border-zinc-200/90 dark:border-zinc-800 border shadow-2xs hover:shadow-xs";
                            } else {
                              return `bg-white dark:bg-zinc-900 ${tColor.border} ${tColor.darkBorder} border shadow-2xs hover:shadow-xs`;
                            }
                          })();

                          const hasSideStripe = cardStyle === "bordered-accent";
                          const isTopBand = cardStyle === "top-band";

                          return (
                            <div
                              key={lesson.id}
                              draggable
                              onDragStart={(e) => handleLessonDragStart(e, lesson.id)}
                              onDragEnd={handleLessonDragEnd}
                              className={`group/card w-full min-w-0 ${radiusClass} ${isRtl ? "text-right" : "text-left"} cursor-grab active:cursor-grabbing transition duration-150 relative overflow-hidden ${
                                isTopBand ? "" : compactMode ? "p-1.5" : "p-2"
                              } ${cardBgClass}`}
                              dir={isRtl ? "rtl" : "ltr"}
                            >
                              {hasSideStripe && (
                                <div className={`absolute top-0 bottom-0 ${isRtl ? "right-0 left-auto" : "left-0 right-auto"} w-1 h-full ${tColor.accent}`} />
                              )}

                              {isTopBand && (
                                <div className={`${tColor.accent} text-white px-2 ${compactMode ? "py-0.5" : "py-1"} flex items-center justify-between gap-1.5 min-w-0`}>
                                  <h4
                                    className={`truncate min-w-0 flex-1 leading-snug text-white ${fieldTypography.subject.bold ? "font-bold" : "font-medium"}`}
                                    style={{ fontSize: `${fieldTypography.subject.size}px` }}
                                  >
                                    {showSubjectCode && showSubjectName && subject ? (
                                      <span className="inline-flex items-center gap-1 max-w-full">
                                        <bdi className="truncate">{subject.code}</bdi>
                                        <span className="opacity-70 font-normal shrink-0">-</span>
                                        <bdi className="truncate">{subject.name}</bdi>
                                      </span>
                                    ) : (
                                      <bdi className="truncate">{displaySubject}</bdi>
                                    )}
                                  </h4>
                                  <button
                                    onClick={() => handleUnassignLesson(lesson.id)}
                                    className="text-white/80 hover:text-white p-0.5 rounded transition opacity-0 group-hover/card:opacity-100 focus:opacity-100 shrink-0 leading-none text-xs"
                                    title="Unassign this lesson"
                                  >
                                    &times;
                                  </button>
                                </div>
                              )}
                              
                              <div className={`flex justify-between items-start ${
                                isTopBand
                                  ? compactMode ? "px-2 py-1" : "px-2 py-1.5"
                                  : hasSideStripe
                                  ? isRtl ? "pr-2 pl-0.5" : "pl-2 pr-0.5"
                                  : "p-0"
                              }`}>
                                <div className={`min-w-0 flex-1 ${isRtl ? "text-right" : "text-left"}`}>
                                  {!isTopBand && (
                                    <h4 
                                      className={`text-zinc-900 dark:text-zinc-100 truncate flex items-center gap-1.5 leading-snug ${fieldTypography.subject.bold ? "font-bold" : "font-medium"} ${isRtl ? "text-right" : "text-left"}`}
                                      style={{ fontSize: `${fieldTypography.subject.size}px` }}
                                    >
                                      {cardStyle === "white-clean" && (
                                        <span className={`w-2 h-2 rounded-xs shrink-0 ${tColor.accent}`} />
                                      )}
                                      {showSubjectCode && showSubjectName && subject ? (
                                        <span className="inline-flex items-center gap-1 max-w-full min-w-0">
                                          <bdi className="truncate">{subject.code}</bdi>
                                          <span className="text-zinc-400 dark:text-zinc-500 font-normal shrink-0">-</span>
                                          <bdi className="truncate">{subject.name}</bdi>
                                        </span>
                                      ) : (
                                        <bdi className="truncate">{displaySubject}</bdi>
                                      )}
                                    </h4>
                                  )}
                                  
                                  <div className={`text-zinc-600 dark:text-zinc-400 ${isTopBand ? "space-y-0.5" : compactMode ? "mt-0.5 space-y-0.5" : "mt-1 space-y-0.5"} ${isRtl ? "text-right" : "text-left"}`}>
                                    {viewType !== "teacher" && showTeacherName && teacher && (
                                      <p
                                        className={`flex items-center gap-1.5 leading-snug ${fieldTypography.teacher.bold ? "font-bold text-zinc-800 dark:text-zinc-200" : "font-medium"} ${isRtl ? "text-right" : "text-left"}`}
                                        style={{ fontSize: `${fieldTypography.teacher.size}px` }}
                                      >
                                        <User className="w-[0.95em] h-[0.95em] opacity-65 shrink-0" />
                                        <span className="truncate"><bdi>{teacher.name}</bdi></span>
                                      </p>
                                    )}
                                    {showClassName && cls && (
                                      <div
                                        className={`flex items-start gap-1.5 leading-snug ${fieldTypography.class.bold ? "font-bold text-zinc-800 dark:text-zinc-200" : "font-medium"} ${isRtl ? "text-right" : "text-left"}`}
                                        style={{ fontSize: `${fieldTypography.class.size}px` }}
                                      >
                                        <Layers className="w-[0.95em] h-[0.95em] mt-[0.15em] opacity-65 shrink-0" />
                                        <div className="min-w-0 flex-1 truncate">
                                          {viewType === "class" ? (
                                            (() => {
                                              const allClassIds = [lesson.classId, ...(lesson.jointClassIds || [])];
                                              const otherClassIds = allClassIds.filter(id => id !== effectiveClassId);
                                              return showJointBadge && otherClassIds.length > 0 ? (
                                                <span className={`text-emerald-700 dark:text-emerald-400 ${fieldTypography.class.bold ? "font-extrabold" : "font-bold"}`}>
                                                  {lang === "ar" ? "مشترك: " : "Joint: "}
                                                  <bdi>{otherClassIds.map(id => classMap.get(id)?.name || id).join(", ")}</bdi>
                                                </span>
                                              ) : null;
                                            })()
                                          ) : (
                                            <span className="truncate">
                                              {t.classes}: <bdi>{[cls.name, ...((showJointBadge && lesson.jointClassIds) || []).map(id => classMap.get(id)?.name || id)].join(" + ")}</bdi>
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    )}
                                    {viewType !== "room" && showRoomName && room && (
                                      <p
                                        className={`flex items-center gap-1.5 leading-snug ${fieldTypography.room.bold ? "font-bold text-zinc-800 dark:text-zinc-200" : "font-medium"} ${isRtl ? "text-right" : "text-left"}`}
                                        style={{ fontSize: `${fieldTypography.room.size}px` }}
                                      >
                                        <MapPin className="w-[0.95em] h-[0.95em] opacity-65 shrink-0" />
                                        <span className="truncate"><bdi>{room.name}</bdi></span>
                                      </p>
                                    )}
                                    {isTeacherView && !isAvailable && (
                                      <p className={`flex items-center gap-1 text-rose-600 dark:text-rose-400 font-bold mt-1 shrink-0 w-fit text-[10px] ${isRtl ? "text-right" : "text-left"}`}>
                                        <AlertCircle className={`${compactMode ? "w-2.5 h-2.5" : "w-3 h-3"} text-rose-500 shrink-0`} />
                                        <span>{lang === "ar" ? "خارج المتاح" : "Outside Avail."}</span>
                                      </p>
                                    )}
                                  </div>
                                </div>

                                {!isTopBand && (
                                  <button
                                    onClick={() => handleUnassignLesson(lesson.id)}
                                    className="text-zinc-400 hover:text-rose-500 p-0.5 rounded transition opacity-0 group-hover/card:opacity-100 focus:opacity-100 shrink-0 leading-none text-xs"
                                    title="Unassign this lesson"
                                  >
                                    &times;
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}

                      {/* Conflict Notification Overlay Badge */}
                      {hasConflict && (
                        <div className="absolute top-1.5 end-1.5 flex items-center justify-center bg-rose-600 text-white rounded-full p-1 shadow-sm cursor-help group/conflict z-10">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <div className={`hidden group-hover/conflict:block absolute bottom-full ${isRtl ? "left-0 right-auto" : "right-0 left-auto"} mb-2 w-56 p-2.5 bg-zinc-900 text-white text-[10px] rounded-lg shadow-lg z-30 leading-normal text-left`}>
                            <p className="font-bold border-b border-zinc-700 pb-1 mb-1 text-rose-400">Conflict Detected</p>
                            {cellConflicts.map(c => (
                              <p key={c.id} className="mt-1">&bull; {c.message}</p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              );
            })}
          </div>

        </div>
      </div>
    </div>

      {/* QUICK ASSIGN POP-MODAL FOR MOBILE & INTERACTIVE CLICK */}
      {activeCell && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center z-40 p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800 w-full max-w-md overflow-hidden animate-fade-in">
            <div className="p-4 border-b border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/50 flex justify-between items-center">
              <div>
                <h3 className="font-display font-bold text-zinc-900 dark:text-white">{t.selectLessonToPlace}</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {getLocalizedDayName(activeCell.day, lang)} &bull; {getLocalizedSlotName(project.timeSlots.find(s => s.id === activeCell.periodId)?.name || "", lang)}
                </p>
              </div>
              <button 
                onClick={() => setActiveCell(null)}
                className="text-zinc-400 hover:text-zinc-700 dark:hover:text-white p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 max-h-80 overflow-y-auto space-y-2">
              <p className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">{t.previewScheduledLessons}</p>
              
              {getEligibleUnassignedAllocationsForCell(activeCell.day, activeCell.periodId).length === 0 ? (
                <div className="text-center py-6 text-zinc-400 dark:text-zinc-500 text-xs italic">
                  {t.noPendingAllocations}
                </div>
              ) : (
                getEligibleUnassignedAllocationsForCell(activeCell.day, activeCell.periodId).map(alloc => {
                  const subject = subjectMap.get(alloc.subjectId);
                  const teacher = teacherMap.get(alloc.teacherId);
                  const cls = classMap.get(alloc.classId);
                  const room = alloc.roomId ? roomMap.get(alloc.roomId) : null;
                  
                  const scheduledCount = project.lessons.filter(
                    l => l.classId === alloc.classId && 
                         l.subjectId === alloc.subjectId && 
                         l.teacherId === alloc.teacherId
                  ).length;

                  // Real-time conflict checks for smart UX suggestions
                  const hasClassConflict = project.lessons.some(
                    l => l.day === activeCell.day && l.periodId === activeCell.periodId && l.classId === alloc.classId
                  );
                  const hasTeacherConflict = project.lessons.some(
                    l => l.day === activeCell.day && l.periodId === activeCell.periodId && l.teacherId === alloc.teacherId
                  );
                  const hasRoomConflict = alloc.roomId ? project.lessons.some(
                    l => l.day === activeCell.day && l.periodId === activeCell.periodId && l.roomId === alloc.roomId
                  ) : false;

                  // Teacher availability
                  const teacherObj = project.teachers.find(t => t.id === alloc.teacherId);
                  const isTeacherUnavailable = teacherObj && teacherObj.availability && teacherObj.availability.length > 0 && 
                    !teacherObj.availability.includes(`${activeCell.day}-${activeCell.periodId}`);

                  // Determine warning/conflict tag
                  let statusBadge = null;
                  if (hasTeacherConflict) {
                    statusBadge = (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40">
                        {lang === "ar" ? "المعلم مشغول ⚠️" : "Teacher Busy ⚠️"}
                      </span>
                    );
                  } else if (isTeacherUnavailable) {
                    statusBadge = (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40">
                        {lang === "ar" ? "خارج متاح المعلم ❌" : "Outside Teacher Avail. ❌"}
                      </span>
                    );
                  } else if (hasClassConflict) {
                    statusBadge = (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40">
                        {lang === "ar" ? "الفصل مشغول ⚠️" : "Class Busy ⚠️"}
                      </span>
                    );
                  } else if (hasRoomConflict) {
                    statusBadge = (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 border border-amber-200 dark:border-amber-900/40">
                        {lang === "ar" ? "القاعة مشغولة ⚠️" : "Room Busy ⚠️"}
                      </span>
                    );
                  } else {
                    statusBadge = (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40">
                        {lang === "ar" ? "مناسب ومتاح" : "Available"}
                      </span>
                    );
                  }

                  return (
                    <button
                      key={alloc.id}
                      onClick={() => handleQuickAssign(alloc, activeCell.day, activeCell.periodId)}
                      className={`w-full ${isRtl ? "text-right" : "text-left"} p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-emerald-50/50 dark:hover:bg-zinc-800 transition text-xs flex justify-between items-center bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 group`}
                      dir={isRtl ? "rtl" : "ltr"}
                    >
                      <div className={`flex-1 min-w-0 ${isRtl ? "pl-2 text-right" : "pr-2 text-left"}`}>
                        <p className="font-bold text-zinc-900 dark:text-zinc-100 truncate" dir="auto">
                          {subject ? (
                            <span className="inline-flex items-center gap-1">
                              <bdi className="truncate">{subject.code}</bdi>
                              <span className="text-zinc-400 dark:text-zinc-500 font-normal">-</span>
                              <bdi className="truncate">{subject.name}</bdi>
                            </span>
                          ) : (
                            "Unknown"
                          )}
                        </p>
                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                          {viewType !== "class" && (
                            <>
                              <span>{t.classes}: </span>
                              <bdi>{cls?.name}</bdi>
                              <span className="mx-1">|</span>
                            </>
                          )}
                          <span>{t.teachers}: </span>
                          <bdi>{teacher?.name}</bdi>
                          {room && (
                            <>
                              <span className="mx-1">|</span>
                              <span>{t.rooms}: </span>
                              <bdi>{room.name}</bdi>
                            </>
                          )}
                        </p>
                      </div>
                      
                      <div className={`flex flex-col ${isRtl ? "items-start text-left" : "items-end text-right"} gap-1 shrink-0`}>
                        <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-600 dark:text-zinc-300 font-bold shrink-0">
                          {alloc.weeklyCount - scheduledCount} {lang === "ar" ? "متبقي" : "left"}
                        </span>
                        {statusBadge}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="p-3 border-t border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/50 flex justify-end">
              <button 
                onClick={() => setActiveCell(null)}
                className="px-3.5 py-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
              >
                {t.cancel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TIMETABLE GRID CUSTOMIZATION SETTINGS MODAL */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] text-zinc-800 dark:text-zinc-200">
            
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/80 dark:bg-zinc-950/60">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 rounded-lg border border-emerald-200/70 dark:border-emerald-800/60">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-zinc-900 dark:text-white text-base">
                    {lang === "ar" ? "إعدادات الجدول والشبكة" : "Timetable & Grid Settings"}
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {lang === "ar" ? "تخصيص الألوان والأبعاد وتصميم بطاقات الحصص" : "Customize palette, grid dimensions, card layout, and visible fields"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Live Grid & Cell Preview Strip */}
            <div className={`px-5 py-3.5 border-b border-zinc-200/80 dark:border-zinc-800 ${activeGridTheme.canvas} space-y-2.5 transition-colors`}>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-bold text-zinc-600 dark:text-zinc-300">
                  {lang === "ar" ? "معاينة حية للجدول والخلية" : "Live Grid & Cell Preview"}
                </span>
                <div className="flex items-center gap-2 text-[10px] text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                  <span>{cellWidth}px × {cellHeight}px</span>
                  {fitToWidth && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans font-semibold text-emerald-700 dark:text-emerald-400">
                        {lang === "ar" ? "تمديد تلقائي" : "Fit Width"}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="overflow-hidden flex justify-center">
                {(() => {
                  const previewColor = COLOR_CLASSES.emerald;
                  const previewBg =
                    cardStyle === "borderless"
                      ? "bg-transparent border-0"
                      : cardStyle === "pastel-fill"
                      ? `${previewColor.bg} ${previewColor.darkBg} ${previewColor.border} ${previewColor.darkBorder} border`
                      : cardStyle === "top-band"
                      ? `bg-white dark:bg-zinc-900 ${previewColor.border} ${previewColor.darkBorder} border`
                      : cardStyle === "white-clean"
                      ? "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 border"
                      : `bg-white dark:bg-zinc-900 ${previewColor.border} ${previewColor.darkBorder} border`;

                  const previewColW = Math.min(240, Math.max(116, Math.round(cellWidth * 0.92)));
                  const previewRowH = Math.min(110, Math.max(58, Math.round(cellHeight * 0.7)));
                  const horizMask = isRtl
                    ? "linear-gradient(to left, rgba(0,0,0,0.22) 0%, black 9%, black 74%, transparent 100%)"
                    : "linear-gradient(to right, rgba(0,0,0,0.22) 0%, black 9%, black 74%, transparent 100%)";
                  const vertMask =
                    "linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, black 10%, black 66%, transparent 100%)";

                  return (
                    <div
                      className="max-w-full"
                      style={{ maskImage: horizMask, WebkitMaskImage: horizMask }}
                    >
                      <div style={{ maskImage: vertMask, WebkitMaskImage: vertMask }}>
                        <div className={`${activeGridTheme.card} rounded-xl border overflow-hidden inline-block text-[11px]`}>
                          {/* Preview Header Row */}
                          <div className={`flex border-b ${dividerBorderClass} ${activeGridTheme.headerBg} divide-x`}>
                            <div
                              className={`px-2.5 py-2 shrink-0 flex items-center justify-center font-display font-bold text-[10px] border-r dark:border-l ${dividerBorderClass} ${activeGridTheme.cornerBg}`}
                              style={{ width: "86px" }}
                            >
                              {lang === "ar" ? "اليوم / الحصة" : "Day / Period"}
                            </div>
                            <div
                              className={`px-2.5 py-1.5 shrink-0 flex flex-col items-center justify-center text-center border-r dark:border-l ${dividerBorderClass}`}
                              style={{ width: `${previewColW}px` }}
                            >
                              <span className={`font-display font-bold text-[11px] truncate max-w-full ${activeGridTheme.periodTitle}`}>
                                {lang === "ar" ? "الحصة 1" : "Period 1"}
                              </span>
                              {showPeriodTimes && (
                                <span className="text-[9px] text-zinc-500 dark:text-zinc-400 font-mono tabular-nums truncate max-w-full" dir="ltr">
                                  8:00 AM - 8:45 AM
                                </span>
                              )}
                            </div>
                            <div
                              className={`px-2.5 py-1.5 shrink-0 flex flex-col items-center justify-center text-center`}
                              style={{ width: "108px" }}
                            >
                              <span className={`font-display font-bold text-[11px] truncate max-w-full ${activeGridTheme.periodTitle}`}>
                                {showRecessColumns
                                  ? (lang === "ar" ? "استراحة" : "Recess")
                                  : (lang === "ar" ? "الحصة 2" : "Period 2")}
                              </span>
                              {showPeriodTimes && (
                                <span className="text-[9px] text-zinc-500 dark:text-zinc-400 font-mono tabular-nums truncate max-w-full" dir="ltr">
                                  8:45 AM - 9:30 AM
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Preview Row 1 (Main Cell) */}
                          <div className={`divide-y ${dividerBorderClass}`}>
                            <div className={`flex divide-x ${dividerBorderClass} items-stretch`} style={{ minHeight: `${previewRowH}px` }}>
                              <div
                                className={`px-2 py-2 shrink-0 ${activeGridTheme.dayBg} flex flex-col items-center justify-center text-center border-r dark:border-l ${dividerBorderClass}`}
                                style={{ width: "86px" }}
                              >
                                <span className="font-display font-bold text-[10.5px] text-zinc-900 dark:text-zinc-100">
                                  {lang === "ar" ? "الأحد" : "Sunday"}
                                </span>
                                <span className={`text-[9px] font-medium tabular-nums ${activeGridTheme.dayAccent}`}>
                                  {lang === "ar" ? "4 حصص" : "4 classes"}
                                </span>
                              </div>

                              {/* Featured Card Cell */}
                              <div
                                className={`p-1.5 shrink-0 flex flex-col justify-center overflow-hidden border-r dark:border-l ${dividerBorderClass}`}
                                style={{ width: `${previewColW}px` }}
                              >
                                <div className={`${radiusClass} w-full min-w-0 relative overflow-hidden ${cardStyle === "top-band" ? "" : compactMode ? "p-1.5" : "p-2"} ${previewBg} shadow-2xs`}>
                                  {cardStyle === "bordered-accent" && (
                                    <div className={`absolute top-0 bottom-0 ${isRtl ? "right-0" : "left-0"} w-1 ${previewColor.accent}`} />
                                  )}
                                  {cardStyle === "top-band" && (
                                    <div
                                      className={`${previewColor.accent} text-white px-2 py-1 leading-snug truncate ${fieldTypography.subject.bold ? "font-bold" : "font-medium"}`}
                                      style={{ fontSize: `${fieldTypography.subject.size}px` }}
                                    >
                                      {showSubjectCode && showSubjectName
                                        ? "MATH-101 - Calculus"
                                        : showSubjectCode
                                        ? "MATH-101"
                                        : "Calculus"}
                                    </div>
                                  )}
                                  <div className={cardStyle === "top-band" ? "px-2 py-1.5" : cardStyle === "bordered-accent" ? (isRtl ? "pr-2" : "pl-2") : ""}>
                                    {cardStyle !== "top-band" && (
                                      <p
                                        className={`text-zinc-900 dark:text-zinc-100 truncate flex items-center gap-1.5 leading-snug ${fieldTypography.subject.bold ? "font-bold" : "font-medium"}`}
                                        style={{ fontSize: `${fieldTypography.subject.size}px` }}
                                      >
                                        {cardStyle === "white-clean" && <span className={`w-2 h-2 rounded-xs ${previewColor.accent} shrink-0`} />}
                                        <span className="truncate">
                                          {showSubjectCode && showSubjectName
                                            ? "MATH-101 - Calculus"
                                            : showSubjectCode
                                            ? "MATH-101"
                                            : "Calculus"}
                                        </span>
                                      </p>
                                    )}
                                    <div className="text-zinc-500 dark:text-zinc-400 mt-0.5 space-y-0.5">
                                      {showTeacherName && (
                                        <p
                                          className={`flex items-center gap-1.5 truncate leading-snug ${fieldTypography.teacher.bold ? "font-bold text-zinc-800 dark:text-zinc-200" : "font-medium"}`}
                                          style={{ fontSize: `${fieldTypography.teacher.size}px` }}
                                        >
                                          <User className="w-[0.95em] h-[0.95em] opacity-65 shrink-0" />
                                          <span className="truncate">Alan Turing</span>
                                        </p>
                                      )}
                                      {showClassName && (
                                        <p
                                          className={`flex items-center gap-1.5 truncate leading-snug ${fieldTypography.class.bold ? "font-bold text-zinc-800 dark:text-zinc-200" : "font-medium"}`}
                                          style={{ fontSize: `${fieldTypography.class.size}px` }}
                                        >
                                          <Layers className="w-[0.95em] h-[0.95em] opacity-65 shrink-0" />
                                          <span className="truncate">Grade 10-A</span>
                                        </p>
                                      )}
                                      {showRoomName && (
                                        <p
                                          className={`flex items-center gap-1.5 truncate leading-snug ${fieldTypography.room.bold ? "font-bold text-zinc-800 dark:text-zinc-200" : "font-medium"}`}
                                          style={{ fontSize: `${fieldTypography.room.size}px` }}
                                        >
                                          <MapPin className="w-[0.95em] h-[0.95em] opacity-65 shrink-0" />
                                          <span className="truncate">Room 101</span>
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Intersecting Neighbor Cell (Recess or Period 2) */}
                              {showRecessColumns ? (
                                <div
                                  className="p-2 shrink-0 flex flex-col items-center justify-center bg-amber-50/35 dark:bg-amber-950/15 text-amber-700 dark:text-amber-400 font-semibold"
                                  style={{ width: "108px" }}
                                >
                                  <Clock className="w-3 h-3 opacity-60 mb-0.5" />
                                  <span className="text-[10px] truncate">{lang === "ar" ? "فسحة" : "Break"}</span>
                                </div>
                              ) : (
                                <div
                                  className="p-2 shrink-0 flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-500"
                                  style={{ width: "108px" }}
                                >
                                  {showEmptyHints && (
                                    <span className="text-[9.5px] font-medium truncate">
                                      {lang === "ar" ? "اسحب هنا" : "Drop lesson"}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Preview Row 2 (Shows Zebra / Horizontal Grid Intersection) */}
                            <div
                              className={`flex divide-x ${dividerBorderClass} items-stretch ${
                                gridLineStyle === "zebra" ? "bg-zinc-50/85 dark:bg-zinc-900/60" : ""
                              }`}
                              style={{ height: "38px" }}
                            >
                              <div
                                className={`px-2 py-1.5 shrink-0 ${activeGridTheme.dayBg} flex items-center justify-center border-r dark:border-l ${dividerBorderClass}`}
                                style={{ width: "86px" }}
                              >
                                <span className="font-display font-bold text-[10px] text-zinc-900 dark:text-zinc-100">
                                  {lang === "ar" ? "الاثنين" : "Monday"}
                                </span>
                              </div>
                              <div
                                className={`p-1.5 shrink-0 border-r dark:border-l ${dividerBorderClass} flex items-center justify-center`}
                                style={{ width: `${previewColW}px` }}
                              >
                                {showEmptyHints && (
                                  <span className="text-[9.5px] text-zinc-400 dark:text-zinc-500">
                                    + {lang === "ar" ? "انقر للتعيين" : "Click to assign"}
                                  </span>
                                )}
                              </div>
                              <div
                                className={`p-1.5 shrink-0 ${showRecessColumns ? "bg-amber-50/35 dark:bg-amber-950/15" : ""}`}
                                style={{ width: "108px" }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Settings Tabs */}
            <div className="px-5 pt-3 border-b border-zinc-200/80 dark:border-zinc-800 flex items-center gap-1 bg-zinc-50/40 dark:bg-zinc-950/30 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSettingsTab("style")}
                className={`px-3.5 py-2 border-b-2 transition-colors whitespace-nowrap ${
                  settingsTab === "style"
                    ? "border-emerald-600 text-emerald-700 dark:text-emerald-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                {lang === "ar" ? "الألوان والبطاقات" : "Theme & Card Style"}
              </button>
              <button
                type="button"
                onClick={() => setSettingsTab("layout")}
                className={`px-3.5 py-2 border-b-2 transition-colors whitespace-nowrap ${
                  settingsTab === "layout"
                    ? "border-emerald-600 text-emerald-700 dark:text-emerald-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                {lang === "ar" ? "الأبعاد والشبكة" : "Dimensions & Grid"}
              </button>
              <button
                type="button"
                onClick={() => setSettingsTab("details")}
                className={`px-3.5 py-2 border-b-2 transition-colors whitespace-nowrap ${
                  settingsTab === "details"
                    ? "border-emerald-600 text-emerald-700 dark:text-emerald-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                {lang === "ar" ? "التفاصيل المعروضة" : "Cell Details"}
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-5 text-xs">
              {settingsTab === "style" && (
                <>
                  {/* Grid Palette Theme */}
                  <div className="space-y-2.5">
                    <span className="font-bold text-zinc-900 dark:text-white block">
                      {lang === "ar" ? "سمة ألوان الشبكة" : "Grid Palette Theme"}
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {([
                        { id: "emerald", en: "Forest Emerald", ar: "زمردي هادئ" },
                        { id: "slate", en: "Editorial Ink", ar: "حبر رمادي" },
                        { id: "warm", en: "Warm Paper", ar: "ورق دافئ" },
                        { id: "ocean", en: "Coastal Teal", ar: "أزرق بحري" },
                      ] as const).map(opt => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setGridTheme(opt.id)}
                          className={`p-2.5 rounded-xl border text-start flex items-center gap-2 transition ${
                            gridTheme === opt.id
                              ? "border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/30 ring-1 ring-emerald-500"
                              : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                          }`}
                        >
                          <span className={`w-4 h-4 rounded-md shrink-0 ${GRID_THEMES[opt.id].swatch}`} />
                          <span className="font-semibold text-[11px] truncate">{lang === "ar" ? opt.ar : opt.en}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Card Style */}
                  <div className="space-y-2.5">
                    <span className="font-bold text-zinc-900 dark:text-white block">
                      {lang === "ar" ? "نمط بطاقة الحصة" : "Lesson Card Layout"}
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {/* Border Accent */}
                      <button
                        type="button"
                        onClick={() => setCardStyle("bordered-accent")}
                        className={`p-2 rounded-xl border text-start flex flex-col justify-between transition h-16 ${cardStyle === "bordered-accent" ? "border-emerald-600 bg-emerald-50/30 dark:bg-emerald-950/30 ring-1 ring-emerald-500" : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"}`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-bold text-[10px] truncate">{lang === "ar" ? "شريط جانبي" : "Side Stripe"}</span>
                          {cardStyle === "bordered-accent" && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                        </div>
                        <div className="flex items-center gap-1 w-full mt-1">
                          <div className="w-1 h-5 bg-emerald-600 rounded-sm shrink-0" />
                          <div className="flex-1 bg-zinc-100 dark:bg-zinc-800 h-5 rounded-sm" />
                        </div>
                      </button>

                      {/* Top Band */}
                      <button
                        type="button"
                        onClick={() => setCardStyle("top-band")}
                        className={`p-2 rounded-xl border text-start flex flex-col justify-between transition h-16 ${cardStyle === "top-band" ? "border-emerald-600 bg-emerald-50/30 dark:bg-emerald-950/30 ring-1 ring-emerald-500" : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"}`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-bold text-[10px] truncate">{lang === "ar" ? "رأس ملون" : "Top Band"}</span>
                          {cardStyle === "top-band" && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                        </div>
                        <div className="w-full mt-1 border border-zinc-200 dark:border-zinc-700 rounded-sm overflow-hidden h-5 flex flex-col">
                          <div className="h-2 bg-emerald-600 w-full" />
                          <div className="flex-1 bg-white dark:bg-zinc-800" />
                        </div>
                      </button>

                      {/* Pastel Fill */}
                      <button
                        type="button"
                        onClick={() => setCardStyle("pastel-fill")}
                        className={`p-2 rounded-xl border text-start flex flex-col justify-between transition h-16 ${cardStyle === "pastel-fill" ? "border-emerald-600 bg-emerald-50/30 dark:bg-emerald-950/30 ring-1 ring-emerald-500" : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"}`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-bold text-[10px] truncate">{lang === "ar" ? "تعبئة ناعمة" : "Tinted Fill"}</span>
                          {cardStyle === "pastel-fill" && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                        </div>
                        <div className="w-full mt-1 bg-emerald-100/80 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 h-5 rounded-sm" />
                      </button>

                      {/* White Clean */}
                      <button
                        type="button"
                        onClick={() => setCardStyle("white-clean")}
                        className={`p-2 rounded-xl border text-start flex flex-col justify-between transition h-16 ${cardStyle === "white-clean" ? "border-emerald-600 bg-emerald-50/30 dark:bg-emerald-950/30 ring-1 ring-emerald-500" : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"}`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-bold text-[10px] truncate">{lang === "ar" ? "أبيض بسيط" : "Minimal"}</span>
                          {cardStyle === "white-clean" && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                        </div>
                        <div className="w-full mt-1 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 h-5 rounded-sm flex items-center px-1">
                          <span className="w-1.5 h-1.5 rounded-xs bg-emerald-600" />
                        </div>
                      </button>

                      {/* Borderless */}
                      <button
                        type="button"
                        onClick={() => setCardStyle("borderless")}
                        className={`p-2 rounded-xl border text-start flex flex-col justify-between transition h-16 ${cardStyle === "borderless" ? "border-emerald-600 bg-emerald-50/30 dark:bg-emerald-950/30 ring-1 ring-emerald-500" : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"}`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-bold text-[10px] truncate">{lang === "ar" ? "بدون إطار" : "Borderless"}</span>
                          {cardStyle === "borderless" && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                        </div>
                        <div className="w-full mt-1 bg-transparent border border-dashed border-zinc-300 dark:border-zinc-700 h-5 rounded-sm flex items-center justify-center">
                          <span className="text-[9px] text-zinc-500 dark:text-zinc-400 font-mono">Text</span>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Corner Radius & Quick Text Presets */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <span className="font-bold text-zinc-900 dark:text-white block">
                        {lang === "ar" ? "استدارة الزوايا" : "Card Corners"}
                      </span>
                      <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-800/70 rounded-lg">
                        {([
                          { id: "sharp", en: "Sharp", ar: "حادة" },
                          { id: "rounded", en: "Balanced", ar: "متوازنة" },
                          { id: "soft", en: "Soft", ar: "ناعم" },
                        ] as const).map(opt => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setCardRadius(opt.id)}
                            className={`flex-1 py-1.5 rounded-md text-[11px] font-semibold transition ${
                              cardRadius === opt.id
                                ? "bg-white dark:bg-zinc-900 text-emerald-700 dark:text-emerald-400 shadow-2xs"
                                : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                            }`}
                          >
                            {lang === "ar" ? opt.ar : opt.en}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="font-bold text-zinc-900 dark:text-white block">
                        {lang === "ar" ? "أحجام الخط الجاهزة" : "Quick Font Presets"}
                      </span>
                      <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-800/70 rounded-lg">
                        {FONT_SIZE_PRESETS.map(preset => {
                          const isActive =
                            fieldTypography.subject.size === preset.sizes.subject &&
                            fieldTypography.teacher.size === preset.sizes.teacher &&
                            fieldTypography.class.size === preset.sizes.class &&
                            fieldTypography.room.size === preset.sizes.room;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() =>
                                setFieldTypography(prev => ({
                                  subject: { ...prev.subject, size: preset.sizes.subject },
                                  teacher: { ...prev.teacher, size: preset.sizes.teacher },
                                  class: { ...prev.class, size: preset.sizes.class },
                                  room: { ...prev.room, size: preset.sizes.room },
                                }))
                              }
                              className={`flex-1 py-1.5 rounded-md text-[10.5px] font-semibold transition ${
                                isActive
                                  ? "bg-white dark:bg-zinc-900 text-emerald-700 dark:text-emerald-400 shadow-2xs"
                                  : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                              }`}
                            >
                              {lang === "ar" ? preset.ar : preset.en}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Per-Field Font Size & Bold Controls */}
                  <div className="space-y-2.5 p-3.5 rounded-xl bg-zinc-50/80 dark:bg-zinc-800/35 border border-zinc-200/70 dark:border-zinc-800">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-zinc-900 dark:text-white">
                        {lang === "ar" ? "تخصيص حجم وسمك الخط لكل حقل" : "Field Typography (Size & Bold)"}
                      </span>
                      <span className="text-[10px] font-mono tabular-nums text-zinc-400 dark:text-zinc-500">
                        8px – 28px
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {([
                        { key: "subject", en: "Subject / Course", ar: "المادة الدراسية" },
                        { key: "teacher", en: "Teacher Name", ar: "اسم المعلم" },
                        { key: "class", en: "Class / Cohorts", ar: "الفصل / المجموعات" },
                        { key: "room", en: "Location / Room", ar: "القاعة / المكان" },
                      ] as const).map(field => {
                        const cfg = fieldTypography[field.key];
                        return (
                          <div key={field.key} className="grid grid-cols-[112px_1fr_42px_32px] sm:grid-cols-[128px_1fr_46px_34px] items-center gap-2.5">
                            <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 truncate">
                              {lang === "ar" ? field.ar : field.en}
                            </span>
                            <input
                              type="range"
                              min="8"
                              max="28"
                              value={cfg.size}
                              onChange={e => {
                                const nextSize = Number(e.target.value);
                                setFieldTypography(prev => ({
                                  ...prev,
                                  [field.key]: { ...prev[field.key], size: nextSize },
                                }));
                              }}
                              aria-label={`${field.en} font size`}
                              className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                            />
                            <span className="text-[11px] font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400 text-end">
                              {cfg.size}px
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setFieldTypography(prev => ({
                                  ...prev,
                                  [field.key]: { ...prev[field.key], bold: !prev[field.key].bold },
                                }))
                              }
                              title={lang === "ar" ? "خط عريض" : "Toggle Bold"}
                              aria-pressed={cfg.bold}
                              className={`h-7 rounded-lg border text-xs font-extrabold transition flex items-center justify-center ${
                                cfg.bold
                                  ? "bg-emerald-700 dark:bg-emerald-600 text-white border-emerald-700 dark:border-emerald-600 shadow-2xs"
                                  : "bg-white dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:text-zinc-900 dark:hover:text-zinc-100"
                              }`}
                            >
                              B
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Compact Mode */}
                  <label className="flex items-start gap-2.5 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-800 cursor-pointer hover:bg-zinc-100/60 dark:hover:bg-zinc-800/60 transition">
                    <input 
                      type="checkbox" 
                      checked={compactMode} 
                      onChange={e => setCompactMode(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded cursor-pointer accent-emerald-600"
                    />
                    <div className="space-y-0.5">
                      <span className="font-bold text-zinc-900 dark:text-zinc-100 block">
                        {lang === "ar" ? "تفعيل الوضع المضغوط" : "Enable High-Density Compact Mode"}
                      </span>
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">
                        {lang === "ar" ? "يقلل الهوامش الداخلية للبطاقات لعرض حصص أكثر في مساحة أصغر" : "Tightens inner card spacing to fit dense schedules cleanly"}
                      </span>
                    </div>
                  </label>
                </>
              )}

              {settingsTab === "layout" && (
                <>
                  {/* Quick Dimension Presets */}
                  <div className="space-y-2.5">
                    <span className="font-bold text-zinc-900 dark:text-white block">
                      {lang === "ar" ? "أحجام جاهزة للخلايا" : "Quick Size Presets"}
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { labelEn: "Compact", labelAr: "مضغوط", w: 120, h: 92 },
                        { labelEn: "Balanced", labelAr: "متوازن", w: 180, h: 120 },
                        { labelEn: "Spacious", labelAr: "واسع", w: 220, h: 145 },
                        { labelEn: "Presentation", labelAr: "عريض", w: 260, h: 165 },
                      ].map(preset => {
                        const isActive = cellWidth === preset.w && cellHeight === preset.h;
                        return (
                          <button
                            key={preset.labelEn}
                            type="button"
                            onClick={() => {
                              setCellWidth(preset.w);
                              setCellHeight(preset.h);
                            }}
                            className={`p-2.5 rounded-xl border text-start transition ${
                              isActive
                                ? "border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/30 ring-1 ring-emerald-500"
                                : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                            }`}
                          >
                            <span className="font-bold text-[11px] block text-zinc-900 dark:text-zinc-100">
                              {lang === "ar" ? preset.labelAr : preset.labelEn}
                            </span>
                            <span className="text-[10px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                              {preset.w} × {preset.h}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sliders */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[11px] font-semibold">
                        <span className="text-zinc-600 dark:text-zinc-400">{lang === "ar" ? "عرض العمود" : "Column Width"}</span>
                        <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-bold">{cellWidth}px</span>
                      </div>
                      <input 
                        type="range" 
                        min="90" 
                        max="360" 
                        value={cellWidth} 
                        onChange={e => setCellWidth(Number(e.target.value))}
                        className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[11px] font-semibold">
                        <span className="text-zinc-600 dark:text-zinc-400">{lang === "ar" ? "ارتفاع الصف" : "Row Height"}</span>
                        <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-bold">{cellHeight}px</span>
                      </div>
                      <input 
                        type="range" 
                        min="76" 
                        max="260" 
                        value={cellHeight} 
                        onChange={e => setCellHeight(Number(e.target.value))}
                        className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                      />
                    </div>
                  </div>

                  {/* Grid Line Style */}
                  <div className="space-y-2">
                    <span className="font-bold text-zinc-900 dark:text-white block">
                      {lang === "ar" ? "نمط خطوط الشبكة" : "Grid Line Style"}
                    </span>
                    <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-800/70 rounded-lg">
                      {([
                        { id: "crisp", en: "Crisp Dividers", ar: "حدود واضحة" },
                        { id: "soft", en: "Soft Hairlines", ar: "خطوط ناعمة" },
                        { id: "zebra", en: "Zebra Striped Rows", ar: "صفوف متناوبة" },
                      ] as const).map(opt => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setGridLineStyle(opt.id)}
                          className={`flex-1 py-1.5 rounded-md text-[11px] font-semibold transition ${
                            gridLineStyle === opt.id
                              ? "bg-white dark:bg-zinc-900 text-emerald-700 dark:text-emerald-400 shadow-2xs"
                              : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                          }`}
                        >
                          {lang === "ar" ? opt.ar : opt.en}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Layout Toggles */}
                  <div className="space-y-2.5 pt-1">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={fitToWidth} 
                        onChange={e => setFitToWidth(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded cursor-pointer accent-emerald-600"
                      />
                      <div>
                        <span className="font-semibold text-zinc-800 dark:text-zinc-100 block">
                          {lang === "ar" ? "تمديد الأعمدة لملء عرض الشاشة" : "Stretch Columns to Fill Screen Width"}
                        </span>
                        <span className="text-[10.5px] text-zinc-500 dark:text-zinc-400 block">
                          {lang === "ar" ? "عند إلغاء التحديد، يلتزم كل عمود بعرض البكسل المحدد أعلاه بدقة" : "Keep unchecked so columns strictly match the exact pixel width above"}
                        </span>
                      </div>
                    </label>

                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={showPeriodTimes} 
                        onChange={e => setShowPeriodTimes(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded cursor-pointer accent-emerald-600"
                      />
                      <div>
                        <span className="font-semibold text-zinc-800 dark:text-zinc-100 block">
                          {lang === "ar" ? "إظهار أوقات الفترات في الترويسة" : "Show Period Time Ranges in Header"}
                        </span>
                        <span className="text-[10.5px] text-zinc-500 dark:text-zinc-400 block">
                          {lang === "ar" ? "يعرض وقت البداية والنهاية أسفل اسم كل فترة" : "Displays start and end timestamps beneath each period label"}
                        </span>
                      </div>
                    </label>

                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={showRecessColumns} 
                        onChange={e => setShowRecessColumns(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded cursor-pointer accent-emerald-600"
                      />
                      <div>
                        <span className="font-semibold text-zinc-800 dark:text-zinc-100 block">
                          {lang === "ar" ? "عرض فترات الفسحة والاستراحات" : "Show Recess / School Break Columns"}
                        </span>
                        <span className="text-[10.5px] text-zinc-500 dark:text-zinc-400 block">
                          {lang === "ar" ? "قم بإلغاء التحديد لإخفاء أعمدة الفسح والحصول على شبكة مدمجة" : "Uncheck to hide break columns for a teaching-only schedule"}
                        </span>
                      </div>
                    </label>

                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={showEmptyHints} 
                        onChange={e => setShowEmptyHints(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded cursor-pointer accent-emerald-600"
                      />
                      <div>
                        <span className="font-semibold text-zinc-800 dark:text-zinc-100 block">
                          {lang === "ar" ? "إظهار تلميحات الخلايا الفارغة عند التمرير" : "Show Empty Slot Hover Prompts"}
                        </span>
                        <span className="text-[10.5px] text-zinc-500 dark:text-zinc-400 block">
                          {lang === "ar" ? "يعرض نص السحب أو التعيين عند تمرير المؤشر على خلية فارغة" : "Shows drop/click assignment prompts when hovering empty slots"}
                        </span>
                      </div>
                    </label>
                  </div>
                </>
              )}

              {settingsTab === "details" && (
                <>
                  <div className="space-y-2.5">
                    <span className="font-bold text-zinc-900 dark:text-white block">
                      {lang === "ar" ? "الحقول المعروضة داخل كل بطاقة" : "Visible Card Fields"}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <label className="flex items-center gap-2.5 cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={showSubjectCode} 
                          onChange={e => setShowSubjectCode(e.target.checked)}
                          className="w-4 h-4 rounded cursor-pointer accent-emerald-600"
                        />
                        <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                          {lang === "ar" ? "رمز المادة الدراسية" : "Subject Code"}
                        </span>
                      </label>

                      <label className="flex items-center gap-2.5 cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={showSubjectName} 
                          onChange={e => setShowSubjectName(e.target.checked)}
                          className="w-4 h-4 rounded cursor-pointer accent-emerald-600"
                        />
                        <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                          {lang === "ar" ? "الاسم الكامل للمادة" : "Full Subject Name"}
                        </span>
                      </label>

                      <label className="flex items-center gap-2.5 cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={showTeacherName} 
                          onChange={e => setShowTeacherName(e.target.checked)}
                          className="w-4 h-4 rounded cursor-pointer accent-emerald-600"
                        />
                        <span className="font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                          {lang === "ar" ? "اسم المعلم" : "Teacher Name"}
                          {viewType === "teacher" && <span className="text-[10px] text-zinc-400 font-normal">({lang === "ar" ? "مخفي هنا" : "hidden in view"})</span>}
                        </span>
                      </label>

                      <label className="flex items-center gap-2.5 cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={showClassName} 
                          onChange={e => setShowClassName(e.target.checked)}
                          className="w-4 h-4 rounded cursor-pointer accent-emerald-600"
                        />
                        <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                          {lang === "ar" ? "أسماء الفصول والمجموعات" : "Class Cohorts"}
                        </span>
                      </label>

                      <label className="flex items-center gap-2.5 cursor-pointer select-none col-span-1 sm:col-span-2">
                        <input 
                          type="checkbox" 
                          checked={showRoomName} 
                          onChange={e => setShowRoomName(e.target.checked)}
                          className="w-4 h-4 rounded cursor-pointer accent-emerald-600"
                        />
                        <span className="font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                          {lang === "ar" ? "القاعة الدراسية / مكان الدرس" : "Classroom / Location"}
                          {viewType === "room" && <span className="text-[10px] text-zinc-400 font-normal">({lang === "ar" ? "مخفي هنا" : "hidden in view"})</span>}
                        </span>
                      </label>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-zinc-200/80 dark:border-zinc-800">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={highlightConflicts} 
                        onChange={e => setHighlightConflicts(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded cursor-pointer accent-emerald-600"
                      />
                      <div>
                        <span className="font-semibold text-zinc-800 dark:text-zinc-100 block">
                          {lang === "ar" ? "تمييز التضارب في الحصص باللون الأحمر" : "Highlight Overlaps & Conflicts in Red"}
                        </span>
                        <span className="text-[10.5px] text-zinc-500 dark:text-zinc-400 block">
                          {lang === "ar" ? "يعرض تنبيهات وإطارات حمراء في الفترات المتعارضة" : "Displays red outlines and conflict tooltips on overlapping slots"}
                        </span>
                      </div>
                    </label>

                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={showJointBadge} 
                        onChange={e => setShowJointBadge(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded cursor-pointer accent-emerald-600"
                      />
                      <div>
                        <span className="font-semibold text-zinc-800 dark:text-zinc-100 block">
                          {lang === "ar" ? "إظهار ملصقات الفصول المشتركة" : "Show Joint Classes Label"}
                        </span>
                        <span className="text-[10.5px] text-zinc-500 dark:text-zinc-400 block">
                          {lang === "ar" ? "يوضح أسماء الفصول الأخرى المشتركة في الحصة نفسها" : "Displays co-scheduled cohorts sharing the same lesson"}
                        </span>
                      </div>
                    </label>
                  </div>
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 border-t border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/60 flex justify-between items-center gap-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setCellWidth(180);
                  setCellHeight(120);
                  setFitToWidth(false);
                  setCardStyle("bordered-accent");
                  setGridTheme("emerald");
                  setGridLineStyle("crisp");
                  setCardRadius("rounded");
                  setFieldTypography(DEFAULT_FIELD_TYPOGRAPHY);
                  setShowPeriodTimes(true);
                  setShowEmptyHints(true);
                  setCompactMode(false);
                  setShowSubjectCode(true);
                  setShowSubjectName(true);
                  setShowTeacherName(true);
                  setShowClassName(true);
                  setShowRoomName(true);
                  setShowRecessColumns(true);
                  setHighlightConflicts(true);
                  setShowJointBadge(true);
                }}
                className="px-3 py-1.5 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {lang === "ar" ? "استعادة الافتراضي" : "Restore Defaults"}
              </button>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-lg shadow-2xs transition font-bold"
              >
                {lang === "ar" ? "تم" : "Done"}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* CUSTOM CONFIRM MODAL (IFRAME-SAFE) */}
      {confirmModal && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800 w-full max-w-sm overflow-hidden p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-lg">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-display font-bold text-zinc-900 dark:text-white text-sm">
                  {lang === "ar" ? "تأكيد الإجراء" : "Confirm Action"}
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  {confirmModal.message}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 text-xs font-semibold pt-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-3 py-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700 rounded-lg text-zinc-700 dark:text-zinc-300"
              >
                {lang === "ar" ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal(null);
                }}
                className="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg shadow-2xs"
              >
                {lang === "ar" ? "تأكيد" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM ALERT MODAL (IFRAME-SAFE) */}
      {alertModal && (
        <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800 w-full max-w-sm overflow-hidden p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 rounded-lg">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-display font-bold text-zinc-900 dark:text-white text-sm">
                  {lang === "ar" ? "تنبيه" : "Alert"}
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  {alertModal.message}
                </p>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setAlertModal(null)}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow-2xs"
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
