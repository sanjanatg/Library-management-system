# Interview practice answers

These answers cover the 30 questions in the message and the 50 in the attachment. Project observations come from the local repository. Proposed changes are labeled as such. Adapt personal examples to events you can verify.

Security-specific questions are marked for separate preparation. This guide covers the application, UI, data workflow and development topics.

## Part A — 30 targeted questions

### Auth, roles and signup

1. **Student signup with college email and USN versus Gmail** — Security-specific signup behavior is outside this guide.
2. **Why a React-only domain check is insufficient** — Security-specific question, outside this guide.
3. **How roles are distinguished after sign-in** — The UI reads the role through useAuth in AuthContext. Dashboard.tsx chooses StudentDashboard or LibrarianDashboard from that value.
4. **Preventing role selection through DevTools** — Security-specific question, outside this guide.
5. **Session restoration after refresh** — Security-specific question, outside this guide.

### Routing and shared layout

6. **Unauthenticated or wrong-role route access** — Security-specific route enforcement is outside this guide. App.tsx wraps application pages in ProtectedRoute and specifies a librarian role for issues and reports.
7. **Waiting for authLoading** — For the interface, show a pending state while initialization completes so the page does not briefly jump between screens. Security-specific guard implementation is outside this guide.
8. **Refreshing /dashboard on Vercel** — A direct request needs the app entry document. vercel.json rewrites paths to index.html, after which React Router resolves the route.
9. **Returning to a previous page** — A proposed UX improvement is to remember the intended internal route in navigation state and use it after sign-in, with a dashboard fallback. The current guide does not establish that this is implemented.
10. **Shared layout versus dashboards** — MainLayout.tsx owns the shared sidebar and mobile navigation. Dashboard.tsx selects the role-specific component, which owns its content.

### Data fetching and TanStack Query

11. **Why separate context and server data?** — Context shares application-wide UI state. A query cache can manage fetched records, freshness and refetching. In this repo the provider is configured, but the main screens use local state and direct Supabase requests.
12. **Query keys** — These are a proposed design, since the main screens do not use useQuery. Use distinct keys such as ['books', filters], ['students', filters], ['issues', filters] and ['fines', filters]. Include every input that changes the result.
13. **Invalidation after issue or return** — Currently the forms reload their own lists. With a query cache, invalidate affected books, issues and dashboard aggregates, plus fines after an overdue return. Cached views update when the corresponding queries refetch.
14. **Loading, fetching, errors and empty lists** — In TanStack Query v5, isPending indicates no completed data state yet, isLoading combines pending and fetching, and isFetching also includes background requests. isError signals failure. An empty array after success is an empty result. Keep existing data visible during background refresh where appropriate.
15. **Two librarians issue the last copy** — The current form checks availability and performs separate writes, so simultaneous submissions can race. A proposed improvement is one atomic database operation that reserves a copy and creates the issue together, with a clear unavailable message for the losing request.

### Database relationships and business rules

16. **Schema** — BOOK references AUTHOR. ISSUE links BOOK, STUDENT and LIBRARIAN through their IDs and stores dates. FINE references ISSUE. STUDENT also links to DEPARTMENT.
17. **Why RLS is needed alongside hidden buttons** — Security-specific question, outside this guide.
18. **How RLS identifies a student** — Security-specific question, outside this guide.
19. **Where to calculate fines** — The return form currently calculates a ₹5 daily fine in the browser. For consistent business results across clients, centralize the calculation with the return transaction and store the amount and applicable rate. Define calendar-day and rounding rules explicitly.
20. **Publishable versus service-role keys** — Security-specific question, outside this guide.

### React, TypeScript and UI

21. **Re-rendering** — Updating search or modal state schedules a component render. Parent renders and consumed context changes can also cause renders. React reconciles the result with the existing UI.
22. **Typing data and errors** — Use generated database types for row shapes, typed props for components, and unknown in catch blocks. Narrow with instanceof Error or inspect a known response shape before reading its message.
23. **shadcn/ui** — Components live as source in src/components/ui and can be customized in the project. components.json records generator configuration. Many components use Radix primitives and Tailwind styles.
24. **Controlled forms** — State holds selected values and change handlers update them. IssueBookForm disables submit while loading. For stronger duplicate protection, ensure the write operation itself handles repeated requests.
25. **Recharts data** — Group issues by book ID, map them to objects such as title and count, and pass the array to a chart. Show an empty-state message when no rows exist. The current Reports page uses tables and cards; a shared Recharts wrapper exists.

### Git, testing and performance

