import { TimeSlot, Class, Teacher, Subject, Room, Lesson, LessonAllocation } from "../types";
import { translations, Language, getLocalizedDayName, getLocalizedSlotName } from "./translations";

/**
 * Exports a timetable grid to a Word-compatible .doc file (HTML table format)
 */
export function exportToWord({
  title,
  subtitle,
  days,
  timeSlots,
  lessons,
  classes,
  teachers,
  subjects,
  rooms,
  allocations = [],
  groupByType, // "all", "class", "teacher" or "everything"
  groupByEntityId,
  lang,
}: {
  title: string;
  subtitle: string;
  days: string[];
  timeSlots: TimeSlot[];
  lessons: Lesson[];
  classes: Class[];
  teachers: Teacher[];
  subjects: Subject[];
  rooms: Room[];
  allocations?: LessonAllocation[];
  groupByType: "all" | "class" | "teacher" | "everything";
  groupByEntityId?: string;
  lang: Language;
}) {
  const classMap = new Map(classes.map(c => [c.id, c]));
  const teacherMap = new Map(teachers.map(t => [t.id, t]));
  const subjectMap = new Map(subjects.map(s => [s.id, s]));
  const roomMap = new Map(rooms.map(r => [r.id, r]));
  const t = translations[lang];
  const isRtl = lang === "ar";

  // Build HTML document with Word styles
  let html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" 
          xmlns:w="urn:schemas-microsoft-com:office:word" 
          xmlns="http://www.w3.org/TR/REC-html40"
          dir="${isRtl ? "rtl" : "ltr"}">
    <head>
      <meta charset="utf-8">
      <title>${title}</title>
      <style>
        body {
          font-family: 'Segoe UI', Arial, sans-serif;
          margin: 25px;
          color: #333333;
          direction: ${isRtl ? "rtl" : "ltr"};
        }
        h1 {
          font-size: 26px;
          color: #1e3a8a;
          margin-bottom: 5px;
          text-align: center;
          border-bottom: 3px solid #1e3a8a;
          padding-bottom: 12px;
        }
        h2 {
          font-size: 18px;
          color: #2563eb;
          margin-top: 35px;
          margin-bottom: 15px;
          border-bottom: 2px solid #cbd5e1;
          padding-bottom: 6px;
          text-align: ${isRtl ? "right" : "left"};
        }
        h3 {
          font-size: 14px;
          color: #334155;
          margin-top: 25px;
          margin-bottom: 10px;
          text-align: ${isRtl ? "right" : "left"};
        }
        p.subtitle {
          font-size: 14px;
          color: #64748b;
          margin-bottom: 30px;
          text-align: center;
        }
        table {
          border-collapse: collapse;
          width: 100%;
          margin-bottom: 25px;
          direction: ${isRtl ? "rtl" : "ltr"};
        }
        th, td {
          border: 1px solid #cbd5e1;
          padding: 8px 10px;
          text-align: ${isRtl ? "right" : "left"};
          font-size: 12px;
        }
        th {
          background-color: #f1f5f9;
          color: #334155;
          font-weight: bold;
          text-align: center;
        }
        .time-col {
          background-color: #f8fafc;
          font-weight: bold;
          width: 12%;
          text-align: center !important;
        }
        .lesson-cell {
          background-color: #ffffff;
        }
        .subject-code {
          font-weight: bold;
          font-size: 13px;
          color: #0f172a;
        }
        .details {
          font-size: 11px;
          color: #475569;
          margin-top: 3px;
        }
        .empty {
          color: #94a3b8;
          font-style: italic;
          text-align: center;
        }
        .break-cell {
          background-color: #fffbeb;
          color: #b45309;
          font-weight: bold;
          font-style: italic;
          text-align: center !important;
        }
        .stats-box {
          background-color: #f8fafc;
          border: 1px solid #e2e8f0;
          padding: 15px;
          margin-bottom: 30px;
          border-radius: 8px;
        }
        .badge {
          display: inline-block;
          padding: 2px 6px;
          font-size: 10px;
          font-weight: bold;
          border-radius: 4px;
        }
        .badge-success {
          background-color: #d1fae5;
          color: #065f46;
        }
        .badge-warning {
          background-color: #fef3c7;
          color: #92400e;
        }
      </style>
    </head>
    <body>
      <h1>${title}</h1>
      <p class="subtitle">${subtitle} - Generated on ${new Date().toLocaleDateString()}</p>
  `;

  if (groupByType === "everything") {
    const totalTargetSessions = allocations.reduce((acc, a) => acc + a.weeklyCount, 0);
    const totalScheduledSessions = lessons.length;
    const progressPercent = totalTargetSessions > 0 ? Math.round((totalScheduledSessions / totalTargetSessions) * 100) : 0;

    // Registry Summary Box
    html += `
      <div class="stats-box">
        <h3 style="margin-top:0; color:#1e3a8a; border-bottom:1px solid #e2e8f0; padding-bottom:5px;">
          ${lang === "ar" ? "ملخص إحصائيات مساحة العمل" : "Workspace Registry Summary"}
        </h3>
        <table style="border:none; width:100%; margin-bottom:0;">
          <tr style="border:none;">
            <td style="border:none; padding:4px 0; font-size:12px; width:50%; text-align:${isRtl ? "right" : "left"};">
              <b>${lang === "ar" ? "إجمالي الفصول الدراسية:" : "Total Class Cohorts:"}</b> ${classes.length}
            </td>
            <td style="border:none; padding:4px 0; font-size:12px; width:50%; text-align:${isRtl ? "right" : "left"};">
              <b>${lang === "ar" ? "إجمالي المعلمين المسجلين:" : "Total Registered Teachers:"}</b> ${teachers.length}
            </td>
          </tr>
          <tr style="border:none;">
            <td style="border:none; padding:4px 0; font-size:12px; text-align:${isRtl ? "right" : "left"};">
              <b>${lang === "ar" ? "إجمالي المواد الدراسية:" : "Total Registered Subjects:"}</b> ${subjects.length}
            </td>
            <td style="border:none; padding:4px 0; font-size:12px; text-align:${isRtl ? "right" : "left"};">
              <b>${lang === "ar" ? "إجمالي القاعات/المختبرات:" : "Total Classrooms/Labs:"}</b> ${rooms.length}
            </td>
          </tr>
          <tr style="border:none;">
            <td style="border:none; padding:4px 0; font-size:12px; text-align:${isRtl ? "right" : "left"};">
              <b>${lang === "ar" ? "الحصص المطلوبة أسبوعياً:" : "Total Weekly Target Sessions:"}</b> ${totalTargetSessions}
            </td>
            <td style="border:none; padding:4px 0; font-size:12px; text-align:${isRtl ? "right" : "left"};">
              <b>${lang === "ar" ? "الحصص المجدولة حالياً:" : "Currently Scheduled Lessons:"}</b> ${totalScheduledSessions} (${progressPercent}%)
            </td>
          </tr>
        </table>
      </div>
    `;

    // Section 1: School Registries & Assets Directory
    html += `<h2>${lang === "ar" ? "1. دليل السجلات والأصول المدرسية" : "1. School Registries & Assets Directory"}</h2>`;

    // Classes Table
    html += `<h3>${lang === "ar" ? "الفصول الدراسية" : "Class Cohorts"} (${classes.length})</h3>`;
    html += `
      <table>
        <thead>
          <tr>
            <th style="width:30%; padding:8px;">${lang === "ar" ? "رمز الفصل" : "Class ID"}</th>
            <th style="width:70%; padding:8px; text-align:${isRtl ? "right" : "left"};">${lang === "ar" ? "اسم الفصل الدراسي" : "Class Name"}</th>
          </tr>
        </thead>
        <tbody>
    `;
    classes.forEach(c => {
      html += `<tr><td style="text-align:center; font-family:monospace;">${c.id}</td><td><b>${c.name}</b></td></tr>`;
    });
    html += "</tbody></table>";

    // Teachers Table
    html += `<h3>${lang === "ar" ? "الهيئة التدريسية والتوفر" : "Teacher Roster & Availability"} (${teachers.length})</h3>`;
    html += `
      <table>
        <thead>
          <tr>
            <th style="width:30%; padding:8px;">${lang === "ar" ? "اسم المعلم" : "Teacher Name"}</th>
            <th style="width:70%; padding:8px; text-align:${isRtl ? "right" : "left"};">${lang === "ar" ? "تفاصيل التوفر والقيود الزمنية" : "Availability Details & Constraints"}</th>
          </tr>
        </thead>
        <tbody>
    `;
    teachers.forEach(tData => {
      // Filter out invalid/obsolete slots
      const activeAvail = (tData.availability || []).filter(slotKey => {
        const parts = slotKey.split("-");
        if (parts.length !== 2) return false;
        const [dayId, periodId] = parts;
        const dayExists = days.includes(dayId);
        const slotExists = timeSlots.some(s => s.id === periodId && !s.isBreak);
        return dayExists && slotExists;
      });

      // Calculate all active slots
      const allActiveSlots: string[] = [];
      days.forEach(d => {
        timeSlots.filter(s => !s.isBreak).forEach(s => {
          allActiveSlots.push(`${d}-${s.id}`);
        });
      });

      // It is fully available if activeAvail is empty OR if activeAvail contains all active slots
      const isAlways = activeAvail.length === 0 || allActiveSlots.every(slot => activeAvail.includes(slot));

      let availText = "";
      if (isAlways) {
        availText = lang === "ar" ? "متاح بالكامل طوال الأسبوع" : "Fully available during all school hours";
      } else {
        const daysWithSlots: Record<string, string[]> = {};
        activeAvail.forEach(item => {
          const parts = item.split("-");
          if (parts.length === 2) {
            const dayId = parts[0];
            const pId = parts[1];
            const slot = timeSlots.find(s => s.id === pId);
            if (slot) {
              const slotName = slot.name;
              if (!daysWithSlots[dayId]) daysWithSlots[dayId] = [];
              daysWithSlots[dayId].push(getLocalizedSlotName(slotName, lang));
            }
          }
        });

        const daySummaries = Object.entries(daysWithSlots)
          .filter(([d]) => days.includes(d))
          .map(([d, slots]) => {
            const dName = getLocalizedDayName(d, lang);
            return `${dName} (${slots.join(", ")})`;
          });

        availText = (lang === "ar" ? "متاح فقط في: " : "Available only during: ") + daySummaries.join(" | ");
      }

      html += `<tr><td><b>${tData.name}</b></td><td>${availText}</td></tr>`;
    });
    html += "</tbody></table>";

    // Classrooms Table
    html += `<h3>${lang === "ar" ? "القاعات الدراسية والمختبرات" : "Physical Classrooms & Locations"} (${rooms.length})</h3>`;
    if (rooms.length === 0) {
      html += `<p style="font-style:italic; color:#64748b; font-size:12px; margin-bottom:20px;">${lang === "ar" ? "لا توجد قاعات دراسية فزيائية محددة بعد." : "No physical rooms defined yet."}</p>`;
    } else {
      html += `
        <table>
          <thead>
            <tr>
              <th style="width:30%; padding:8px;">${lang === "ar" ? "رمز القاعة" : "Room ID"}</th>
              <th style="width:70%; padding:8px; text-align:${isRtl ? "right" : "left"};">${lang === "ar" ? "اسم القاعة / المختبر" : "Room Name"}</th>
            </tr>
          </thead>
          <tbody>
      `;
      rooms.forEach(r => {
        html += `<tr><td style="text-align:center; font-family:monospace;">${r.id}</td><td><b>${r.name}</b></td></tr>`;
      });
      html += "</tbody></table>";
    }

    // Subjects Table
    html += `<h3>${lang === "ar" ? "سجل المواد الدراسية" : "Subjects Registry"} (${subjects.length})</h3>`;
    html += `
      <table>
        <thead>
          <tr>
            <th style="width:30%; padding:8px;">${lang === "ar" ? "الرمز" : "Subject Code"}</th>
            <th style="width:70%; padding:8px; text-align:${isRtl ? "right" : "left"};">${lang === "ar" ? "اسم المادة الكامل" : "Full Subject Name"}</th>
          </tr>
        </thead>
        <tbody>
    `;
    subjects.forEach(s => {
      html += `<tr><td style="text-align:center; font-family:monospace; font-weight:bold; color:#1e3a8a;">${s.code}</td><td><b>${s.name}</b></td></tr>`;
    });
    html += "</tbody></table>";

    // Section 2: Workload Allocations
    html += `<h2>${lang === "ar" ? "2. متطلبات توزيع الحصص والخطة الدراسية" : "2. Course Workload Allocations & Weekly Targets"}</h2>`;
    if (allocations.length === 0) {
      html += `<p style="font-style:italic; color:#64748b; font-size:12px; margin-bottom:20px;">${lang === "ar" ? "لا توجد توزيعات حصص محددة بعد في هذه المساحة." : "No course allocations declared in this workspace yet."}</p>`;
    } else {
      html += `
        <table>
          <thead>
            <tr>
              <th style="padding:8px; text-align:${isRtl ? "right" : "left"};">${lang === "ar" ? "الفصل الدراسي" : "Class Cohort"}</th>
              <th style="padding:8px; text-align:${isRtl ? "right" : "left"};">${lang === "ar" ? "المادة" : "Subject"}</th>
              <th style="padding:8px; text-align:${isRtl ? "right" : "left"};">${lang === "ar" ? "المعلم المعين" : "Assigned Teacher"}</th>
              <th style="padding:8px; text-align:${isRtl ? "right" : "left"};">${lang === "ar" ? "القاعة الافتراضية" : "Default Room"}</th>
              <th style="padding:8px; text-align:center; width:12%;">${lang === "ar" ? "الهدف" : "Target"}</th>
              <th style="padding:8px; text-align:center; width:12%;">${lang === "ar" ? "المجدول" : "Placed"}</th>
              <th style="padding:8px; text-align:center; width:15%;">${lang === "ar" ? "الحالة" : "Status"}</th>
            </tr>
          </thead>
          <tbody>
      `;
      allocations.forEach(a => {
        const clsName = classMap.get(a.classId)?.name || "Unknown";
        const subject = subjectMap.get(a.subjectId);
        const subjectName = subject ? `${subject.code} - ${subject.name}` : "Unknown";
        const teacherName = teacherMap.get(a.teacherId)?.name || "Unknown";
        const roomName = a.roomId ? roomMap.get(a.roomId)?.name || "" : (lang === "ar" ? "بدون/افتراضي" : "None/Virtual");

        const placedCount = lessons.filter(
          l => (l.classId === a.classId || (l.jointClassIds || []).includes(a.classId)) && 
               l.subjectId === a.subjectId && 
               l.teacherId === a.teacherId &&
               JSON.stringify(l.jointClassIds || []) === JSON.stringify(a.jointClassIds || [])
        ).length;

        const isCompleted = placedCount >= a.weeklyCount;
        const statusBadge = isCompleted 
          ? `<span class="badge badge-success">${lang === "ar" ? "مكتمل" : "Completed"}</span>` 
          : placedCount > 0 
            ? `<span class="badge badge-warning">${lang === "ar" ? "مجدول جزئياً" : "Partial"}</span>` 
            : `<span class="badge" style="background-color:#fee2e2; color:#991b1b;">${lang === "ar" ? "غير مجدول" : "Unplaced"}</span>`;

        html += `
          <tr>
            <td><b>${clsName}</b></td>
            <td>${subjectName}</td>
            <td>${teacherName}</td>
            <td>${roomName}</td>
            <td style="text-align:center; font-weight:bold;">${a.weeklyCount}</td>
            <td style="text-align:center; font-weight:bold; color:#2563eb;">${placedCount}</td>
            <td style="text-align:center;">${statusBadge}</td>
          </tr>
        `;
      });
      html += "</tbody></table>";
    }

    // Section 3: Class Timetables
    html += `<h2>${lang === "ar" ? "3. جداول الفصول الدراسية" : "3. Compiled Class Cohort Timetables"}</h2>`;
    classes.forEach(cls => {
      html += `<h3>${lang === "ar" ? "جدول" : "Timetable for"} ${cls.name}</h3>`;
      html += generateTableHTML(days, timeSlots, lessons.filter(l => l.classId === cls.id || (l.jointClassIds || []).includes(cls.id)), classMap, teacherMap, subjectMap, roomMap, "class", lang, cls.id);
      html += "<br/><br/>";
    });

    // Section 4: Teacher Timetables
    html += `<h2>${lang === "ar" ? "4. جداول المعلمين الأسبوعية" : "4. Compiled Teacher Roster Timetables"}</h2>`;
    teachers.forEach(teacher => {
      html += `<h3>${lang === "ar" ? "جدول المعلم" : "Timetable for"} ${teacher.name}</h3>`;
      html += generateTableHTML(days, timeSlots, lessons.filter(l => l.teacherId === teacher.id), classMap, teacherMap, subjectMap, roomMap, "teacher", lang);
      html += "<br/><br/>";
    });

    // Section 5: Classroom Booking Timetables
    html += `<h2>${lang === "ar" ? "5. جداول إشغال القاعات والمختبرات" : "5. Compiled Classroom & Lab Timetables"}</h2>`;
    if (rooms.length === 0) {
      html += `<p style="font-style:italic; color:#64748b; font-size:12px;">${lang === "ar" ? "لا توجد قاعات دراسية مضافة لحجزها." : "No physical classrooms defined to display schedules."}</p>`;
    } else {
      rooms.forEach(room => {
        html += `<h3>${lang === "ar" ? "جدول إشغال" : "Booking Schedule for"} ${room.name}</h3>`;
        html += generateTableHTML(days, timeSlots, lessons.filter(l => l.roomId === room.id), classMap, teacherMap, subjectMap, roomMap, "room", lang);
        html += "<br/><br/>";
      });
    }
  } else if (groupByType === "all") {
    // Export separate timetables for each Class in one document
    classes.forEach(cls => {
      html += `<h2>${t.classSchedule}: ${cls.name}</h2>`;
      html += generateTableHTML(days, timeSlots, lessons.filter(l => l.classId === cls.id || (l.jointClassIds || []).includes(cls.id)), classMap, teacherMap, subjectMap, roomMap, "class", lang, cls.id);
      html += "<br/><br/>";
    });
  } else if (groupByType === "class") {
    const cls = classMap.get(groupByEntityId || "");
    const name = cls ? cls.name : (lang === "ar" ? "الفصل المحدد" : "Selected Class");
    html += `<h2>${t.classSchedule}: ${name}</h2>`;
    html += generateTableHTML(days, timeSlots, lessons.filter(l => l.classId === (groupByEntityId || "") || (l.jointClassIds || []).includes(groupByEntityId || "")), classMap, teacherMap, subjectMap, roomMap, "class", lang, groupByEntityId || undefined);
  } else if (groupByType === "teacher") {
    const teacher = teacherMap.get(groupByEntityId || "");
    const name = teacher ? teacher.name : (lang === "ar" ? "المعلم المحدد" : "Selected Teacher");
    html += `<h2>${t.teacherSchedule}: ${name}</h2>`;
    html += generateTableHTML(days, timeSlots, lessons.filter(l => l.teacherId === (groupByEntityId || "")), classMap, teacherMap, subjectMap, roomMap, "teacher", lang);
  }

  html += `
    </body>
    </html>
  `;

  // Create document Blob with proper encoding header for Arabic compatibility in Word
  const blob = new Blob(["\ufeff" + html], { type: "application/msword;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${title.replace(/\s+/g, "_")}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function generateTableHTML(
  days: string[],
  timeSlots: TimeSlot[],
  lessons: Lesson[],
  classMap: Map<string, Class>,
  teacherMap: Map<string, Teacher>,
  subjectMap: Map<string, Subject>,
  roomMap: Map<string, Room>,
  context: "class" | "teacher" | "room",
  lang: Language,
  contextEntityId?: string
): string {
  const t = translations[lang];
  let table = "<table>";
  
  // Header Row: Day \ Periods
  table += `<tr><th style="background-color: #f1f5f9; font-weight: bold; padding: 10px;">${lang === "ar" ? "اليوم \\ الفترة" : "Day \\ Period"}</th>`;
  timeSlots.forEach(slot => {
    table += `<th style="background-color: #f1f5f9; font-weight: bold; padding: 10px;"><b>${getLocalizedSlotName(slot.name, lang)}</b><br/><span style="font-size:10px; color:#64748b; font-weight:normal;">${slot.startTime} - ${slot.endTime}</span></th>`;
  });
  table += "</tr>";

  // Rows: Days
  days.forEach(day => {
    table += `<tr><td class="time-col" style="background-color: #f8fafc; font-weight: bold; padding: 10px;"><b>${getLocalizedDayName(day, lang)}</b></td>`;
    
    timeSlots.forEach(slot => {
      // Handle breaks
      if (slot.isBreak) {
        table += `<td class="break-cell" style="background-color: #fffbeb; color: #b45309; font-weight: bold; font-style: italic; padding: 10px;">${getLocalizedSlotName(slot.breakName || slot.name, lang)}</td>`;
        return;
      }

      const slotLessons = lessons.filter(l => l.day === day && l.periodId === slot.id);
      
      if (slotLessons.length === 0) {
        table += '<td class="lesson-cell" style="background-color: #ffffff; padding: 10px;"><span class="empty" style="color: #94a3b8; font-style: italic;">-</span></td>';
      } else {
        table += '<td class="lesson-cell" style="background-color: #ffffff; padding: 10px;">';
        slotLessons.forEach((lesson, index) => {
          if (index > 0) table += '<hr style="border:none;border-top:1px solid #e2e8f0;margin:5px 0;"/>';
          
          const subject = subjectMap.get(lesson.subjectId);
          const teacher = teacherMap.get(lesson.teacherId);
          const room = lesson.roomId ? roomMap.get(lesson.roomId) : null;
          const cls = classMap.get(lesson.classId);

          const subjectName = subject ? subject.name : "Unknown";
          const subjectCode = subject ? subject.code : "SUBJ";
          
          table += `<div class="subject-code" style="font-weight: bold; font-size: 13px; color: #0f172a;">${subjectCode} - ${subjectName}</div>`;
          table += '<div class="details" style="font-size: 11px; color: #475569; margin-top: 3px;">';
          
          if (context === "class") {
            table += `${lang === "ar" ? "المعلم" : "Teacher"}: ${teacher ? teacher.name : "Unassigned"}`;
            const allClassIds = [lesson.classId, ...(lesson.jointClassIds || [])];
            const otherClassIds = contextEntityId ? allClassIds.filter(id => id !== contextEntityId) : lesson.jointClassIds || [];
            if (otherClassIds.length > 0) {
              const jointNames = otherClassIds.map(id => classMap.get(id)?.name || id).join(", ");
              table += ` | ${lang === "ar" ? "مشترك مع" : "Joint with"}: ${jointNames}`;
            }
          } else if (context === "teacher") {
            const allClassNames = [cls ? cls.name : "Unassigned", ...(lesson.jointClassIds || []).map(id => classMap.get(id)?.name || id)].join(" + ");
            table += `${lang === "ar" ? "الفصل" : "Class"}: ${allClassNames}`;
          } else if (context === "room") {
            const allClassNames = [cls ? cls.name : "Unassigned", ...(lesson.jointClassIds || []).map(id => classMap.get(id)?.name || id)].join(" + ");
            table += `${lang === "ar" ? "الفصل" : "Class"}: ${allClassNames} | ${lang === "ar" ? "المعلم" : "Teacher"}: ${teacher ? teacher.name : "Unassigned"}`;
          }
          
          if (context !== "room" && room) {
            table += ` | ${lang === "ar" ? "القاعة" : "Room"}: ${room.name}`;
          }
          table += "</div>";
        });
        table += "</td>";
      }
    });
    table += "</tr>";
  });

  table += "</table>";
  return table;
}
