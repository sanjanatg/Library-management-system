# Frontend interview — project file map

## Start here

The app is a React 18 single-page application written in TypeScript. Vite runs and builds it. React Router maps URLs to pages. Tailwind and local shadcn/ui components provide the interface. Supabase supplies the data used by the screens.

Follow a screen in this order: route → page → child component → state/effect → data request → state update → rendered UI.

## Entry points and configuration

| File | What to explain |
| --- | --- |
| index.html | Contains the root element and entry script for the browser. |
| src/main.tsx | Mounts App with createRoot and imports global CSS. |
| src/App.tsx | Defines routes, shared providers, notifications and the QueryClientProvider. |
| package.json | Lists dependencies and scripts such as dev, build and lint. |
| package-lock.json, bun.lockb | Dependency lockfiles for npm and Bun respectively. |
| vite.config.ts | Configures the React plugin, development server and @ alias for src. |
| tsconfig.json | References the app and Node TypeScript configurations. |
| tsconfig.app.json | Controls TypeScript checking for src and JSX compilation settings. Strict mode is currently off. |
| tsconfig.node.json | TypeScript configuration for tooling files. |
| tailwind.config.ts | Maps theme names to CSS variables and configures utility scanning. |
| src/index.css | Defines global theme variables and Tailwind layers. |
| src/App.css | Additional stylesheet in the source tree. Check imports before assuming a style is active. |
| postcss.config.js | Configures CSS processing with Tailwind and Autoprefixer. |
| components.json | Configures shadcn/ui generation paths and styling. |
| eslint.config.js | Configures lint checks. |
| vercel.json | Rewrites application URLs to index.html for client-side routing. |
| src/vite-env.d.ts | Supplies Vite TypeScript declarations. |

## Pages

| File | What happens and what it connects to |
| --- | --- |
| src/pages/Index.tsx | Landing screen with introductory cards and navigation to /auth. |
| src/pages/Auth.tsx | Renders the sign-in and signup forms, tracks input state and calls context actions. Uses department options and student-ID helpers. |
| src/pages/Dashboard.tsx | Reads the role from context and selects StudentDashboard or LibrarianDashboard inside MainLayout. |
| src/pages/Books.tsx | Loads the catalog, manages search and loading state, renders cards and navigates to /books/:id. Calls Supabase directly. |
| src/pages/BookDetail.tsx | Reads the URL ID with useParams and loads book details and issue history. |
| src/pages/Issues.tsx | Composes tabs for active issues, issuing and returning books. |
| src/pages/Fines.tsx | Loads fine history, derives the unpaid total and updates payment status with feedback. |
| src/pages/Reports.tsx | Groups records into popular books, department counts and overdue statistics. Renders cards and tables. |
| src/pages/Profile.tsx | Loads the current profile and displays role-dependent details. |
| src/pages/NotFound.tsx | Displays the fallback page for unmatched URLs. |

## Shared components and feature components

| File | What to explain |
| --- | --- |
| src/components/MainLayout.tsx | Shared navigation, desktop sidebar, mobile sheet and content area. |
| src/components/NavLink.tsx | Wraps React Router's NavLink with reusable active-class handling. |
| src/components/ProtectedRoute.tsx | Wraps routed screens and controls which screen is displayed based on shared application state. |
| src/components/TableEditor.tsx | Generic editable table UI. Receives columns, rows and callbacks; manages dialog, form, search and submission state. |
| src/components/dashboard/StudentDashboard.tsx | Loads current loans and associated fines, derives counts and renders cards and tabs. |
| src/components/dashboard/LibrarianDashboard.tsx | Loads summary counts and lists, defines columns and passes add/update/delete callbacks to TableEditor. |
| src/components/issues/ActiveIssues.tsx | Loads unreturned issue records and renders a table with status badges. |
| src/components/issues/IssueBookForm.tsx | Loads selectable students and available books, tracks selections, creates an issue and updates available copies. |
| src/components/issues/ReturnBookForm.tsx | Loads active issues, previews the fine, updates return and inventory records and creates a fine when applicable. |

## UI library

The files under src/components/ui/ are reusable local components. Pages import the pieces they need. Common groups include

