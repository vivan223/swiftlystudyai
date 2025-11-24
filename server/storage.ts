import {
  type ChatSession,
  type InsertChatSession,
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
  type ActivityLog,
  type InsertActivityLog,
  type QuizSubmission,
  type InsertQuizSubmission,
  type UserGoal,
  type InsertUserGoal,
  type User,
  type UpsertUser,
  chatSessions,
  chatMessages,
  quizzes,
  quizQuestions,
  flashcardDecks,
  flashcards,
  summaries,
  pdfSummaries,
  activityLog,
  quizSubmissions,
  userGoals,
  users,
} from "@shared/schema";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { desc, eq, count, sql } from "drizzle-orm";

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: { username: string; email: string; hashedPassword: string }): Promise<User>;
  
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  getChatSession(id: string): Promise<ChatSession | undefined>;
  getAllChatSessions(): Promise<ChatSession[]>;
  deleteChatSession(id: string): Promise<void>;
  updateChatSessionTitle(id: string, title: string): Promise<void>;
  
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatMessages(sessionId: string, limit?: number): Promise<ChatMessage[]>;
  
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

  logActivity(activity: InsertActivityLog): Promise<ActivityLog>;
  getStreak(): Promise<number>;
  
  getRecentActivities(limit: number): Promise<ActivityLog[]>;
  getStudyGoalPercentage(): Promise<number>;
  getQuizAccuracy(): Promise<number>;
  
  submitQuiz(submission: InsertQuizSubmission): Promise<QuizSubmission>;
  
  getUserGoal(): Promise<UserGoal | undefined>;
  setUserGoal(goal: InsertUserGoal): Promise<UserGoal>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: { username: string; email: string; hashedPassword: string }): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const [session] = await db.insert(chatSessions).values(insertSession).returning();
    return session;
  }

  async getChatSession(id: string): Promise<ChatSession | undefined> {
    const [session] = await db.select().from(chatSessions).where(eq(chatSessions.id, id));
    return session;
  }

  async getAllChatSessions(): Promise<ChatSession[]> {
    const sessions = await db.select().from(chatSessions).orderBy(desc(chatSessions.createdAt));
    return sessions;
  }

  async deleteChatSession(id: string): Promise<void> {
    await db.delete(chatMessages).where(eq(chatMessages.sessionId, id));
    await db.delete(chatSessions).where(eq(chatSessions.id, id));
  }

  async updateChatSessionTitle(id: string, title: string): Promise<void> {
    await db.update(chatSessions).set({ title }).where(eq(chatSessions.id, id));
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const [message] = await db.insert(chatMessages).values(insertMessage).returning();
    return message;
  }

  async getChatMessages(sessionId: string, limit = 50): Promise<ChatMessage[]> {
    const messages = await db.select().from(chatMessages).where(eq(chatMessages.sessionId, sessionId)).orderBy(chatMessages.timestamp).limit(limit);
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

  async logActivity(insertActivity: InsertActivityLog): Promise<ActivityLog> {
    const [activity] = await db.insert(activityLog).values(insertActivity).returning();
    return activity;
  }

  async getStreak(): Promise<number> {
    // Get all activity dates ordered by most recent
    const activities = await db.select({ createdAt: activityLog.createdAt }).from(activityLog).orderBy(desc(activityLog.createdAt));
    
    if (activities.length === 0) return 0;

    // Get unique dates
    const uniqueDates = new Set<string>();
    for (const activity of activities) {
      const dateStr = activity.createdAt.toISOString().split('T')[0];
      uniqueDates.add(dateStr);
    }

    if (uniqueDates.size === 0) return 0;

    // Sort dates in descending order
    const sortedDates = Array.from(uniqueDates).sort().reverse();

    // Check consecutive days starting from today
    let streak = 0;
    let expectedDate = new Date();
    expectedDate.setHours(0, 0, 0, 0);

    for (const dateStr of sortedDates) {
      const activityDate = new Date(dateStr);
      activityDate.setHours(0, 0, 0, 0);
      const expectedDateStr = expectedDate.toISOString().split('T')[0];

      if (dateStr === expectedDateStr) {
        streak++;
        expectedDate.setDate(expectedDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }

  async getRecentActivities(limit: number): Promise<ActivityLog[]> {
    const activities = await db.select().from(activityLog).orderBy(desc(activityLog.createdAt)).limit(limit);
    return activities;
  }

  async getStudyGoalPercentage(): Promise<number> {
    // Get activities from the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const activities = await db
      .select({ createdAt: activityLog.createdAt })
      .from(activityLog)
      .where(() => sql`${activityLog.createdAt} >= ${sevenDaysAgo}`);

    if (activities.length === 0) return 0;

    // Get unique dates
    const uniqueDates = new Set<string>();
    for (const activity of activities) {
      const dateStr = activity.createdAt.toISOString().split('T')[0];
      uniqueDates.add(dateStr);
    }

    return Math.round((uniqueDates.size / 7) * 100);
  }

  async getQuizAccuracy(): Promise<number> {
    const submissions = await db.select().from(quizSubmissions);
    
    if (submissions.length === 0) return 0;

    const totalScore = submissions.reduce((sum, sub) => sum + (sub.score / sub.totalQuestions) * 100, 0);
    return Math.round(totalScore / submissions.length);
  }

  async submitQuiz(insertSubmission: InsertQuizSubmission): Promise<QuizSubmission> {
    const [submission] = await db.insert(quizSubmissions).values(insertSubmission).returning();
    return submission;
  }

  async getUserGoal(): Promise<UserGoal | undefined> {
    const goals = await db.select().from(userGoals).limit(1);
    return goals[0];
  }

  async setUserGoal(insertGoal: InsertUserGoal): Promise<UserGoal> {
    const existingGoal = await this.getUserGoal();
    
    if (existingGoal) {
      const [updatedGoal] = await db
        .update(userGoals)
        .set({ daysPerWeek: insertGoal.daysPerWeek, updatedAt: new Date() })
        .where(eq(userGoals.id, existingGoal.id))
        .returning();
      return updatedGoal;
    }
    
    const [newGoal] = await db.insert(userGoals).values(insertGoal).returning();
    return newGoal;
  }
}

export const storage = new DbStorage();
