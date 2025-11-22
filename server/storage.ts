import {
  type ChatMessage,
  type InsertChatMessage,
  type Quiz,
  type InsertQuiz,
  type QuizQuestion,
  type InsertQuizQuestion,
  type FlashcardDeck,
  type InsertFlashcardDeck,
  type Flashcard,
  type InsertFlashcard,
  type Summary,
  type InsertSummary,
  type PdfSummary,
  type InsertPdfSummary,
  chatMessages,
  quizzes,
  quizQuestions,
  flashcardDecks,
  flashcards,
  summaries,
  pdfSummaries,
} from "@shared/schema";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { desc, eq, count } from "drizzle-orm";

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

export interface IStorage {
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatMessages(limit?: number): Promise<ChatMessage[]>;
  
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;
  createQuizQuestion(question: InsertQuizQuestion): Promise<QuizQuestion>;
  getQuiz(id: string): Promise<Quiz | undefined>;
  getQuizQuestions(quizId: string): Promise<QuizQuestion[]>;
  getAllQuizzes(): Promise<Quiz[]>;
  getQuizCount(): Promise<number>;
  
  createFlashcardDeck(deck: InsertFlashcardDeck): Promise<FlashcardDeck>;
  createFlashcard(flashcard: InsertFlashcard): Promise<Flashcard>;
  getFlashcardDeck(id: string): Promise<FlashcardDeck | undefined>;
  getFlashcards(deckId: string): Promise<Flashcard[]>;
  getAllFlashcardDecks(): Promise<FlashcardDeck[]>;
  getTotalFlashcardCount(): Promise<number>;
  
  createSummary(summary: InsertSummary): Promise<Summary>;
  getAllSummaries(): Promise<Summary[]>;
  getSummaryCount(): Promise<number>;
  
  createPdfSummary(summary: InsertPdfSummary): Promise<PdfSummary>;
  getAllPdfSummaries(): Promise<PdfSummary[]>;
  getPdfSummaryCount(): Promise<number>;
}

export class DbStorage implements IStorage {
  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const [message] = await db.insert(chatMessages).values(insertMessage).returning();
    return message;
  }

  async getChatMessages(limit = 50): Promise<ChatMessage[]> {
    const messages = await db.select().from(chatMessages).orderBy(chatMessages.timestamp).limit(limit);
    return messages;
  }

  async createQuiz(insertQuiz: InsertQuiz): Promise<Quiz> {
    const [quiz] = await db.insert(quizzes).values(insertQuiz).returning();
    return quiz;
  }

  async createQuizQuestion(insertQuestion: InsertQuizQuestion): Promise<QuizQuestion> {
    const [question] = await db.insert(quizQuestions).values(insertQuestion).returning();
    return question;
  }

  async getQuiz(id: string): Promise<Quiz | undefined> {
    const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, id));
    return quiz;
  }

  async getQuizQuestions(quizId: string): Promise<QuizQuestion[]> {
    const questions = await db.select().from(quizQuestions).where(eq(quizQuestions.quizId, quizId));
    return questions;
  }

  async getAllQuizzes(): Promise<Quiz[]> {
    const allQuizzes = await db.select().from(quizzes).orderBy(desc(quizzes.createdAt));
    return allQuizzes;
  }

  async createFlashcardDeck(insertDeck: InsertFlashcardDeck): Promise<FlashcardDeck> {
    const [deck] = await db.insert(flashcardDecks).values(insertDeck).returning();
    return deck;
  }

  async createFlashcard(insertFlashcard: InsertFlashcard): Promise<Flashcard> {
    const [flashcard] = await db.insert(flashcards).values(insertFlashcard).returning();
    return flashcard;
  }

  async getFlashcardDeck(id: string): Promise<FlashcardDeck | undefined> {
    const [deck] = await db.select().from(flashcardDecks).where(eq(flashcardDecks.id, id));
    return deck;
  }

  async getFlashcards(deckId: string): Promise<Flashcard[]> {
    const cards = await db.select().from(flashcards).where(eq(flashcards.deckId, deckId));
    return cards;
  }

  async getAllFlashcardDecks(): Promise<FlashcardDeck[]> {
    const decks = await db.select().from(flashcardDecks).orderBy(desc(flashcardDecks.createdAt));
    return decks;
  }

  async createSummary(insertSummary: InsertSummary): Promise<Summary> {
    const [summary] = await db.insert(summaries).values(insertSummary).returning();
    return summary;
  }

  async getAllSummaries(): Promise<Summary[]> {
    const allSummaries = await db.select().from(summaries).orderBy(desc(summaries.createdAt));
    return allSummaries;
  }

  async getQuizCount(): Promise<number> {
    const result = await db.select({ count: count() }).from(quizzes);
    return result[0]?.count || 0;
  }

  async getTotalFlashcardCount(): Promise<number> {
    const result = await db.select({ count: count() }).from(flashcards);
    return result[0]?.count || 0;
  }

  async getSummaryCount(): Promise<number> {
    const result = await db.select({ count: count() }).from(summaries);
    return result[0]?.count || 0;
  }

  async createPdfSummary(insertPdfSummary: InsertPdfSummary): Promise<PdfSummary> {
    const [summary] = await db.insert(pdfSummaries).values(insertPdfSummary).returning();
    return summary;
  }

  async getAllPdfSummaries(): Promise<PdfSummary[]> {
    const allPdfSummaries = await db.select().from(pdfSummaries).orderBy(desc(pdfSummaries.createdAt));
    return allPdfSummaries;
  }

  async getPdfSummaryCount(): Promise<number> {
    const result = await db.select({ count: count() }).from(pdfSummaries);
    return result[0]?.count || 0;
  }
}

export const storage = new DbStorage();
