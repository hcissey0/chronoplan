import { Lesson, Teacher, TimetableConflict } from "../types";

export function detectConflicts(lessons: Lesson[], teachers: Teacher[]): TimetableConflict[] {
  const conflicts: TimetableConflict[] = [];
  const teacherMap = new Map(teachers.map(t => [t.id, t]));

  // Index maps to track bookings at (day-period)
  const teacherBookings = new Map<string, Lesson[]>();
  const classBookings = new Map<string, Lesson[]>();
  const roomBookings = new Map<string, Lesson[]>();

  // Populate maps
  lessons.forEach(lesson => {
    const slotKey = `${lesson.day}-${lesson.periodId}`;

    // Teacher
    const tKey = `${slotKey}-${lesson.teacherId}`;
    if (!teacherBookings.has(tKey)) teacherBookings.set(tKey, []);
    teacherBookings.get(tKey)!.push(lesson);

    // Class
    const cKey = `${slotKey}-${lesson.classId}`;
    if (!classBookings.has(cKey)) classBookings.set(cKey, []);
    classBookings.get(cKey)!.push(lesson);

    // Joint Classes
    if (lesson.jointClassIds && lesson.jointClassIds.length > 0) {
      lesson.jointClassIds.forEach(jClassId => {
        const jKey = `${slotKey}-${jClassId}`;
        if (!classBookings.has(jKey)) classBookings.set(jKey, []);
        classBookings.get(jKey)!.push(lesson);
      });
    }

    // Room (only if specified)
    if (lesson.roomId) {
      const rKey = `${slotKey}-${lesson.roomId}`;
      if (!roomBookings.has(rKey)) roomBookings.set(rKey, []);
      roomBookings.get(rKey)!.push(lesson);
    }
  });

  // 1. Teacher Conflicts (double booking)
  teacherBookings.forEach((bookedLessons, key) => {
    if (bookedLessons.length > 1) {
      const first = bookedLessons[0];
      const teacher = teacherMap.get(first.teacherId);
      const name = teacher ? teacher.name : "Teacher";
      conflicts.push({
        id: `teacher-conflict-${key}`,
        type: "teacher",
        day: first.day,
        periodId: first.periodId,
        message: `Teacher ${name} is double-booked for multiple classes at this time.`,
        affectedLessonIds: bookedLessons.map(l => l.id),
      });
    }
  });

  // 2. Class Conflicts (double booking)
  classBookings.forEach((bookedLessons, key) => {
    if (bookedLessons.length > 1) {
      const first = bookedLessons[0];
      conflicts.push({
        id: `class-conflict-${key}`,
        type: "class",
        day: first.day,
        periodId: first.periodId,
        message: `This class cohort has multiple subjects scheduled in this slot.`,
        affectedLessonIds: bookedLessons.map(l => l.id),
      });
    }
  });

  // 3. Room Conflicts (double booking)
  roomBookings.forEach((bookedLessons, key) => {
    if (bookedLessons.length > 1) {
      const first = bookedLessons[0];
      conflicts.push({
        id: `room-conflict-${key}`,
        type: "room",
        day: first.day,
        periodId: first.periodId,
        message: `Room is double-booked for multiple classes at this time.`,
        affectedLessonIds: bookedLessons.map(l => l.id),
      });
    }
  });

  // 4. Availability Conflicts
  lessons.forEach(lesson => {
    const teacher = teacherMap.get(lesson.teacherId);
    if (teacher && teacher.availability && teacher.availability.length > 0) {
      const slotKey = `${lesson.day}-${lesson.periodId}`;
      if (!teacher.availability.includes(slotKey)) {
        conflicts.push({
          id: `avail-conflict-${lesson.id}`,
          type: "availability",
          day: lesson.day,
          periodId: lesson.periodId,
          message: `Teacher ${teacher.name} is scheduled outside their specified availability window.`,
          affectedLessonIds: [lesson.id],
        });
      }
    }
  });

  return conflicts;
}
