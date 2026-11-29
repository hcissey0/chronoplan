import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Use JSON parsing middleware with a larger limit for rich project structure
  app.use(express.json({ limit: "10mb" }));

  // API Endpoint: AI Timetable Generation and Optimization
  app.post("/api/generate-timetable", async (req, res) => {
    try {
      const { project, constraints } = req.body;
      if (!project) {
        return res.status(400).json({ error: "Missing project data" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({ 
          error: "Gemini API key is not configured. Please add GEMINI_API_KEY to your secrets." 
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const systemInstruction = `
        You are an expert academic scheduling assistant. Your task is to generate or optimize a conflict-free school timetable.
        You are given:
        1. Classes (cohorts/grades)
        2. Teachers (including their available times if specified in the "availability" list)
        3. Subjects
        4. Rooms
        5. Days and TimeSlots
        6. Lesson Allocations (the requirements: which Class must take which Subject with which Teacher how many times a week).

        Your goal is to allocate scheduled Lessons to day-period slots such that:
        1. All allocations are fulfilled as much as possible (e.g., if Grade 10-A needs 4 Math sessions, try to schedule 4 of them).
        2. No teacher is assigned to multiple lessons at the same time (same day and periodId).
        3. No class is assigned to multiple lessons at the same time (same day and periodId).
        4. No room is assigned to multiple lessons at the same time (same day and periodId) (if rooms exist).
        5. Teachers are only scheduled when they are available. A teacher's availability is a list of strings formatted as "Day-PeriodId" (e.g., "Monday-P1"). If the teacher's availability array is empty or undefined, they are always available.
        6. Distribute lessons reasonably across days (e.g. avoid scheduling 3 Math lessons for Grade 10-A on Monday if they can be spread out).
        7. DO NOT schedule any lessons during a TimeSlot where isBreak is true (e.g., "Recess" or "Lunch" slots). These periods are breaks and must remain free.

        You MUST respond with a valid JSON array of Lesson objects. Each Lesson must have:
        - classId (must match one of the provided class IDs)
        - subjectId (must match one of the provided subject IDs)
        - teacherId (must match one of the provided teacher IDs)
        - roomId (optional, if specified, must match one of the provided room IDs)
        - day (must match one of the provided days exactly)
        - periodId (must match one of the provided timeSlot IDs exactly)

        Make sure you DO NOT create any conflicts. If a conflict-free schedule cannot be perfectly met for all allocations, prioritize conflict-free scheduling and allocate as many lessons as possible. Do not invent any new class, teacher, or subject IDs. Only use the IDs provided. Do not include markdown formatting or explanation in your JSON output.
      `;

      const prompt = `
        Here is the workspace project data in JSON format:
        ${JSON.stringify({
          classes: project.classes,
          teachers: project.teachers,
          subjects: project.subjects,
          rooms: project.rooms,
          timeSlots: project.timeSlots,
          days: project.days,
          allocations: project.allocations,
          currentLessons: project.lessons,
        }, null, 2)}

        Constraints or instructions:
        ${constraints || "Please generate a complete conflict-free schedule that satisfies as many allocations as possible."}

        Generate the list of scheduled Lessons in JSON format following the schema.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            description: "Array of scheduled lessons representing the full or partial timetable.",
            items: {
              type: Type.OBJECT,
              properties: {
                classId: { type: Type.STRING },
                subjectId: { type: Type.STRING },
                teacherId: { type: Type.STRING },
                roomId: { type: Type.STRING },
                day: { type: Type.STRING },
                periodId: { type: Type.STRING },
              },
              required: ["classId", "subjectId", "teacherId", "day", "periodId"],
            },
          },
        },
      });

      const responseText = response.text || "[]";
      let lessons = [];
      try {
        lessons = JSON.parse(responseText.trim());
      } catch (parseError) {
        console.error("Error parsing AI JSON output, attempting cleanup:", parseError);
        const cleaned = responseText.replace(/```json|```/g, "").trim();
        lessons = JSON.parse(cleaned);
      }

      // Add unique IDs to the generated lessons
      const generatedLessons = lessons.map((l: any, idx: number) => ({
        id: `ai-lesson-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 7)}`,
        classId: l.classId,
        subjectId: l.subjectId,
        teacherId: l.teacherId,
        roomId: l.roomId || undefined,
        day: l.day,
        periodId: l.periodId,
      }));

      res.json({ lessons: generatedLessons });
    } catch (error: any) {
      console.error("AI Generation Error:", error);
      res.status(500).json({ error: error?.message || "Internal server error during AI schedule generation" });
    }
  });

  // Serve static assets and support dev/prod modes
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
