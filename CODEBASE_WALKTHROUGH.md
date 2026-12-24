# Library Management System — Codebase Walkthrough

## 1. What the application does

The application provides a catalog and library workflows for students and librarians. Students can view their dashboard, current loans and fines. Librarians can manage records and use issue, return and reporting screens.

## 2. Technology map

| Technology | Where to look | What it does here |
| --- | --- | --- |
| React 18 | src/main.tsx, src/App.tsx, src/pages/ and src/components/ | Renders the interface and updates it when state or context changes. |
| TypeScript | .ts and .tsx files, tsconfig.app.json | Describes props, records and function inputs. Some data is still typed as any. |
| Vite | vite.config.ts, index.html, package.json | Runs the development server and builds the browser bundle. The @ alias points to src. |
| React Router DOM | src/App.tsx, src/pages/Books.tsx, src/pages/BookDetail.tsx | Maps URLs to pages and passes the book ID through the route. |
| Tailwind CSS | src/index.css, tailwind.config.ts, component className values | Supplies utility classes and theme colors. The config maps names such as primary to CSS variables. |
| shadcn/ui | src/components/ui/ | Provides reusable cards, buttons, tabs, forms and tables. Many primitives use Radix UI. |
| Supabase | src/integrations/supabase/client.ts, src/api/, page and component files | Connects the browser application to PostgreSQL-backed data and session features. |
| TanStack Query | src/App.tsx, package.json | A QueryClientProvider is configured. The main screens currently use useState, useEffect and direct Supabase calls rather than useQuery or useMutation. |
| Recharts | src/components/ui/chart.tsx, package.json | A shared chart wrapper imports Recharts. The Reports page currently displays cards and tables. |
| Lucide React | Page and component imports | Supplies icons such as BookOpen and Search. |
| Vercel | vercel.json | Rewrites application paths to index.html for client-side routing. |

## 3. From opening the app to rendering a page

1. index.html provides the root element. src/main.tsx mounts App and imports the global stylesheet.
2. src/App.tsx wraps routes in shared providers and maps paths to page components. AuthContext supplies shared session and role information to the interface.
3. src/pages/Index.tsx displays the landing page. The sign-in page is src/pages/Auth.tsx.
4. The dashboard page reads the role through useAuth and selects StudentDashboard or LibrarianDashboard.
5. MainLayout supplies the shared navigation and content area. Page components compose the UI elements from src/components/ui/.

## 4. Catalog and book details

1. Books.tsx runs a useEffect on mount and requests BOOK rows with related AUTHOR information.
2. The response updates books state. React renders a card for each book.
3. Typing in the search input updates searchTerm and starts a search effect. Cleanup marks the previous request as no longer current so its result is ignored.
4. Details navigates to /books/:id. BookDetail.tsx reads the ID with useParams and fetches the book and its issue history.
5. src/api/books.ts contains reusable book operations. The catalog currently calls Supabase directly as well, so both paths exist.

## 5. Issue and return workflow

1. Issues.tsx composes the ActiveIssues, IssueBookForm and ReturnBookForm tabs.
2. IssueBookForm loads students and books with available copies. On submit it checks the selected records, inserts an ISSUE row with a due date 14 days ahead, then updates BOOK availability.
3. ReturnBookForm loads active issues. On submit it records the return date, increments available copies and creates a FINE row if overdue.
4. The return form currently calculates a fine at ₹5 per day using elapsed time rounded up. The same function supplies the preview.
5. Both forms show toast feedback and reload their selection lists after success.

These writes are separate requests. A failure partway through can leave partial updates. A future improvement would be to group the related changes in a database transaction and test concurrent submissions.

## 6. Dashboards and reusable editing

StudentDashboard.tsx loads active ISSUE rows for the current student, derives overdue counts and loads associated fines. It renders summary cards and tabs.

LibrarianDashboard.tsx loads summary counts and record lists. It supplies column definitions, data and add/update/delete callbacks to TableEditor.tsx. The editor owns its form and dialog state and calls the supplied callbacks when a record is submitted. The dashboard handles the corresponding data operations and refreshes its data.

## 7. Fines and reports

Fines.tsx loads fine records with related issue and book information. Mark Paid updates local state immediately, then sends the update to Supabase. If it fails, the page reloads the data and displays a toast.

Reports.tsx groups issue rows by book to rank popular books, groups students by department, and calculates overdue and unpaid-fine totals. The page renders the results in cards and a table.

## 8. Data relationships

BOOK references AUTHOR. ISSUE connects a book, student and librarian and stores issue, due and return dates. FINE references an issue. STUDENT can reference DEPARTMENT. The Supabase select expressions in the pages request related records alongside the primary rows.

The integration folder contains the shared client and generated database types. The api folder contains helpers for books, authors, departments, students, librarians, issues and fines. Some pages call the client directly.

## 9. React concepts to explain

- State holds values such as search text, selected records and loading flags. Updating state schedules a render.
- Effects load data when a component mounts or when dependencies change. Cleanup can prevent an old response from updating the current view.
- Props connect the dashboard to TableEditor. Context shares information across the route tree.
- Derived values include overdue counts and unpaid totals. Lists use record IDs as React keys where available.
- Loading, empty and error handling vary by screen. Some failures are only logged to the console.

## 10. Development and verification

From the project directory, install dependencies with npm install and run npm run dev. Use npm run build for a production bundle and npm run lint for ESLint. The Vite build does not by itself run a full TypeScript type check.

The user reported successful live tests with existing Student and Librarian accounts. The earlier local production build passed. Automated component and integration tests would be useful additions.

## 11. Interview walkthrough

Start at main.tsx and App.tsx to explain mounting and routing. Follow Books.tsx into BookDetail.tsx to show state, effects and route parameters. Then show IssueBookForm.tsx and ReturnBookForm.tsx to explain the related database updates. Finish with LibrarianDashboard.tsx and TableEditor.tsx to demonstrate reusable components.

Mention TypeScript, Tailwind, shadcn/ui, TanStack Query and Recharts with their actual usage described above. Be clear about which libraries are configured and which are actively used by the main screens.