26. **AI workflow** — Describe only tools and decisions you actually used. A credible process is to review changes, run builds and exercise workflows with test accounts. The repository has seven commits. Security-policy verification is outside this guide.
27. **Three test flows** — Start with issuing an available book, returning an overdue book with the expected fine, and handling a failed request without losing form input. Use Vitest for logic and Testing Library for observable UI behavior.
28. **50,000 books** — Rendering every card and transferring all rows would become expensive. Add server-side pagination, search and sorting, fetch only needed columns, and consider list virtualization.
29. **Slow or duplicate requests** — For performance debugging, inspect request duration and initiator in the Network panel. Compare repeated requests with component mounts and effect dependencies. Check development Strict Mode behavior before concluding a production duplicate exists.
30. **One weekend improvement** — Prioritize an atomic issue/return workflow with tests because multiple writes can partially succeed or race. Explain the trade-off and how you would verify the resulting records.

## Part B — 50 additional questions

### Sessions and UI

1. **Session persistence and cleared storage** — Security-specific question, outside this guide.
2. **Access and refresh tokens** — Security-specific question, outside this guide.
3. **Dashboard flash after sign-out** — For UI transitions, render a neutral pending view while application state changes, then display the destination. Security-specific session handling is outside this guide.
4. **Duplicate signup errors** — Security-specific error handling is outside this guide.
5. **Auth events across tabs** — Security-specific question, outside this guide.

### Forms and mutations

6. **Copy count validation** — Keep the input as text while editing. On submit, reject an empty value, non-finite numbers, decimals and negatives. Show a field error and enforce the business rule when saving too.
7. **Prefill and cancel** — TableEditor initializes formData from the selected row. Keep edits in local state, close on cancel and initialize from the next selected record when reopened.
8. **Disable versus optimistic update** — Disabling while pending prevents repeated clicks and waits for confirmation. Optimistic updates show the expected result immediately and need rollback or refetch on failure. They can be used together.
9. **Failed mutation and form values** — Clear selections only after success. Preserve inputs on failure and show a retry message. If multiple writes are involved, reconcile partial success before allowing a retry.
10. **Inline error or toast** — Use inline errors for a field the user can correct. Use a toast for request outcomes affecting the whole form, while keeping important persistent errors visible.

### Tables, search and pagination

11. **Combined filters and sorting** — Derive a new array with filter and sort a copy, using state for search, category and sort. Avoid sorting the original response array in place.
12. **Debouncing** — Wait briefly after typing before sending the search request. This reduces requests and avoids displaying stale responses by ignoring superseded results.
13. **Stable keys** — A database ID lets React match each row across filtering and deletion. Index keys can attach component state to the wrong row after reordering.
14. **Dates and INR** — Define whether a due date is a calendar date or an instant. Use a consistent timezone and day-count rule. Format currency with Intl.NumberFormat using INR and a chosen locale.
15. **URL filters** — Use URLSearchParams or React Router search parameters. Initialize controls from validated parameters and update the URL when filters change. Reset the page when the search changes.

### Styling and accessibility

16. **Design tokens** — index.css defines CSS variables and tailwind.config.ts maps utility names to them. Updating a token changes components using that token.
17. **Conflicting utilities** — CSS cascade order determines the winning rule. A class-merging helper can resolve conflicting Tailwind utilities before rendering. Check the component implementation and its cn helper.
18. **Keyboard dialogs** — Use the dialog primitive with a labeled trigger and title. Verify opening with the keyboard, focus containment, Escape closing and focus returning to the trigger.
19. **Wide tables on mobile** — Wrap the table in a horizontal scrolling region, prioritize essential columns and test at narrow widths. Consider a stacked record view when it improves readability.
20. **Icon buttons** — Use a native button with an accessible name such as aria-label='Edit book'. Mark decorative icons as hidden from assistive technology and preserve visible focus.

### TypeScript and data contracts

21. **Generic table** — Define a TableProps<T> with rows of T, typed column definitions and callbacks accepting T or its ID. Constrain the ID field to a key of T. The current TableEditor uses several any types.
22. **Status union** — Define a union of 'issued', 'returned' and 'overdue'. A discriminated union can represent different fields per state. Derive overdue from the due date when it changes with time.
23. **Nullable return date** — Test for null before formatting. Render 'Active' or an equivalent label when no return date exists.
24. **Strict mode** — Strict checking catches problems such as nullable values used as strings and implicit any parameters during development. tsconfig.app.json currently has strict disabled.
25. **Schema alignment** — Regenerate Supabase database types after schema migrations, review the generated diff and run type checks in CI. Prefer generated row types over duplicate hand-written interfaces.

### TanStack Query

