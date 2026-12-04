# Implementation prompt: Redesign the entire BHsquare Solar CRM

## Objective

Act as a principal product designer and senior frontend engineer. Make the BHsquare CRM feel like one cohesive operations product, from lead intake and estimation through installation, completion, and commissions. Cover **every protected CRM route, every role, and all shared UI**, not just the dashboard or estimator.

Optimize for three questions on every screen: **What needs my attention? What can I do next? What happened after I acted?** Modernize the hierarchy, navigation, and interaction patterns. Do not merely restyle the existing screens or force every workflow into the same layout.

## 1. Audit the whole product before redesigning it

1. Read `src/App.jsx` for route and role definitions. Compare it with the sidebars, navbars, route guards, permissions, and deep links to catch screens that are reachable without appearing in navigation.
2. Inspect `src/styles/crm.css`, `src/styles/notifications.css`, and `src/components/ui/` before designing new primitives. Review representative screens in `src/components/crm/`, `Source/`, `Supervisor/`, `site_supervisor/`, `Fabricator/`, and `Technician/` under `src/components/`.
3. Create a **route coverage matrix** with one row per route and role: route, component, role, primary task, layouts and states to verify, existing friction, target pattern, and status. For routes shared between roles, note differences in actions and visibility. Inventory the dialogs, drawers, previews, and secondary actions on each route as well. Include admin utilities that may be missing from the sidebar.
4. Walk key tasks in the browser using authorized test accounts or synthetic fixtures. Capture before screenshots with the same data and viewport sizes you’ll use for comparison. Document what was observed versus inferred from code. If live access is unavailable, test the component with fixtures and mark the live flow as unverified.
5. Rank findings by frequency, severity, and cost of mistakes. Define what success looks like for recurring tasks: for example, how many steps it takes to find a lead and log a follow-up, or whether a field technician can update a job without scrolling horizontally.

## 2. Scope: every route and role

Use the table as a starting map, not the final inventory. Reconcile it against actual routes and reachable UI.

| Area | Workflows to cover |
| --- | --- |
| CRM shell and account access | Sign-in and session feedback, sidebars, top bars, mobile navigation, active routes, notifications, account menus, and access-denied or not-found states. |
| Dashboard and reporting | KPIs, chart filters, date ranges, comparisons, exports, drill-downs, empty periods, and chart alternatives for users who cannot use the visualization. |
| Sales and customer records | Web leads, internal and source leads, follow-ups, templates, customer lists, customer master/detail views, assignments, and record actions. |
| Estimation and quotes | Calculator, estimation data management, phase types, material breakdown, share modal, PDF preview at 100% where supported, download, and WhatsApp. See [the estimator brief](ESTIMATOR_UI_UX_BRIEF.md) for detailed requirements; it is only one module. |
| Documentation and financing | Document collection, uploads, registration, name changes, loan steps, lender-related views, and status feedback. |
| Project execution | Kit preparation, kit-ready queues, dispatch, fabrication, wiring, log updates, finalization, final stage, and completed projects. Include active queues and historical or all-record views. |
| Inventory and master data | Inventory, wiring inventory, agencies, brands, categories, drivers, vehicles, and related administrative screens. |
| Finance | Cost and commissions across sources, supervisors, and fabricators, including summaries and detailed lists. Preserve the meaning of amounts, statuses, and totals. |
| People, access, and utilities | User management, role and permission screens, team directories, admin blog management, backup, and admin-only utility routes. Preserve access and destructive-action safeguards. |
| Role-specific workspaces | Admin, source, supervisor, site supervisor, fabricator, and technician. Check each workspace independently, including field use on a phone. |

The public marketing site and public blog are outside this redesign. The CRM sign-in entry point is in scope; don’t leak authenticated workspace styling into the public site.

## 3. Establish shared patterns, then apply them

Use BHsquare’s existing blue and neutral palette, typography, and shared primitives as the starting point. Define the rules for spacing, hierarchy, density, elevation, status colors, icon use, and focus in one place. Use color to communicate meaning, not to decorate every section. Make related screens feel related without boxing every block into a card.

