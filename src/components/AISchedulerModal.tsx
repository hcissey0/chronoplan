import React, { useState, useEffect } from "react";
import { Project, Lesson } from "../types";
import { Sparkles, X, RefreshCw, CheckCircle, AlertTriangle, Play, HelpCircle } from "lucide-react";
import { translations, Language } from "../utils/translations";

interface AISchedulerModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
  onApplyLessons: (newLessons: Lesson[]) => void;
  lang: Language;
  theme: "light" | "dark";
}

export default function AISchedulerModal({
  isOpen,
  onClose,
  project,
  onApplyLessons,
  lang,
  theme
}: AISchedulerModalProps) {
  const t = translations[lang];
  const isRtl = lang === "ar";

  const [loading, setLoading] = useState(false);
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [customConstraints, setCustomConstraints] = useState("");
  const [generatedLessons, setGeneratedLessons] = useState<Lesson[] | null>(null);

  const loadingSteps = t.loadingSteps || [
    "Parsing teacher rosters and availability preferences...",
    "Analyzing class cohort size constraints...",
    "Running combinatorial conflict optimization checks...",
    "Aligning classroom room allocations...",
    "Resolving double-booking bottleneck overlaps...",
    "Synthesizing pristine, conflict-free timetable grids..."
  ];

  // Cycle through loading descriptions
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      setLoadingStepIdx(0);
      interval = setInterval(() => {
        setLoadingStepIdx(idx => (idx + 1) % loadingSteps.length);
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [loading, loadingSteps.length]);

  if (!isOpen) return null;

  const handleRunAIScheduler = async () => {
    setLoading(true);
    setError(null);
    setGeneratedLessons(null);

    try {
      const response = await fetch("/api/generate-timetable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project,
          constraints: customConstraints,
          lang
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to trigger AI Scheduler");
      }

      setGeneratedLessons(data.lessons || []);
    } catch (err: any) {
      setError(err?.message || (lang === "ar" ? "حدث خطأ أثناء الاتصال بالخادم الرئيسي للمجدول." : "A network error occurred while communicating with the server."));
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (generatedLessons) {
      onApplyLessons(generatedLessons);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="ai-scheduler-modal" dir={isRtl ? "rtl" : "ltr"}>
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-zinc-200/80 dark:border-zinc-800 bg-emerald-50/60 dark:bg-emerald-950/40 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-600 rounded-xl text-white shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-zinc-900 dark:text-white text-lg flex items-center gap-1.5">
                {t.geminiScheduleOptimizer}
              </h3>
              <p className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold">{t.geminiScheduleOptimizerSub}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-white p-1 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white dark:bg-zinc-950">
          
          {/* AI Loader view */}
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-5 text-center">
              <RefreshCw className="w-12 h-12 text-emerald-600 dark:text-emerald-400 animate-spin" />
              <div className="space-y-2">
                <h4 className="font-extrabold text-zinc-900 dark:text-zinc-100 text-sm">{lang === "ar" ? "جاري جدولة الحصص بالذكاء الاصطناعي جيميناي..." : "Gemini AI is generating your schedule..."}</h4>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold animate-pulse tracking-wide max-w-xs mx-auto">
                  {loadingSteps[loadingStepIdx]}
                </p>
              </div>
              <p className="text-[10px] text-zinc-400 dark:text-zinc-500 max-w-sm pt-4 leading-relaxed border-t border-zinc-100 dark:border-zinc-800">
                {lang === "ar" 
                  ? "تستغرق هذه العملية عادةً حوالي 5 إلى 10 ثوانٍ. نحن نحلل نوافذ التوفر، ونضمن عدم تداخل الحصص للفصول الدراسية، ونوزع الحصص بالتساوي على مدار الأسبوع."
                  : "This process usually takes about 5 to 10 seconds. We are analyzing availability windows, ensuring classes do not overlap, and balancing class hours evenly across the school week."}
              </p>
            </div>
          ) : generatedLessons ? (
            /* PREVIEW OF GENERATED LESSONS */
            <div className="space-y-4">
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200 space-y-2">
                <h4 className="font-bold text-sm flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" /> {t.timetableGenerated}
                </h4>
                <p className="text-xs text-emerald-800 dark:text-emerald-300 leading-normal">
                  {t.timetableGeneratedDesc.replace("{length}", generatedLessons.length.toString())} (<b>{generatedLessons.length} {lang === "ar" ? "حصة" : "lessons"}</b>)
                </p>
              </div>

              <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden text-xs">
                <div className="p-3 bg-zinc-50 dark:bg-zinc-900 font-extrabold border-b border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200">
                  {t.previewScheduledLessons} ({generatedLessons.length})
                </div>
                <div className="max-h-60 overflow-y-auto divide-y divide-zinc-150 dark:divide-zinc-800 bg-white dark:bg-zinc-900">
                  {generatedLessons.map((l, idx) => {
                    const cls = project.classes.find(c => c.id === l.classId);
                    const subject = project.subjects.find(s => s.id === l.subjectId);
                    const teacher = project.teachers.find(t => t.id === l.teacherId);
                    const room = l.roomId ? project.rooms.find(r => r.id === l.roomId) : null;
                    const slot = project.timeSlots.find(s => s.id === l.periodId);

                    return (
                      <div key={idx} className="p-3 flex items-center justify-between text-[11px] hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                        <div className="min-w-0 flex-1">
                          <span className="font-bold text-emerald-700 dark:text-emerald-400">{cls?.name || "Class"}</span> &bull; 
                          <span className="font-semibold text-zinc-800 dark:text-zinc-200"> {subject?.code} - {subject?.name}</span>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                            {t.teachers}: {teacher?.name || "Unassigned"} {room && ` | ${t.rooms}: ${room.name}`}
                          </p>
                        </div>
                        <div className={`text-right ${isRtl ? "mr-3 text-left" : "ml-3 text-right"} shrink-0`}>
                          <span className="font-bold text-zinc-700 dark:text-zinc-300 block">{l.day}</span>
                          <span className="text-[10px] text-zinc-400 dark:text-zinc-500">{slot?.name || l.periodId}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-3.5 bg-amber-50 dark:bg-amber-950/20 rounded-2xl border border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-300 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <b className="font-bold">{t.importantNotice}</b> {t.applyNoticeText}
                </div>
              </div>
            </div>
          ) : (
            /* CONFIG & TRIGGER VIEW */
            <div className="space-y-4">
              <div className="p-4 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed space-y-2">
                <p className="font-extrabold text-zinc-800 dark:text-zinc-200">{t.howAiSchedulerWorks}</p>
                <p>{t.aiSchedulerDesc}</p>
                <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {t.aiSchedulerConfigDetails
                    .replace("{classes}", project.classes.length.toString())
                    .replace("{teachers}", project.teachers.length.toString())
                    .replace("{allocations}", project.allocations.length.toString())
                  }
                </p>
              </div>

              {/* Custom constraints prompt input */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {t.customSchedulingDirectives}
                </label>
                <textarea
                  className="w-full text-xs px-3 py-2 border border-slate-300 dark:border-slate-700 dark:bg-slate-900 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-none min-h-[100px] leading-relaxed placeholder-slate-400 dark:text-white"
                  placeholder={t.customSchedulingPlaceholder}
                  value={customConstraints}
                  onChange={e => setCustomConstraints(e.target.value)}
                />
                <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-normal flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5" /> {t.aiSchedulerHelpText}
                </p>
              </div>

              {/* Error warning block if api failed */}
              {error && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-800 dark:text-rose-300 text-xs rounded-xl border border-rose-200 dark:border-rose-900/40 space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600" /> {t.generationFailed}
                  </p>
                  <p>{error}</p>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 flex justify-end gap-2 text-xs">
          {generatedLessons ? (
            /* AFTER GENERATION ACTION BUTTONS */
            <>
              <button 
                onClick={() => setGeneratedLessons(null)}
                className="px-3.5 py-2 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700 rounded-xl text-zinc-700 dark:text-zinc-300 font-semibold"
              >
                {t.goBackRefine}
              </button>
              <button 
                onClick={handleApply}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-xs transition"
              >
                {t.applyOverwriteTimetable}
              </button>
            </>
          ) : (
            /* TRIGGER ACTION BUTTONS */
            <>
              <button 
                onClick={onClose}
                disabled={loading}
                className="px-3.5 py-2 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700 rounded-xl text-zinc-700 dark:text-zinc-300 font-semibold disabled:opacity-50"
              >
                {t.cancel}
              </button>
              <button 
                onClick={handleRunAIScheduler}
                disabled={loading || project.allocations.length === 0}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-xs transition flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                {t.generateAiSchedule}
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
}
