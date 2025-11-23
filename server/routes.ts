import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import { insertChatMessageSchema, insertQuizSchema, insertFlashcardDeckSchema, insertSummarySchema, insertPdfSummarySchema, insertActivityLogSchema, insertQuizSubmissionSchema, insertUserGoalSchema } from "@shared/schema";
import multer from "multer";
import * as pdfParse from "pdf-parse";
import TranscriptClient from "youtube-transcript-api";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Chat routes
  app.get("/api/chat/history", async (req, res) => {
    try {
      const messages = await storage.getChatMessages(50);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chat history" });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const validated = insertChatMessageSchema.safeParse({
        role: "user",
        content: req.body.message,
      });

      if (!validated.success) {
        res.status(400).json({ error: "Invalid message format" });
        return;
      }

      const message = req.body.message;

      await storage.createChatMessage({
        role: "user",
        content: message,
      });

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const recentMessages = await storage.getChatMessages(10);
      const messages = recentMessages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      const stream = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a helpful AI study assistant. Help students understand concepts, solve problems, and learn effectively. Provide clear, concise explanations and encourage learning.",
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
      const validated = insertQuizSchema.safeParse({ topic: req.body.topic });

      if (!validated.success || !req.body.numQuestions) {
        res.status(400).json({ error: "Topic and number of questions are required" });
        return;
      }

      const { topic } = validated.data;
      const numQuestions = parseInt(req.body.numQuestions);

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a quiz generator. Generate multiple choice questions with 4 options each. Return only valid JSON in this exact format: {\"questions\": [{\"question\": \"...\", \"options\": [\"A\", \"B\", \"C\", \"D\"], \"correctAnswer\": 0}]} where correctAnswer is the index (0-3) of the correct option.",
          },
          {
            role: "user",
            content: `Generate ${numQuestions} multiple choice questions about ${topic}. Each question should have 4 options.`,
          },
        ],
        response_format: { type: "json_object" },
      });

      const response = JSON.parse(completion.choices[0].message.content || "{}");
      const questions = response.questions || [];

      const quiz = await storage.createQuiz({ topic });

      for (const q of questions) {
        await storage.createQuizQuestion({
          quizId: quiz.id,
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
        });
      }

      await storage.logActivity({ activityType: "quiz_created" });

      const quizQuestions = await storage.getQuizQuestions(quiz.id);

      res.json({ quiz, questions: quizQuestions });
    } catch (error) {
      console.error("Quiz generation error:", error);
      res.status(500).json({ error: "Failed to generate quiz" });
    }
  });

  // Flashcard generation
  app.post("/api/flashcards/generate", async (req, res) => {
    try {
      const validated = insertFlashcardDeckSchema.safeParse({ topic: req.body.topic });

      if (!validated.success) {
        res.status(400).json({ error: "Topic is required" });
        return;
      }

      const { topic } = validated.data;
      const numCards = req.body.numCards || 10;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a flashcard generator. Generate educational flashcards. Return only valid JSON in this exact format: {\"flashcards\": [{\"front\": \"question or term\", \"back\": \"answer or definition\"}]}",
          },
          {
            role: "user",
            content: `Generate ${numCards} flashcards about ${topic}. Include key concepts, definitions, or important facts.`,
          },
        ],
        response_format: { type: "json_object" },
      });

      const response = JSON.parse(completion.choices[0].message.content || "{}");
      const flashcardsData = response.flashcards || [];

      const deck = await storage.createFlashcardDeck({ topic });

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

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a text summarizer. Create concise, informative summaries that capture the key points and main ideas of the text. Focus on the most important information.",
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

  // PDF operations
  const upload = multer({ storage: multer.memoryStorage() });
  
  app.post("/api/pdf-summarize", upload.single("file"), async (req: Request<{}, any, any, any, { file: any }>, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "PDF file is required" });
        return;
      }

      const pdfData = await (pdfParse as any).default(req.file.buffer);
      const pdfText = pdfData.text;

      if (!pdfText || pdfText.trim().length === 0) {
        res.status(400).json({ error: "Could not extract text from PDF" });
        return;
      }

      const fileName = req.file.originalname;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a PDF summarizer. Create clear, concise summaries of PDF content. Focus on key concepts and takeaways. Make it suitable for studying.",
          },
          {
            role: "user",
            content: `Summarize this PDF content:\n\n${pdfText}`,
          },
        ],
      });

      const summaryText = completion.choices[0].message.content || "";

      const summary = await storage.createPdfSummary({
        fileName,
        pdfText,
        summaryText,
      });

      await storage.logActivity({ activityType: "pdf_summary_created" });

      res.json(summary);
    } catch (error) {
      console.error("PDF summarization error:", error);
      res.status(500).json({ error: "Failed to summarize PDF" });
    }
  });

  // Quiz generation from PDF
  app.post("/api/quiz/generate-from-pdf", upload.single("file"), async (req: Request<{}, any, any, any, { file: any }>, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "PDF file is required" });
        return;
      }

      const pdfData = await (pdfParse as any).default(req.file.buffer);
      const pdfText = pdfData.text;

      if (!pdfText || pdfText.trim().length === 0) {
        res.status(400).json({ error: "Could not extract text from PDF" });
        return;
      }

      const numQuestions = req.body.numQuestions || 5;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a quiz generator. Generate multiple choice questions based on the provided text with 4 options each. Return only valid JSON in this exact format: {\"questions\": [{\"question\": \"...\", \"options\": [\"A\", \"B\", \"C\", \"D\"], \"correctAnswer\": 0}]} where correctAnswer is the index (0-3) of the correct option.",
          },
          {
            role: "user",
            content: `Generate ${numQuestions} multiple choice questions based on this text:\n\n${pdfText}`,
          },
        ],
        response_format: { type: "json_object" },
      });

      const response = JSON.parse(completion.choices[0].message.content || "{}");
      const questions = response.questions || [];

      const quiz = await storage.createQuiz({ topic: req.file.originalname });

      for (const q of questions) {
        await storage.createQuizQuestion({
          quizId: quiz.id,
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
        });
      }

      await storage.logActivity({ activityType: "quiz_created" });

      const quizQuestions = await storage.getQuizQuestions(quiz.id);

      res.json({ quiz, questions: quizQuestions });
    } catch (error) {
      console.error("Quiz generation from PDF error:", error);
      res.status(500).json({ error: "Failed to generate quiz from PDF" });
    }
  });

  // Flashcards generation from PDF
  app.post("/api/flashcards/generate-from-pdf", upload.single("file"), async (req: Request<{}, any, any, any, { file: any }>, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "PDF file is required" });
        return;
      }

      const pdfData = await (pdfParse as any).default(req.file.buffer);
      const pdfText = pdfData.text;

      if (!pdfText || pdfText.trim().length === 0) {
        res.status(400).json({ error: "Could not extract text from PDF" });
        return;
      }

      const numCards = req.body.numCards || 10;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a flashcard creator. Create flashcard Q&A pairs based on the provided text. Return only valid JSON in this exact format: {\"flashcards\": [{\"front\": \"question\", \"back\": \"answer\"}]}",
          },
          {
            role: "user",
            content: `Create ${numCards} flashcard pairs from this text. Make them concise and study-friendly:\n\n${pdfText}`,
          },
        ],
        response_format: { type: "json_object" },
      });

      const responseData = JSON.parse(completion.choices[0].message.content || "{}");
      const flashcardPairs = responseData.flashcards || [];

      const deck = await storage.createFlashcardDeck({ topic: req.file.originalname });

      for (const card of flashcardPairs) {
        await storage.createFlashcard({
          deckId: deck.id,
          front: card.front,
          back: card.back,
        });
      }

      await storage.logActivity({ activityType: "flashcard_created" });

      const allFlashcards = await storage.getFlashcards(deck.id);

      res.json({ deck, flashcards: allFlashcards });
    } catch (error) {
      console.error("Flashcards generation from PDF error:", error);
      res.status(500).json({ error: "Failed to generate flashcards from PDF" });
    }
  });

  // Helper function to extract video ID from YouTube URL
  const extractVideoId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
      /youtube\.com\/embed\/([^&\n?#]+)/,
    ];
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  // Quiz generation from YouTube
  app.post("/api/quiz/generate-from-youtube", async (req, res) => {
    try {
      const videoUrl = req.body.videoUrl;
      const numQuestions = req.body.numQuestions || 5;

      if (!videoUrl) {
        res.status(400).json({ error: "YouTube URL is required" });
        return;
      }

      const videoId = extractVideoId(videoUrl);
      if (!videoId) {
        res.status(400).json({ error: "Invalid YouTube URL" });
        return;
      }

      let transcript = "";
      try {
        const transcriptClient = new TranscriptClient();
        const transcriptData = await transcriptClient.getTranscript(videoId);
        transcript = transcriptData.map((item: any) => item.text).join(" ");
      } catch (error) {
        res.status(400).json({ error: "Could not retrieve video transcript. Make sure the video has captions enabled." });
        return;
      }

      if (!transcript || transcript.trim().length === 0) {
        res.status(400).json({ error: "Could not extract text from video" });
        return;
      }

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a quiz generator. Generate multiple choice questions based on the provided video transcript with 4 options each. Return only valid JSON in this exact format: {\"questions\": [{\"question\": \"...\", \"options\": [\"A\", \"B\", \"C\", \"D\"], \"correctAnswer\": 0}]} where correctAnswer is the index (0-3) of the correct option.",
          },
          {
            role: "user",
            content: `Generate ${numQuestions} multiple choice questions based on this video transcript:\n\n${transcript}`,
          },
        ],
        response_format: { type: "json_object" },
      });

      const response = JSON.parse(completion.choices[0].message.content || "{}");
      const questions = response.questions || [];

      const quiz = await storage.createQuiz({ topic: `YouTube - ${videoId}` });

      for (const q of questions) {
        await storage.createQuizQuestion({
          quizId: quiz.id,
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
        });
      }

      await storage.logActivity({ activityType: "quiz_created" });

      const quizQuestions = await storage.getQuizQuestions(quiz.id);

      res.json({ quiz, questions: quizQuestions });
    } catch (error) {
      console.error("Quiz generation from YouTube error:", error);
      res.status(500).json({ error: "Failed to generate quiz from YouTube video" });
    }
  });

  // Flashcards generation from YouTube
  app.post("/api/flashcards/generate-from-youtube", async (req, res) => {
    try {
      const videoUrl = req.body.videoUrl;

      if (!videoUrl) {
        res.status(400).json({ error: "YouTube URL is required" });
        return;
      }

      const videoId = extractVideoId(videoUrl);
      if (!videoId) {
        res.status(400).json({ error: "Invalid YouTube URL" });
        return;
      }

      let transcript = "";
      try {
        const transcriptClient = new TranscriptClient();
        const transcriptData = await transcriptClient.getTranscript(videoId);
        transcript = transcriptData.map((item: any) => item.text).join(" ");
      } catch (error) {
        res.status(400).json({ error: "Could not retrieve video transcript. Make sure the video has captions enabled." });
        return;
      }

      if (!transcript || transcript.trim().length === 0) {
        res.status(400).json({ error: "Could not extract text from video" });
        return;
      }

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a flashcard creator. Create flashcard Q&A pairs based on the video transcript. Return only valid JSON in this exact format: {\"flashcards\": [{\"front\": \"question\", \"back\": \"answer\"}]}",
          },
          {
            role: "user",
            content: `Create 10 flashcard pairs from this video transcript. Make them concise and study-friendly:\n\n${transcript}`,
          },
        ],
        response_format: { type: "json_object" },
      });

      const responseData = JSON.parse(completion.choices[0].message.content || "{}");
      const flashcardPairs = responseData.flashcards || [];

      const deck = await storage.createFlashcardDeck({ topic: `YouTube - ${videoId}` });

      for (const card of flashcardPairs) {
        await storage.createFlashcard({
          deckId: deck.id,
          front: card.front,
          back: card.back,
        });
      }

      await storage.logActivity({ activityType: "flashcard_created" });

      const allFlashcards = await storage.getFlashcards(deck.id);

      res.json({ deck, flashcards: allFlashcards });
    } catch (error) {
      console.error("Flashcards generation from YouTube error:", error);
      res.status(500).json({ error: "Failed to generate flashcards from YouTube" });
    }
  });

  // Summarize YouTube video
  app.post("/api/summarize-youtube", async (req, res) => {
    try {
      const videoUrl = req.body.videoUrl;

      if (!videoUrl) {
        res.status(400).json({ error: "YouTube URL is required" });
        return;
      }

      const videoId = extractVideoId(videoUrl);
      if (!videoId) {
        res.status(400).json({ error: "Invalid YouTube URL" });
        return;
      }

      let transcript = "";
      try {
        const transcriptClient = new TranscriptClient();
        const transcriptData = await transcriptClient.getTranscript(videoId);
        transcript = transcriptData.map((item: any) => item.text).join(" ");
      } catch (error) {
        res.status(400).json({ error: "Could not retrieve video transcript. Make sure the video has captions enabled." });
        return;
      }

      if (!transcript || transcript.trim().length === 0) {
        res.status(400).json({ error: "Could not extract text from video" });
        return;
      }

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a video summarizer. Create clear, concise summaries of video transcripts. Focus on key concepts and takeaways. Make it suitable for studying.",
          },
          {
            role: "user",
            content: `Summarize this video transcript:\n\n${transcript}`,
          },
        ],
      });

      const summaryText = completion.choices[0].message.content || "";

      await storage.logActivity({ activityType: "pdf_summary_created" });

      res.json({ summaryText });
    } catch (error) {
      console.error("YouTube summarization error:", error);
      res.status(500).json({ error: "Failed to summarize YouTube video" });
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
