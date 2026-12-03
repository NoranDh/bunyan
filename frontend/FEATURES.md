# Bunyan: features

Updated 4 Dec 2026. ⭐ marks the features that carry the pitch and the demo.

Every number on screen comes from the Python backend (estimate, schedule and control engines).
The AI only handles language: reading specs, flagging missing documents and writing the Arabic notifications.
Every estimate is labelled "requires review by a licensed engineering office".

---

## Current features

### Start a project (New project)
- ⭐ **Live cost estimate while you type.** Area, plot, floors, city, finish level, annex and basement feed the estimate engine: 36 bill-of-materials lines, 5 work packages, 10% contingency and 15% VAT.
- ⭐ **Missing-document flags.** The soil investigation report and the electrical load schedule are marked as required, with the reason for each.
- **Document upload.** A green progress bar while a file uploads, a check when it's done, View (opens in a new tab) and Remove. Files stay in the browser for now (see future work).
- **Readiness checklist.** Lists what is still missing before Bunyan can build the plan, and jumps to each item.
- **Build the project.** Creates the project in the backend and opens it.

### AI intake (Chat)
- ⭐ **Describe the villa in plain words or attach a spec PDF.** The AI pulls out the project fields, lists missing information, and gives an estimate once enough is known.

### Approve the plan
- ⭐ **Budget decision.** Accept the proposed budget, or ask for a cheaper option (re-priced one change at a time). On the Dashboard.
- ⭐ **"Approve & send to schedule" (To-do).** Approves the plan and its budget, moves the project from *Planning* to *In progress*, and opens the Schedule. Once approved, the button reads "Plan approved · open schedule".

### Plan (To-do and Schedule)
- **To-do list by phase.** Tasks, dependencies, share of budget per phase, filter chips, a Trade menu and search.
- **Materials link.** A task's materials count opens Procurement with those materials highlighted.
- ⭐ **Baseline schedule (Gantt).** Plan vs baseline bars, critical path, hold points, today line, overdue / at-risk flags, a Phase menu and search.
- ⭐ **Update task progress.** Click a task's % on Schedule to set 0–100%. Bars, flags, overall progress and the Dashboard update.
- **Real schedule footer.** Planned vs forecast handover, days late, what is driving the delay, and counts of done / in progress / overdue / not started.

### Procurement
- ⭐ **Bill of materials.** 36 lines with quantity, unit rate, line total and linked task, grouped by phase, with subtotals. Materials total SAR 1,282,790 for the reference villa.
- **Order status overview.** Delivered / ordered / to order by value, spend by category, status chips, search and "See all".
- **Long-lead and highest-cost items.** Click one to jump to its row in the table, which flashes.
- ⭐ **Export to Excel.** A real .xlsx with phase subtotals and VAT on its own line.

### Track the build (Dashboard)
- ⭐ **Cost control.** Paid, committed (not yet paid), remaining, forecast final cost (and how far under or over budget), plus contingency left.
- ⭐ **Record payment / Record commitment.** For example an interim payment certificate, or a signed subcontract. Figures update immediately.
- ⭐ **Change log.** Change requests, procurement risks, quote variances and risk forecasts, each with cost, delay, who approved it, and the contingency left after it.
- ⭐ **Log a change.** An approved change with a delay and an affected task pushes the schedule and the forecast handover. Every change with a cost draws on the contingency.
- **Budget & spend, forecast handover, budget by phase, progress by phase, coming up (next 30 days), delays.**

### Share and stay informed
- ⭐ **Notifications in Arabic.** Approved or rejected inspections and approved changes, explained in plain Arabic, with a count on the bell.
- ⭐ **Client progress PDF.** A one-page progress report to share with the client ("Share client timeline").
- **Header search.** Finds tasks and materials across the project.
- **Multiple projects.** All projects page, plus a project switcher on every page.
- **Arabic-ready layout, dark mode, rail animation.**

---

## Future work

### In the pitch, not in the backend yet
- **Post-handover management** (pitch slide 5).
- **Drawing and revision management.** Store uploaded drawings and documents, with versions (slide 19). Uploads currently stay in the browser.
- **Per-item material tracking.** Mark each material as ordered or delivered (slide 19). Status is currently estimated from progress.
- **User accounts and permissions** (slide 16).
- **Supplier databases and links to other project tools** (slides 16 and 19).
- **BigQuery reporting** (slide 12).

### In the backend, not in the pitch yet
- **Permits checklist (معاملات البناء).** 6 steps from the engineering office contract to the occupancy certificate, each linked to the task it unblocks, with document upload.
- **AI quote comparison.** Compare a contractor's quote with the bill of materials line by line and flag the differences.
- **Inspection workflow.** Submit a hold-point inspection, then approve or reject it (a reason is required). The Schedule already shows hold points.

### Smaller items
- Edit a task's name or duration from the To-do "Edit" button (needs a backend endpoint).
- Add a task (needs a backend endpoint).
- Settings and Account pages (not needed for the demo).

---

## Demo notes
- Locally the backend keeps data in memory. Restarting it resets Ahmed's villa to the reference numbers: paid 1,150,000, committed 640,000, contingency left about 100,000, handover +7 days.
- Ahmed's villa is illustrative data, not a real project.
