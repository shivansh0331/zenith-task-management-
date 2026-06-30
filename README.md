# Zenith Flow - Premium Task Management Workspace

**Zenith Flow** is a production-ready, highly secure, and visually stunning Task Management and Kanban Dashboard. Built with **Next.js 16 (App Router)**, **TypeScript (Strict Mode)**, **Zustand**, and **Tailwind CSS v4**, the application is backed by a cloud **PostgreSQL database (via Prisma)** and features a custom, lightweight session authentication mechanism.

Live Deployment: **[zenith-task-management.vercel.app](https://zenith-task-management.vercel.app/)**

---

## 🚀 Key Features

### 1. Secure Custom Authentication
- **Session Protection**: Custom cookie-based authentication using secure, HTTP-only session tokens.
- **Data Scoping**: Every task database query, update, deletion, and batch reorder is strictly scoped and verified by the authenticated user's ID.
- **Native Cryptography**: Secure password hashing using PBKDF2 with HMAC-SHA512 and random salts, along with session payload encryption using AES-256-CBC.

### 2. Interactive Kanban Workspace
- **Drag-and-Drop Column Sorting**: Seamlessly move tasks between columns (*Todo*, *In Progress*, *Completed*) or reorder cards vertically within columns, powered by `@dnd-kit/core` and `@dnd-kit/sortable`.
- **One-Click Quick Actions**: Direct action buttons on cards allow users to easily transition status (e.g. *Start Task*, *Complete Task*, or *Reopen*) with single-click ease, perfect for mobile-accessibility.
- **Responsive Mobile Layout**: Mobile-responsive tabbed columns allowing clean touch-navigation.

### 3. Smart Analytics & Filter Panel
- **Real-Time Calculations**: Track Total Tasks, Active Progress, Completion Rate percentage, and Overdue vs. Upcoming metrics.
- **Advanced Querying**: Concurrently filter tasks by Title Search, multiple Priority levels (Low, Medium, High), Statuses, and Due Date ranges (Today, This Week, Overdue, etc.).
- **Sorting Engine**: Sort dynamically by newest created, oldest created, priority weight, and alphabetical order.

### 4. Enterprise Extras
- **JSON Portability**: Import/Export complete workspaces to JSON files with strict validation schemas.
- **Toast Queue**: Built-in notifications featuring success/error alerts and **Undo Delete** actions.
- **Keyboard Mappings**: Global shortcut listeners (e.g., `Alt + N` for new task, `Alt + S` to search, `Alt + T` for dark mode).

---

## 🛠️ Tech Stack & Architecture

- **Frontend Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (Strict Type Safety)
- **State Management**: Zustand (with local persistence for theme and sort settings)
- **Database ORM**: Prisma v7.8.0
- **Database Engine**: Aiven PostgreSQL (Cloud Managed)
- **Transitions/Animations**: Framer Motion (for modal fades and card transitions)
- **Icons**: Lucide React

---

## 📁 System Folder Structure

```
├── app/                  # Next.js App Router Root
│   ├── api/              # Scoped Backend Endpoints
│   │   ├── auth/         # Session Sign-up, Login, Logout, and Identity endpoints
│   │   └── tasks/        # Scoped Task CRUD and Batch Reordering APIs
│   ├── globals.css       # Tailwind v4 directives and CSS-first variables
│   ├── layout.tsx        # SEO Meta tags and root layout structure
│   └── page.tsx          # Protected Home dashboard route (client-side page guard)
├── components/           # Presentation Layer
│   ├── ui/               # Reusable atomic primitive design tokens (Badge, Button, Toast, Modal)
│   ├── AuthPage.tsx      # Dark glassmorphic user authentication forms (sign in/up toggles)
│   ├── KanbanBoard.tsx   # Sortable container layout wrapping active columns
│   ├── Navbar.tsx        # Sticky top navigation with user credentials and action buttons
│   ├── TaskCard.tsx      # Draggable task container with quick status buttons
│   └── StatsWidget.tsx   # Analytical metrics grid with progress bars
├── lib/                  # Library Initializations
│   ├── auth.ts           # Secure native crypto session encryption & PBKDF2 hashing
│   └── prisma.ts         # PrismaClient setup configured for PgBouncer & TLS certificate bypass
├── prisma/               # Database Configuration
│   ├── schema.prisma     # Scoped relation database schemas (User-to-Tasks relation)
│   └── config.ts         # Prisma environment config parameters
├── types/                # Strict TypeScript Type Contracts
└── utils/                # Memoized Date, Sort, and Filtering Algorithms
```

---

## 🔑 Database Schema

```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String
  password  String   // Salted PBKDF2 Hash
  tasks     Task[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Task {
  id          String   @id @default(uuid())
  title       String
  description String   @db.Text
  priority    String   // 'Low' | 'Medium' | 'High'
  status      String   // 'Todo' | 'In Progress' | 'Completed'
  dueDate     String   // Format: YYYY-MM-DD
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  order       Int
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

---

## 🔒 Security & Performance Features

1. **Authentication Boundary**: API route protection extracts the HTTP-only secure cookie and verifies the user ID via AES-256-CBC deciphering before serving or modifying any task rows.
2. **TLS Self-Signed Bypassing**: Configured Node-Postgres connection pool with `rejectUnauthorized: false` to allow encrypted TLS handshakes with Aiven's self-signed server certificates without compromising server safety.
3. **Optimistic UI Updates**: All drag-and-drop movements update state instantly on the frontend, with transaction payloads saved asynchronously to keep column transitions feeling instantaneous.
4. **Hydration Guards**: Avoids Next.js SSR hydration mismatches by serving a skeletal pulse loader while verifying user sessions.

---

## ⚙️ Local Development Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root folder:
```env
# Cloud Database URL (Aiven PostgreSQL or equivalent)
DATABASE_URL="postgres://avnadmin:password@host-name.aivencloud.com:port/defaultdb?sslmode=require&sslaccept=accept_invalid_certs"

# JWT/Session encryption secret
SESSION_SECRET="your-session-secret-key-at-least-32-chars-long"
```

### 3. Initialize Database
```bash
npx prisma db push
```

### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application locally.