- **Workspace shell:** Consistent page headers, contextual primary actions, clear active navigation, and a mobile menu that preserves access to role-specific destinations.
- **Work queues and lists:** Keep search, filters, status, sort, and pagination predictable. Show active filters and give users a clear way back to the unfiltered list where supported. Make row identity and the next valid action easy to spot. On phones, prioritize essential columns or use a readable record layout; don’t hide important actions.
- **Record detail and workflow:** Give users an identifiable record header, current stage, relevant history, and the actions available now. Don’t invent stages or reorder operational steps. Show what changed after a successful mutation using existing result data.
- **Forms and settings:** Organize fields by task. Keep persistent labels, units, field-level errors, and visible focus. Keep entered values after failed requests where the existing flow permits. Separate high-risk settings and destructive actions from routine saves. Use previews or consequences in confirmation text when the application can state them accurately.
- **Dashboards and finance:** Prioritize decision-making over card count. Align and format numbers consistently without changing precision. Label time ranges, units, and comparison baselines. Make important totals and record status easy to verify.
- **Dialogs, overlays, and feedback:** Apply consistent sizing, focus trapping and return, Escape where appropriate, layering, and scroll behavior. Standardize loading, empty, filtered-empty, validation, server error, disabled, read-only, success, and stale states. Don’t use a toast as the sole source of important instructions.
- **Field operations on mobile:** Keep assignments, job identity, status, evidence uploads, and valid next actions easy to find. Avoid hover-only interactions and sticky controls that cover inputs or hide errors when the keyboard opens.
- **Documents and exports:** Keep uploads, previews, print, PDF, spreadsheets, and WhatsApp actions clear and distinct. A preview change must not silently change the exported artifact or sharing payload.

## 4. Implementation boundaries

- Preserve route paths, deep links, authorization, role visibility, API contracts, field coercion and validation, calculations, pricing and commission rules, workflow transitions, and exports. UI visibility is not a replacement for authorization.
- Don’t invent unsupported filters or sort orders, new permissions, offline behavior, or data that the application does not have. Label missing data honestly. Treat product or backend changes as separate proposals.
- Reuse React, Tailwind, and the existing CRM primitives. Extend shared components only when the pattern is genuinely shared. Avoid new dependencies unless there’s a documented need. Preserve local work and keep global changes scoped to the CRM.
- Test keyboard navigation, semantic labels, text and control contrast, modal focus, touch targets, zoom/reflow, reduced motion, and non-color status cues. Check long real-world values and narrow widths, not only ideal mockups.
- Watch performance on long queues, attachment-heavy screens, and dashboards. Avoid extra network calls, unnecessary renders, layout shifts, and decoration that makes frequent tasks feel slower.

## 5. Sequence the work without shrinking the scope

1. **Inventory and baseline:** Build the route matrix, capture screenshots, and identify repeated patterns and high-risk flows.
2. **Foundation and pilot:** Establish tokens and shared primitives. Apply them to a representative work queue, record form, modal, and mobile field workflow to test the design across different tasks.
3. **Roll out by workflow:** Migrate connected routes together so navigation, status, and action patterns remain consistent through the full lifecycle. Then complete settings, admin utilities, and infrequently used screens. Keep the coverage matrix current; pilots are not completion.
4. **Regression pass:** Test each route and role, then review cross-module journeys. Use synthetic data and avoid real customer records, messages, destructive operations, or production mutations in testing.

## 6. Definition of done

- Every route/role and associated overlay is accounted for in the coverage matrix, including what was verified, what couldn’t be verified, and why.
- Before/after screenshots show representative desktop, mobile, and modal layouts using the same fixture data. Test at narrow phone, tablet, and desktop widths.
- Run end-to-end checks for lead → follow-up → quote, documentation/registration, kit → dispatch → fabrication → wiring → completion, and commission review, using the roles the app actually allows. Verify assignment, upload, download/share, and authorization differences without bypassing normal controls.
- Confirm representative amounts, API payloads, active filters, permissions, and exported results remain unchanged before and after the redesign. Verify 100% PDF preview separately from PDF output.
- Run `npm run build`, lint the files you changed, run applicable tests, and report pre-existing warnings separately. Summarize the design decisions, what improved in key tasks, and remaining gaps without claiming untested behavior passed.
