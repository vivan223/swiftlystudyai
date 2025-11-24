import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { isAuthenticated } from "./simpleAuth";
import OpenAI from "openai";
import { insertChatSessionSchema, insertChatMessageSchema, insertQuizSchema, insertFlashcardDeckSchema, insertSummarySchema, insertActivityLogSchema, insertQuizSubmissionSchema, insertUserGoalSchema } from "@shared/schema";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth route
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Chat session routes
  app.get("/api/chat/sessions", async (req, res) => {
    try {
      const sessions = await storage.getAllChatSessions();
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chat sessions" });
    }
  });

  app.post("/api/chat/sessions", async (req, res) => {
    try {
      const validated = insertChatSessionSchema.safeParse({ title: req.body.title });
      
      if (!validated.success) {
        res.status(400).json({ error: "Invalid session title" });
        return;
      }

      const session = await storage.createChatSession(validated.data);
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to create chat session" });
    }
  });

  app.delete("/api/chat/sessions/:id", async (req, res) => {
    try {
      await storage.deleteChatSession(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete chat session" });
    }
  });

  app.patch("/api/chat/sessions/:id/title", async (req, res) => {
    try {
      const { message } = req.body;
      
      if (!message) {
        res.status(400).json({ error: "Message is required" });
        return;
      }

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a chat title generator. Given a user's message, generate a concise, descriptive title (2-5 words) that captures the main topic or subject. Return ONLY the title, nothing else.",
          },
          {
            role: "user",
            content: message,
          },
        ],
      });

      const title = (completion.choices[0].message.content || "Chat").trim().slice(0, 100);
      
      const sessions = await storage.getAllChatSessions();
      const session = sessions.find(s => s.id === req.params.id);
      
      if (session) {
        session.title = title;
        await storage.updateChatSessionTitle(req.params.id, title);
      }
      
      res.json({ title });
    } catch (error) {
      console.error("Title generation error:", error);
      res.status(500).json({ error: "Failed to generate title" });
    }
  });

  app.get("/api/chat/sessions/:id", async (req, res) => {
    try {
      const messages = await storage.getChatMessages(req.params.id, 50);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chat messages" });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { message, sessionId } = req.body;
      
      if (!sessionId) {
        res.status(400).json({ error: "Session ID is required" });
        return;
      }

      const validated = insertChatMessageSchema.safeParse({
        role: "user",
        content: message,
        sessionId: sessionId,
      });

      if (!validated.success) {
        res.status(400).json({ error: "Invalid message format" });
        return;
      }

      await storage.createChatMessage({
        role: "user",
        content: message,
        sessionId: sessionId,
      });

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const recentMessages = await storage.getChatMessages(sessionId, 10);
      const messages = recentMessages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      const stream = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a helpful AI study assistant. Help students understand concepts, solve problems, and learn effectively. Provide clear, concise explanations and encourage learning. IMPORTANT: When writing mathematical equations or formulas, ALWAYS wrap them in LaTeX format: Use \\(...\\) for inline math (e.g., \\(E=mc^2\\)) and \\[...\\] for display math on its own line (e.g., \\[\\int_0^1 x^2 dx\\]). For complex equations with fractions, Greek letters, backslashes, and special symbols, use proper LaTeX syntax with escaped backslashes. Example: \\(b^2 - 4ac\\) or \\(\\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}\\).",
          },
          ...messages,
        ],
        stream: true,
      });

      let fullResponse = "";

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          fullResponse += content;
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      await storage.createChatMessage({
        role: "assistant",
        content: fullResponse,
        sessionId: sessionId,
      });

      res.write("data: [DONE]\n\n");
      res.end();
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  // Quiz generation
  app.post("/api/quiz/generate", async (req, res) => {
    try {
      const hasText = !!req.body.text;
      const hasTopic = !!req.body.topic;

      if (!hasText && !hasTopic) {
        res.status(400).json({ error: "Either topic or text is required" });
        return;
      }

      if (!req.body.numQuestions) {
        res.status(400).json({ error: "Number of questions is required" });
        return;
      }

      const numQuestions = parseInt(req.body.numQuestions);
      const questionTypes = req.body.questionTypes || [];

      // Normalize question type names to lowercase
      const normalizedTypes = questionTypes.map((t: string) => {
        if (t.toLowerCase() === "multiple choice") return "multiple-choice";
        if (t.toLowerCase() === "true/false") return "true-false";
        if (t.toLowerCase() === "short answer") return "short-answer";
        if (t.toLowerCase() === "fill in the blank") return "fill-in-the-blank";
        return t.toLowerCase();
      });

      let questionTypeInstructions = "Generate multiple choice questions with 4 options each.";
      let jsonFormat = "{\"questions\": [{\"question\": \"...\", \"options\": [\"A\", \"B\", \"C\", \"D\"], \"correctAnswer\": 0, \"type\": \"multiple-choice\", \"explanation\": \"...\"}]}";
      
      if (normalizedTypes.length > 0) {
        // Build instructions based on ONLY the selected types
        const instructions: string[] = [];
        const examples: any[] = [];

        if (normalizedTypes.includes("multiple-choice")) {
          instructions.push("For multiple choice questions, provide exactly 4 options and set correctAnswer to 0, 1, 2, or 3.");
          examples.push({"question": "...", "type": "multiple-choice", "options": ["A", "B", "C", "D"], "correctAnswer": 0, "explanation": "..."});
        }
        if (normalizedTypes.includes("true-false")) {
          instructions.push("For true/false questions, correctAnswer should be 0 (True) or 1 (False).");
          examples.push({"question": "...", "type": "true-false", "correctAnswer": 0, "explanation": "..."});
        }
        if (normalizedTypes.includes("short-answer")) {
          instructions.push("For short answer questions, provide acceptable answers as an array of strings.");
          examples.push({"question": "...", "type": "short-answer", "acceptableAnswers": ["answer1", "answer2"], "explanation": "..."});
        }
        if (normalizedTypes.includes("fill-in-the-blank")) {
          instructions.push("For fill-in-the-blank questions, the question should contain a blank (shown as ____) and provide acceptable answers as an array of strings.");
          examples.push({"question": "The capital of France is ____.", "type": "fill-in-the-blank", "acceptableAnswers": ["Paris", "paris"], "explanation": "..."});
        }

        const typesList = normalizedTypes.join(" and ");
        const isSingleType = normalizedTypes.length === 1;
        const mixWord = isSingleType ? "Generate" : "Generate a mix of";
        
        questionTypeInstructions = `${mixWord} ONLY ${typesList} questions. ${instructions.join(" ")} Include a brief explanation for why the correct answer is correct. IMPORTANT: Generate ONLY the question types specified - do not include any other types.`;
        
        jsonFormat = JSON.stringify({
          questions: examples
        }, null, 2);
      }

      const userPrompt = hasText 
        ? `Generate ${numQuestions} questions based on the following text. Generate ONLY ${normalizedTypes.join(" and ") || "multiple-choice"} questions. Include brief explanations for each correct answer. For fill-in-the-blank questions, use ____ to mark the blank. Do not include any other question types.\n\nText:\n${req.body.text}`
        : `Generate ${numQuestions} questions about ${req.body.topic}. Generate ONLY ${normalizedTypes.join(" and ") || "multiple-choice"} questions. Include brief explanations for each correct answer. For fill-in-the-blank questions, use ____ to mark the blank. Do not include any other question types.`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a quiz generator. ${questionTypeInstructions} For each question, include an explanation field with a brief explanation of why the correct answer is correct. Return only valid JSON in this exact format: ${jsonFormat} CRITICAL: Generate EXACTLY ${numQuestions} questions and ONLY use the specified question types.`,
          },
          {
            role: "user",
            content: userPrompt,
          },
        ],
        response_format: { type: "json_object" },
      });

      const response = JSON.parse(completion.choices[0].message.content || "{}");
      const questions = response.questions || [];

      const quizTopic = hasText ? `Text-based Quiz` : req.body.topic;
      const quiz = await storage.createQuiz({ topic: quizTopic });

      for (const q of questions) {
        await storage.createQuizQuestion({
          quizId: quiz.id,
          question: q.question,
          options: q.options || [],
          correctAnswer: q.correctAnswer !== undefined ? q.correctAnswer : 0,
        });
      }

      await storage.logActivity({ activityType: "quiz_created" });

      const quizQuestions = await storage.getQuizQuestions(quiz.id);

      // Add type, acceptableAnswers, and explanation from original response
      const questionsWithTypes = quizQuestions.map((q, idx) => ({
        ...q,
        type: questions[idx]?.type || "multiple-choice",
        acceptableAnswers: questions[idx]?.acceptableAnswers || [],
        explanation: questions[idx]?.explanation || "",
      }));

      res.json({ quiz, questions: questionsWithTypes });
    } catch (error) {
      console.error("Quiz generation error:", error);
      res.status(500).json({ error: "Failed to generate quiz" });
    }
  });

  // Answer validation for short answer questions
  app.post("/api/quiz/validate-answer", async (req, res) => {
    try {
      const { question, userAnswer, acceptableAnswers } = req.body;

      if (!question || !userAnswer) {
        res.status(400).json({ error: "Question and user answer are required" });
        return;
      }

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a quiz answer validator. Check if the user's answer is correct based on the question and acceptable answers. Consider answers correct if they match the meaning or key concepts, even if worded differently. Return only valid JSON in this format: {\"correct\": true/false, \"feedback\": \"brief explanation\"}",
          },
          {
            role: "user",
            content: `Question: ${question}\n\nUser's Answer: ${userAnswer}\n\nAcceptable Answers: ${(acceptableAnswers || []).join(", ")}\n\nIs the user's answer correct? Return JSON.`,
          },
        ],
        response_format: { type: "json_object" },
      });

      const validation = JSON.parse(completion.choices[0].message.content || "{}");
      res.json({ correct: validation.correct || false, feedback: validation.feedback });
    } catch (error) {
      console.error("Answer validation error:", error);
      res.status(500).json({ error: "Failed to validate answer" });
    }
  });

  // Flashcard generation
  app.post("/api/flashcards/generate", async (req, res) => {
    try {
      const hasText = !!req.body.text;
      const hasTopic = !!req.body.topic;

      if (!hasText && !hasTopic) {
        res.status(400).json({ error: "Either topic or text is required" });
        return;
      }

      const numCards = req.body.numCards || 10;
      const topicName = hasText ? `Text-based Flashcards` : req.body.topic;

      const userPrompt = hasText
        ? `Generate ${numCards} flashcards based on the following text. Include key concepts, definitions, or important facts from the text.\n\nText:\n${req.body.text}`
        : `Generate ${numCards} flashcards about ${req.body.topic}. Include key concepts, definitions, or important facts.`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a flashcard generator. Generate educational flashcards. Return only valid JSON in this exact format: {\"flashcards\": [{\"front\": \"question or term\", \"back\": \"answer or definition\"}]}",
          },
          {
            role: "user",
            content: userPrompt,
          },
        ],
        response_format: { type: "json_object" },
      });

      const response = JSON.parse(completion.choices[0].message.content || "{}");
      const flashcardsData = response.flashcards || [];

      const deck = await storage.createFlashcardDeck({ topic: topicName });

      for (const card of flashcardsData) {
        await storage.createFlashcard({
          deckId: deck.id,
          front: card.front,
          back: card.back,
        });
      }

      await storage.logActivity({ activityType: "flashcard_created" });

      const flashcards = await storage.getFlashcards(deck.id);

      res.json({ deck, flashcards });
    } catch (error) {
      console.error("Flashcard generation error:", error);
      res.status(500).json({ error: "Failed to generate flashcards" });
    }
  });

  // Text summarization
  app.post("/api/summarize", async (req, res) => {
    try {
      const validated = insertSummarySchema.partial().safeParse({
        originalText: req.body.text,
        summaryText: "",
      });

      if (!validated.success || !req.body.text) {
        res.status(400).json({ error: "Text is required" });
        return;
      }

      const text = req.body.text;
      const context = req.body.context;

      let systemMessage = "You are a text summarizer. Create concise, informative summaries that capture the key points and main ideas of the text. Focus on the most important information.";
      if (context) {
        systemMessage += `\n\nUser's special requests: ${context}`;
      }

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: systemMessage,
          },
          {
            role: "user",
            content: `Summarize the following text:\n\n${text}`,
          },
        ],
      });

      const summaryText = completion.choices[0].message.content || "";

      const summary = await storage.createSummary({
        originalText: text,
        summaryText,
      });

      await storage.logActivity({ activityType: "text_summary_created" });

      res.json(summary);
    } catch (error) {
      console.error("Summarization error:", error);
      res.status(500).json({ error: "Failed to summarize text" });
    }
  });



  // Quiz submission
  app.post("/api/quiz/submit", async (req, res) => {
    try {
      const validated = insertQuizSubmissionSchema.safeParse({
        quizId: req.body.quizId,
        score: req.body.score,
        totalQuestions: req.body.totalQuestions,
      });

      if (!validated.success) {
        res.status(400).json({ error: "Invalid quiz submission" });
        return;
      }

      const submission = await storage.submitQuiz(validated.data);
      await storage.logActivity({ activityType: "quiz_completed" });

      res.json(submission);
    } catch (error) {
      console.error("Quiz submission error:", error);
      res.status(500).json({ error: "Failed to submit quiz" });
    }
  });

  // Set user study goal
  app.post("/api/user/goal", async (req, res) => {
    try {
      const validated = insertUserGoalSchema.safeParse({
        daysPerWeek: req.body.daysPerWeek,
      });

      if (!validated.success) {
        res.status(400).json({ error: "Invalid goal" });
        return;
      }

      if (validated.data.daysPerWeek < 1 || validated.data.daysPerWeek > 7) {
        res.status(400).json({ error: "Goal must be between 1 and 7 days" });
        return;
      }

      const goal = await storage.setUserGoal(validated.data);
      res.json(goal);
    } catch (error) {
      console.error("Goal setting error:", error);
      res.status(500).json({ error: "Failed to set goal" });
    }
  });

  // Get user study goal
  app.get("/api/user/goal", async (req, res) => {
    try {
      const goal = await storage.getUserGoal();
      res.json({ goal });
    } catch (error) {
      console.error("Goal fetching error:", error);
      res.status(500).json({ error: "Failed to fetch goal" });
    }
  });

  // Dashboard stats
  app.get("/api/stats", async (req, res) => {
    try {
      const [quizCount, flashcardCount, summaryCount, streak, recentActivities, studyGoal, quizAccuracy, userGoal] = await Promise.all([
        storage.getQuizCount(),
        storage.getTotalFlashcardCount(),
        storage.getSummaryCount(),
        storage.getStreak(),
        storage.getRecentActivities(4),
        storage.getStudyGoalPercentage(),
        storage.getQuizAccuracy(),
        storage.getUserGoal(),
      ]);

      res.json({
        quizzesCompleted: quizCount,
        flashcardsReviewed: flashcardCount,
        summariesCreated: summaryCount,
        streak,
        recentActivities,
        studyGoal,
        quizAccuracy,
        userGoal,
      });
    } catch (error) {
      console.error("Stats error:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
