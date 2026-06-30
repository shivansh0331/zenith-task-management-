# Architecture Document: Antigravity Flow

This document details the architectural layout, state management, component composition, and design patterns of the **Antigravity Flow** Task Management Application. It is written to serve as a technical review reference for full-stack engineering interviews.

---

## 1. Folder Structure

The project implements a modular, scalable folder layout that strictly separates state, presentation, data contracts, and helper methods:

```
├── app/                  # Next.js App Router root
│   ├── globals.css       # Tailwind v4 directives, design variables & global styles
│   ├── layout.tsx        # SEO Meta tags and root layout structure
│   └── page.tsx          # Main Dashboard page (holds UI layout, state wrappers)
├── components/           # Presentation layer
│   ├── ui/               # Lower-level design tokens and reusable UI components
│   │   ├── Badge.tsx     # Color-coded tags (Low/Med/High & Todo/Active/Done)
│   │   ├── Button.tsx    # Styled buttons (Primary, Secondary, Outline, Danger)
│   │   ├── Modal.tsx     # A11y compliant dialog container (Focus trapped)
│   │   └── Toast.tsx     # Global notification pop-ups with action buttons
│   ├── DeleteDialog.tsx  # Task deletion confirmation modal
│   ├── FilterPanel.tsx   # Priority, status, and timeline multi-select filter panel
│   ├── KanbanBoard.tsx   # Drag-and-drop Kanban controller and droppable columns
│   ├── Navbar.tsx        # Sticky top header (Theme toggle, JSON IO, help helper)
│   ├── SearchBar.tsx     # Text search input with hotkey indicator
│   ├── StatsWidget.tsx   # Numerical metrics cards & animated progress bar
│   └── TaskCard.tsx      # Draggable task container (grip handle, overdue logic)
├── hooks/                # Custom React hooks
│   └── useShortcuts.ts   # Global keyboard shortcuts listener
├── store/                # Global state layer
│   └── useTaskStore.ts   # Core Zustand store (Actions, localStorage syncer)
├── types/                # Strict TypeScript contracts
│   └── task.ts           # Interfaces for Task, FilterState, and TaskStats
└── utils/                # Functional utilities
    ├── date.ts           # Date math (Today, Tomorrow, Overdue, formatting)
    ├── filter.ts         # Filter algorithm combining query, priority, and status
    └── sort.ts           # Sort engine (newest, oldest, priority, alphabet)
```

---

## 2. State Management

Global state is managed by **Zustand**, which was selected over React Context for several architectural reasons:
1. **Zero Prop Drilling**: All components query the store directly, eliminating parent-to-child parameter passing.
2. **Granular Rerenders**: Components subscribe to specific sub-states (e.g., `theme` or `tasks`), meaning updates to the task list do not cause Navbar or search inputs to rerender.
3. **Built-in Middleware**: Automatic localStorage syncing using the `persist` middleware.

### Store Partitioning & Actions

The store at [useTaskStore.ts](file:///c:/Users/satha/OneDrive/Desktop/Task%20Management/store/useTaskStore.ts) is designed around a single, cohesive state contract containing:
- **State Fields**: `tasks` array, `filters` state, `sortBy` sorting parameter, `theme` selection, an `undoStack` history array, and a list of active `toasts`.
- **Pure Actions**: CRUD operations (`addTask`, `updateTask`, `deleteTask`), reordering logic (`reorderTasks`), theme updates (`toggleTheme`), and notifications (`addToast`/`removeToast`).

---

## 3. Data Flow

The application implements a strict **unidirectional data flow**:

```mermaid
graph TD
    Store([Zustand Global Store]) -->|1. Subscribe & Read| Dashboard[app/page.tsx]
    Dashboard -->|2. Distribute Sub-states| Components[KanbanBoard / StatsWidget / Filters]
    Components -->|3. User Gesture| Actions[Store Actions: addTask / reorderTasks / deleteTask]
    Actions -->|4. Update State| Store
    Actions -.->|5. Side Effect| LocalStorage[(LocalStorage Sync)]
```

1. **Read**: The dashboard (`app/page.tsx`) and sub-components read tasks, filters, and sort options from the store.
2. **Filter & Sort**: Tasks are filtered and sorted using pure memoized utilities in the page layer.
3. **Dispatch**: Interactive elements (such as drag-and-drop, modals, or deletion confirmation) call actions on the store.
4. **Mutate**: Actions compute the new state, updating the store, which triggers automatic persistence.
5. **Render**: Subscribers are notified of the change and rerender only the modified parts.

---

## 4. LocalStorage & Persistence Strategy

State persistence is configured via Zustand's `persist` middleware.

### Selective Serialization (Partialize)

To ensure high performance and privacy, we use a `partialize` filter:
* **Persisted**: `tasks`, `theme`, `sortBy`, and `filters` (excluding `searchQuery` so search input is empty upon fresh page refresh).
* **Transient**: `undoStack` (so delete-history is not retained across sessions) and `toasts` (so notifications clear upon reload).

### Hydration Guard

To avoid React 19 hydration mismatches (where server-rendered HTML differs from client-side stored localStorage values), the dashboard displays a clean skeletal loading grid during hydration. Once the client hydrates, it sets a `mounted` flag to transition to the actual board. Toggles for light/dark themes are applied directly on the `document.documentElement` during the store's hydration callback (`onRehydrateStorage`) to prevent dark-mode flash.

---

## 5. Performance Optimizations

1. **Memoized Derivations (`useMemo`)**:
   Filtering and sorting tasks are expensive, $O(N \log N)$ operations. They are encapsulated inside `useMemo` hooks inside [page.tsx](file:///c:/Users/satha/OneDrive/Desktop/Task%20Management/app/page.tsx), dependent only on changes to `tasks`, `filters`, and `sortBy`.
2. **Pointer Distance Constraints**:
   In `@dnd-kit`, the PointerSensor is configured with an activation constraint of `distance: 8`. This ensures that light mouse clicks or finger taps on Edit and Delete buttons are not registered as drag starts, preventing click-gesture hijacking.
3. **Draggable Grip Handles**:
   Drag triggers are restricted to the grip icon on desktop. This prevents drag-gestures from interfering with interactive forms, links, or text selection within the card.
4. **Lazy Modal Portalling**:
   All dialogs are portalled to `document.body` and mounted inside `AnimatePresence` only when open, keeping the DOM tree lightweight.

---

## 6. Accessibility (A11y) & Keyboard Navigation

We prioritize inclusive user experiences:
- **Focus Trapping**: Implemented in [Modal.tsx](file:///c:/Users/satha/OneDrive/Desktop/Task%20Management/components/ui/Modal.tsx). Once open, keyboard focus is locked inside the dialog. Pressing `Tab` or `Shift + Tab` wraps focus around the interactive form elements, avoiding page-level background tabbing.
- **Escape Key Listeners**: Modals register global key listeners to dismiss themselves when `Escape` is pressed.
- **Aria Attributes**: Proper roles (`role="dialog"`, `role="button"`), state attributes (`aria-modal`, `aria-invalid`), and label mappings (`aria-labelledby`) are present.
- **Keyboard Shortcuts**: Globally responsive `Alt + [Key]` mappings enable creating, searching, and managing tasks entirely mouse-free.