26. **staleTime versus gcTime** — staleTime controls how long data is fresh. gcTime controls how long an inactive cached query is retained. The main screens would need to adopt queries to benefit from these settings.
27. **Window focus** — Refetching stale data on focus helps keep views current. Disable it selectively if it disrupts a form or causes unnecessary traffic, and provide another refresh strategy.
28. **Cancellation** — A query function receives a signal. Pass it through to a fetch API that supports cancellation. A superseded request can then be aborted when the query lifecycle calls for it.
29. **Parallel stats** — Start independent promises together and await Promise.all. LibrarianDashboard already uses Promise.all for several counts. Handle each result's error as needed.
30. **Retry behavior** — Retry transient server or connection failures a limited number of times with backoff. Avoid repeating requests that cannot succeed without a user or permission change. Show a useful error state.

### Relational data and business rules

31. **Deleting a book with active loans** — Define the business rule in the data layer and reject deletion while active issues reference it. A soft archive can remove it from the catalog while retaining history.
32. **Zero available copies** — The UI can disable selection, but concurrent requests can still race. Use an atomic conditional update and a nonnegative database constraint as part of the issue transaction.
33. **Storing a fine amount** — Store the amount and applicable rate at calculation time so later rate changes do not alter historical amounts.
34. **Partial payments** — Model payments separately from the fine, record each amount and derive the remaining balance. Keep an auditable history and define rounding and overpayment rules.
35. **Indexes** — Index frequently filtered or joined columns where query plans justify it. Indexes speed lookups but add storage and write overhead. Measure using representative queries.

### Build and performance

36. **Vite environment variables** — Vite substitutes client-facing VITE_ values during the build. Restart the development server after changes and rebuild deployed assets to use new values.
37. **Lazy loading** — Use React.lazy with a dynamic import and a Suspense fallback for a route or heavy chart component. This splits the module into a separate chunk. The existing App imports pages eagerly.
38. **Layout shifts** — CLS measures unexpected layout movement. Reserve space for cards and use similarly sized skeletons while data loads. Measure the actual page to confirm the impact.
39. **Cache headers** — Hashed assets can be cached for a long time because changed content gets a new URL. HTML should be revalidated more frequently so it references the latest assets. Actual headers depend on hosting configuration.
40. **Performance profiling** — Record the slow interaction in the Performance panel, inspect long tasks and rendering work, and compare before and after changes. Lighthouse helps identify page-load issues.

### Cross-project bridges

41. **Model fallback UI** — If the primary model times out, show a clear progress state while the fallback runs. Offer retry or a final error if both fail. Label this as a design proposal unless you implemented it.
42. **Tata regression example** — Choose a real issue you documented. Explain the initial state, steps, expected versus actual behavior, fix verification and regression coverage. Do not invent a specific defect.
43. **Flutter versus React** — Flutter rebuilds widget descriptions when state changes. React renders component descriptions and reconciles them. Both benefit from keeping state near the parts of the UI that depend on it.
44. **Page load** — DNS resolves the host, the browser establishes a connection, receives HTML and loads scripts and styles. React mounts, and application data requests return asynchronously before the corresponding views update.
45. **45-second transition** — My systems and ML work taught me to break complex behavior into observable stages. My QA experience reinforced reproducible testing. Building the library app gave me hands-on practice with React, TypeScript and data-driven screens. I want to apply those habits to a consumer fintech interface where clarity and reliable feedback matter. Adjust this to reflect your actual contribution.

### Next.js and team workflow

46. **Server and Client Components** — In an App Router migration, keep noninteractive page content and suitable data fetching in Server Components. Use Client Components for forms, state, event handlers and browser APIs. The current project uses Vite and React Router.
47. **SSR, SSG and ISR** — Use request-time rendering for frequently changing personalized views, static generation for stable public content, and revalidation for public pages that change periodically. Choose based on freshness and rendering requirements.
48. **Storybook** — Extract a metric card with typed props. Create stories for normal, loading, empty, error and long-value states. Review each at different viewport widths.
49. **Pre-commit failures** — Read the failing tool's output, reproduce the specific check locally, fix the underlying issue and rerun the checks. Keep the commit focused and review the diff.
50. **Designer handoff** — Ask about loading, empty and error states, long amounts, currency formatting, mobile breakpoints, wrapping and focus behavior. Agree on the expected behavior before implementing.

## Suggested practice order

Start with the catalog and issue/return flow, then review the actual TanStack Query and Recharts usage. Practice the hypothetical answers using 'I would' and the implemented flows using 'I did' only where accurate.

## Further reading

- [TanStack Query defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults)
- [TanStack Query caching](https://tanstack.com/query/latest/docs/framework/react/guides/caching)
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
