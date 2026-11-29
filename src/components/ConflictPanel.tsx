import React from "react";
import { TimetableConflict, Lesson, Class, Teacher, Subject, Room } from "../types";
import { AlertTriangle, Trash2, ShieldCheck, CheckCircle } from "lucide-react";
import { translations, Language, getLocalizedDayName } from "../utils/translations";

interface ConflictPanelProps {
  conflicts: TimetableConflict[];
  lessons: Lesson[];
  classes: Class[];
  teachers: Teacher[];
  subjects: Subject[];
  rooms: Room[];
  onRemoveLessons: (lessonIds: string[]) => void;
  lang: Language;
  theme: "light" | "dark";
}

export default function ConflictPanel({
  conflicts,
  lessons,
  classes,
  teachers,
  subjects,
  rooms,
  onRemoveLessons,
  lang,
  theme
}: ConflictPanelProps) {
  const teacherMap = new Map(teachers.map(t => [t.id, t]));
  const classMap = new Map(classes.map(c => [c.id, c]));
  const subjectMap = new Map(subjects.map(s => [s.id, s]));
  const t = translations[lang];

  if (conflicts.length === 0) {
    return (
      <div className="bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/50 rounded-2xl p-4 flex items-center gap-3 text-emerald-900 dark:text-emerald-200 text-xs shadow-2xs">
        <div className="p-2.5 bg-emerald-600 rounded-xl text-white shadow-xs">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div>
          <p className="font-extrabold">{t.noConflicts}</p>
          <p className="text-[11px] text-emerald-800/80 dark:text-emerald-300/80 leading-relaxed">{t.noConflictsDesc}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-rose-50/30 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/50 rounded-2xl overflow-hidden text-xs shadow-2xs" id="conflicts_panel">
      <div className="p-3 bg-rose-50 dark:bg-rose-950/50 border-b border-rose-200/80 dark:border-rose-900/60 flex justify-between items-center text-rose-900 dark:text-rose-200 font-extrabold">
        <span className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" /> {t.conflictsWarning} ({conflicts.length} {t.warnings})
        </span>
      </div>
      
      <div className="divide-y divide-rose-100/80 dark:divide-rose-950 max-h-48 overflow-y-auto bg-white dark:bg-zinc-900">
        {conflicts.map(conflict => {
          return (
            <div key={conflict.id} className="p-3 flex items-start justify-between gap-3 hover:bg-rose-50/30 dark:hover:bg-rose-950/30 transition-colors">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-block text-[9px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-300">
                    {conflict.type === "teacher" ? (lang === "ar" ? "تداخل معلم" : "teacher overlap") : (lang === "ar" ? "تداخل قاعة/فصل" : "room/class overlap")}
                  </span>
                  <span className="font-bold text-zinc-700 dark:text-zinc-300 font-mono">
                    {getLocalizedDayName(conflict.day, lang)} &bull; {conflict.periodId}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed">{conflict.message}</p>
                
                {/* Show affected details */}
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {conflict.affectedLessonIds.map(lessonId => {
                    const l = lessons.find(less => less.id === lessonId);
                    if (!l) return null;
                    const sub = subjectMap.get(l.subjectId);
                    const cls = classMap.get(l.classId);
                    return (
                      <span key={lessonId} className="text-[10px] bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 px-2 py-0.5 rounded-md font-semibold" dir="auto">
                        <bdi>{cls?.name}</bdi>: <bdi>{sub?.code || sub?.name}</bdi>
                      </span>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={() => onRemoveLessons(conflict.affectedLessonIds)}
                className="p-2 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-200 rounded-xl transition shrink-0 self-center"
                title={t.deconflictTooltip}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