- button.tsx, input.tsx, label.tsx, textarea.tsx, checkbox.tsx, radio-group.tsx, switch.tsx, select.tsx and form.tsx for input and interaction.
- card.tsx, table.tsx, badge.tsx, separator.tsx, avatar.tsx and skeleton.tsx for presentation.
- dialog.tsx, alert-dialog.tsx, sheet.tsx, drawer.tsx, popover.tsx, tooltip.tsx and dropdown-menu.tsx for overlays.
- tabs.tsx, accordion.tsx, collapsible.tsx, breadcrumb.tsx, navigation-menu.tsx and pagination.tsx for navigation and organization.
- toast.tsx, toaster.tsx, sonner.tsx and use-toast.ts for notifications and related helpers.
- chart.tsx wraps Recharts primitives. The current Reports page renders cards and tables.
- Other primitives include aspect-ratio, carousel, command, context-menu, calendar, hover-card, input-otp, menubar, progress, resizable, scroll-area, sidebar, slider and toggle components. Their presence does not mean every one is used by a page.

## Data, hooks and utilities

| File | What to explain |
| --- | --- |
| src/integrations/supabase/client.ts | Creates the shared Supabase client used by data-fetching components and helpers. |
| src/integrations/supabase/types.ts | Generated database type definitions. |
| src/contexts/AuthContext.tsx | Provides shared user, role and action values to UI components through useAuth. |
| src/api/books.ts | Reusable book data operations and a change subscription helper. |
| src/api/authors.ts | Author data operations and subscription helper. |
| src/api/departments.ts | Department data operations and subscription helper. |
| src/api/students.ts | Student data operations, lookup and subscription helper. |
| src/api/librarians.ts | Librarian data operations and subscription helper. |
| src/api/issues.ts | Issue data operations and subscription helper. |
| src/api/fines.ts | Fine data operations and subscription helper. |
| src/hooks/useRealtime.ts | Optional hook for subscribing to table changes and removing the subscription on cleanup. |
| src/hooks/use-toast.ts | Manages toast state and exposes notification helpers. |
| src/hooks/use-mobile.tsx | Reports whether the viewport matches the mobile breakpoint. |
| src/lib/utils.ts | Combines conditional classes with clsx and resolves Tailwind class conflicts with tailwind-merge. |
| src/constants/departments.ts | Defines department names, codes and their TypeScript types. |
| src/utils/studentId.ts | Normalizes and validates the format of student IDs for forms. |
| supabase/config.toml | Supabase project tooling configuration. |

Several screens call the Supabase client directly even though src/api/ contains reusable helpers. TanStack Query is configured in App.tsx, but the main screens use useState and useEffect for fetching. Avoid claiming that query invalidation is already implemented.

## Walk through three examples

### Catalog search

App routes to Books. Books stores searchTerm in state. A change triggers a search effect, which requests matching books. The effect ignores results from superseded requests. Updating search results causes React to render the matching cards. Details navigates to BookDetail with the book ID.

### Editing a record

LibrarianDashboard supplies columns and callbacks to TableEditor. The editor opens a dialog and initializes formData. Input changes update state. On submit the editor invokes the appropriate callback. The dashboard performs the data operation and refreshes its lists.

### Returning a book

Issues renders ReturnBookForm. The form loads active issues, previews a calculated fine, then updates the issue and available copies. An overdue return also creates a fine. Toast feedback reports the outcome. The operations currently use separate requests.

## Concepts to mention aloud

- Props pass data and callbacks from parent to child.
- State holds input values, records and loading flags.
- Effects synchronize the component with external data and clean up when needed.
- Context shares values across the route tree.
- Stable record IDs help React reconcile list items.
- Tailwind responsive prefixes such as md and lg change layouts at breakpoints.
- shadcn/ui components are editable local source built around reusable primitives.

## Interview accuracy

React, TypeScript, Vite, React Router, Tailwind, shadcn/ui, Lucide and Supabase are visible in the application flows. TanStack Query has a provider configured and Recharts has a shared wrapper. Present query caching and chart integration as opportunities for further adoption where the current screens do not use them.

The production build passed locally. Live role workflows were reported tested by the project owner. Automated component tests and more consistent error states are useful future improvements.
