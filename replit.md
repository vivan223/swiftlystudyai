# StudyAI - AI-Powered Study Assistant

## Overview

StudyAI is an AI-powered educational web application that provides students with intelligent study tools. The platform offers features including an AI chat assistant, quiz generation, flashcard creation, and text summarization to enhance learning experiences. Built as a full-stack TypeScript application, it leverages OpenAI's API to power interactive study features while maintaining a clean, modern user interface inspired by Notion and Quizlet.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR (Hot Module Replacement)
- Wouter for client-side routing (lightweight alternative to React Router)
- Path aliases configured (`@/` for client/src, `@shared/` for shared code) for clean imports

**UI Component System**
- Shadcn/ui component library (New York style) with Radix UI primitives
- Tailwind CSS for styling with custom design tokens
- Design system based on Material Design principles with Notion/Quizlet inspiration
- Typography: Inter (UI/headings) and Source Sans Pro (body text) via Google Fonts CDN
- Theme system supporting light/dark modes via React Context

**State Management**
- TanStack Query (React Query) for server state management and caching
- Custom query client with configured defaults (no refetch on window focus, infinite stale time)
- Local React state for UI-specific interactions

**Key Design Decisions**
- Component-based architecture with reusable UI primitives from Radix UI
- Consistent spacing system using Tailwind's spacing scale (2, 4, 6, 8, 12, 16, 20, 24)
- Responsive grid layouts (mobile-first approach)
- Accessibility-first with ARIA labels and semantic HTML

### Backend Architecture

**Server Framework**
- Express.js on Node.js with TypeScript
- ES Modules (type: "module" in package.json)
- Separate entry points for development (`index-dev.ts`) and production (`index-prod.ts`)
- Custom logging middleware for API request tracking

**Development vs Production Setup**
- **Development**: Vite middleware integration for HMR and client-side routing fallback
- **Production**: Static file serving from pre-built `dist/public` directory
- Build process: Vite for client, esbuild for server bundle

**API Architecture**
- RESTful API endpoints under `/api` prefix
- Route organization in `server/routes.ts`
- Server-Sent Events (SSE) for streaming AI chat responses
- JSON request/response format with error handling

**Core API Endpoints**
- `/api/chat` - AI chat assistant with streaming responses
- `/api/chat/history` - Retrieve chat message history
- `/api/quiz/generate` - Generate quizzes from topics
- `/api/flashcards/generate` - Create flashcard decks
- `/api/summarize` - Text summarization
- `/api/stats` - User statistics dashboard

**Data Access Layer**
- Storage abstraction layer (`server/storage.ts`) defining `IStorage` interface
- Separation of concerns: routes handle HTTP, storage handles data persistence
- Type-safe operations using shared schema types

### Data Storage

**ORM & Database**
- Drizzle ORM for type-safe database operations
- PostgreSQL as the database (configured via Neon serverless driver)
- Schema-first approach with Drizzle migrations in `migrations/` directory
- Zod schema validation derived from Drizzle schemas

**Database Schema Design**
- **chat_messages**: Stores AI chat conversations (role, content, timestamp)
- **quizzes**: Quiz metadata (topic, creation timestamp)
- **quiz_questions**: Individual quiz questions with multiple-choice options
- **flashcard_decks**: Flashcard deck metadata
- **flashcards**: Individual flashcards (front/back content)
- **summaries**: Text summarization history

**Key Decisions**
- UUID primary keys generated via `gen_random_uuid()`
- Foreign key relationships (e.g., quiz_questions → quizzes via quizId)
- Timestamps for audit trails and chronological ordering
- Array types for quiz options storage

### External Dependencies

**AI/ML Services**
- **OpenAI API**: Core AI functionality for chat, quiz generation, flashcard creation, and summarization
- API key configured via `OPENAI_API_KEY` environment variable
- Streaming responses for real-time chat interactions

**Database Services**
- **Neon Serverless PostgreSQL**: Cloud-hosted PostgreSQL database
- Connection via `DATABASE_URL` environment variable
- Serverless driver for edge compatibility

**UI Component Libraries**
- **Radix UI**: 25+ headless UI primitives for accessibility and customization
- **Shadcn/ui**: Pre-styled component system built on Radix UI
- **Lucide React**: Icon library for consistent iconography
- **Tailwind CSS**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant styling
- **cmdk**: Command palette component

**Development Tools**
- **Vite Plugins**: Runtime error modal, cartographer, dev banner (Replit-specific)
- **TypeScript**: Full type safety across client, server, and shared code
- **Drizzle Kit**: Database migration tooling
- **PostCSS**: CSS processing with Tailwind and Autoprefixer

**Session Management**
- **connect-pg-simple**: PostgreSQL session store for Express (configured but not actively used in shown routes)
- Potential for future authentication/authorization implementation

**State & Data Fetching**
- **TanStack Query**: Server state synchronization and caching
- **React Hook Form**: Form state management (via @hookform/resolvers)
- **Zod**: Runtime schema validation

**Build & Runtime**
- **esbuild**: Fast server bundling for production
- **tsx**: TypeScript execution for development
- **Vite**: Client bundling and dev server