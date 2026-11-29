export interface Class {
  id: string;
  name: string;
}

export interface Teacher {
  id: string;
  name: string;
  color: string; // Tailwind color class key, e.g., "emerald", "indigo"
  availability?: string[]; // array of "Day-PeriodId" where they are AVAILABLE (or empty for always available)
}

export interface Subject {
  id: string;
  name: string;
  code: string;
}

export interface Room {
  id: string;
  name: string;
}

export interface TimeSlot {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  isBreak?: boolean;
  breakName?: string;
}

export interface LessonAllocation {
  id: string;
  classId: string;
  jointClassIds?: string[]; // IDs of other classes attending this joint lesson
  subjectId: string;
  teacherId: string;
  roomId?: string;
  weeklyCount: number; // Number of times this lesson should occur weekly
}

export interface Lesson {
  id: string;
  classId: string;
  jointClassIds?: string[]; // IDs of other classes attending this joint lesson
  subjectId: string;
  teacherId: string;
  roomId?: string;
  day: string; // e.g., "Monday"
  periodId: string; // e.g., "P1"
}

export interface Project {
  id: string;
  name: string;
  description: string;
  classes: Class[];
  teachers: Teacher[];
  subjects: Subject[];
  rooms: Room[];
  timeSlots: TimeSlot[];
  days: string[]; // e.g., ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
  allocations: LessonAllocation[];
  lessons: Lesson[];
  createdAt: string;
}

export interface TimetableConflict {
  id: string;
  type: "teacher" | "class" | "room" | "availability";
  day: string;
  periodId: string;
  message: string;
  affectedLessonIds: string[];
}
