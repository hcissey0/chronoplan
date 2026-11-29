import React, { useState, useEffect } from "react";
import { Project, Lesson, TimetableConflict } from "./types";
import Sidebar from "./components/Sidebar";
import TimetableGrid from "./components/TimetableGrid";
import ConflictPanel from "./components/ConflictPanel";
import AISchedulerModal from "./components/AISchedulerModal";
import { detectConflicts } from "./utils/conflictDetector";
import { exportToWord } from "./utils/exporter";
import { Calendar, Sparkles, CheckCircle, AlertTriangle, Layers, Users, BookOpen, Clock, HelpCircle, Sun, Moon, Globe } from "lucide-react";
import { translations, Language, sortDays, sortTimeSlots } from "./utils/translations";

// Default Demo Project Data
const DEMO_PROJECT: Project = {
  id: "proj-demo-1",
  name: "Fall Semester 2026 (Demo)",
  description: "A pre-configured demo school workspace featuring real-world classes, teacher availability, physical rooms, and course hours. Ready to drag, drop, schedule, and optimize with AI.",
  classes: [
    { id: "class-10a", name: "Grade 10-A" },
    { id: "class-10b", name: "Grade 10-B" },
    { id: "class-11a", name: "Grade 11-A" }
  ],
  teachers: [
    { id: "t-turing", name: "Prof. Alan Turing", color: "indigo", availability: [] },
    { id: "t-franklin", name: "Dr. Rosalind Franklin", color: "emerald", availability: ["Monday-P1", "Monday-P2", "Tuesday-P3", "Wednesday-P1"] }, // Restricted availability demo
    { id: "t-feynman", name: "Prof. Richard Feynman", color: "violet", availability: [] },
    { id: "t-lovelace", name: "Ada Lovelace", color: "rose", availability: [] }
  ],
  subjects: [
    { id: "sub-math", name: "Advanced Mathematics", code: "MATH" },
    { id: "sub-phys", name: "Theoretical Physics", code: "PHYS" },
    { id: "sub-chem", name: "Molecular Chemistry", code: "CHEM" },
    { id: "sub-comp", name: "Computer Systems", code: "COMP" },
    { id: "sub-engl", name: "English Literature", code: "ENGL" }
  ],
  rooms: [
    { id: "rm-101", name: "Room 101 (Main Class)" },
    { id: "rm-phys-lab", name: "Physics Lab" },
    { id: "rm-comp-suite", name: "Computing Suite" }
  ],
  timeSlots: [
    { id: "P1", name: "Period 1", startTime: "08:30", endTime: "09:15" },
    { id: "P2", name: "Period 2", startTime: "09:20", endTime: "10:05" },
    { id: "P3", name: "Period 3", startTime: "10:20", endTime: "11:05" },
    { id: "P4", name: "Period 4", startTime: "11:10", endTime: "11:55" },
    { id: "P5", name: "Period 5", startTime: "13:00", endTime: "13:45" },
    { id: "P6", name: "Period 6", startTime: "13:50", endTime: "14:35" }
  ],
  days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  allocations: [
    // Class 10-A Hours
    { id: "alloc-1", classId: "class-10a", subjectId: "sub-math", teacherId: "t-turing", roomId: "rm-101", weeklyCount: 3 },
    { id: "alloc-2", classId: "class-10a", subjectId: "sub-phys", teacherId: "t-feynman", roomId: "rm-phys-lab", weeklyCount: 2 },
    { id: "alloc-3", classId: "class-10a", subjectId: "sub-comp", teacherId: "t-lovelace", roomId: "rm-comp-suite", weeklyCount: 2 },
    { id: "alloc-4", classId: "class-10a", subjectId: "sub-engl", teacherId: "t-franklin", roomId: "rm-101", weeklyCount: 2 },
    
    // Class 10-B Hours
    { id: "alloc-5", classId: "class-10b", subjectId: "sub-math", teacherId: "t-turing", roomId: "rm-101", weeklyCount: 3 },
    { id: "alloc-6", classId: "class-10b", subjectId: "sub-chem", teacherId: "t-franklin", roomId: "rm-phys-lab", weeklyCount: 2 },
    { id: "alloc-7", classId: "class-10b", subjectId: "sub-comp", teacherId: "t-lovelace", roomId: "rm-comp-suite", weeklyCount: 2 }
  ],
  lessons: [
    // Pre-scheduled demo lessons
    { id: "l-demo-1", classId: "class-10a", subjectId: "sub-math", teacherId: "t-turing", roomId: "rm-101", day: "Monday", periodId: "P1" },
    { id: "l-demo-2", classId: "class-10a", subjectId: "sub-phys", teacherId: "t-feynman", roomId: "rm-phys-lab", day: "Monday", periodId: "P2" },
    { id: "l-demo-3", classId: "class-10a", subjectId: "sub-comp", teacherId: "t-lovelace", roomId: "rm-comp-suite", day: "Tuesday", periodId: "P1" },
    
    { id: "l-demo-4", classId: "class-10b", subjectId: "sub-math", teacherId: "t-turing", roomId: "rm-101", day: "Wednesday", periodId: "P1" },
    { id: "l-demo-5", classId: "class-10b", subjectId: "sub-chem", teacherId: "t-franklin", roomId: "rm-phys-lab", day: "Wednesday", periodId: "P2" }
  ],
  createdAt: new Date().toISOString()
};

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string>("");
  const [sidebarTab, setSidebarTab] = useState<string>("pool");
  
  // Language & Theme states
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem("aistudio_timetable_lang") as Language) || "en";
  });
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    return (localStorage.getItem("aistudio_timetable_theme") as "light" | "dark") || "light";
  });

  const toggleLanguage = () => {
    const nextLang = lang === "en" ? "ar" : "en";
    setLang(nextLang);
    localStorage.setItem("aistudio_timetable_lang", nextLang);
  };

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("aistudio_timetable_theme", nextTheme);
  };

  // Sync theme with HTML document element class for class-based Tailwind CSS dark mode
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);
  
  // Modals Toggles
  const [isAISchedulerOpen, setIsAISchedulerOpen] = useState(false);
  const [draggedItem, setDraggedItem] = useState<any | null>(null);

  // Global dragend listener to reset draggedItem whenever drag ends anywhere
  useEffect(() => {
    const handleGlobalDragEnd = () => {
      setDraggedItem(null);
    };
    window.addEventListener("dragend", handleGlobalDragEnd);
    return () => {
      window.removeEventListener("dragend", handleGlobalDragEnd);
    };
  }, []);

  // -------------------------------------------------------------
  // Data State Synchronization (localStorage)
  // -------------------------------------------------------------
  useEffect(() => {
    const savedProjects = localStorage.getItem("aistudio_timetable_projects");
    if (savedProjects) {
      try {
        const parsed = JSON.parse(savedProjects) as Project[];
        if (parsed.length > 0) {
          const sorted = parsed.map(p => ({
            ...p,
            days: sortDays(p.days),
            timeSlots: sortTimeSlots(p.timeSlots)
          }));
          setProjects(sorted);
          setActiveProjectId(sorted[0].id);
          return;
        }
      } catch (e) {
        console.error("Error reading saved projects, initializing demo instead.");
      }
    }
    // Initialize with default demo project if empty
    const initialDemo = {
      ...DEMO_PROJECT,
      days: sortDays(DEMO_PROJECT.days),
      timeSlots: sortTimeSlots(DEMO_PROJECT.timeSlots)
    };
    setProjects([initialDemo]);
    setActiveProjectId(initialDemo.id);
    localStorage.setItem("aistudio_timetable_projects", JSON.stringify([initialDemo]));
  }, []);

  const saveToStorage = (updatedProjects: Project[]) => {
    setProjects(updatedProjects);
    localStorage.setItem("aistudio_timetable_projects", JSON.stringify(updatedProjects));
  };

  const getActiveProject = (): Project | null => {
    return projects.find(p => p.id === activeProjectId) || null;
  };

  const project = getActiveProject();

  // -------------------------------------------------------------
  // Project Workspace Actions
  // -------------------------------------------------------------
  const handleSelectProject = (id: string) => {
    setActiveProjectId(id);
  };

  const handleCreateProject = (name: string, description: string) => {
    const newProject: Project = {
      id: `proj-${Date.now()}`,
      name,
      description,
      classes: [],
      teachers: [],
      subjects: [],
      rooms: [],
      timeSlots: [
        { id: "P1", name: "Period 1", startTime: "08:30", endTime: "09:15" },
        { id: "P2", name: "Period 2", startTime: "09:20", endTime: "10:05" },
        { id: "P3", name: "Period 3", startTime: "10:20", endTime: "11:05" },
        { id: "P4", name: "Period 4", startTime: "11:10", endTime: "11:55" },
        { id: "P5", name: "Period 5", startTime: "13:00", endTime: "13:45" },
        { id: "P6", name: "Period 6", startTime: "13:50", endTime: "14:35" }
      ],
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      allocations: [],
      lessons: [],
      createdAt: new Date().toISOString()
    };

    const updated = [...projects, newProject];
    saveToStorage(updated);
    setActiveProjectId(newProject.id);
  };

  const handleUpdateProject = (updatedProj: Project) => {
    const sortedProj: Project = {
      ...updatedProj,
      days: sortDays(updatedProj.days),
      timeSlots: sortTimeSlots(updatedProj.timeSlots)
    };
    const updated = projects.map(p => p.id === sortedProj.id ? sortedProj : p);
    saveToStorage(updated);
  };

  const handleDeleteProject = (id: string) => {
    const filtered = projects.filter(p => p.id !== id);
    if (filtered.length > 0) {
      saveToStorage(filtered);
      setActiveProjectId(filtered[0].id);
    }
  };

  const handleImportProject = (importedProj: Project) => {
    // Overwrite ID to avoid collision or keep imported, but enforce unique id in state
    const sortedImport: Project = {
      ...importedProj,
      id: importedProj.id && !projects.some(p => p.id === importedProj.id) 
        ? importedProj.id 
        : `proj-imported-${Date.now()}`,
      days: sortDays(importedProj.days),
      timeSlots: sortTimeSlots(importedProj.timeSlots)
    };

    const updated = [...projects.filter(p => p.id !== sortedImport.id), sortedImport];
    saveToStorage(updated);
    setActiveProjectId(sortedImport.id);
  };

  // -------------------------------------------------------------
  // Grid/Lesson Assignment Handlers
  // -------------------------------------------------------------
  const handleUpdateLessons = (newLessons: Lesson[]) => {
    if (!project) return;
    handleUpdateProject({
      ...project,
      lessons: newLessons
    });
  };

  const handleRemoveLessonsFromList = (lessonIds: string[]) => {
    if (!project) return;
    const lessonSet = new Set(lessonIds);
    handleUpdateLessons(project.lessons.filter(l => !lessonSet.has(l.id)));
  };

  // -------------------------------------------------------------
  // Word/PDF Export Handlers
  // -------------------------------------------------------------
  const handleExportWord = (type: "all" | "class" | "teacher" | "everything", entityId?: string) => {
    if (!project) return;
    
    let subtitle = `Workspace: ${project.name}`;
    let exportTitle = `Timetable_${project.name}`;

    if (type === "everything") {
      subtitle = lang === "ar"
        ? `التقرير الشامل ومجموعات الجداول لمساحة العمل - ${project.name}`
        : `Comprehensive Workspace Registry & Full Timetables Report - ${project.name}`;
      exportTitle = `Full_Workspace_Report_${project.name}`;
    } else if (type === "class" && entityId) {
      const clsName = project.classes.find(c => c.id === entityId)?.name || "Class";
      subtitle = `${clsName} Schedule - ${project.name}`;
      exportTitle = `Schedule_${clsName}_${project.name}`;
    } else if (type === "teacher" && entityId) {
      const teacherName = project.teachers.find(t => t.id === entityId)?.name || "Teacher";
      subtitle = `Teacher ${teacherName} Schedule - ${project.name}`;
      exportTitle = `Schedule_Prof_${teacherName}_${project.name}`;
    }

    exportToWord({
      title: type === "everything"
        ? (lang === "ar" ? "التقرير الشامل ومجموعات الجداول المدرسية" : "Comprehensive Academic Timetable & Registry Report")
        : "Academic Timetable Report",
      subtitle,
      days: project.days,
      timeSlots: project.timeSlots,
      lessons: project.lessons,
      classes: project.classes,
      teachers: project.teachers,
      subjects: project.subjects,
      rooms: project.rooms,
      allocations: project.allocations,
      groupByType: type,
      groupByEntityId: entityId,
      lang: lang
    });
  };

  const handlePrint = () => {
    window.print();
  };

  // If loading or state uninitialized
  if (!project) {
    const t = translations[lang];
    return (
      <div className={`min-h-screen flex items-center justify-center font-medium ${theme === "dark" ? "bg-slate-950 text-slate-400" : "bg-slate-100 text-slate-500"}`}>
        Loading workspaces...
      </div>
    );
  }

  // -------------------------------------------------------------
  // Live Conflict Checking
  // -------------------------------------------------------------
  const conflicts = detectConflicts(project.lessons, project.teachers);

  // Summaries Calculations
  const totalAllocatedCount = project.allocations.reduce((acc, c) => acc + c.weeklyCount, 0);
  const totalScheduledCount = project.lessons.length;
  const placementPercent = totalAllocatedCount > 0 
    ? Math.round((totalScheduledCount / totalAllocatedCount) * 100) 
    : 0;

  const t = translations[lang];

  return (
    <div 
      className={`h-screen max-h-screen flex flex-col font-sans transition-colors duration-150 overflow-hidden ${
        theme === "dark" ? "dark bg-zinc-950 text-zinc-100" : "bg-[#F5F5F2] text-zinc-900"
      }`} 
      id="main_layout_root" 
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      
      {/* Top Bar */}
      <nav className="h-14 flex items-center justify-between px-4 sm:px-6 bg-white dark:bg-zinc-950 border-b border-zinc-200/90 dark:border-zinc-800 shrink-0 z-30 transition-colors" id="dashboard-header">
        <div className="flex items-center gap-4 min-w-0">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 bg-emerald-700 dark:bg-emerald-600 rounded-lg flex items-center justify-center text-white shadow-2xs shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-zinc-900 dark:text-zinc-50 whitespace-nowrap">{t.appName}</span>
          </div>
          
          <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800 hidden md:block shrink-0" />
          
          <div className="hidden md:flex items-center gap-2 text-xs min-w-0">
            <span className="text-zinc-400 dark:text-zinc-500 font-medium whitespace-nowrap">{t.workspace}</span>
            <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">/</span>
            <span className="font-semibold text-zinc-800 dark:text-zinc-200 truncate max-w-[220px]">
              <bdi>{project.name}</bdi>
            </span>
          </div>
        </div>

        {/* Right Nav Options */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Tabular Metrics Strip */}
          <div className="hidden lg:flex items-center gap-3 px-3 py-1 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-lg text-xs text-zinc-600 dark:text-zinc-300 tabular-nums">
            <div className="flex items-center gap-1.5" title={`${t.classes}: ${project.classes.length}`}>
              <Layers className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span className="font-bold text-zinc-900 dark:text-zinc-100">{project.classes.length}</span>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 hidden xl:inline">{t.classes}</span>
            </div>
            
            <span className="text-zinc-200 dark:text-zinc-800" aria-hidden="true">|</span>
            
            <div className="flex items-center gap-1.5" title={`${t.teachers}: ${project.teachers.length}`}>
              <Users className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span className="font-bold text-zinc-900 dark:text-zinc-100">{project.teachers.length}</span>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 hidden xl:inline">{t.teachers}</span>
            </div>
            
            <span className="text-zinc-200 dark:text-zinc-800" aria-hidden="true">|</span>
            
            <div className="flex items-center gap-1.5" title={`${t.subjects}: ${project.subjects.length}`}>
              <BookOpen className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span className="font-bold text-zinc-900 dark:text-zinc-100">{project.subjects.length}</span>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 hidden xl:inline">{t.subjects}</span>
            </div>
            
            <span className="text-zinc-200 dark:text-zinc-800" aria-hidden="true">|</span>
            
            <div className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 font-semibold" title={`${t.scheduled}: ${totalScheduledCount} of ${totalAllocatedCount} total lesson slots (${placementPercent}%)`}>
              <Clock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span className="font-bold">{totalScheduledCount}/{totalAllocatedCount}</span>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono">({placementPercent}%)</span>
            </div>

            {conflicts.length > 0 && (
              <>
                <span className="text-zinc-200 dark:text-zinc-800" aria-hidden="true">|</span>
                <div className="flex items-center gap-1 text-rose-600 dark:text-rose-400 font-bold" title={`${conflicts.length} schedule conflict(s) detected`}>
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{conflicts.length}</span>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {/* Language Toggle Button */}
            <button
              onClick={toggleLanguage}
              className="px-3 py-1.5 text-zinc-700 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-semibold border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 whitespace-nowrap"
              title="Switch Language / تغيير اللغة"
              id="lang-toggle-btn"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{lang === "en" ? "العربية" : "English"}</span>
            </button>

            {/* Dark Mode Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 text-zinc-700 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40 rounded-lg transition-colors border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900"
              title={theme === "light" ? t.toggleDark : t.toggleLight}
              id="theme-toggle-btn"
            >
              {theme === "light" ? <Moon className="w-4 h-4 text-zinc-700" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Main Workspace Body layout (Left Sidebar + Right Grid viewport) */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0" id="dashboard_grid_container">
        
        {/* Sidebar Controls Panel */}
        <Sidebar 
          project={project}
          projects={projects}
          onSelectProject={handleSelectProject}
          onCreateProject={handleCreateProject}
          onUpdateProject={handleUpdateProject}
          onDeleteProject={handleDeleteProject}
          onImportProject={handleImportProject}
          activeEntityTab={sidebarTab}
          setActiveEntityTab={setSidebarTab}
          lang={lang}
          theme={theme}
          onDragStart={setDraggedItem}
          onDragEnd={() => setDraggedItem(null)}
        />

        {/* Center Grid Viewport Panel */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          
          {/* Calendar Grid panel */}
          <div className="flex-1 overflow-y-auto">
            <TimetableGrid 
              project={project}
              conflicts={conflicts}
              onUpdateLessons={handleUpdateLessons}
              onOpenAIScheduler={() => setIsAISchedulerOpen(true)}
              onExportWord={handleExportWord}
              onPrint={handlePrint}
              lang={lang}
              theme={theme}
              draggedItem={draggedItem}
              onDragStart={setDraggedItem}
              onDragEnd={() => setDraggedItem(null)}
            />
          </div>

          {/* Bottom Live Conflict Panel */}
          <div className="px-4 py-2.5 bg-white/80 dark:bg-zinc-950 border-t border-zinc-200/90 dark:border-zinc-800 shrink-0 print:hidden">
            <ConflictPanel 
              conflicts={conflicts}
              lessons={project.lessons}
              classes={project.classes}
              teachers={project.teachers}
              subjects={project.subjects}
              rooms={project.rooms}
              onRemoveLessons={handleRemoveLessonsFromList}
              lang={lang}
              theme={theme}
            />
          </div>

        </div>

      </div>

      {/* AI Scheduling Modal popup */}
      <AISchedulerModal 
        isOpen={isAISchedulerOpen}
        onClose={() => setIsAISchedulerOpen(false)}
        project={project}
        onApplyLessons={handleUpdateLessons}
        lang={lang}
        theme={theme}
      />

    </div>
  );
}
