# AI-Powered Study Website - Design Guidelines

## Design Approach
**Reference-Based with System Foundation**: Drawing primary inspiration from **Notion** (clean productivity interface) and **Quizlet** (focused study tools), combined with Material Design principles for information-dense components.

## Typography Hierarchy

**Font Selection**: Google Fonts via CDN
- Primary: Inter (headings, UI elements) - weights 400, 500, 600, 700
- Secondary: Source Sans Pro (body text, reading content) - weights 400, 600

**Scale**:
- Hero Headline: text-5xl md:text-6xl font-bold
- Section Headers: text-3xl md:text-4xl font-semibold
- Subsection Headers: text-xl md:text-2xl font-semibold
- Card Titles: text-lg font-semibold
- Body Text: text-base
- Small Text/Labels: text-sm
- Micro Text: text-xs

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16, 20, 24** (e.g., p-4, m-8, gap-6)

**Container Strategy**:
- Page containers: max-w-7xl mx-auto px-6
- Content cards: max-w-4xl for optimal readability
- Dashboard sections: full-width with inner max-w-7xl
- Reading content: max-w-3xl (prose width)

**Grid System**:
- Dashboard widgets: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Feature showcase: grid-cols-1 md:grid-cols-2
- Study tools grid: grid-cols-1 lg:grid-cols-2 xl:grid-cols-3

## Component Library

### Navigation
- Top navbar: sticky with blur backdrop, h-16
- Logo left, navigation center, user profile/CTA right
- Mobile: hamburger menu with slide-out drawer
- Include "Dashboard", "Study Tools", "My Progress" links

### Hero Section (Landing Page)
- Height: min-h-[600px] md:min-h-[700px]
- Layout: Split 50/50 - Left: headline + description + CTA buttons, Right: Hero illustration/mockup
- Headline: "AI-Powered Study Assistant" with subheading explaining personalized learning
- Two CTAs: Primary "Start Learning Free" + Secondary "See How It Works"
- Background: Subtle gradient overlay with geometric pattern

### Dashboard Layout (Main App)
- Sidebar navigation: w-64 with collapsible mobile drawer
- Main content area: flex-1 with py-8 px-6
- Widget cards: rounded-xl shadow-sm with p-6
- Quick stats row at top: 4-column grid showing study time, quizzes completed, flashcards reviewed, streak

### Study Tools Cards
Each tool (Quiz Generator, Flashcard Creator, AI Chat, Summarizer) gets a card:
- Card structure: rounded-lg shadow hover:shadow-md transition
- Padding: p-6
- Icon at top (Heroicons CDN - use AcademicCapIcon, LightBulbIcon, ChatBubbleLeftRightIcon, DocumentTextIcon)
- Title: text-xl font-semibold mb-2
- Description: text-sm mb-4
- Action button at bottom

### AI Chat Interface
- Full-height layout: min-h-[calc(100vh-4rem)]
- Message container: max-w-4xl mx-auto with scrollable area
- Message bubbles: User messages align right with max-w-md, AI messages align left with max-w-lg
- Input area: sticky bottom with rounded-full input field and send button
- Typing indicator with animated dots

### Quiz Interface
- Question card: Large centered card (max-w-2xl) with shadow-lg
- Progress bar at top showing question count
- Multiple choice: Grid of answer buttons (grid-cols-1 gap-3)
- Timer display in top-right corner
- Navigation: Previous/Next buttons at bottom

### Flashcard Component
- Card dimensions: aspect-[3/2] with 3D flip animation
- Front/back clearly distinguished
- Swipe navigation with progress dots
- Deck selector dropdown at top

### Study Session Tracker
- Circular progress ring showing elapsed time
- Break reminders with gentle notification
- Session stats in grid below: Focus time, Breaks taken, Tasks completed
- Pomodoro-style controls: Start/Pause/Reset buttons

## Page Layouts

### Landing Page Structure
1. Hero (with split layout described above)
2. Features Grid (3 columns): AI Assistant, Quiz Generation, Smart Flashcards
3. How It Works (3-step process with numbers and illustrations)
4. Study Tools Showcase (2-column alternating layout)
5. Social Proof (testimonial cards in 2-column grid)
6. Final CTA (centered with background accent)
7. Footer (3-column: Product links, Resources, Company)

### Dashboard Page
- Welcome banner with user name and motivational quote
- Stats overview (4-card grid)
- Recent activity timeline
- Quick access tools (3-card grid)
- Study streak calendar

### Study Tools Pages
Consistent layout:
- Page header with tool name and description
- Tool-specific interface (full-width or centered based on tool)
- Sidebar with settings/options (for applicable tools)
- History/saved items section at bottom

## Images

**Hero Image**: Yes - Use a vibrant, modern illustration or 3D mockup showing a student using the AI study assistant on a laptop/tablet. Position on the right side of the hero split layout. Style: Clean, friendly, tech-forward aesthetic.

**Feature Section Images**: Include supporting illustrations for each major feature - abstract representations of AI brain for assistant, card deck for flashcards, question marks/lightbulb for quizzes. These should be decorative accents, not dominant.

**Dashboard**: No large images. Focus on data visualization, icons, and clean UI components.

## Accessibility & Interactions

- Focus states: ring-2 ring-offset-2 on all interactive elements
- Button states: Clear hover (scale-105) and active (scale-95) transforms
- High contrast text throughout
- ARIA labels on all interactive components
- Keyboard navigation support for all tools

## Animation Philosophy
Minimal, purposeful animations only:
- Card hover: subtle lift (shadow change + transform)
- Page transitions: smooth fade
- Flashcard flip: 3D transform
- Message appearance: slide-in from appropriate direction
- Loading states: subtle pulse or skeleton screens

**No** scroll-triggered animations, parallax effects, or gratuitous motion.