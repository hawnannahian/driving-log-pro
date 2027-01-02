## v1.346 — Payment invariants test, distinct prepaid course names, receipt Undo (cache v411)

- New CI test `tests/browser/payment-invariants.mjs` (60 seeded synthetic scenarios): due/over identity (`due - over = price - paid - retained`, never negative, never both), Total paid = course payments + retained receipts + individual paid lessons, void/un-void changes Total paid by exactly the amount, receipt removal lowers Total paid by exactly the receipt, Outstanding = sum of course dues + unpaid individual lessons. Mutation-checked: ignoring retained receipts in `courseDue` or ignoring `voidedAt` makes it fail.
- Courses auto-named "Prepaid payment" now display as "Prepaid · 26 Dec 2026 · 4 h" (`courseTitle`; the stored name is unchanged), so several prepaid courses can be told apart.
- "Remove receipt" now shows an Undo toast that restores the same receipt fields.
- No storage or accounting change. Not tested on a real iPhone.
- Still open (by choice): a button to move an overpayment to another course (today: remove the payment, then Record payment on the right course; both undoable), a merge-conflict warning, void for the remaining hard deletes (empty course delete is undoable but can still come back from a stale sync copy).

## v1.345 — 2027-01-02 (cache v410)

- Reports › Fuel empty state: when a car has a fuel average (≥10 lesson hours in 6 months) but no fill-up and no taught lesson yet this month, the card says "No fuel bought · <month>" and explains the tank fuel from earlier fill-ups is still in use, with the ≈ €/lesson-hour average; it fills in as "Fuel used" after the first lesson. Wording only; no calculation or data change. Test: `tests/browser/fuel-calc.mjs`.

## v1.344 — Fuel calculation fixed, "Full tank" switch, fuel counted when used (cache v409)

- A developer reported a fuel-calculation problem; owner: "Solve it. I usually fill full tank but sometimes half".
- Bug: odometer readings were ordered by date only. With two readings on the same day, the order depended on the save order, so distance could be taken short while both fills were counted (wrong €/km and L/100 km). New `byReading` (date, then km) and `readingBefore()` are used in `carKmStats`, the form's last reading, `odoWarning`, the km list, the vehicle card, fuel to-dos and the period anchors. Fuel counted for a distance is now "after the first reading, up to the last" in driving order.
- Full-tank method: new optional field `partial: true` on a Fuel record (stored only when the new "Full tank" switch is off; absent = full, so every existing record keeps its meaning and all old totals are unchanged). Economy (L/100 km, €/km) is measured between full tanks only; half fills in between are added; a half fill after the last full tank waits for the next full one. `partial` is a managed form field (FORM_FIELDS).
- Form: iOS switch "Full tank" in the fuel rows; the live box shows tiles — Driven (since last reading), L/100 km (with "better than / above your average"), Cost per km (notes included half fills), Price per litre; a half fill shows "economy is shown at your next full tank".
- Usage-based fuel (owner: "I put oil last month but still I can use that oil for lot of lessons. So I need average costing of fuel consumption"): `fuelRate(match,end)` = fuel bought ÷ lesson hours done over the 180 days up to the period end, per car (needs ≥ 10 h, otherwise the fuel bought is used); `fuelUsed()` = this period's lesson hours × rate. Nothing is stored. Log › Expenses: Spent and Profit use fuel used (row "Fuel used ≈ … · bought …"); Log › Lessons "After fuel" uses fuel used ("Fuel bought" when no average yet); Reports › Fuel: hero renamed "Fuel bought", new row "Fuel used ≈ … (h × €/h · 6-month average)", and a month with lessons but no fill-up shows that instead of "No fuel added". After a re-think, every *profit* figure uses the same rule so the app never shows two profits for one month: Reports › Summary "Profit from lessons" (via `fuelAdj()` in reports-dashboard.js) and the Results-by-car table (Profit, Profit per hour, new row "Fuel used ≈"; "Fuel" renamed "Fuel bought"). Money spent, Cash left, Expense history and all purchase totals stay cash-based (by purchase date). "All time" keeps fuel as bought (over the whole history bought ≈ used). Reports › Fuel car switch and Add fuel button moved to the design rules.
- New test `tests/browser/fuel-calc.mjs` (in CI): same-day order independence, old full-tank numbers unchanged, half fill in the middle / at the end, switch saves and clears `partial`, tiles values. Not tested on a real iPhone.

## v1.343 — "Purchase" removed as a new expense type (cache v408)

- Owner asked to remove the Purchase tab and its function. The Purchase tile is gone from the expense sheet, so no new car-purchase expenses can be created; the four remaining tiles (Fuel, Expense, Insurance, Maintenance) sit in one row at every width.
- Existing "Car Purchase" records are kept untouched (no deletion or migration): they still show with their label/icon, still count in Spent, the Reports dashboard and Expense history, and open/save with their own type and Vehicle field. The hidden `#fType` option stays for that reason.
- Tests: `car-purchase.mjs` now checks there is no tile, four tiles in one row, and that an old purchase opens and saves unchanged; `expense-sheet-polish.test.js` chip list updated; `edit-preserve.mjs` now retypes Other → Insurance (the old step used the Purchase tile). Not tested on a real iPhone.

## v1.342 — Expense pages polish (cache v407)

- Owner asked for an Apple-developer review of the expense pages and approved the sample ("Yes").
- Log › Expenses: subtitle says "Expenses · <car>" (was "Driving lessons"); rows under a day header no longer repeat the date (lesson rows too); tapping a category in "Where the money went" shows only that type (row turns blue, list title becomes the type, "Show all" or a second tap clears; state `logExpType`, reset when leaving the Expenses filter).
- Expense form: amount placeholder in light grey (kept "0.00", because the field turns a typed comma into a dot); car cards use the short names (Manual/Auto) so both are the same height; category fields (e.g. Title) and Notes are inline rows inside white cards with an "Optional" placeholder; the duplicate "History ›" link under the car cards is hidden (top "History" stays); a small "Today" label beside the date when the record is dated today (hidden at ≤360 px so the date is not cut; also shows on the lesson form).
- "Repeat today" button when editing an existing expense (not lessons/notes/refunds): turns the open sheet into an unsaved copy dated today with the odometer cleared; nothing is stored until Save. Regression test checks the copy adds exactly one entry and the original stays byte-identical.
- Known: an existing expense still shows its amount with a dot ("40.00"); amount parsing untouched.
- New test `tests/browser/expense-polish.mjs` (in CI). Not tested on a real iPhone.

## v1.341 — Forms and profile on the design rules, plus three small fixes (cache v406)

- Owner approved the samples ("Yes"). CSS only, no data or logic change.
- New lesson form (`#recordDialog` when not in expense mode): grey page background, borderless white panels (14 px corners), 44 px filled fields with 17 px text, 13 px field labels, shared switch for Single/Multiple Booking, 36 px student and duration chips, readable payment options (the grey "Course hours" text is now dark), 50 px Cancel/Save buttons.
- Expense form: already iOS-style; only the type switch track, the amount card and small captions follow the rules.
- Student profile: 28 px name, 15 px phone line, 50 px action buttons in one style, 22 px stat figures, amber 28 px outstanding figure, borderless 14 px cards, 13 px captions.
- Log: the "All done" ring now sits on the same row as "+ Expense" (grid on `#logRecordsPanel`, which still hides when Settings opens). Old full-time register cards, search and buttons on the rules. Islamic banner title stays on one line at ≤360 px.
- Tests: `audit-fixes.mjs` (form field height/labels/Save size, lesson form after an expense, profile name, Log ring row, banner title) and `ft-settings.mjs` (Log records hidden behind Settings). Not tested on a real iPhone.

## v1.340 — CSS cleanup, no visual change (cache v405)

- Owner asked to clean up the old CSS. Done with an automatic, conservative pass (postcss), then checked by pixel comparison.
- Removed 390 declarations that can never apply: the same selector in the same @media context declares the same property again later with equal or higher importance. Skipped vendor/fallback values (-webkit-, dvh, env(), fit-content…), custom properties, rules with :has()/:where(), and rules/values pinned by existing source tests.
- Removed 21 selectors (13 whole rules) for elements that no longer exist: `.listhead`, `.stchips`, `.ft-tabs`, `.ft-tab`, `#fullTimeStudentsTab`, `#regularStudentsTab`.
- styles.css 435.6 KB → 425.4 KB (gzip 85.0 → 83.5 KB). Honest limit: most of the file's weight is layered overrides with different selectors, which cannot be removed safely by a tool; that needs a planned manual rewrite.
- Verification: 56 screenshots (all six tabs and their sub-views, profile, new lesson, new expense, Settings and its six panes, at 390 and 320 px) compared pixel-for-pixel with the previous CSS: identical except 3 screens that also differ between two runs of the old CSS (animated numbers); those were checked by eye and match. Not tested on a real iPhone.

## v1.339 — One page background, calendar timeline fix, Islamic line icons (cache v404)

- Owner approved the sample ("All").
- Every tab now uses the design-rule background `--ds-bg` (#F2F2F7); Log is no longer beige.
- Calendar day timeline bug: an old rule `#calendar .tlles.done,#calendar .tlles.past{position:relative}` (added for the green ✓) made finished lessons drop below the timeline, so with several lessons at the same time only the first was visible. Removed; blocks are absolutely placed again and the ✓ still shows. Blocks now show the student name first (13 px) and "1h · Paid · €" under it; the time range and car tag are hidden inside the block (the hour axis shows the time).
- Islamic: the 11 emoji icons are drawn as blue line icons (`IS_ICO` / `isIco()` in islamic.js, emoji stays as fallback), also in the mini player. Content file unchanged.
- `tests/browser/audit-fixes.mjs` extended. Not tested on a real iPhone.

## v1.338 — Reports and Islamic on the design rules; all six tabs done (cache v403)

- Owner approved the samples ("Apply"). CSS only, no data or logic change.
- Reports: 34 px bold title; both switches (Summary/Fuel/Students/Data and Week/Month/Year/All) in the shared grey style; month picker filled, 44 px; captions ("LESSONS YOU TAUGHT", "MONEY", "COLLECT MONEY") in the grey caption style; headline amount 34 px; money rows 17 px; PDF/CSV/Share/Print as 44 px grey buttons; Collect money names 17 px with amber amounts; Results by car table 15 px; tiles 22 px figures; 14 px corners. At ≤360 px switch labels 14 px, Collect-money rows tightened and export buttons kept on one line so nothing is cut.
- Islamic: banner kept; Duas/Tasbih switch with a white selected segment; category cards (icon + 11 px text) become one scrollable grey switch with 15 px labels; dua titles 17 px, subtitles 15 px (13 px at ≤360 px); 44 px blue play button. Emoji icons unchanged (separate task).
- `tests/browser/audit-fixes.mjs` extended (Reports title, 44 px month picker, caption contrast, no cut/wrapped Reports labels; Islamic categories do not overlap, 44 px play, 17 px titles). Not tested on a real iPhone.

## v1.337 — Log tab on the design rules (cache v402)

- Owner approved the Log sample but asked to remove the "Log" title. CSS only, no data or logic change.
- The black full-width "Add expense" bar is now a right-aligned blue 44 px "+ Expense" capsule (still `#addRecordBtn`, still opens the expense form; the word stays because + elsewhere adds a lesson).
- Filter chips use the shared grey switch (36 px segments in a 40 px track, like every switch); search button grey round.
- Today card: date as a grey caption, amount 34 px bold, beige/brown texts replaced by the readable greys, stat tiles on the light grey.
- List: section titles 22 px bold, count no longer cut, names 17 px, second line 15 px, value 15 px; "Mark paid" sits under the amount (as in Calendar) so names are not cut; the second line stops before the pill. At ≤360 px the route view uses 16 px names and 13 px times.
- `tests/browser/audit-fixes.mjs` extended (button size/label, no cut names and no overlap in Today and All at 390/320). The v1.333 chip-height check now expects 36 px. Expenses and Lessons cards (v1.331/v1.332) unchanged. Not tested on a real iPhone.

## v1.336 — Overview and Calendar on the design rules (cache v401)

- Owner approved the sample ("Apply"). CSS only, no data or logic change.
- Overview: 34 px bold title, round 44 px blue +, 14 px card corners, larger "Start Timer"/"WhatsApp" buttons (50 px, 17 px text), section caption style, today-list names 15 px, round car tags, Travel Dua controls and links in the app blue (the black "Open in Islamic tab" link is now blue on its own line). At ≤360 px the status dot is hidden and row spacing tightened so names are not cut.
- Calendar: same title and +, Month/Week/Day switch in the shared style, 44 px round ‹ › arrows, darker/larger summary and small texts, selected day in the app blue. Lesson lists (Today's students, Upcoming): the duplicate start-time column is hidden (time stays in the second line), names 17 px, second line 15 px, amount with green "Paid" or an amber "Mark paid" pill under it (same as Log), inner list border removed. The day timeline is unchanged (still cramped; separate task).
- `tests/browser/audit-fixes.mjs` extended (Overview title, no cut text in Today list, calendar names not cut, no time column, Mark paid does not overlap the amount, 44 px arrow tap area, summary contrast). Not tested on a real iPhone.

## v1.335 — Full-Time register moved from the Students tab to Settings (cache v400)

- Owner said the Full-Time switch on Students is no longer useful and chose option A. The "Regular · Full-Time" switch is removed from the Students tab. The register now opens from Settings › Data › "Old full-time register" (row shows "n students" or "Empty").
- The register itself is unchanged: same storage key `driving-log-pro-full-time-v1`, same records, CSV import/export, search, backup/sync bridge (`window.DrivingLogFullTime`). It stays isolated from lessons, income and reports. No data was read, changed or migrated.
- Inside Settings the register fits the screen at 390 and 320 px (summary grid, actions, table scrolls sideways); the native file input is visually hidden behind the "Import Full-Time CSV" label.
- New test `tests/browser/ft-settings.mjs` (in CI). Not tested on a real iPhone.

## v1.334 — Design rules written; Students tab is the first to use them (cache v399)

- Step 2 of the owner-approved design plan. New `DESIGN_RULES.md` (12 colours, 7 text sizes, 3 corner sizes, 44 px touch, shared parts) and matching `--ds-*` tokens in styles.css. Owner chose to keep the yellow top banner.
- Students tab: 34 px title with a round 44 px +; one switch style for "Regular · Full-Time" (shorter labels, now proper role="tablist"/"tab") and "All · Owes money n · Course n" (no dot before the count); filled search field; a "RECENT ACTIVITY" caption that always shows the chosen sort, with a blue "Sort ⌄" that opens the same native menu (the old in-list "Recent activity" heading is gone); rows show the name, one line "n lessons done · h · Course x h left", and the amount due on the right in amber with "due" (at ≤360 px the amount sits on the second line so names are not cut); inset separators.
- No data change; sort, filters, search and Full-Time register behave as before. `tests/browser/audit-fixes.mjs` extended. Not tested on a real iPhone.

## v1.333 — Audit fixes: overlap, iPhone zoom, text contrast, tap areas (cache v398)

- From the owner-approved design audit (step 1). CSS only, no data change.
- Students: the sort menu text no longer runs under its arrow; at 320 px the "Owes money · n" and "Course · n" filters no longer overlap.
- Reports › Students search is 16 px, so iPhone Safari does not zoom on focus.
- Text contrast raised to WCAG 4.5:1: Today "Unpaid"/"Paid", "View All", tab-bar labels, Log filter chips, and the inactive labels of segmented controls (Calendar Month/Week/Day, Reports sub-tabs and periods, Students filters, Full-Time tab, Multiple Booking).
- Tap areas: Log filter chips 32 → 38 px tall; the + buttons (Overview, Calendar, Students), Log search, Students filters, Reports segments and the booking switch get an invisible 44 px tap area (same pattern already used across the app).
- New test `tests/browser/audit-fixes.mjs` (in CI). Not tested on a real iPhone.

## v1.332 — Log › Lessons in the same Apple-style layout (cache v397)

- Owner said "Do it" to matching the Lessons card to the new Expenses layout. Month title with "‹ <previous month>" link (next hidden in the current month), "Lessons taught · <car>", segmented All · Manual · Automatic (replaces car cards and the Both-cars chip), a Taught card (value, Lessons | Hours, car split bar), an inset list "By car" (car symbol, lessons · hours, value; the other car's row dims while one car is picked) and an inset list "After fuel" (Fuel spent, Left after fuel in green/red). Same rules as v1.328 (taught lessons only, fuel only).
- No data change. `tests/browser/log-les-cars.mjs` updated. Not tested on a real iPhone.

## v1.331 — Log › Expenses in an Apple-style layout (cache v396)

- Owner approved the sample ("Apply"). The Expenses view now follows iOS patterns: month name as a large title with a blue "‹ <previous month>" text link (next hidden in the current month), "Driving lessons · <car>", a segmented picker All · Manual · Automatic (replaces the car cards and the "Both cars" chip), one Profit card (Profit large in green/red, Taught | Spent, the Manual/Automatic split bar with amounts) and an inset grouped list "Where the money went" (category icon, name, amount, share %, biggest first). Same money rules as before (profit = taught − spent, as Reports). Lessons card unchanged for now.
- Tests: `tests/browser/log-exp-cars.mjs` updated to the new layout; a clock-dependent flake fixed in it and in `log-les-cars.mjs` (test lessons meant as not taught now carry `done:false`, because a lesson whose time has passed counts as done).
- No data change. Not tested on a real iPhone.

## v1.330 — Log cards refined (cache v395)

- Owner approved the 5 design points ("Apply"). Expenses card: the three profit rows became one equation strip "Taught − Spent = Profit" (Spent no longer shown twice; on screens ≤360 px it stacks as receipt rows so no amount is cut); the bar now shows the CATEGORY split of the chosen car(s) and the legend is sorted biggest first; the other car card is no longer dimmed (the chosen one gets a border and white ground). Both cards: the big dark "Show both cars" button became a light "✕ Both cars" chip beside the subtitle.
- `euro()` now prints a typographic minus (−3 205,00 €) everywhere instead of a hyphen. Display only; nothing parses displayed amounts.
- The floating lesson-timer pill no longer covers the last row of a list: while it shows, each tab gets 72 px of extra room at the bottom (`body:has(#timerMini:not(.hidden)) .tabpanel::after`).
- No data change. `tests/browser/log-exp-cars.mjs` updated (category order and bar, minus sign, timer room). Not tested on a real iPhone.

## v1.329 — Log › Expenses: profit left (cache v394)

- Owner request: the Expenses month card shows, under the categories, Lessons taught (value of taught lessons of that month and car, shared `taughtByCar()` with the Lessons card), Spent (all that car's expenses of the month, car purchase included: owner chose "all together" and declined separating it), and Profit left = taught − spent, green or red (`.neg`). Same rule as Reports' "Profit from lessons". A small note says it is based on lessons taught, paid or not. Follows the car cards and month arrows.
- No data change. `tests/browser/log-exp-cars.mjs` extended (both cars, manual, not-taught lesson excluded, loss marked). Not tested on a real iPhone.

## v1.328 — Log › Lessons: taught lessons and earnings by car (cache v393)

- Owner approved the sample ("Apply"). With the Lessons filter, the day card is replaced by a month card (‹ › month arrows, no future months): "Taught · <month>", the lesson value of TAUGHT lessons (`isDone`, value = `income(e)`, same rule as everywhere), two car cards (value, lessons · hours; tap to filter, "Show both cars" to go back), a Manual/Automatic bar, and rows: Lessons done, Hours taught, Fuel spent (that car's Fuel expenses of the month, `carSummary`), Left after fuel. Not a profit figure: only fuel is subtracted. The list below follows the same month and car. Car = `carKey(e)`, as on the Expenses card.
- No data change. New CI test `tests/browser/log-les-cars.mjs`. Not tested on a real iPhone.

## v1.327 — Remove a course that has lessons (cache v392)

- Owner decision: lessons of a removed course become individual lessons again, keeping their own rate and paid flag. "Remove course" now appears on every course card (was "Delete course" only for empty courses).
- Behaviour (`removeCourseWithLessons`): unlinks `course`/`courseAlloc`; a lesson holding a retained receipt (`courseTransferPaid`) goes back to `paid=true` and loses the transfer fields (the same reverse step the lesson editor already does); the course record is deleted. Safety copy first (`course-remove`), confirmation, Undo toast restores every touched lesson and the course exactly (same ids).
- Refused with a message: while the course still has payments (remove those first, each is undoable, so money never silently drops out of Total paid), or when a lesson is split with another course.
- Data impact: lesson records change only through the flow above; the course record is hard-deleted (a stale sync copy could bring back an empty course; it would show as unpaid with no lessons and can be deleted). No storage key or format change.
- Test: new `tests/browser/course-remove.mjs` (in CI). Not tested on a real iPhone.

## v1.326 — Undo for removed payments / deleted empty courses; toasts visible inside dialogs (cache v391)

- Owner request ("option to remove or undo" on the course cards). "Remove payment" and "Delete course" (empty course only) now show a toast with **Undo**: payment undo clears `voidedAt`; course undo re-adds the course and its payment records (same ids).
- Found while testing: the toast lived outside the profile dialog, so a modal dialog covered it and blocked its Undo button (every toast shown inside a dialog was invisible). `toast()` now moves the element into the topmost open dialog (or body). Screenshot-checked at 390x844.
- Not built (needs an owner decision): removing a course that already has lessons. Lessons of a removed course would fall back to their own rate/paid flag, which can change income and outstanding; asked the owner what should happen to them.
- No storage/format change. Test: `tests/browser/payment-void.mjs` extended (Undo reachable and restores). Not tested on a real iPhone.

## v1.325 — Removed course payments stay removed through sync (cache v390)

- Problem: "Remove payment" hard-deleted the record. The 3-way merge has no tombstones, so a removed payment came back when the other copy had edited it, or when the last-synced copy did not contain it (reproduced on synthetic data with the real `mergeList`).
- Fix: removing a course payment now sets `voidedAt` (ISO time) on the record instead of deleting it. `coursePays` skips voided records, so paid totals, history, Outstanding and Reports ignore them. A voided record is an ordinary changed record for merge, so it cannot resurrect. All other fields and records unchanged; unknown fields preserved.
- Data impact: new optional field `payment.voidedAt`; no storage key, backup format or merge rule change; old records unaffected. An older cached app copy on another device would still count a voided payment until it updates. Already-deleted payments are not restored.
- Not changed: deleting a whole empty course still removes its payments outright; retained lesson receipts ("Remove receipt") still delete the field.
- Test: new `tests/browser/payment-void.mjs` (added to CI; fails on the old code). Not tested on a real iPhone or against a real cloud.

## v1.324 — Payments history: no Mark paid button on course lessons (cache v389)

- Owner screen recording: lessons that belong to a course were listed as "Lesson payment" with Mark paid / Mark unpaid. Pressing it flipped `paid` on the lesson but Total paid and Outstanding never changed, because accounting ignores `paid` on course lessons (CLAUDE.md §6). The buttons looked broken.
- Course lessons now show "Covered by course" and no button. Individual lessons keep Mark paid/unpaid. No data, accounting or storage change; the hidden `paid` flag is not touched.
- Test: `tests/browser/course-due-receipt.mjs` checks the Payments tab buttons. Not tested on a real iPhone.

## v1.323 — Overpaid course shows "Overpaid" instead of "Due 0" (cache v388)

- Cause found with the owner's data: a course had 100 EUR paid plus 100 EUR retained lesson receipts on a 100 EUR price. `courseDue` floors at 0, so the surplus was invisible and the money looked correctly settled while another course showed 100 EUR due.
- New `courseOver(c)` = max(0, coursePaid + retained - price). Course card and Payments card show "Overpaid X" (red) when > 0. Display only: due, Total paid, Reports and storage unchanged.
- Test: `tests/browser/course-due-receipt.mjs` extended. Not tested on a real iPhone.

## v1.322 — Course Outstanding counts receipts kept on moved lessons (cache v387)

- Problem (owner screenshots, synthetic reproduction in the new test): when paid individual lessons were moved into a course, their money stayed on the lessons (`courseTransferPaid`) and raised Total paid, but the course still showed its full price as Outstanding (e.g. 100 EUR owed although 250 EUR was received).
- Fix: `courseRetained(c)` = sum of `courseTransferPaid` on lessons whose `course` is this course (lessons split across courses via `courseAlloc` are not counted). `courseDue = max(0, price - coursePaid - courseRetained)`. Course cards and Payments cards read "Paid X + Y from earlier lessons of Z".
- Unchanged: `coursePaid`, Total paid, Reports collected cash, revenue, prepaid balance, storage, sync, backup. No record is rewritten, so nothing is counted twice. "Record payment" now sees the lower due.
- New CI test `tests/browser/course-due-receipt.mjs` (fails on the old code). Not tested on a real iPhone.

## v1.321 — Prepaid card says "not income" (cache v386)

- Owner request: the Course prepaid balance card could be read as income. Label now reads "Course prepaid balance · not income" (class `.pp-note`). Label only: no data, storage, sync or accounting change. Not tested on a real iPhone.

## v1.320 — Car badge instead of initials, everywhere (cache v385)

- Owner request: the round initials badge next to each student becomes the car the student learns in (the app's own `tagSvg` gear symbols): blue = Manual, purple = Automatic, half/half with both symbols = both cars. Applied to the Reports prepaid list (bigger, 48 px badge, 28 px symbol; the small car icon beside "h left" removed), the Students list, the profile header and Reports › Collect money.
- Car = `carsOfStudent(s)` = the cars of the student's lessons (`lessonsOf` + `carOf`). A student with no lessons yet keeps the initials in a neutral grey circle (`.nocar`), so it is never mistaken for a car colour; nothing is guessed. Badges with a car carry `role="img"` + `aria-label` ("Manual car" …).
- Shared helpers in app.js: `carsOfStudent`, `carKind`, `carKindLabel`, `carKindInner`, `prepaidAv`; CSS `.carav`, `.car-manual|automatic|both`, `.nocar`. `avatarClass()` is now unused (kept).
- No data change. New CI test `tests/browser/car-badges.mjs`. Not tested on a real iPhone.

## v1.319 — Prepaid list: smooth open/close, tidier rows (cache v384)

- Owner request ("nicer and smooth"). The list now slides open/closed (CSS grid-rows + opacity, ~0.3 s, off under `prefers-reduced-motion`; no blur/backdrop effects). Closed content is `inert`/`aria-hidden`. Rows: initials badge, name, "X h left" with the Manual/Automatic icon beside it (aligned), amount right, soft press state. Toggling no longer rebuilds the list.
- Display only: no data, storage, sync or accounting change. `tests/browser/prepaid-list.mjs` updated. Measured on synthetic data: height animates over ~0.3 s both ways. Not tested on a real iPhone.

## v1.318 — Prepaid list: opens under the card, nicer rows, car icon (cache v383)

- Owner request. The prepaid-by-student list is closed by default and opens/closes by tapping the "Course prepaid balance" card (chevron, `aria-expanded`, keyboard Enter/Space). Rows: initials badge, name with hours left underneath, amount on the right, and the same Manual/Automatic car icon used elsewhere (from that student's lessons; both icons if they used both; none if no lessons). Top 5 + "See all"; tap a row opens the student.
- Display only: no data, storage, sync or accounting change. `tests/browser/prepaid-list.mjs` extended (closed by default, tap opens, car icons from lessons). Checked at 390 and 320 px. Not tested on a real iPhone.

## v1.317 — Prepaid balance by student (cache v382)

- Owner request. Under "Course prepaid balance" in Reports → Summary a list shows whose money it is: one row per student (all their courses added up), name · hours left · amount, biggest first; top 5, "See all (N)" for the rest; tap a row to open the student; hidden when nobody has prepaid money. Rows add up to the total (`prepaidRows()` vs `prepaidBalance()`). Same-name students stay apart (owner by sid/phone identity via `stuOf`); a course with no matching student record is listed under its name (not tappable).
- Display only: no data, storage, sync or accounting-definition change. New CI check `tests/browser/prepaid-list.mjs` (synthetic). Checked at 390 and 320 px. Not tested on a real iPhone.

## v1.316 — Results by car: income and profit (cache v381)

- Owner request ("how much I earned by automatic and manual car"). The Reports → Summary "Cost by car" card is now "Results by car": per car it adds Income (completed-lesson value, same definition as the Reports total), Profit (income − costs), Lessons (1 h units) and Profit per hour. Cost/fuel/litre rows unchanged. Every record already maps to a car (default by transmission), so there is no "unassigned" row; cars with no income/cost/hours stay hidden.
- Display only: no data, storage, sync or accounting-definition change. Tests: `tests/car-cost.test.js` extended (income, profit, per-car income adds up). Verified on synthetic data that per-car income sums to the Reports income, at 390 and 320 px (no overflow). Not tested on a real iPhone.

## v1.315 — Editing a record keeps fields the form does not manage (cache v380)

- Bug (existed before today): the record form's submit built a brand-new object and replaced the old record, so any field the form does not know (legacy links such as `legacyDeletedAt`, fields from imports or newer versions) was silently dropped on every edit. This broke the CLAUDE.md rule "preserve unknown fields".
- Fix: `keepUnmanaged(e,old)` copies from the old record only keys that are not in `FORM_FIELDS` (the fields this handler builds, copies or deliberately deletes). Form-managed fields keep their current behaviour (e.g. `litres` still goes when Fuel becomes Maintenance; `actualMin` still goes when a lesson is set not-done). New records are unchanged.
- Not changed on purpose: expenses still get `rate` and `paid:true` from the form. `income()` returns 0 for non-lessons, so these never reach any total.
- Data impact: only edits from now on keep more of the old record; no existing record is rewritten or migrated. New CI test `tests/browser/edit-preserve.mjs` (fails on the old code, passes now). Not tested on a real iPhone.

## v1.314 — Manual/Automatic symbols in Log › Expenses (cache v379)

- Owner approved the sample ("Apply"). The car cards use the app's own manual/automatic gear symbols (`tagSvg`, the same as in the expense sheet) in small blue/purple tiles instead of coloured dots, and the Manual/Auto row tags show the symbol before the word. The colour bar keeps its blue/purple. Unused `.lx-dot` CSS removed.
- No data change. Not tested on a real iPhone.

## v1.313 — Thousands spacing + filter-row edge fade (cache v378)

- Owner picked points 2 and 3 of the Log › Expenses review. `euro()` now uses `useGrouping:"always"`: pt-PT on its own does not group 4-digit numbers, so "4058,00 €" becomes "4 058,00 €" (non-breaking space) everywhere in the app. Nothing parses displayed amounts back, so this is display-only.
- The Log filter row no longer shows a half-cut chip (the stray "y" of "Today"): a soft fade in the pill colour appears only on the side that hides more chips (`logChipEdges()` toggles `.fl` / `.fr` on scroll and resize). The fades take no width, so chip positions and the sliding indicator are unchanged.
- No data change. Tests updated (car-purchase amount, new grouping and fade checks in log-exp-cars). Not tested on a real iPhone.

## v1.312 — Log › Expenses: "Show both cars" button (cache v377)

- Owner could not find the combined view after v1.311 removed the All switch. When one car is chosen, a dark "✕ Show both cars" button now appears under the total; it is hidden while both cars are shown. Tapping the selected car card again still works too.
- No data change. `tests/browser/log-exp-cars.mjs` covers the button. Not tested on a real iPhone.

## v1.311 — Log › Expenses polish (cache v376)

- Owner asked for the better version ("Apply") after a self-review of v1.310. The All/Manual/Auto switch is removed: the two car cards are the only switch (tap again for both; the other card dims). New category line under the bar (Fuel / Insurance / Maintenance / Car purchase / Other, for the chosen car). Manual/Auto row tags only when both cars are shown. The lesson ring ("1 to go") is hidden while Expenses is open. The total counts up like the other Log amounts (`tweenEuro`); month arrows are larger round buttons. Dead `.lx-seg` CSS removed.
- No data, storage, sync or report change. `tests/browser/log-exp-cars.mjs` updated (categories, ring, tags). Not tested on a real iPhone.

## v1.310 — Log › Expenses: spending by car (cache v375)

- Owner approved the sample ("Apply"). With the Expenses filter, the "lesson value today" card is replaced by a month card: "Spent · <month>" with ‹ › month arrows (no future months), the total, an All / Manual / Auto switch, a Manual/Automatic bar and two car cards (tap a selected card again for both). The list below shows the same month and car, and each row has a small Manual / Auto tag.
- Same split as History and the expense sheet: `carSummary` (car = `vehOf(e).transmission`); Notes and lessons are not counted. Other filters and the normal card are unchanged. State (month, car) is in memory only.
- No data, storage, sync or report change. New CI test `tests/browser/log-exp-cars.mjs`. Not tested on a real iPhone.

## v1.309 — "Car purchase" expense type (cache v374)

- Owner decision ("All together"): a vehicle purchase gets its own expense type `Car Purchase` (label "Car purchase", tile "Purchase") so it no longer hides in Other, but it is counted in total spending, profit and car totals exactly like every other expense (`totals()` sums `cost` of all types).
- Added to: `TYPES` (CSV import accepts it), `TYPE_LABEL`, `#fType` option, expense-sheet tile + icon, `CAT_FIELDS` (optional "Vehicle"), save label "Save Purchase", History order/colour, Reports dashboard 5th category "Car purchase" (`dc4`).
- Layout: expense tiles are 5 in one row (3 columns at ≤360 px); tile labels 11px so "Maintenance" is not cut. The car card month line wraps a 4-digit amount to its own line instead of cutting it.
- No data change: no record is retyped or migrated. The owner moves an old purchase from Other to Purchase by editing it. New CI test `tests/browser/car-purchase.mjs`. Not tested on a real iPhone.
## v1.308 — Lesson index for student/course stats (cache v373)

- Owner-approved item 4. While `render()` (and the dashboard draw) runs, one pass builds read-only indexes (lessons by course, by student id, by normalised name; order kept) used by `lessonsOf`/`courseLessons` instead of scanning every entry per student/course. Nothing is written onto records; outside render the plain scans are used. Synthetic benchmark (4000 entries / 200 students): render ~255 -> ~190 ms, opening Reports ~250 -> ~180 ms.
- Safety: `tests/browser/accounting-invariants.mjs` now compares indexed lists with the plain scans (same ids, same order, incl. same-name/sid ambiguity) and fails if the index writes fields onto records; verified it fails when the ambiguity rule is broken. Old-vs-new Reports text identical on synthetic data. No storage/sync change. Not tested on a real iPhone.

## v1.307 — Undo after Mark paid / swipe-to-pay (cache v372)

- Owner approved the improvement list ("Do it"). After Mark paid (button or swipe) the toast now shows "Undo" for 6 s. Undo puts back exactly the old value (`paid:false`, or no `paid` key if there was none) and saves; if the lesson was changed meanwhile, Undo does nothing. `toast(s,undo)` takes an optional callback; all other toasts are unchanged (not clickable, 4.5 s).
- Fix found while testing: the green "✓ Paid" swipe label sat permanently outside every unpaid row, making `#logList` wider than the screen; keyboard focus / VoiceOver could scroll it sideways and shift the rows. The label now exists only while swiping or springing back.
- No data shape, storage, sync or report change. New CI test `tests/browser/pay-undo.mjs` (synthetic data). Not tested on a real iPhone.

## v1.306 — Refund option removed (cache v371)

- Owner asked to remove the Refund option completely. New Refunds were already impossible since v1.229/v1.231 (the tile only showed while editing an old Refund). Removed: the Refund tile, its Reason / "Related expense" fields, "Save Refund" label, its sheet colours and 5-tile grid rules; dashboard category renamed "Other".
- Kept on purpose for compatibility with any old records: `Refund` in TYPES, the hidden `<option>Refund</option>` in `#fType` (so editing an old record never silently changes its type), its icon and the "−" sign in lists. `readCatDetail` keeps old detail fields (reason/related) when such a record is edited.
- No data change: no record is deleted, retyped or recalculated. Old Refund records (if any) still count in expense totals as before. Not tested on a real iPhone.

## v1.305 — Dead CSS removed, risk-measured (cache v370)

- Owner asked to measure the risk and remove dead CSS. Low risk: 119 declarations inside identical @media blocks that a later rule with the same selector always overrides. Medium risk: 17 rules whose class/id names exist nowhere in index.html or any .js file, not even as a built name (e.g. "av"+n); leftovers of replaced designs (.lh-pill*, .car-mini .cm-title/.cm-row, ...). styles.css 400,319 → 393,895 bytes.
- Not touched (high risk): ~200 KB of rules unused in the tested states; they may serve states not covered by tests (settings panes, timer, backup, errors).
- Verified: computed style values of every visible element in 14 states (6 tabs, 4 Reports views, expense sheet + History, lesson sheet, student profile, Settings) at 320, 402 and 820 px identical before and after (105,650 element snapshots, 0 value differences; only the enumeration order of CSS custom properties changed).
- No visual, data or behaviour change.

## v1.304 — Faster Reports tab (cache v369)

- Owner request. Opening Reports the first time ran a full `render()` again after the late script loaded, then the dashboard drew without the v1.303 memo. Now the late-load step only draws the dashboard, and `renderDashboard` runs inside the same per-draw memo (`withRC`). Synthetic benchmark (4000 entries / 200 students): opening Reports ~750 ms -> ~250 ms.
- No calculation/data/storage/sync change. Old-vs-new visible text of Reports (all 4 sections) identical on synthetic data. Not tested on a real iPhone.

## v1.303 — Faster render (cache v368)

- Owner request. Synthetic benchmark (4000 entries / 200 students / 150 courses): `render()` 1109 ms -> ~270 ms.
- (1) `courseLessons`/`lessonsOf` results are memoised only while `render()` runs (after `recomputeAlloc`, cleared in `finally`); callers that sort get a copy. (2) Odometer card: O(n²) "previous reading" search replaced by a running per-vehicle map; one shared `Intl.NumberFormat("pt-PT")`.
- No calculation, data, storage or sync change. A differential check on synthetic data (old main vs new, all tabs' visible text) was identical. Not tested on a real iPhone.

## v1.302 — Student card label: "Lessons (1 h each)" (cache v367)

- The student profile stat "Completed lessons" counted 1-hour units (2h+2h+1h = 5) while the list below says "Completed lessons (3)" records. Label only changed to "Lessons (1 h each)"; no calculation, data or schema change.

## v1.301 — Fix: timer audio no longer mixes with other audio (cache v366)

- Owner heard several audios at once during a lesson. Cause found in source (not reproduced on a device): starting/resuming the session file did not stop the Dua/Islamic player, and a single fallback cue could play on top of a session file that was still playing (out of step / buffering).
- Now: `sessionPlay` pauses all page `<audio>`; `playCue` pauses a playing (non-finishing) session file before the single cue. Data impact: none. Tests: node --check/--test, browser checks. Not tested on a real iPhone.

## v1.300 — Startup performance, part 2 (cache v365)

- Builds on v1.299 (PR #413, scripts deferred in <head>). reports-dashboard.js, islamic-content.js and islamic.js are no longer in the startup script list: `loadLateJs()` adds them in order right after the page load event, or at once when Reports, Islamic or the Overview dua button is used; the Reports dashboard is drawn the first time Reports is shown. Still precached by the service worker.
- Layout reads during the startup render (lesson-progress centring, Log filter indicator, Log route) moved into requestAnimationFrame (no forced layout in the middle of rendering).
- Header image also gets fetchpriority="low" (app.js gets the bandwidth first).
- 173 dead CSS declarations (always overridden by a later identical selector) removed; computed styles of 15,594 elements on six tabs at 402/320 px unchanged apart from sub-pixel mid-animation values.
- Measured (Chromium, 4x CPU slowdown, ~1.6 Mbps/150 ms, 800 synthetic records, 3 runs): DOMContentLoaded v1.298 ~3.5 s → v1.299 ~2.1 s → v1.300 ~1.77 s. First paint of the empty shell ~0.94 s (v1.298) → ~1.41 s (v1.299) → ~1.30 s (v1.300); the lists appear only after app.js runs, so DOMContentLoaded is the number that matters.
- No data, accounting or visual change.

## v1.299 — Load: scripts deferred in <head> (cache v364)

- Performance audit (no behaviour change). The nine classic scripts moved from the end of `<body>` to `<head>` with `defer`: the browser now downloads them in parallel with the CSS/HTML and still runs them in the same order after parsing (before DOMContentLoaded), so shared globals keep working. Logo image gets `decoding="async"`.
- Audit findings NOT changed (risk/benefit): the app is already cache-first via the service worker (local FCP ~130 ms); styles.css is 405 KB raw / 78 KB gzip with ~16 KB of selectors that look unused by static scan (some are built dynamically, e.g. `.av0-5`), so no CSS was removed; the 3.2 MB audio is outside the shell and `preload="none"`; the real startup cost is `render()` on very large data (courseLessons/lessonsOf scans), which touches accounting and was left alone.
- Data impact: none. Tests: node --check, node --test, browser checks.

## v1.298 — Fix: car month line leaked into the lesson sheet (cache v363)

- Bug from v1.295: the "<type> · <month> amount" line inside each car button also rendered (unstyled, overlapping the car name) in the lesson "New record" sheet. It is now filled and shown only in expense mode. Regression test added.

## v1.297 — Log sort as one compact picker (cache v362)

- Owner-approved sample. The "Sort" disclosure (summary + floating select, which looked broken when open) became a single blue native picker in the list heading showing the current order ("⇅ Latest first"). Same #logSort select and options. Hidden while the Today route is shown (always time-ordered); record count hidden at ≤380px. Display only.

## v1.296 — Expense history: category summary and grouped list (cache v361)

- Owner-approved sample. History view of the expense sheet: a summary card (month / all-time switch reusing carSumRange) with the total of all categories, a category bar and rows (Fuel, Insurance, Maintenance, Other, Refund), and Manual vs Automatic totals with the app's car symbols. Same carSummary() numbers as before.
- The list is grouped ("This week", "Earlier this month", then by month) in one card per group; each row shows the record's own title (detail title/provider/... or note, else the type), a car dot, day and fuel details, amount and a chevron. Tapping a row opens it (no separate Edit button). "More" still loads older records.
- The old Manual/Automatic/Combined card is hidden in History. Display only; no data change.

## v1.295 — Expense sheet: month spending inside each car button (cache v360)

- Owner-approved sample. The one-line car summary card was removed; each car button now shows "<type> · <month>" and that car's spending (carSummary filtered by vehicle), with a pop-in tick on the selected car. A footer line shows both cars' total and a "History ›" link (opens the existing History view with the full summary). Display only; no data change.

## v1.294 — Expense sheet: calm iOS form (cache v359)

- Owner-approved sample. Expense mode of the record sheet: cream background, segmented type picker, plain large amount (no tinted card), quick amount buttons 20/40/60 € (set the amount field and fire input/change), car picker uses the app's own Manual/Automatic car symbols (tagSvg) instead of the 3D gear images, a one-line "<type> · <month>" Manual vs Automatic summary with symbols, labels and split bar (the full summary card remains in History), navy Save and a red text Delete.
- Same fields, IDs, calculations and saving; display only. No data change.

## v1.293 — Log Today as a route (cache v358)

- Owner-approved sample. With the Today filter (and no search), today's lessons are drawn as stops on a road in start-time order: pins coloured by car (Manual blue, Automatic purple, done green), a green stretch over finished lessons, and a yellow car at the first lesson not yet done (green car when all are done). Each stop keeps the normal record row, so tap, Mark paid and swipe-to-pay work as before; the date is dropped from the row's detail line.
- Today's expenses are listed under "Spent today" in the same card (new on the Today filter; other filters unchanged).
- The small dashes beside the lessons ring are hidden (the route shows the same).
- Display only; no data change.

## v1.292 — Log: lessons-today ring instead of greeting (cache v357)

- Owner-approved sample B. The greeting ("Good morning" / "N lessons still ahead") was replaced by a progress ring (done/total of today's lessons), "N to go" / "All done" / "No lessons today", the next lesson's start time, and one small dash per lesson (up to 12). Display only.

## v1.291 — Fuel report: lesson hours done per car (cache v356)

- New row "Lesson hours done" above "Fuel cost per lesson hour" (the same hours that figure already divided by: completed lessons only, via totals()). With "All" selected and more than one car, a split bar and legend show hours per car (Manual blue, Automatic purple).
- Display only; no calculation or data change.

## v1.290 — Fuel report: earlier odometer reading as start point (cache v355)

- Owner-approved calculation change. When a car has exactly one odometer reading in the selected period, consumption, distance and fuel cost per km now use the last reading before the period as the start point, plus the fill-ups bought between that reading and the period (that fuel was driven in the period). Before, a car with only one reading inside the period showed "add 1 more odometer reading" even when older readings existed.
- Unchanged: cars with two or more readings in the period (same results as before); the hero fuel cost, litres and average price (period-only). Summary tab per-car table (carCostRows) unchanged.
- New test tests/fuel-km-anchor.test.js. No stored data changed.

## v1.289 — Fuel report: steady rows and clearer missing-reading notice (cache v354)

- Fuel rows no longer disappear when odometer data is missing; they show "–" in a muted colour, so the layout stays the same between cars.
- "Distance per litre" row merged under Consumption as a small second line (same value).
- "Fuel cost per km" has a hint: "Fuel used between odometer readings" (explains why it differs from the month's fuel cost).
- "Finish your fuel data" became an "Odometer reading needed" notice with an icon; no bullet, no side stripe.
- Known limitation (unchanged, owner decision pending): consumption/distance use only odometer readings inside the selected period, so a car with one reading this month shows "add 1 more" even if an earlier month has readings.
- Display only; no calculation or data change.

## v1.289 — Decimal fields accept a comma (2026-12-14)
- Owner on iPhone: could not type 33.62 in Litres — the keypad only offers a comma and `type="number"` fields drop it when the page language is not the phone's. The 14 money/decimal inputs (Amount, Litres, Price per litre, Odometer, Hourly rate, student rate, car default rates, receive amount/rate, course hours/price/first payment, course payment) are now `type="text"` with `inputmode="decimal"` and `data-dec`. A comma is turned into a dot as you type; other characters are dropped; one dot only. `num()` already read both. Course form and the Amount change handler now read through `num()`. Min/step attributes no longer apply; the save handlers already check amounts. Integer fields (minutes) unchanged. Settings rate rows keep their styling.
- Not tested on a real iPhone.
- Files: index.html, app.js, styles.css, sw.js (cache v354), tests, this file.

## v1.288 — Log: calm, fresh look with smooth motion and swipe to mark paid (cache v353)

- Owner-approved sample. Warm off-white page while the Log tab is open; softer tints, 24px radii, spring-style press feedback.
- Greeting line under Add expense ("Good evening" + "N lessons still ahead" / "All lessons done" / "No lessons today").
- Filters became a segmented track with a sliding white indicator; order Today, All, Unpaid, Expenses, Lessons, Paid, Courses (same data-lf values).
- Summary card shows lesson value (counts up when it changes), Lessons done, Collected and Spent.
- Swipe an unpaid lesson row left past ~80px to mark it paid: it programmatically clicks the existing Mark paid button (same markPaid path, no new accounting). A swipe never opens the record; a tap still does. Vertical scrolling is unaffected (touch-action: pan-y).
- All motion is disabled under prefers-reduced-motion. No storage or data change.

## v1.287 — Log: light summary card, compact filter row (cache v352)

- Owner-approved sample "A". Search field folds behind a round search button (tap to open; stays open while it has text); filters in one scrolling row next to it.
- Summary card: date, today's lesson value as the large figure, and two pills — lessons done and money spent today. Road progress line and the Payment & expense totals disclosure removed; Collected, Outstanding and Hours elements kept hidden for compatibility (still computed).
- Schedule heading simplified (count hidden, Sort as a text button). Display only; no data change.

## v1.286 — Log page restored to v1.284 design (cache v350)

- Owner preferred the previous Log design, so the v1.285 iOS redesign (PR #398) was reverted.
- Kept from v1.285: "Expenses today" (inside Payment & expense totals) uses carSummary() for today; it previously counted completed lessons' fees as expenses. Regression test tests/log-expenses-today.test.js.

## v1.284 — Next lesson card: transparent gear icon (cache v348)

- The blue/purple tile behind the transmission icon on the Overview Next lesson card was removed: the gear icon and its MANUAL/AUTO label now sit directly on the card. Display only.

## v1.283 — Type weights unified and dead CSS removed (cache v347)

- Font weights across the whole app collapsed to three steps (400 / 500 / 600; the old 650–900 values became 600), so headings and names no longer all look equally heavy.
- 1,159 CSS declarations that a later rule with the identical selector always overrode were removed (styles.css 396 KB → ~370 KB). Rules using :is/:where/:has/:not, rules inside @media/@supports, fallback declarations and custom properties were left untouched. Verified: computed styles of 15,228 elements across all six tabs at 402 and 320 px were identical before and after the removal.
- Display only; no JavaScript, storage or data change.

## v1.282 — Expense sheet: compact car picker (cache v346)

- In the expense sheet the two large gear-art tiles (84px) became a compact two-button row (36px icon, name, last odometer reading). Same buttons, same selection behaviour and data; smaller amount figure. Display only.

## v1.281 — Expense sheet: month summary follows the record's date (cache v345)

- The "Expense · month" spending summary now uses the month of the record being edited (it always used today's month, so editing a November expense showed December). It refreshes when the date changes; the title says "Expense" like the category chip; amounts show two decimals; lighter type. Display only, no data change.

## v1.280 — Log chips fit two rows on small phones (cache v344)

- At ≤380px the Log filter chips use smaller padding and 13px text so the seven chips fit in two rows instead of three. Display only, no data change.

## v1.279 — Log: road-style progress, navy actions, compact payment rows (cache v343)

- Log tab: navy Add expense button with amber plus; chips wrap instead of fading out; summary card gets a dashed road line with a car that advances as collected cash grows (collected ÷ collected + outstanding, today's lessons); list heading "Schedule" with a dashed divider; no outer white card; rows vertically centred, "Mark paid" sits inline at the row end (amber pill), rows fade in one after another (disabled with prefers-reduced-motion).
- Data impact: none. Display only; no storage, accounting or sync change.

## v1.278 — Log: "Today's performance" label removed (2026-12-12) (cache v342)
- Removed the "TODAY'S PERFORMANCE" heading above the three numbers in the Log summary card (owner request). Display only. Not tested on a real iPhone.

## v1.277 — Student profile: past lessons are not "upcoming" (2026-12-12) (cache v341)
- A past lesson that was not completed (marked not done, or never confirmed) was shown as the student's "Next" chip, the "Upcoming lesson" card and in "Upcoming lessons". Upcoming now means not done AND not in the past; past not-completed lessons are listed in their own "Not completed (N)" section on the Lessons tab, so nothing disappears. Display only; no data or accounting change. Not tested on a real iPhone.

## v1.276 — Log list polish (2026-12-12) (cache v340)
- Checked the v1.275 Log with paid, unpaid, fuel and parking rows under the "All" filter and the expanded payment totals. Fixed: date group headers (TODAY · SAT, 12 DEC) had no padding; expense icon tiles were not the same size as the lesson car tiles; the repeated "Student total: N h" line is now hidden in the Log list. Display only. Not tested on a real iPhone.

## v1.275 — Log: car tile first, grouped list, light performance card (2026-12-12) (cache v339)
- Lesson rows in the Log now start with the car tile (Manual/Auto icon) instead of the letter avatar and the icon after the name (`recordHTML` markup change: letter avatar span removed, `carTag` moved to the front). Rows sit in one grouped rounded list with hairlines; "Mark paid" is a small pill under the amount. The dark navy "Today's performance" box is now a light card with dark numbers and the value in blue. Display only; no data or accounting change. Not tested on a real iPhone.

## v1.274 — Log: title row removed (2026-12-12) (cache v338)
- Removed the "Log" title and ⋮ button row at the top of the Log tab (owner request). Settings stay reachable from the gear in the app header; `#logMenuToggle` is kept as a hidden element so existing code keeps working. No data change. Not tested on a real iPhone.

## v1.273 — Log: wide Add expense button restored (2026-12-12) (cache v337)
- Owner prefers the original wide blue "Add expense" button under the Log title; restored it (same `id="addRecordBtn"`). The large "Log" title, ⋮, fading chips and compact rows from v1.270 stay. No data change. Not tested on a real iPhone.

## v1.272 — Stale-stylesheet self-heal (2026-12-12) (cache v336)
- styles.css now ends with `:root{--css-ver:NNN}` (must equal the footer release number; checked by tests/version-parity.test.js, so bump it every release). At start-up app.js compares it with the footer; on a mismatch (new page, old CSS, as on the owner's iPhone after v1.270) it clears the caches, unregisters the service worker, re-fetches styles.css/app.js and reloads once per release. No data change. Not tested on a real iPhone.

## v1.271 — Service worker prefers the current cache (2026-12-12) (cache v335)
- The shell lookup for scripts/styles searched all caches in creation order, so during an update an older release cache could still answer and a new index.html could get the previous styles.css (seen on the owner's iPhone after v1.270: new Log markup, old CSS). It now looks in the current release cache first. Cache name bumped so every device reinstalls the shell cleanly. No app or data change. Not tested on a real iPhone.

## v1.270 — Log tab header and rows cleaned up (2026-12-12) (cache v334)
- Log tab now matches Calendar/Students: large "Log" title with round ⋮ and + (the + keeps id `addRecordBtn`); eyebrow, helper text and the wide "Add expense" button removed. Filter chips fade at the right edge to show they scroll. Lesson rows: initial-letter avatar hidden (car icon stays), status is plain coloured text instead of a pill, "Student total" line hidden in the Today filter only. Display only; no data or accounting change. Not tested on a real iPhone.

## v1.269 — Calendar helper texts removed (2026-12-12) (cache v333)
- Removed "Send lesson reminders" label, the "Tap the green button…" footer and "Tap a time to book it for 1 hour." Count ("N to send") and the empty-state "No full free hour" remain. Text only; no behaviour change. Not tested on a real iPhone.

## v1.268 — Calendar day strip count badge (2026-12-12) (cache v332)
- Day view date strip: for days with 6+ lessons the count number was drawn as a second date circle (solid blue disc when selected, ring when today, number invisible). Now plain bold number. CSS only; no data change. Not tested on a real iPhone.

## v1.267 — Next Day list matches Today (2026-12-12) (cache v331)
- Overview Next Day rows now use the Today layout: status dot, car icon first, bold time + name, plain status text (Paid/Unpaid/Completed), round WhatsApp button, one list with hairline separators (no per-row cards). When two lessons are back to back (end = next start) and the car type changes, a "Switch car · Automatic → Manual" hint is shown between them. Header summary now reads "N lessons · Xh · Y unpaid". Display only; no data, storage or accounting change. Not tested on a real iPhone.

## v1.266 — Edit/Add student sheet and profile lesson rows (2026-12-12) (cache v330)
- Edit/Add student: on phones the dialog was mis-positioned (top cut under the status bar, gap below, opened scrolled past the name field). It is now a bottom sheet with a sticky header and sticky Cancel/Save bar; section labels in blue caps; helper texts removed (kept "Applies to new lessons only."); Delete student is a plain red text action inside the scroll area. Student profile lesson rows: full date/time visible and "Mark paid" is a slim full-width action. Only text removed from index.html; no ids, handlers, data or accounting change. Not tested on a real iPhone.

## v1.265 — Student profile: icon tab bar (2026-12-12) (cache v329)
- The profile's Overview / Lessons / Courses / Payments tabs were plain text buttons with a pill. Now an iOS-style tab bar: icon above label, grey inactive, blue active with a light tint, solid white, thin top border. CSS only (icons are CSS masks); buttons, IDs and handlers unchanged; no data change. Not tested on a real iPhone.

## v1.264 — Student profile: tab bar stays at the bottom (2026-12-12) (cache v328)
- On short tabs (Lessons, Courses, Payments with little content) the Overview/Lessons/Courses/Payments tab bar floated in the middle of the profile with a large blank area below it. The profile dialog is now a flex column so the tab bar is always pinned to the bottom. CSS only (`#profileDialog[open]` display:flex; closed dialog stays hidden). No data change. Not tested on a real iPhone.

## v1.263 — Small-screen fixes from a multi-state audit (2026-12-12) (cache v327)
- Audited Overview (7 lessons, Bangla and long names, WhatsApp), Settings, New record, New expense, Student dialog, Reports (Fuel/Students/Data), Full-Time tab at 402 and 320 with synthetic data. Fixed: "Maintenance" truncated at 320 in New expense; native "Choose File" button on Full-Time import now styled. CSS only. Not tested on a real iPhone.

## v1.262 — Next lesson: long names no longer run under the car badge (2026-12-12) (cache v326)
- Checked the Next lesson card with a WhatsApp button, a long student name and the timer start flow at 402 and 320. Fixed: long names overlapped the new Manual/Auto badge. CSS only. Not tested on a real iPhone.

## v1.261 — Overview: car type first in rows, big badge on Next lesson (2026-12-12) (cache v325)
- Today's lessons list: the Manual/Automatic icon now sits at the start of each row (after the status dot) instead of after the name. Next lesson card: a large Manual/Auto badge (icon + label) fills the empty space on the right so the next car type is clear at a glance. Markup change in two templates in app.js plus scoped CSS; no data, schema or accounting change. Not tested on a real iPhone.

## v1.260 — Dead CSS removed (2026-12-12) (cache v324)
- Removed 83 CSS rules and trimmed 99 selectors that only target 19 classes used nowhere in HTML/JS (callegend, dashhero, formhint, fuelbig, fuelcard, fuelhead, lesson-time-help, lgnum, log-toolbar, payment-add, profile-content, record-date-shortcuts, record-panel-title, remindchip, rep-hint, student-card, student-performance, studentacts, veh-chev). Selectors using :is/:where/:has/:not were never touched. styles.css 5136 → 5046 lines. Verified by comparing the computed style of every element on all 6 tabs at 402 and 320 before/after: identical except clock-driven items. No JS, markup or data change. Unused JS functions (agendaHTML, courseSummaryHTML, inPeriod, matchPhone, timerBeep, timerCancel) deliberately left. Not tested on a real iPhone.

## v1.259 — Students and Reports in the unified design (2026-12-12) (cache v323)
- Students and Reports now match Calendar and the lesson screen: grey segmented controls with white selected pill, white bordered search/select fields, bordered cards, blue section labels. CSS only, scoped to `#students` and `#reports`; no markup, data or accounting change. Not tested on a real iPhone.

## v1.258 — Car icon visible everywhere (2026-12-12) (cache v322)
- All-screens audit (390/320, synthetic data): no page overflow. Fixed the empty blue car badge on the Overview "Next lesson" card and the grey icon on past Calendar timeline rows. CSS only; no data change. Not tested on a real iPhone. Students/Reports still use the older grey style (not changed).

## v1.257 — Log list: row layout hardened (2026-12-12) (cache v321)
- Log rows with a "Mark paid" button no longer depend on the 420px media query for their column layout; the button has a fixed height so it cannot grow into a huge box (owner screenshot showed a broken Today row). CSS only; no data change. Cause not reproduced in WebKit; not tested on a real iPhone.

## v1.256 — New lesson: native student list removed (2026-12-12)
- Owner: the app hangs when the Student name field is tapped (happened twice). The field also carried a native `<datalist>` of every student (iOS builds and shows its own picker on focus, which is known to be slow with many options), on top of the app's own suggestion list. The datalist and its per-render rebuild are removed; the app's own suggestions (name or number) stay. Not reproduced in Chromium (no pause there); unproven on a real iPhone.
- Files: index.html, app.js, sw.js (cache v320), this file.

## v1.255 — Student suggestions can no longer be picked by a delayed tap (2026-12-12)
- Owner: after typing a number the app paused, then a student name (who has no number saved) appeared in the name field together with that student's usual 30 min / Auto / rate. Nothing in the code fills a name from a number that is not saved, so the likely path is the suggestion list: a tap queued during the pause landed on a suggestion once the list re-rendered. Suggestions picked from an event older than 0.4 s are now ignored, and the phone field only suggests from 6 typed digits (typing "+351" listed everybody). Not reproduced; unproven on a device.
- Files: app.js, index.html, sw.js (cache v319), tests/student-sid.test.js, this file.

## v1.254 — A typed phone number is no longer attached to a name silently (2026-12-12)
- Owner: typing a new number in New lesson filled in the name of a saved student that the number did not belong to. The lookup is exact (last 9 digits), so that student already had this number saved. The old and current rule attached a typed number to a saved student who had none whenever the typed name matched, without asking, so a number could end up on the wrong student. Now the app asks first ("Save <number> as the phone number of <name>?"); Cancel stops the save.
- Existing data is not changed or checked by this release. The owner should look at the Students tab for the student whose name appeared and compare the number.
- Files: app.js, index.html, sw.js (cache v318), this file.

## v1.253 — Faster full render (2026-12-12)
- Owner: the app paused for seconds while booking. Measured in Chromium with synthetic data (4000 entries, 200 students, 150 courses): one full `render()` took about 1.2 s (about 4–7 s on a phone), and it runs after every cloud sync merge, restore or save. Cached date and euro formatting, normalised-name lookups and the per-call student-name ambiguity check; render is now about 0.65 s on the same data. Behaviour is identical. Not the whole fix: `courseLessons`/`lessonsOf` still scan all entries per course/student. Unproven on a real iPhone that this was the owner's pause.
- Files: app.js, index.html, sw.js (cache v317), tests/student-match.test.js, this file.

## v1.252 — Booking phone field: no iOS contact AutoFill (2026-12-12)
- Owner on iPhone: after typing a phone number in New lesson and tapping the name field the app paused for a couple of seconds, then the name of the saved student with that number appeared. The name fill itself is by design (the phone identifies the saved student). The pause was not reproducible in Chromium (a keystroke takes ~4 ms with 4000 lessons and 200 students). Most likely iOS: the phone field had autocomplete="tel", which makes Safari look up Contacts AutoFill. It is now autocomplete="off". Unproven on a device.
- Files: index.html, sw.js (cache v316), this file.

## v1.251 — Upcoming lessons list redesigned (2026-12-12) (cache v315)
- Calendar "Upcoming lessons" / Today's students: flat rows in one card per day with fixed columns (time | car icon | name | amount). Car icon is now its own column; "Course" moved to the detail line; "Mark paid" is a small pill. CSS scoped to `#calendar`; markup change only in `bookingHTML`. No data, schema or accounting change. Not tested on a real iPhone.

## v1.250 — Lesson screen: rate helper text removed (2026-12-11) (cache v314)
- Removed "Filled from your car rates in Settings. You can change it." under Hourly rate (owner request). The rate is still prefilled from Settings and editable. Files: index.html, sw.js, this file, AGENT_SYNC.md.

## v1.249 — Lesson screen: three helper texts removed (2026-12-11) (cache v313)
- Removed "Name or phone: one is enough.", the "Lesson time" title and "Start time updates End automatically…" from the New record screen (owner request). Behaviour is unchanged (End still follows Start; name or phone is still enough). Files: index.html, sw.js, this file, AGENT_SYNC.md.

## v1.248 — Calendar in the unified design (2026-12-11) (cache v312)
- CSS only, scoped to #calendar: cards with 0.5px line and 16px radius, grey segmented Month/Week/Day, tinted selected day, section titles 18px. Display only. Files: styles.css, index.html, sw.js, this file, AGENT_SYNC.md. Not checked on a real iPhone.

## v1.247 — Lesson (New record) screen in the unified design (2026-12-11) (cache v311)
- CSS only, scoped to non-expense mode: cards for each section, segmented Single/Multiple, tinted time summary, blue duration chips and Save, white Paid/Completed cards. Gear car pictures and all logic unchanged. Files: styles.css, index.html, sw.js, this file, AGENT_SYNC.md. Not checked on a real iPhone.

## v1.246 — Calendar polish (2026-12-11) (cache v310)
- Removed the calendar legend (Course/package, Holiday, Money due). Manual/Automatic tags are now gear-knob icons (blue / violet). Day-strip lesson counts are dots (a number above 5). Completed/past lessons in the day timeline are full-contrast with a green tick. Display only. Files: app.js, styles.css, index.html, sw.js, tests/calendar-today-view.test.js, this file, AGENT_SYNC.md.

## v1.245 — Lesson summary card stays in step with the time fields (2026-12-11) (cache v309)
- Bug: after a free slot was picked or "Add lesson" set Start/End from code, the "New lesson" summary card kept 10:00–11:00 while the fields showed the real slot. syncDur() and the quick date buttons now refresh the card. Display only; saved times were always read from the fields. Files: app.js, tests/lesson-preview-sync.test.js, index.html, sw.js, this file, AGENT_SYNC.md.

## v1.244 — Lesson car cards made compact (2026-12-11) (cache v308)
- CSS only: 52px picture beside the Manual / Auto name instead of a large stacked card. Files: styles.css, index.html, sw.js, this file, AGENT_SYNC.md.

## v1.243 — Lesson screen car cards: picture and Manual / Auto only (2026-12-11) (cache v307)
- New record (lesson) car cards show the gear picture and "Manual" / "Auto"; plate, km and transmission lines hidden there. New expense picker unchanged. Display only; the time-summary mismatch seen on the lesson screen is not addressed here. Files: app.js, styles.css, index.html, sw.js, this file, AGENT_SYNC.md.

## v1.242 — Illustrated gear knobs in the car picker (2026-12-11) (cache v306)
- New original SVG illustrations (manual 1-5/R knob, automatic knob on P/R/D/N plate) replace the uploaded vehicle photos in the New expense picker only. Saved vehicle photos and data are untouched and still show elsewhere. Files: app.js, styles.css, index.html, sw.js, this file, AGENT_SYNC.md.

## v1.241 — Vehicle photos shown whole; amount card centring hardened (2026-12-11) (cache v305)
- CSS only. Vehicle photos in the New expense car picker use a 76px white tile with object-fit contain. Amount label and input forced to full width, centred. Owner saw an off-centre amount on a real iPhone that could not be reproduced in WebKit; not verified on device. Files: styles.css, index.html, sw.js, this file, AGENT_SYNC.md.

## v1.240 — Gear icon visible in the New expense car picker (2026-12-11) (cache v304)
- CSS only: the vehicle option icon (gear knob) was hidden by an older rule; now shown at 40px. Files: styles.css, index.html, sw.js, this file, AGENT_SYNC.md.

## v1.239 — Manual/Automatic gear-knob icons (2026-12-11) (cache v303)
- Original SVG gear-knob icons (manual H-pattern knob, automatic knob on slot) on the New expense car toggle and summary rows. Display only; not copied from the owner's reference photos. Files: index.html, styles.css, sw.js, this file, AGENT_SYNC.md.

## v1.238 — New expense, Apple-style final design (2026-12-11; owner approved the sample) (cache v302)
- Order: category icon tiles, Amount, car choice, spending summary, Date, details. The summary is a grouped list (Manual, Automatic, Combined total; each opens its records) with a two-colour share bar. The Amount card is tinted blue for Manual and violet for Automatic. iOS blue is used for the selected category and Save. No dark mode (not in this PR).
- Display only; no data change. Files: app.js, index.html, styles.css, sw.js, this file, AGENT_SYNC.md. Not tested on a real iPhone.

## v1.237 — New expense redesign (2026-12-11; owner approved the sample) (cache v301)
- Summary is always open again (no collapse button): one card with Manual and Automatic side by side and Combined underneath; tapping any of them still lists its records. One palette: navy for the selected category and text, blue for Manual, violet for Automatic. The car options show the last odometer reading. Amount hero and Save as in v1.236.
- Display only; no data change. Files: app.js, index.html, styles.css, sw.js, this file, AGENT_SYNC.md. Not tested on a real iPhone.

## v1.236 — New expense polish: amount hero, collapsible car summary, car colours (2026-12-11; owner "Do it") (cache v300)
- Amount is a navy card with a large centred white figure. The Manual / Automatic / Combined summary starts collapsed as one line ("Combined … · Show cars") and opens on tap (always open in History). Manual cards are tinted blue and Automatic purple, and the Automatic choice in the car switch turns purple. Save was already disabled until an amount is entered.
- Display only; no data change. Files: app.js, index.html, styles.css, sw.js, this file, AGENT_SYNC.md. Not tested on a real iPhone.

## v1.235 — New expense: tap a summary card to see its records (2026-12-11; owner request) (cache v299)
- The Manual, Automatic and Combined cards are buttons. Tapping one lists the records behind it (same category and Month / All time as the cards, newest first, with their total); tapping a row opens it for editing; tapping the card again closes the list. Read-only display; no data change. Files: app.js, index.html, styles.css, sw.js, tests, this file, AGENT_SYNC.md. Not tested on a real iPhone.

## v1.234 — Press feel for buttons (2026-12-11; owner request, CSS only) (cache v298)
- Every button, chip and radio card shrinks to 0.96 on press and eases back in 180 ms (ease-out); the newly selected tab or chip pops once in 220 ms. Written with `:where()` so controls that already have their own press or transition keep them. "Reduce motion" turns it all off. The "Saved" feedback is the existing toast.
- Not changed: lists are not staggered (Log and History open often). No data, logic or markup change. Files: styles.css, index.html, sw.js, this file, AGENT_SYNC.md. Not tested on a real iPhone.

## v1.233 — Students are identified by phone number; same names allowed (2026-12-11; owner instruction)
- Owner: "Always identify individual student by their phone number, not name." A phone number already could not be shared (v1.214). Now two students may have the same name if their phones differ.
- Student form: a same-name student needs a phone number (and the existing one must have one). When the second same-name student is added, existing lessons/courses that have no student id and carry that name are stamped with the first student's id (adds `sid` only; nothing deleted or rewritten otherwise).
- Booking (single, multiple): the phone number picks the student first; a name that belongs to several students without a phone is refused ("Enter the phone number"); a known name with a different new phone asks before creating a separate student. Recent-student chips carry the student (a short phone ending is shown for same names).
- Matching: records with a student id match by id; records without one match by name only when the name is unique. Student totals in the Log and the Reports attendance/student counts group by student id.
- Not changed: legacy package matching (by name), Full-Time register, storage keys, backup format. Synthetic tests only (tests/browser/phone-identity.mjs); the owner's live data was never read; not tested on a real iPhone.
- Files: app.js, reports-dashboard.js, sw.js (cache v297), index.html, tests, this file.

## v1.232 — New expense: calmer look (2026-12-11)
- Owner asked to calm the screen after a developer called it unprofessional. CSS only: one accent colour for every category (no per-category colours), flat cards with a hairline border, no glow shadows, no gradients on header/chips/vehicle card/Save, smaller title and amount, entry animations off. Layout, fields, data and behaviour unchanged. Not tested on a real iPhone.
- Files: styles.css, index.html, sw.js (cache v296), this file.

## v1.231 — Fix false "0 h available" when booking on a prepaid course (2026-12-11)
- Root cause (found from the owner's screenshot showing course 4.6 h, 3 h used elsewhere, yet "0 h available"): `stuIs` (added in v1.214) treated any object with a `name` as a student. Courses created from a payment carry `name:"Prepaid payment"` plus `student`, so a course passed as the reference matched no course at all and the pooled free hours became 0. `stuIs` now reads `student`/`sid` first when the object has a `student` field (lessons, courses), and `name`/`id` only for student records.
- Display and checks only; no stored data changed. Same bug affected saving/booking any lesson on such a course.
- Files: app.js, index.html, sw.js (cache v295), tests/student-sid.test.js, this file.

## v1.230 — Editing a course lesson no longer re-checks capacity when its course link and hours are unchanged (2026-12-11)
- Owner saw "needs 1 h of the course, but only 0 h are available" when saving an existing completed lesson that is already linked to a course. The save re-planned the allocation whenever the lesson's student id differed from the course's (same-name students), even though nothing changed. Now an unchanged link (same course id, same hours) is kept as is. A new or changed link is still checked exactly as before. The error text now also shows the course hours and hours used by other lessons, to diagnose any remaining case.
- Not reproduced with the owner's data (unavailable); verified with synthetic cases only. Not tested on a real iPhone.
- Files: app.js, index.html, sw.js (cache v294), tests/course-edit-unchanged.test.js, this file.

## v1.229 — New expense: spending by car (2026-12-11; owner request; released on the owner's "Live all")
- The month total on the expense sheet is replaced by Manual / Automatic / Combined cards for the selected category, with a Month / All time switch. History view shows all categories.
- Owner (2026-12-11): remove the Refund option. The Refund tile no longer appears for new expenses; old Refund records are kept, still open as Refund when edited, and the cards count them as Reports does (as spending).
- No data or schema change. Files: app.js, index.html, styles.css, sw.js (cache v293), tests, this file, AGENT_SYNC.md. Not tested on a real iPhone.

## v1.228 — Reports Summary: Cost by car (2026-12-11)
- New card compares each car for the selected period: total cost, fuel, other costs, litres, L/100 km, lesson hours, cost per hour. Read-only display; no stored data or existing calculation changed. Not tested on a real iPhone.
- Files: app.js, index.html, styles.css, sw.js (cache v292), tests/car-cost.test.js, this file, AGENT_SYNC.md.

## v1.227 — Fuel report: shorter missing-litres list (2026-12-10)
- Only the five newest fill-ups without litres are listed, then "+ N older fill-ups". Display only. Not tested on a real iPhone.
- Files: app.js, index.html, styles.css, sw.js (cache v291), tests/fuel-view.test.js, this file, AGENT_SYNC.md.

## v1.226 — Fuel report redesign (2026-12-10)
- Reports → Fuel: car selector (All / each vehicle), navy summary (fuel cost, litres, average price), "Finish your fuel data" card (per-car missing readings; fill-ups without litres open for editing), only computable rows shown, empty state, Add fuel button. Same kmStats/litreStats/totals calculations; in All, distance and consumption are hidden while any car with fuel has incomplete readings. No stored data changed. Not tested on a real iPhone.
- Files: app.js, index.html, styles.css, sw.js (cache v290), tests/fuel-view.test.js, this file, AGENT_SYNC.md.

## v1.225 — Log tab polish (2026-12-10)
- CSS only: navy "Today's performance" card with centred figures, chevrons on the totals row and Sort, round student initials, grey "Student total", status pills. No data, accounting or filter change. Not tested on a real iPhone.
- Files: styles.css, index.html (version), sw.js (cache v289), this file, AGENT_SYNC.md.

## v1.224 — Expense sheet polish (2026-12-10)
- Display only: no focus ring on Cancel when the record sheet opens (focus starts on the title), no stray line above Litres, no empty space under "Last reading". Not tested on a real iPhone.
- Files: index.html, styles.css, sw.js (cache v288), this file, AGENT_SYNC.md.

## v1.223 — Clean New expense, History and Edit, month total, update fix (2026-12-10; merged by owner instruction "Apply it"; not deployed until Pages succeeds)
- Expense sheet restyled to the owner-approved demo: Cancel / title / History header, five category tiles, navy amount card, one-row vehicle switch, plain grouped lists, full-width Save. Today/Yesterday quick buttons are hidden. Lesson form unchanged.
- History button opens the expense history inside the same sheet; each row says Edit. Month total uses totals().expenses (same definition as Reports). Display only; no stored data or accounting changed.
- Update fix: the revert/re-apply of v1.219 left sw.js at v283 while v1.221/v1.222 notes claimed v285/v286, so installed phones never saw v1.222. A test now requires sw.js to match the newest entry here.
- Not tested on a real iPhone.
- Files: app.js, index.html, styles.css, sw.js (cache v294), tests, this file.

## v1.222 — Fuel cost per lesson hour (2026-12-10)
- Reports → Fuel card: new row "Fuel cost per lesson hour" = Fuel expenses in the period ÷ lesson hours in the period (same hours as the Reports total). Display only; no stored data or accounting changed. An estimate, not a per-lesson measurement. Not tested on a real iPhone.
- Files: app.js, index.html, sw.js (cache v286), this file.

## v1.221 — Premium New expense again, safer CSS (2026-12-10)
- Re-applies v1.219 (premium New expense, side-by-side vehicles, Log polish) after the v1.220 rollback. Removed the iOS-risky bits: no backdrop-filter, no overflow-x:clip on the dialog, solid sticky header/bar colours. The cause of the earlier hang was never reproduced; not tested on a real iPhone.
- Files: app.js, index.html, styles.css, sw.js (cache v285), this file.

## v1.219 — Premium New expense + side-by-side vehicles + Log polish (2026-12-10; merged by owner instruction "Apply it"; not deployed until Pages succeeds)
- Combines the premium New expense redesign (display only; per-category accent, centred amount, side-by-side vehicle cards, frosted header/bar) with the v1.218 Log polish (expense icons, litres/km on Fuel, stacked Mark paid). No data shape change beyond v1.217. Not tested on a real iPhone.
- Files: app.js, index.html, styles.css, sw.js (cache v283), this file.

## v1.217 — New expense V2 + vehicles (2026-12-10; draft PR, not merged, not deployed)
- New optional data: `state.work.vehicles=[{id,name,transmission,plate,year,fuel}]` (inside `state.work`, so backup, restore and sync carry it with no merge-code change) and optional `vehicle` (vehicle id) on expense records. Two vehicles exist by default (ids `veh-m` Manual, `veh-a` Automatic) until the owner edits them in Settings → Car rates → Vehicles.
- Compatibility: records saved before this release have no `vehicle`; they resolve to the vehicle with their `car` transmission. Nothing is rewritten, deleted or reassigned. Expenses saved now keep `car` too, so older app versions still read them.
- Odometer previous reading, "+km", odometer warnings and consumption are now worked out per vehicle (never mixed).
- New expense: vehicle card with picker (name, registration, year, transmission, fuel, last odometer), Price per litre that works both ways (not stored; derived), and a Save button that names the category (Save Fuel Record / Expense / Insurance / Maintenance / Refund).
- New expense polish (from the owner's real-iPhone screenshot): the bar no longer double-counts the home-indicator space (blank gap under Cancel/Save), the form scrollbar line is hidden, categories are one scrolling row, Today/Yesterday quick dates, Amount and Odometer start empty (blur no longer puts a 0 back), Save is disabled and guarded until the amount is above 0, Enter moves to the next field, the focused field scrolls clear of the keyboard, Fuel shows an estimated economy (≈ L/100 km, from the litres of this fill and the distance since the last reading), and the Expense history is no longer shown inside the form (it is in the Log tab).
- Approved by the owner ("Do it"), additive and optional: per-category details stored as one object `detail` on an expense record (Expense/Other: title; Insurance: provider, policy, start, expiry; Maintenance: service, garage, nextDate; Refund: reason, related = id of an earlier expense). Notes (the existing `comment`) are now visible in the expense form. Editing an expense now opens the new expense layout. Old records have no `detail`; unknown keys inside `detail` are preserved on edit. Display only: nextDate/expiry do not trigger reminders. CSV export/import does not carry `detail` (the JSON backup does).
- Vehicles: add (Manual or Automatic car), hide/show (never deleted; hidden vehicles keep their records and still resolve), optional photo (resized to a 192 px JPEG thumbnail inside `state.work.vehicles[].photo`; synced and backed up with the rest, stays out of the repo). A vehicle's transmission is fixed once created.
- Owner feedback on the phone: the single vehicle dropdown was replaced by one card per vehicle, side by side (tap to choose; more than two scroll sideways); an empty details card is hidden; the category row starts at Fuel.
- Premium redesign (display only): category-coloured accent (Fuel blue, Expense violet, Insurance green, Maintenance orange, Refund rose) on the header glyph, category pill, hero Amount, selected vehicle card, insight tiles and Save button; large centred Amount at the top; frosted sticky header and action bar; live insight tiles; gentle sheet/pop/rise animations (all off with reduced motion). The Amount field moved out of the Fuel card into its own section (same id, same logic); the Fuel details card shows only for Fuel.
- Still open: Expense history inside the form is hidden (not removed); real iPhone check.
- Lessons (single and multiple booking) also use the vehicle card and save `vehicle`; the Manual/Automatic switch is hidden. Same-time clashes were already warned for any lesson.
- A student cannot be saved with a phone number (last 9 digits) that another student already has. Same-name students are still blocked: identity is still by name everywhere (see PR for the staged plan).
- Files: app.js, index.html, styles.css, sw.js (cache v277), tests/vehicles.test.js, this file.

## v1.216 — Log tab redesign (2026-12-10; draft PR, not merged, not deployed)
- Search box and filter chips (Today, All, Lessons, Expenses, Unpaid, Paid, Courses) replace the dropdown; records are grouped by day (Today, Yesterday, weekday date); the summary is compact; lesson cards no longer cut text ("Upcoming" moved to the second line).
- Display only: no stored data, accounting, filter rules or sort rules changed. `#logFilter` stays as a hidden compatibility control that the chips drive.
- Files: app.js, index.html, styles.css, sw.js (cache v280), tests/log-tab.test.js, this file. Version/cache numbers collide with draft PRs #326/#327; whichever merges later renumbers.

## v1.218 — Log tab polish (2026-12-10; draft PR, not merged, not deployed)
- Follow-up to v1.216 (these polish commits were pushed after #328 merged): expense rows get type icons and litres/km on Fuel, "Mark paid" stacks under the card on narrow phones, shorter summary labels, no repeated day-group counts. Display only; no data or accounting change.
- Files: app.js, index.html, styles.css, sw.js (cache v282), this file.

## v1.215 — Student identity, step 2 of 3 (2026-12-10; draft PR, not merged, not deployed)
- Lessons, courses, packages, profile figures, course-hour pooling/allocation, Record payment helpers, student rename and the Reports per-student rows now match a student by `sid`/id when both sides have one, and by name otherwise. Results are identical to v1.214 for every record today (names are still unique); the change only matters once two students share a name (step 3).
- Old records without `sid` are matched by name (so with two same-name students an old record would match both until step 3's owner check assigns ids). Nothing is rewritten.
- Not changed: accounting formulas, the rule that blocks a duplicate name, calendar/WhatsApp lookups other than via `stuOf`.
- Files: app.js, reports-dashboard.js, index.html, sw.js (cache v279), tests/student-match.test.js, tests/multiple-booking.test.js, tests/receive-payment.test.js, this file.

## v1.214 — Student identity, step 1 of 3 (2026-12-10; draft PR, not merged, not deployed)
- New lessons and new courses also store the student's id as optional `sid`. Names are still the key everywhere; nothing is matched, counted or paid differently yet. Old records have no `sid` and are not rewritten. Repeat copies and quick-add keep `sid`.
- A student cannot be saved with a phone number (last 9 digits) another student already has.
- Plan: step 2 = profiles, course hours and reports match by `sid` when both sides have one (name otherwise), with synthetic same-name tests; step 3 = allow the same name (after the owner checks old records and takes a backup). Each step is its own PR.
- Files: app.js, index.html, sw.js (cache v278), tests/student-sid.test.js, this file. Note: PR #326 (v1.213) also edits PROJECT_STATE.md, the version and sw.js; whichever merges second must renumber.

## v1.212 — Manual and automatic car (2026-12-10; owner approved the sample: "Apply it")
- New lessons and Fuel records have a Manual / Automatic switch. A record without `car` counts as Manual; existing records are not rewritten.
- Settings → Car rates: two default hourly rates (stored in `state.work.rates`). Manual uses the student's own rate first, then the manual default; Automatic uses the automatic default. Only NEW lessons are pre-filled.
- M / A marks on lesson lists; odometer warnings, distance and consumption are worked out per car; Log CSV has a trailing "Car" column.
- Not changed: course hours (usable for either car), accounting formulas, backup/restore and sync logic.
- Files: app.js, index.html, styles.css, sw.js (cache v276), tests/car-type.test.js, this file, AGENT_SYNC.md.

## v1.211 — Revert of v1.210 / PR #322 (2026-12-10; owner: "Delete 322 and related to everything. Go back to 321")
- All v1.210 multi-vehicle changes (code, styles, tests, notes) are reverted; the app is the v1.209 (PR #321) code. The version and cache move forward (v1.211, cache v275) only so installed phones pick up the change.
- No stored data is rewritten. A `vehicle` value saved while v1.210 was live is ignored by this code and is dropped if that record is edited.
- Files: app.js, index.html, styles.css, sw.js, tests, this file, AGENT_SYNC.md.

## v1.209 — Booking error no longer hides the control that fixes it (2026-11-28; owner screenshot, no text)
- When a course lesson needs more hours than the student's courses have left ("only 0.55 h are available…"), the message appeared in the dialog's fixed bottom area and the form had scrolled so that the Payment method buttons (Individual / Course hours) were hidden under it. The form now scrolls the Payment method row into view when that error is shown, so "Individual" can be tapped straight away.
- No rule changed: a lesson still cannot take more course hours than are left (no automatic split between course and individual). Files: `app.js`, `index.html` (v1.209), `sw.js` (cache v273), this file.

## v1.208 — Timer: no late "5 minutes left", never both announcements together (2026-11-27; owner: reopening near the end sometimes plays both messages)
- Reproduced with a fake clock in Chromium: reopening the app at 54:30 or 54:55 played the missed "5 minutes left" cue immediately and then the "lesson ended" cue 30 s / 5 s later, i.e. both messages together. The missed warning is now spoken only if the app is open within 30 s of the 50:00 mark; otherwise it is skipped (the end cue keeps its own rule: only within 20 s of 55:00).
- New `tests/browser/timer-cues.mjs` (real Chromium, fake clock, synthetic data) checks 8 reopen times and runs in CI. Not covered: the long session audio file path (needs a real audio unlock), iOS suspend/resume behaviour on a real iPhone.
- Files: `app.js`, `index.html` (v1.208), `sw.js` (cache v272), `tests/timer-voice.test.js`, `tests/browser/timer-cues.mjs`, the CI workflow, this file.

## v1.207 — Hardening against corrupt records (2026-11-27; owner relayed an expert's request to keep re-checking)
- A fuzz run (random, partly invalid synthetic datasets: null/blank/impossible dates, null names, text where numbers belong, unknown course ids, unusual types) found three places that threw on malformed data: `ensureStudents` (a student with a null name), `inSel` and `key` (an entry with a null date). They now treat a missing value as an empty string when **reading**; stored records are never rewritten or "fixed".
- Single-field corruptions of money fields (price/hours/amount/cost/rate as text, null, zero, negative, unknown course id) were checked and show no NaN/undefined/errors.
- Remaining finding, not fixed: a course whose `hours` is non-numeric or missing can show NaN in the profile (the app only creates courses through validated forms, so this needs hand-edited or corrupt data). New `tests/browser/malformed.mjs` (12 kinds of malformed records, run in CI) fails on the old code and passes now.
- Files: `app.js`, `reports-dashboard.js`, `index.html` (v1.207), `sw.js` (cache v271), `tests/browser/malformed.mjs`, the CI workflow, this file.

## CI — end-to-end flow test (2026-11-27; owner relayed the expert's request to re-check again)
- No app asset changed (no footer/cache bump). New `tests/browser/flows.mjs` (real Chromium, synthetic data only) drives the real UI/handlers: add student; book a 2-hour lesson (the student's rate pre-fills); complete it (income 40); Reports show 2 lessons and revenue 40; record a 100 € prepaid payment at 20 €/h (5 h block, 100 paid); two Fuel records with litres; JSON backup, wipe and restore (entries, students, courses and litres identical); Log CSV export has the Litres column and re-importing it adds no duplicates; timer start then tab switches; delete lesson. It asserts the numbers and fails on any uncaught/console error. Verified that it fails when litres saving is deliberately broken.
- The workflow runs it after the smoke test. Run locally: `node tests/browser/flows.mjs`.
- Not verified: the live GitHub Pages site could not be fetched from the cloud container (proxy), real iPhone / WebKit.

## v1.206 — styles.css dead-selector cleanup with proof (2026-11-27; owner: "Do all", audit finding: 321 KB stylesheet, ~31% applied)
- Removed 172 selectors that can never match (their class/id appears nowhere in the HTML/JS; dynamically built names such as `"av"+n` / `dc${n}` are kept). `styles.css` 329 KB -> 316 KB (about 4%).
- **Proof:** 68 screenshots (all six tabs, Reports views and the open Financial Reports, profile tabs and sheet, Receive payment, Edit/New student, New lesson/expense/fuel record, Edit lesson, Settings views, Calendar views, Islamic views; 390x844 and 320x568, synthetic data, fixed date) are pixel-identical before and after (`320/is-duas` varies between runs even without changes). Not covered: hover/focus states, error messages, the lesson-done dialog and timer bar, multi-booking, backup dialogs. A first attempt wrongly removed `.av1-4` / `.dc0-3` (class names built by concatenation); the screenshot comparison caught it and the dynamic-name detection was fixed.
- Four tests pinned CSS for elements that no longer exist (`.remindcount`, `.cal-slot strong`, the old Settings `.settings-toggle`, the old `.herogrid .hero-hidden`); they were updated to the current markup/selectors.
- Honest scope: a further experimental pass that dropped declarations overridden by later identical-selector rules saved ~11 KB with identical screenshots but broke 10 tests that pin the literal text of older rules, so it was not adopted. Most of the rest of the stylesheet is for other states and overlapping rules whose selectors still match; shrinking that needs a rewrite.
- Tools in `tools/css-audit/` (README explains the steps). Files: `styles.css`, `index.html` (v1.206), `sw.js` (cache v270), `tools/css-audit/*`, four tests, this file.

## CI — browser smoke test (2026-11-27; owner: "Do all")
- No app asset changed (no footer/cache bump). New `tests/browser/smoke.mjs` (real Chromium via Playwright, synthetic data only) opens all six tabs, the four Reports views, the student profile (+ "⋯" sheet), Receive payment, Edit student and New record at 390x844 and 320x568, and fails on any uncaught error, console error, horizontal overflow, or a Reports view showing another view's sections. Verified locally that it passes on clean code and fails on a deliberately injected error.
- The workflow now runs it after the node tests, and its `paths` filter was widened to `*.js` and `manifest.webmanifest` (before, changes to files such as `reports-dashboard.js` did not trigger CI at all).
- Run locally: `node tests/browser/smoke.mjs` (needs Playwright with Chromium).

## v1.205 — Self-audit fixes (2026-11-27; owner: an expert said issues remain)
- Accessibility: the Reports sub-tab buttons were marked `role="tab"` without linked tab panels or arrow-key behaviour (incorrect ARIA). They are now a plain group of toggle buttons (`aria-pressed`), like the period selector. Hygiene: 23 buttons without `type` now have `type="button"` (none were in a form, so no behaviour change).
- Audit findings that were checked and are fine: no duplicate ids, no inline `style` attributes, no images without alt, all JS files pass `node --check`, user-entered text inserted with innerHTML goes through `esc()` (the three remaining template uses are PDF text, `textContent` and a `confirm` dialog).
- Findings NOT fixed (owner decision / larger work): `styles.css` is ~321 KB and only ~31% of it is applied across a pass through the six tabs (older overlapping rules from many releases); `app.js` is ~266 KB in one file; most tests are static source checks rather than browser behaviour tests, and there is no browser smoke test in CI; nothing has been tested on a real iPhone/WebKit.
- Files: `app.js`, `index.html` (v1.205), `sw.js` (cache v269), this file.

## v1.204 — Reports sub-tabs and an iOS-style Summary (2026-11-27; owner: "Do it", after expert feedback that Reports was too crowded)
- Reports has a segmented control: **Summary** (money summary, activity tiles, Collect money, insights), **Fuel**, **Students** (student list + attendance) and **Data** (financial reports/charts, Data safety, backup/import/cloud, odometer, deleted lessons). Sections carry `data-rview`; CSS shows only the selected one. Every element id, render function, calculation and button (PDF/CSV/Share/Print, period selectors) is unchanged. The period selectors are hidden on the Data tab.
- Summary: one large "Lessons you taught" number with the change chip and 6-month bars, then a grouped list (Money received, Money spent, Profit from lessons, Cash left) with coloured icons and the explanatory note. The segmented labels keep one colour in every state (lesson from the v1.184-v1.190 iPhone repaint glitch).
- Navigating from Settings to a Data card (`data-sgo`) switches to the Data tab first. The selected tab resets to Summary on app start.
- Files: `app.js`, `index.html` (v1.204), `styles.css`, `sw.js` (cache v268), this file.

## v1.203 — Reports polish pass: one card system, student list (2026-11-26; owner: "Do all")
- Reports cards (Fuel, Data safety, Student performance, Prepaid balance row) now share one set of tokens (radius, padding, gap, shadow) declared once on `#reports`, instead of each release adding its own values.
- "Course prepaid balance" is a compact one-line row (label left, value right) instead of a tall, mostly empty tile.
- "Student performance" is a list, not a five-column table: name (wraps, never truncated) and earned on the first line; lessons, hours and "Due €" / "No balance" below. Shows the top 8 with a "Show all N students" button; searching shows every match. Same data and calculations as before.
- Honest scope: this consolidates the Reports page only. The 300 KB stylesheet still contains older overlapping rules for other screens; they are not rewritten.
- Files: `reports-dashboard.js`, `index.html` (v1.203), `styles.css`, `sw.js` (cache v267), this file.

## v1.202 — Litres column in the Log CSV (2026-11-26; owner: "do all")
- Log CSV export has a new last column **Litres** (empty when not entered). Log CSV import reads it for Fuel rows when present; CSV files without that column (all older exports) import exactly as before. Existing columns, their order and the duplicate check are unchanged.
- Files: `app.js`, `index.html` (v1.202), `sw.js` (cache v266), `tests/litres.test.js`, this file.

## v1.201 — Reports and student profiles count lesson hours (2026-11-26; owner: "do all")
- "Completed lessons" now follows the same rule as the Calendar/Overview/Log: 1 hour = 1 lesson (`unitsOf`). Changed: Reports tile, the Reports student-performance table, CSV/Share/PDF summaries, the student profile (stat list, Overview footer, Attendance "Lessons completed") and the Students list line. The Attendance done/missed table and the profile "Completed lessons (n)" list heading still count bookings (they list records).
- **Display only: no money, hours or booking data changed.** Old months will show larger lesson counts if they contained multi-hour bookings.
- Files: `app.js`, `reports-dashboard.js`, `index.html` (v1.201), `sw.js` (cache v265), `tests/lesson-hours-reports.test.js`, this file.

## v1.200 — "Data safety" summary in Reports → Data (2026-11-26; owner: "do all" except Active/Paused/Finished)
- New read-only card at the top of the Data section: whether the backup file is recent (<= 7 days), whether cloud sync is connected, and the date of the last daily cloud copy, with one verdict line and a "Back up now" button that calls the existing `backupNow()`. It only reads existing state; **backup, restore and cloud-sync behaviour are unchanged**.
- Files: `app.js`, `index.html` (v1.200), `styles.css`, `sw.js` (cache v264), this file.

## v1.199 — Faster tab switching (2026-11-26; owner: tapping a tab sometimes takes long)
- Measured with a synthetic 25-student / 600-lesson dataset under 4x CPU throttle in Chromium: the script part of a tab switch is ~10 ms; the time is browser layout/paint after the panel appears, and Reports was the slowest (~240 ms vs ~100 ms for the other tabs). Reports now uses `content-visibility:auto` on the sections below the summary, which roughly halved its switch time (median ~125 ms). Tabs also get `touch-action:manipulation` so a tap is handled at once.
- The slow taps on the owner's iPhone were not reproduced (no WebKit here); other causes such as iOS waking the page after being in the background cannot be excluded. Display/performance only; no data change.
- Also fixed: the "Course prepaid balance" tile did not span the full row (a more specific rule overrode v1.198's), and the Fuel card now has space above it.
- Files: `styles.css`, `index.html` (v1.199), `sw.js` (cache v263), this file.

## v1.198 — Fuel card in Reports and calmer Fuel form (2026-11-24; owner: "Do it directly")
- Reports: the seven loose fuel tiles are one **Fuel** card: Consumption (L/100 km) and Average price (€/L) as the two big figures; Litres filled, Distance per litre, Distance (odometer) and Fuel cost per km as rows; plain-language hints when litres are missing. All element ids are unchanged; no calculation changed.
- Fuel form: "Litres (L)" label, no number-spinner arrows on Amount/Odometer/Litres.
- Files: `app.js`, `index.html` (v1.198), `styles.css`, `sw.js` (cache v262), this file.

## v1.197 — Litres on Fuel records (2026-11-24; owner approved the sample)
- Fuel records have a new **optional** `litres` field (number, 2 decimals). The Fuel form shows "Litres (optional)" and, when both amount and litres are entered, the live panel shows the price per litre (flagged "check litres" below 0,80 or above 4 €/L).
- Reports (fuel tiles): Litres filled, Average price per litre, Consumption (L per 100 km), Distance per litre. Totals and price use only Fuel records that have litres. Consumption and distance-per-litre are shown only when **every** fill-up between the first and last odometer reading of the period has litres (otherwise they would be too low). Older records without litres are untouched and behave as before; no value is guessed.
- Storage: only the new optional `litres` on Fuel entries (data shape +1 optional field; backups/sync carry it with the entry). The Log CSV export/import format was NOT changed (no litres column yet).
- Files: `app.js`, `index.html` (v1.197), `sw.js` (cache v261), `tests/litres.test.js`, this file.

## v1.196 — Student hourly rate is the starting rate for new lessons (2026-11-23; owner: "Do number 1")
- The "Hourly rate" saved on a student was never used anywhere. It now pre-fills the rate field when a NEW lesson is booked for that student (and again if the student name is chosen/changed, until the owner types a rate). The owner can still change it; students without a rate behave as before.
- **No existing lesson, course or payment is touched.** Existing lessons keep their stored rate, course lessons keep the course rate (course price ÷ hours). The student form text now says so.
- Files: `app.js`, `index.html` (v1.196), `sw.js` (cache v260), `tests/student-rate.test.js`, this file.

## v1.195 — "⋯" sheet Cancel no longer clipped (2026-11-23; owner screen recording)
- The profile "⋯" action sheet was `position:fixed` inside the scrolling dialog body; on the iPhone the dialog clipped its bottom edge and cut the Cancel button in half. The sheet now sits directly in the dialog (absolute, full size) with a safe-area bottom margin. Markup moved only; ids, buttons and handlers unchanged.
- Files: `index.html` (v1.195), `styles.css`, `sw.js` (cache v259), this file.

## v1.194 — PDF, CSV and Share use the same plain names (2026-11-23; owner: "Do it for PDF CSV Share too")
- The exports now say Lessons you taught / Money spent / Profit from lessons / Money received / Cash left (and "Taught / Spent / Profit" in the monthly lines), matching the Reports card from v1.193. Values and formulas are unchanged; "Outstanding" keeps its name.
- Files: `reports-dashboard.js`, `app.js` (PDF summary cards), `index.html` (v1.194), `sw.js` (cache v258), this file.

## v1.193 — Reports hero card in plain words (2026-11-23; owner: "Do it for the report card")
- On-screen names only: Revenue (earned) → "Lessons you taught", Expenses → "Money spent", Net profit → "Profit from lessons", Collected → "Money received", Cash after expenses → "Cash left". Each has a one-line meaning, plus a tip explaining why received differs from taught (advance payments).
- **No calculation changed** (same ids and formulas). PDF/CSV/Share exports keep the original accounting names (unchanged; owner can decide whether to rename them too).
- Files: `index.html` (v1.193), `styles.css`, `sw.js` (cache v257), this file.

## v1.192 — Add/Edit student form layout (2026-11-23; owner approved the sample, without Status/Notes)
- Phones: the form is a bottom sheet with an initials avatar, Cancel/Save pinned at the bottom, and Delete moved to its own button under the form. New "WhatsApp number is the same as the phone" switch hides the WhatsApp field (checked for new students and for students whose WhatsApp is empty or equals the phone).
- Data: **no new fields** (no Status/Notes; the owner declined them). Saving with the switch on keeps an existing WhatsApp value only if it still equals the phone number, otherwise stores it empty (the app already falls back to the phone). All ids kept.
- Files: `app.js`, `index.html` (v1.192), `styles.css`, `sw.js` (cache v256), this file.

## v1.191 — Small polish from QA (2026-11-23; owner: "Do both")
- Log: the filter dropdown is now full width (its text was clipped). Bottom tab bar labels fit at 320px width.
- Student profile: the "+ Add payment" button in the Payments tab header was removed because "€ Record payment" now covers paying a course balance; "+ Add payment" is still available on the Courses tab card/summary.
- Display only. Files: `app.js`, `index.html` (v1.191), `styles.css`, `sw.js` (cache v255), this file.

## v1.190 — Profile tabs: constant label colour (2026-11-23; the flashing box was still reported after v1.189)
- The owner still saw a wrong-coloured box around tab labels on the iPhone. WebKit cannot be run in this environment, so the glitch was not reproduced. The tabs now keep one label colour in every state and show the active tab with a light pill behind it; with no colour change on the text, a repaint glitch cannot show an inverted label.
- Design note: the active tab changes from a dark navy pill to a light blue pill. Not verified on a real iPhone. Files: `index.html` (v1.190), `styles.css`, `sw.js` (cache v254), this file.

## v1.189 — Profile tabs: stop the flashing box around the label (2026-11-23; owner screen recording)
- The recording showed the highlight is not a text selection: on every tab switch a wrong-coloured box flashed around the label (iOS paint glitch while the button scaled/transitioned). The profile tab buttons now have no transition/transform, no shadow on the active tab, and tapping a tab no longer calls `scrollIntoView` on the bar.
- This is a diagnosis from the video; not reproducible in Chromium and not verified on a real iPhone. Files: `app.js`, `index.html` (v1.189), `styles.css`, `sw.js` (cache v253), this file.

## v1.188 — Profile tab labels cannot be selected (2026-11-23; owner: highlight still appears when pressing a tab)
- user-select:none (v1.184/185) and a `selectstart` handler (v1.186) did not stop iOS painting an inverted highlight on the tab labels. The four profile tab labels are now drawn with `::before{content:attr(data-l)}` (text in a pseudo-element cannot be selected); each button keeps `aria-label`, `data-ptab` and its handler.
- Not verified on a real iPhone. Files: `index.html` (v1.188), `styles.css`, `sw.js` (cache v252), this file.

## v1.187 — Record payment choice rows layout fix (2026-11-23; found in own QA)
- The "What is this payment for?" rows stacked the radio above centred text. They are now radio-left / text-left rows. CSS only; no data change.
- Files: `index.html` (v1.187), `styles.css`, `sw.js` (cache v251), this file.

## v1.186 — Stop iOS text selection on tab/button labels (2026-11-23; owner phone screenshot)
- CSS `user-select:none` (v1.184/v1.185) was not enough on the owner's iPhone: a quick double-tap still painted an inverted selection on tab labels. A `selectstart` handler now cancels selection that starts on buttons, tab bars and summaries, and `::selection` is made transparent there.
- Display/interaction only; no data change. Not verified on a real iPhone. Files: `app.js`, `index.html` (v1.186), `styles.css`, `sw.js` (cache v250), this file.

## v1.185 — Profile tab bar flush at the bottom (2026-11-23; owner phone screenshot)
- The sticky tab bar floated ~22px above the dialog's bottom edge (the dialog's own bottom padding), so lesson content showed underneath it. The dialog body now has no bottom padding and the bar carries its own, flush with the edge.
- Text-selection highlight blocked on all profile buttons (it still appeared on the tab labels).
- Display only. Files: `index.html` (v1.185), `styles.css`, `sw.js` (cache v249), this file.

## v1.184 — Profile fixes after the v1.183 phone check (2026-11-23)
- Tab bar: removed the extra bottom gap (safe-area padding was counted inside the dialog), stopped iOS text-selection highlight on tabs/buttons, and the start-time chip in lesson rows no longer wraps ("14:0 / 0").
- Display only. Files: `index.html` (v1.184), `styles.css`, `sw.js` (cache v248), this file.

## v1.183 — Student profile redesign (2026-11-23; owner approved the sample: "Do it")
- Profile header: initials avatar and status chips ("✓ Nothing owed" / "€ owed", "Next: today 14:00"). Main actions are now three: **＋ Lesson**, **€ Record payment**, **⋯**. The "⋯" opens an iOS-style bottom sheet with WhatsApp lesson/payment, Call, Add course and Edit student (same buttons and handlers, only moved).
- A progress ring shows course hours used; the four stats are one list; the Overview/Lessons/Courses/Payments tabs are a sticky bar at the bottom of the profile.
- Display only: no storage, data or calculation change. Existing element ids kept.
- Files: `app.js`, `index.html` (v1.183), `styles.css`, `sw.js` (cache v247), this file.

## v1.182 — "Record payment": clearer wording and an overpay split (2026-11-23; owner: "Do what you think best")
- "Receive payment" is now "Record payment". The choice rows read "Course balance · <course> · € still due" and "Advance for new lessons" (with a one-line explanation).
- Paying more than the course balance no longer errors: the balance is paid off and the rest becomes a new advance-credit course at the entered price per hour (two ordinary `coursePayments`/one course; no data shape change). Safety copy kept.
- Not done (suggested, not approved): merging "+ Add payment" into this button; Undo after saving.
- Files: `app.js`, `index.html` (v1.182), `styles.css`, `sw.js` (cache v246), `tests/receive-payment.test.js`, this file.

## v1.181 — Receive payment asks what the money is for (2026-11-23; owner approved the proposal)
- Receive payment now shows "What is this payment for?" when the student has a course with an amount still due: **Pay the course balance** (default; adds a payment to the oldest course with a balance, no new course, rejects more than the amount due) or **Prepay new lesson hours** (the previous behaviour, unchanged). Students without a balance see no change.
- No data shape change: the course choice writes a normal `coursePayments` entry. Safety copy is kept as before.
- Files: `app.js`, `index.html` (v1.181), `styles.css`, `sw.js` (cache v245), `tests/receive-payment.test.js`, this file.

## v1.180 — Log "Lessons done today" counts lesson hours (2026-11-22; owner: "Yes do it for log")
- The Log tab's "Lessons done today" tile now counts 1 hour = 1 lesson (`unitsOf`), like the Calendar and Overview. Reports and student profiles still count bookings. Display only.
- Files: `app.js`, `index.html` (v1.180), `sw.js` (cache v244), this file.

## v1.179 — Calendar 7-day strip counts lesson hours (2026-11-22; found while checking v1.177/v1.178 for missed places)
- The number under each date in the Calendar's 7-day strip still counted bookings (it showed 6 while the day summary said 7). It now uses `unitsOf` (1 hour = 1 lesson) like the rest of the Calendar. Display only.
- Known remaining place that still counts bookings (outside the agreed scope, awaiting the owner): the Log tab's "Lessons done today" tile; Reports and student profiles also count bookings by design.
- Files: `app.js`, `index.html` (v1.179), `sw.js` (cache v243), this file.

## v1.178 — Overview "Next Day" count uses lesson hours too (2026-11-22; owner: tomorrow has 5 hours, the card said 4 lessons)
- v1.177 counted a 2-hour booking as 2 lessons in the Calendar and Overview but missed the Next Day card. It now says "N lessons scheduled" with N = lesson hours (display only; the list below still shows bookings).
- Files: `app.js`, `index.html` (v1.178), `sw.js` (cache v242), this file.

## v1.177 — A 2-hour booking counts as 2 lessons in the Calendar and Overview day counts (2026-11-22; owner: did 7 lessons, the app said 6; chose "Calendar + Overview")
- The Calendar summaries (day / week / month: "7 lessons · 7 h · €…"), the number under each date, the "N lessons" count of the day list and the Overview "Today · N lessons" now count **1 hour = 1 lesson** (`lessonUnits` = booking hours rounded, minimum 1). The Overview progress dots show one dot per lesson hour ("5 of 7 lessons done"; a 2-hour booking has two dots in the same state). The Today list itself still lists bookings.
- **Not changed:** Reports "Completed lessons", student profile counts, hours, revenue, payments and every accounting calculation (they still count bookings / hours as before).
- Files: `app.js`, `index.html` (v1.177), `sw.js` (cache v241), this file.

## v1.176 — Timer: a missed "5 minutes left" voice still plays when you reopen the app before the lesson ends (2026-11-22; owner: no voice at 50 minutes)
- If the phone was locked or the app in the background at the 50th minute (iOS suspends it), the warning could not play then, and v1.145 dropped it when the app was reopened more than 20 seconds late. Now the missed "5 minutes left" voice plays once when you return, as long as the lesson is still running (before minute 55). After minute 55 the lesson still ends silently (no pile-up of voices). Timing itself is unchanged (it counts real elapsed time, so a late start does not matter).
- Unchanged limit: nothing can sound while the app is suspended; keep the app open and the screen on during the lesson.
- Files: `app.js`, `index.html` (v1.176), `sw.js` (cache v240), `tests/timer-voice.test.js`, this file.

## v1.175 — Fix: lesson sheet said "Save fuel record" (2026-11-22; owner screenshot)
- v1.174 changed the Save button to "Save fuel record" on the Fuel sheet but did not restore it, so a lesson opened afterwards still showed it. The label is now restored to "Save record" whenever the sheet is not a Fuel record. Label only; the button's action is unchanged.
- Files: `app.js`, `index.html` (v1.175), `sw.js` (cache v239), this file.

## v1.174 — Fuel sheet: live odometer helper (2026-11-22; owner approved the suggested design: "Do it")
- On the "New expense" sheet with **Fuel**: under the Odometer field a panel shows the **last reading** (value and date), **Since last fill +N km** and **Cost per km** (amount ÷ distance), updating as you type, and either "✓ Looks right" or an orange warning ("That is N km more than the last reading") with a tappable **Use 242 187 km** suggestion (the typed number with one digit removed that fits the plausible range). The Save button reads "Save fuel record" for Fuel. The pre-save confirmation from v1.173 stays.
- Display/validation helper only; no data or calculation change.
- Files: `index.html` (v1.174), `app.js` (`renderOdoLive`), `styles.css`, `sw.js` (cache v238), this file.

## v1.173 — Odometer typo warning (2026-11-22; owner: "Yes do the warning")
- Cause of the empty Reports distance: an odometer reading with an extra digit (2 421 870 instead of ≈242 187) made the later reading look lower. Now, when saving a **Fuel** record with a reading, the app compares it with the neighbouring readings and asks once ("Is X km correct? Save anyway?") if it is lower than the previous reading, far above it for the days between (2,000 km + 150 km per day), or higher than a later reading. Saving anyway is still possible; nothing is changed or deleted.
- Files: `app.js` (`odoWarning`), `index.html` (v1.173), `sw.js` (cache v237), `tests/odometer-warning.test.js` (new), this file.

## v1.172 — Odometer: show why the distance is empty and list the saved readings (2026-11-22; owner: "I did enter odometer values")
- The Reports distance/fuel-per-km tiles are computed (unchanged) from the odometer values of the records **inside the chosen period** (needs ≥2 readings, increasing). Because the owner's real data cannot be read from here, two diagnostics were added: a small hint under the Distance tile ("1 reading in this period · needs 2" / "Readings must increase"), and Reports → Data → **Odometer readings**, listing every saved reading (date, type, fuel €, km, change from the previous reading) so the owner can see exactly what is stored. No calculation or data change.
- Not changed (needs the owner's approval as a report definition): using the last reading before the period as the starting point.
- Files: `index.html` (v1.172), `app.js`, `styles.css`, `sw.js` (cache v236), this file.

## v1.171 — Reports: small tiles aligned (2026-11-22; owner screenshot of the three small tiles)
- Course prepaid balance / Distance / Fuel cost per km had labels of different length (2 vs 1 lines), so their values sat at different heights. All three tiles now have the same height, a two-line label area and the value on the same baseline at the bottom. CSS only.
- Files: `styles.css`, `index.html` (v1.171), `sw.js` (cache v235), this file.

## v1.170 — Smoother iOS-style swipe rows (2026-11-22; owner approved the interactive sample: "Do it in the app")
- Swipe rows on **Overview (Today)** and **Students** now use pointer events with a custom physics: the action tray grows with the finger (buttons widen, icons scale, labels fade in), iOS-style rubber-band resistance past the edge, a spring settle (response ≈0.35 s), velocity flick to open/close, a soft shadow edge, press highlight, one open row at a time, and a light haptic "tick" via a hidden `input[switch]` where the browser allows it (iOS 18 Safari; not guaranteed). On the Today list a **long swipe runs "Lesson done"** after a 2-second **Undo** snackbar (it clicks the normal Done button, so completion logic is unchanged). Reduced-motion = no animation.
- Button names: **Done → "Lesson done"**, **Paid → "Got paid"** (with icons); WhatsApp/Call unchanged. The same `data-done` / `data-pay` actions.
- Files: `app.js` (`swipeList` rewritten), `styles.css`, `index.html` (v1.170), `sw.js` (cache v234), this file.

## v1.169 — Reports polish (2026-11-22; owner approved the suggested layout: "Do")
- **Period** as a Month/Week/Year/All segmented control (drives the same hidden `period` select) with the month/week/year choice as a pill. **Hero:** under Revenue a "▲ 12% vs October" change against the previous period (existing `dashPrev`/`dashStats`; shown only when the previous period had revenue) and, for Month, a 6-month revenue bar strip. **Tiles:** the first four (hours, lessons, students, average per hour) are coloured icon tiles; prepaid balance, distance and fuel cost are smaller tiles. **Collect money:** a new list of the students who owe money (largest first, top 5, total in the header) from the existing `studentStats(...).unpaid`; tapping a row opens the profile, the round WhatsApp button opens the payment reminder (`payMsg`).
- No definition, calculation or storage changed; the new numbers are display-only reuse of existing functions.
- Files: `reports-dashboard.js`, `index.html` (v1.169), `styles.css`, `sw.js` (cache v233), this file.

## v1.168 — Calendar: "Free for a 1-hour lesson" and tidy WhatsApp reminders (2026-11-22; owner approved the suggestions: "Do both")
- **Available time** is now "Free for a 1-hour lesson": the free gaps are split into 1-hour start times (chips grouped Morning / Afternoon / Evening, 1-hour steps); tapping a chip opens a new lesson at that time with 1 hour (same `data-free` handler). Gaps under 1 hour are hidden behind "Short gaps (under 1 hour) · N" (orange chips). Gap calculation, working hours and prayer blocks are unchanged (`freeSlots`); only the display changed.
- **WhatsApp reminders** are a grouped list "Send lesson reminders · N to send": time, name, "2 h", and a round green WhatsApp button (same `waLink`/`lessonMsg`); after a tap the button turns grey ✓ ("Sent"). The sent marks are now remembered on this device (`localStorage` key `driving-log-pro-v1-reminded`, ids only, pruned to existing lessons); no lesson, payment or backup data changed.
- Not asked/done: choosing 2-hour starts in the chips (only 1-hour starts are listed; longer lessons can still be set in the form).
- Files: `app.js`, `index.html` (v1.168), `styles.css`, `sw.js` (cache v232), `tests/premium-calendar.test.js`, this file.

## v1.167 — Reports bottom: Data list and tidy Deleted lessons (2026-11-22; owner: "looks funny", approved sample)
- The cards at the bottom of Reports (Import, Backup & restore, Safety copies, Deleted lessons, Lesson recovery history, Cloud sync) are now behind one **Data** list: each row (with a one-line status such as "Last backup: today" / "Connected" / "N waiting") opens its card in place (accordion); Settings → Data shortcuts open the right card. The cards, buttons and handlers are unchanged.
- **Deleted lessons** are compact rows (name, date · time, "Deleted … · N days left") with a small blue **Restore** (same `data-restore-lesson` action, same 30-day rule); the first 3 are shown, "Show all N" expands. No data or restore-rule change.
- Files: `index.html` (v1.167), `app.js`, `styles.css`, `sw.js` (cache v231), this file.

## v1.166 — Reports and Islamic tabs in the iOS style (2026-11-22; part of the approved tab redesign)
- **Reports:** large "Reports" title (was "Business dashboard"), the period and month selects side by side, a slim PDF / CSV / Share / Print row, flat rounded cards; the navy summary card and all calculations/definitions unchanged. **Islamic:** transparent page, shorter banner, flat segmented Duas | Tasbih control; lists/players unchanged.
- Files: `index.html` (v1.166), `styles.css`, `sw.js` (cache v230), this file. No logic or data change.
## v1.165 — Calendar tab in the iOS style (2026-11-22; part of the approved tab redesign)
- Large "Calendar" title with a blue "+" (calls the same handler as the hidden "Add lesson" button), a segmented Month | Week | Day control, the four summary tiles hidden (the "N lessons · X h · € " caption already shows them), flat white rounded cards (date board, reminders, available time, timeline). No logic, data or handler changed.
- Files: `index.html` (v1.165), `app.js` (title button), `styles.css`, `sw.js` (cache v229), this file.

## v1.164 — Students tab in the iOS style (2026-11-22; owner approved the proposal: "Go")
- Large "Students" title with a blue "+" (`addStudentBtn`), iOS search field, a segmented filter **All | Owes money · N | Course · N** that drives the same `studentFilter` select (hidden), the sort select as a blue text control, and one grouped list: avatar, name, "N completed lessons · X h", orange "€ due" and grey "Course · N h left", `›` (opens the profile as before). **Call and WhatsApp are revealed by swiping a row left** (same swipe code as the Overview list, now shared: `swipeList`) or by keyboard focus. The three summary boxes are hidden (counts are in the segments).
- Same data, handlers (`data-student`), search/filter/sort logic. Display only.
- Files: `index.html` (v1.164), `app.js`, `styles.css`, `sw.js` (cache v228), this file.

## v1.163 — Working hours, Voice announcements and WhatsApp messages in the iOS style (2026-11-22; owner approved the sample)
- **Working hours:** Start / End rows with time fields on the right. **Voice announcements:** real switch (`voiceOn`), "▶ Test the 3 voices" row (`voiceTest`), a "What you will hear" list (start 0 min, 5 minutes left 50 min, finished 55 min) and footnotes (status text, Bengali fallback, keep the app open). **WhatsApp messages:** a list of the four messages (Lesson reminder, Several lessons, Payment reminder, Lesson completed) with a one-line preview each; each opens its own editor with the same textarea, tap-to-insert tags ({{day}}, {{time}}, {{lessons}}, {{amount}}, {{hours}}), the "which lessons to include" selector for Several lessons, a green preview bubble, **Save** (the existing save for all messages) and **Reset to default** (restores only that message in the editor; Save keeps it).
- Same element IDs and handlers; storage unchanged (`…-whatsapp-templates`). Display only.
- Files: `index.html` (v1.163), `app.js`, `styles.css`, `sw.js` (cache v227), this file.

## v1.162 — Prayer times screen redesigned (2026-11-22; owner approved the sample)
- Settings → Prayer times is now iOS-style grouped rows: **Booking protection** (a real switch for "Block bookings near prayer", "Block before prayer: N min", today's blocks / "Prayer protection is off." underneath), **Prayer times** (a segmented control Mosque timetable | My own times that drives the same "manual" setting, then Location, Calculation method and Jum'a rows with values on the right), and, when "My own times" is chosen, **My own times** (Fajr…Isha). Fixes the clipped "Set prayer times manually (…)" text.
- Same element IDs (`pOn`, `pMinutes`, `p_jumua`, `pLocation`, `pMethod`, `pManualOn`, `pManualGrid`, `pmFajr`…`pmIsha`, `prayerPreview`), same save handler (`savePrayer`) and data (`state.prayer`); only layout and the source toggle were added. The old manual checkbox stays in the DOM, visually hidden.
- Files: `index.html` (v1.162), `app.js`, `styles.css`, `sw.js` (cache v226), this file.

## v1.161 — iOS-style Overview (2026-11-22; owner approved the sample, with the previous progress dots kept)
- Overview redesigned (owner-approved sample): large "Today" title with the date and a blue "+" (the floating "+" is hidden, same handler); progress = the previous step dots, **without the connecting line** and with coloured halos (green done, yellow current, soft blue upcoming) and "N of M lessons done"; **Up next** = one navy hero card (big time, name, yellow Start Timer + WhatsApp); **prayer** = one slim row (name, time · remaining, small edit button); **Today's lessons** = one grouped list with status dots and "›"; **WhatsApp / Paid / Done are revealed by swiping a row left** (touch) or by keyboard focus; **Tomorrow** row; Travel Dua card kept. Fixes the stray "›" at the left of the Next Day card (a generic absolutely-positioned `summary::after`).
- Behaviour unchanged: same handlers/IDs (`data-record`, `data-pay`, `data-done`, WhatsApp links), same data and calculations.
- Files: `index.html` (v1.161), `app.js`, `styles.css`, `sw.js` (cache v225), `tests/prayer-card.test.js`, this file.

## v1.160 — Timer: 50 / 55-minute voices when the session audio is stalled (2026-11-22; owner: only the start voice played during a lesson)
- Cause (as far as it can be known without the phone): the app skipped the single 50/55-minute cues whenever the long session file looked "playing", trusting it to sound them itself. If iOS had paused, stalled or desynchronised that file without marking it paused, neither sounded. Now the cues are skipped only when the file is truly in step with the timer (playing, loaded, within 5 s of the elapsed time); otherwise the app plays the single cues. Verified in Chromium with a fake clock: stalled session file → warning and end cue play once each.
- **Unchanged limit:** if the app is closed, the phone is locked or iOS suspends the app, no sound can play at 50/55 minutes (needs Web Push; backend not deployed). Keep the app open and the screen on during the lesson.
- Files: `app.js`, `index.html` (v1.160), `sw.js` (cache v224), `tests/timer-voice.test.js`, this file.

## v1.159 — Settings polish: no repeated headings, "Check for updates" (2026-11-21)
- On the Working hours, Prayer times and WhatsApp messages screens the card's own heading (already shown in the page title) is hidden. New **About → Check for updates** row on the Settings menu: asks the service worker to look for a newer version, then reports "latest version (vX)" or "update found"; the existing "new version ready → Reload" banner appears when an update installs. Display/update-check only; no data change.
- Files: `index.html` (v1.159), `app.js`, `styles.css`, `sw.js` (cache v223), this file.

## v1.158 — Settings as an iOS-style list (2026-11-21; owner approved the sample)
- Settings now opens as a grouped menu: **Lessons & booking** (Working hours, Prayer times), **Sound & messages** (Voice announcements, WhatsApp messages), **Data** (Backup & restore, Cloud sync — shortcuts that close Settings and scroll to the existing cards in Reports). Each row has a one-line summary and opens its own screen with the existing form (unchanged IDs/handlers) and a "← Settings" back button; version and the saved-with-backup note stay on the menu. The prayer card's Edit button opens the Prayer screen directly. The hidden Lock-screen Notifications card stays hidden.
- Display only: no setting, storage, backup or sync behaviour changed. Added ids `backupCard`, `cloudCard`, `settingsMenu`, `settingsTitle`, `settingsSub`, `settingsDetailBack`; `data-spane` marks each screen.
- Files: `index.html` (v1.158), `app.js`, `styles.css`, `sw.js` (cache v222), this file.

## v1.157 — Service worker: fresh files only (2026-11-21; owner: Settings showed v1.156 but the Log page still looked old)
- Symptom: new `index.html` (v1.156) with an old-looking Log page, i.e. the new shell cache held a stale copy of `styles.css` (a CDN / HTTP-cache copy served for the plain URL). The cause could not be confirmed from here (no access to the phone or the CDN); the install step is now hardened: each shell file is fetched with a per-release query string (`?v=<cache name>`) plus `cache:"reload"`, checked for `res.ok`, and stored under its plain URL, so a stale cached copy cannot enter the new cache. If any file fails, the install fails and the previous version keeps running.
- Files: `sw.js` (cache v221), `index.html` (v1.157), `tests/sw-cache.test.js`, this file. No app logic or data change.

## v1.156 — Log page visual polish (PR #260 by ChatGPT) with Claude's review fixes (2026-11-21)
- ChatGPT's CSS-only polish of the Log page (everything scoped to `#log`): softer cards, summary and record styling, focus rings. Claude's review fixes, applied on the same branch at the owner's request: filter/sort controls are 16 px on phones (no iOS focus zoom); KPI labels at least 11 px; the stray native disclosure marker on "Payment & expense totals" removed and the "Sort & more" arrow placed at the right; the filter select uses the full row on ≤380 px so its 16 px text is not cut; service-worker cache and footer version bumped.
- No HTML/JS, calculation, data or storage change.
- Files: `styles.css`, `index.html` (v1.156), `sw.js` (cache v220), this file.

## v1.155 — Student profile: fewer tabs, one lesson list (2026-11-21; owner: "lots of tabs make it noisy")
- The profile now has **4 tabs: Overview, Lessons, Courses, Payments** (Attendance removed — its numbers are already in the Overview stats/"Learning activity"; its panel is still rendered but hidden, so nothing is lost in the code or data). The **Lessons** tab lists every completed lesson (course and individual) under "Completed lessons (N)", plus upcoming bookings. Tab strip uses 4 equal columns (13 px text).
- Display only: no accounting, storage or course-allocation change.
- Files: `app.js`, `index.html` (v1.155), `styles.css`, `sw.js` (cache v219), `tests/profile-render.test.js` (unchanged, still passes), this file.

## v1.154 — Student profile "Lessons" tab no longer says "No lessons yet" when lessons are in the course (2026-11-21; owner screenshot: 7 completed lessons but "No lessons yet.")
- The Lessons tab lists upcoming bookings and completed *individual* lessons only; completed lessons that belong to a course are listed under Courses. For a student whose lessons are all course lessons the tab therefore said "No lessons yet." although the header showed 7 completed. It now says "No individual lessons. The N completed lessons are part of the course." with an "Open Courses" button. Nothing is counted differently; no data change.
- Files: `app.js`, `index.html` (v1.154), `sw.js` (cache v218), this file.

## v1.153 — Next Day card: stray "›" at the left (2026-11-21; owner screenshot)
- The screenshot showed a "›" before the calendar icon of the Next Day card while the card's own arrow was missing at the right: the native `<details>` marker rendered as a flex item in the iPhone's Safari. Added `summary::marker{content:""}` and `list-style-type:none` (the existing hide rules only covered the older `-webkit-details-marker`). **Not reproduced here** (no WebKit in this environment; Chromium shows no stray marker) — to be confirmed on the owner's iPhone.
- Files: `styles.css`, `index.html` (v1.153), `sw.js` (cache v217), this file.

## v1.152 — Today row "›" made visible and separated; layout rules cover large iPhones (2026-11-21; owner: version 1.151 showed "no changes")
- v1.151's compact layout applied only up to 420 px, but large iPhones (≈430 px) are wider, and the new "›" button looked identical to the old decoration, so nothing seemed to change. Now: the layout rules apply up to 440 px, and the "›" is drawn as a light rounded button with an 18 px gap from the WhatsApp/Paid/Done buttons (verified at 430, 393, 390 and 320 px: tap point lands on the button, times not clipped).
- Files: `styles.css`, `index.html` (v1.152), `sw.js` (cache v216), this file.

## v1.151 — Today list: tappable "›" (2026-11-21; owner: the arrow at the right of each student could not be tapped; taps landed on WhatsApp)
- The "›" was only a CSS decoration (`::after`), so a tap on it hit the neighbouring WhatsApp button. It is now a real button (`.tchev`, 28×44 px, opens the same lesson editor as tapping the row text, with an aria-label) and the decoration is removed. To make room the row number circle is hidden at ≤420 px, and the "Unpaid" chip is icon-only (hidden at ≤360 px; the "Paid" button beside it shows the state), so the lesson time is never clipped. No data or logic change.
- Files: `app.js`, `styles.css`, `index.html` (v1.151), `sw.js` (cache v215), this file.

## v1.150 — Dashboard: "Cash after expenses" and clearer labels (2026-11-21; owner: a student paid but Net profit did not change)
- Net profit keeps its definition (Revenue earned − Expenses; a payment received for an already-counted or advance lesson does not change it). Added clarity only: note "Completed lessons − expenses" under Net profit; "Collected · money received"; a new line **Cash after expenses = Collected − Expenses** (changes when a payment is received), also in the CSV and the Share text. No accounting calculation, storage or existing report definition changed.
- Files: `reports-dashboard.js`, `index.html` (v1.150), `styles.css`, `sw.js` (cache v214), `tests/dashboard-cash-after.test.js`, this file.

## v1.149 — Editable "lesson completed" WhatsApp message (2026-11-20; owner: wants to customise WhatsApp message texts in Settings)
- Settings → WhatsApp Message Settings already let the owner edit the lesson reminder, multi-lesson and payment messages. The message sent after completing a lesson (the thank-you text) was hard-coded. It is now a fourth template, "Lesson completed (thank-you message)", with `{{hours}}` = total completed hours, a live preview, Save and Reset. The default wording is exactly the old text, so nothing changes until the owner edits it.
- Storage: same device-only key (`…-whatsapp-templates`) gets one optional extra field `done`; no student/lesson/payment record, schema, backup or sync change.
- Files: `app.js`, `index.html` (v1.149), `sw.js` (cache v213), `tests/wa-done-template.test.js`, this file.

## v1.148 — Fix: "Reload" button hung after an update (2026-11-20; owner: tapping Reload froze the screen)
- **Cause (my own v1.144 change):** the service worker's `activate` step waited for the audio-cache fill, and v1.144 added a 15-second delay inside it. A page reload cannot be served until activation finishes, so Reload (and any open right after an update) stalled ~15 s. Measured in Chromium: reload 15,230 ms before, 117 ms after.
- **Fix:** activation no longer waits for audio; the audio cache is still filled (delayed, non-blocking) by the first page request. No other behaviour changed.
- Files: `sw.js` (cache v212), `index.html` (v1.148), `tests/sw-cache.test.js`, this file.

## v1.147 — Timer audio: no lesson name on the iPhone audio card (2026-11-20; experiment, owner: tapping the Dynamic Island audio card opened another app)
- Removed the `navigator.mediaSession.metadata` (title "Lesson timer · <student>", artist "Driving Log Pro") set when the timer audio starts. Audio playback and timer logic are unchanged. Whether iOS then stops opening the wrong app is **not verified** (needs the owner's iPhone); iOS decides what the card opens.
- Files: `app.js`, `index.html` (v1.147), `sw.js` (cache v211), this file.

## v1.146 — End-lesson dialog wording (2026-11-20; owner: the "full 1-hour credit unless 55 minutes" line is wrong)
- The confirmation now says: "End this lesson now? It will be marked as completed and counted as a full lesson (the booked Start–End time)." This matches the existing rule (completion hours = scheduled Start–End, CLAUDE.md §6); only the text changed, no calculation, data or button label.
- Files: `app.js`, `index.html` (v1.146), `sw.js` (cache v210), this file.

## v1.145 — Timer: no pile-up of voices when the app is reopened late (2026-11-20; owner: all voices played together at the end of the lesson, none at 50/55)
- **Cause:** if the app is closed/locked, iPhone suspends it and nothing can play at 50 and 55 minutes. On reopening, the timer caught up and played the missed "5 minutes left" and "finished" cues one after the other (plus the session audio), so they sounded together.
- **Fix:** a cue is played only if it is on time (within 20 s of its moment). A late catch-up completes the lesson silently (the completion dialog still opens). Live behaviour is unchanged: with the app open the 50-minute and 55-minute voices play once each (verified with a fake clock).
- **Not fixable in the web app:** voices at 50/55 while the phone is locked or the app is closed. iOS only keeps playing audio that is already playing; reliable alerts need Web Push (backend not deployed) or keeping the app open on screen.
- Files: `app.js`, `index.html` (v1.145), `sw.js` (cache v209), `tests/timer-voice.test.js`, this file.

## v1.144 — Settings gear toggles; notification controls hidden; lighter load (2026-11-19; owner: pre-release clean-up)
- **Bug:** tapping the header gear again re-opened Settings logic via the Log tab, so it did not close. Now the gear toggles: second tap closes Settings and returns to the screen it was opened from (Overview/Calendar/…); from the Log tab it returns to the records. "Back to Records" unchanged.
- The Lock-screen Notifications card (`#pushBox`) and the header bell (`#hdrBell`, which only led to that card) are hidden by CSS; elements, IDs and push code are kept for when the Web Push backend is deployed.
- **Performance audit** (Chromium, synthetic 1,500 lessons / 120 students): every tab opens in 4–36 ms, full `render()` 113 ms, ~4,200 DOM nodes, 12 requests, ~0.6 MB text before compression. No slow JS path found. Changes: `brand-car.png` 168 KB → 17 KB (same look); the service worker now waits 15 s before filling the ~11 MB audio cache so it does not compete with opening the app. Remaining known load costs (not changed, owner decision / larger work): the audio files are downloaded once in the background on first install; `styles.css` (260 KB) contains layered per-release overrides that could be consolidated in a dedicated, carefully tested clean-up; cloud sync runs on open when configured.
- Files: `app.js`, `styles.css`, `index.html` (v1.144), `sw.js` (cache v208), `brand-car.png`, `tests/settings-toggle.test.js` (new), this file.

## v1.143 — Smoother Overview polish (2026-11-19; owner: "I want it to look nice and smooth")
- CSS only: soft layered shadows without borders, gentle blue/amber tints on the Next-lesson / Prayer cards, gradient step dots (the current lesson has a slow pulsing ring, off with reduced-motion), gradient Start/time buttons with a pressed state, borderless Edit link. No markup, logic or data change.
- Files: `styles.css`, `index.html` (v1.143), `sw.js` (cache v207), this file.

## v1.142 — Compact iOS-style Overview (2026-11-19; owner approved the sample)
- Progress card: the road and flag are gone; today's lessons are small step dots joined by a thin line (green ✓ done, yellow current, grey upcoming) under "Today · N of M completed". Next-lesson card: one compact row (label, time, name; Start Timer button on the right). Prayer card: compact grid (label + Edit, name, remaining time; time pill on the right). Same markup/IDs/logic; CSS only.
- Files: `index.html` (v1.142), `styles.css`, `sw.js` (cache v206), this file.

## v1.141 — Overview tidy (2026-11-19; owner: "looks ugly… remove the bar with 5 lessons / 4 completed / 01 upcoming")
- The three-card stats bar is hidden (elements and IDs kept, CSS `display:none`); the counts now appear as one small caption in the progress card: "Today · 4 of 5 completed".
- Progress road made slimmer and calmer: 44 px markers (was 56), thinner road, smaller tick/flag, flat white card with the same border/radius as the Next-lesson and Prayer cards (no heavy shadow). No logic, data or accounting change.
- Files: `index.html` (v1.141), `app.js` (caption text), `styles.css`, `sw.js` (cache v205), `tests/lesson-progress.test.js`, this file. Verified in Chromium at 390×844 and 320×568; real iPhone not verified.

## v1.140 — Two/three-hour bookings: the next hour starts automatically (2026-11-19; Task 2 + 3 of the UI/bug brief)
- **Root cause:** the lesson timer is one fixed 55-minute session, and finishing it completed the whole booking. A 2-hour booking (e.g. 14:30–16:30) therefore ended after the first hour and the second hour needed a new manual Start.
- **Fix:** a booking of N whole hours (`floor(scheduled minutes / 60)`) runs as N chained 55-minute sessions. When a session ends and more remain, the next starts by itself at the exact end moment (no tap): toast "The first hour is completed. The second hour has started.", recorded "finished" then "start" voice cues, and a system Notification only if the page is hidden and permission was already granted. The booking is completed once, after the last session. One-hour bookings behave exactly as before.
- **Reopen / background:** state is time-based (saved in localStorage), so after the app was closed `renderTimer` catches up session by session using the real boundary times; late catch-up is silent (toast only). A session-complete guard (`timer.completed`, `e.timerSession`) prevents duplicate completion.
- **Records:** one booking entry is kept (never duplicated); additive field `sessions:[{start,end,min}]` stored with `actualMin` = total of sessions. Scheduled hours/accounting unchanged (2 h booking still 2 h). Manual End records the sessions so far. Undo and edit preserve/clear `sessions`.
- **Known limits:** each session is 55 minutes, so a 14:30–16:30 booking finishes its timer at ~16:20 (actual 110 min; scheduled hours still 2). The English sentence is shown as a toast; the audio uses the owner's recorded cues. iOS suspends the page when the app is closed/locked: sound continues only while the media file plays; reliable lock-screen alerts need Web Push (backend not deployed). Not tested on a real iPhone.
- Files: `app.js`, `index.html` (v1.140), `sw.js` (cache v204), `tests/timer-finish.test.js`, `tests/timer-voice.test.js`, this file.

## v1.139 — Overview prayer card shows only the next prayer (2026-11-19; Task 4 of the UI/bug brief)
- The card now shows: mosque icon + "Next Prayer", prayer name, exact time (yellow pill) and "Time remaining: 02h 35m". Removed: the five-prayer tile row, progress bar, date line and the booking-protection/source footer. The small Edit button (opens prayer settings) stays. Nothing else (Islamic tab, settings) changed.
- Times still come from `prayerTimesFor` (own manual times → mosque timetable → calculated, device time zone). After Isha it shows tomorrow's first prayer with a small "tomorrow" label and a countdown across midnight. Auto-advances when a prayer passes: refreshed every 15 s and when the app becomes visible again, so no stale countdown. Booking guard (`prayerBlocks`) untouched.
- Files: `app.js`, `styles.css`, `index.html` (v1.139), `sw.js` (cache v203), `tests/prayer-card.test.js`, `tests/prayer-tomorrow-strip.test.js`, this file.

## v1.138 — Lesson progress road on Overview (2026-11-19; owner's reference image, Task 1 of the UI/bug brief)
- A text-free strip under the stat cards: a dark road with a dashed centre line, one **round car marker per lesson of today** and a small yellow finish flag. **Completed** (`isDone`) = green disc, green car and a tick badge; **active** (this lesson's timer is running, or the clock is inside its Start–End window) = yellow disc, bigger, navy car; **upcoming** = white disc with a navy car. No text, numbers, labels or icons other than the road, cars, ticks and flag; a screen reader gets one `aria-label` ("Today's lessons: 2 completed, 1 in progress, 2 upcoming"). Hidden when there are no lessons today.
- Dynamic: built by `renderLessonProgress(todays)` from the real data on every `render()`, when a timer starts / stops (`renderTimer`) and every 30 s (the clock moving into a lesson). Same lessons → the classes are swapped on the existing nodes, so the CSS transitions (colour, shadow, tick pop-in) run; `prefers-reduced-motion` turns them off. It scrolls horizontally when there are many lessons (5, 8 or more) and centres the active (else next) car.
- Files: `index.html` (v1.138), `app.js`, `styles.css`, `sw.js` (cache v202), `tests/lesson-progress.test.js` (new), this file. The car icon is an inline SVG drawn for this app (not the reference artwork); no new image files. Checked at 1, 3, 5 and 8 lessons and at 320 / 390 / 430 px. Not tested on a real iPhone.

## v1.137 — Timer: lesson end time when the app was closed past the 55th minute (2026-11-19; owner: timer "did not count time properly while I close the app")
- **What was checked:** the timer counts real time (`elapsed + (Date.now() − runFrom)`, state in localStorage), so closing the app does not stop it — verified: after 20 min closed it shows 34:58 left / 20:01 elapsed, and a paused timer stays paused. What cannot work while the app is closed is sound / alerts (iOS suspends the page; only Web Push could fix that, backend not deployed).
- **The real defect:** if the 55th minute passed while the app was closed, reopening auto-finished the lesson (55 min) but recorded the **reopen time as the end time** (e.g. start 10:00, reopened 11:30 → end 11:30). Now `finishTimerAt55()` records the moment the 55 active minutes ended: `runFrom + 55 min − elapsed-before-this-run` (never later than now), so start 10:00 → end 10:55, also after pauses. Live finishing at 55:00 is unchanged (end ≈ now).
- Not changed: the 55-minute rule, completion hours (still the scheduled Start–End duration, CLAUDE.md §6), payments, accounting, the completion dialog. `completedAt` is still the real completion moment.
- Verification: 158 node tests; Chromium: start → closed 20 min → 34:58 / paused stays; closed 100 min → lesson completes with 55 min and end = start + 55 min (not the reopen time); live 55-minute finish still opens the dialog. Not tested on a real iPhone.
- Files: `app.js`, `index.html` (v1.137), `sw.js` (cache v201), `tests/timer-finish.test.js` (new), this file.

## v1.136 — New logo removed (header back to the old car image) and a doubled stylesheet fixed (2026-11-19; owner: "I just wanted to delete the logo part")
- **Logo:** the owner wanted the new car logo removed. The header image `brand-car.png` is the previous white-car image again (restored byte-for-byte from `178cc30`), the `<img>` is back to `width="96" height="60"`, and the v1.134 white badge CSS and the 142 px subtitle cap are gone (the ≤720 px / ≤360 px header sizes are the pre-v1.134 62×39 and 56×35 px). The app icon files (Home Screen, favicon, notifications) are still the previous blue "F" icon from v1.135.
- **Kept:** every design change — floating "+", calm Overview, one-row Next Day and status chips (v1.132), timer card at the top and the clearer Lesson completed dialog (v1.133) — and the v1.131 Start-voice fix. (An earlier attempt, PR #236, reverted v1.132/v1.133 by mistake — the owner only meant the logo; it was closed without merging.)
- **A real defect fixed (my mistake in PR #230):** the merge had **doubled `styles.css`** to about 510 KB (every rule from the v1.127 block on was present twice — harmless to behaviour but it doubled what every phone downloads and caches). `styles.css` is rebuilt from the version just before that merge (251 KB) plus the three v1.132 / v1.133 CSS blocks once: 256 KB, no duplicated section comments. Lesson for anyone resolving stash / merge conflicts in `styles.css`: check the file size and the number of `/* v1.1xx` section comments after every merge.
- Files: `brand-car.png`, `index.html` (v1.136), `styles.css`, `sw.js` (cache v200), this file. No JS/data change. Not tested on a real iPhone.

## v1.135 — App (Home Screen) icon restored; the new logo stays inside the app (2026-11-19; owner request)
- The owner wanted the new car logo **inside the app only**. The phone's app picture (Home Screen icon, launch picture, favicon, notification icon) is back to the previous blue "F" icon: `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` and `icon.svg` were restored byte-for-byte from `178cc30` (the commit before v1.134). The new logo remains in `brand-car.png` (the header badge).
- Note for the other agent: v1.134 changed all of these files; do not put the car logo back into the icon files unless the owner asks. iOS caches the Home Screen icon, so a phone that already took the v1.134 icon keeps showing it until the app is deleted from the Home Screen and added again.
- Files: the five icon files, `index.html` (v1.135), `sw.js` (cache v199), this file. No JS/CSS/data change. Not tested on a real iPhone.

## v1.134 — New brand logo (2026-11-19; owner-supplied image)
- The owner's blue car logo with a yellow/orange swoosh replaces the old white-car header image and the old "D" app icon. Source: the owner's image (1868×842, white background), cropped to its content; the near-white background (253) was normalised to pure white (only the part connected to the border), so it merges cleanly with white.
- **Files:** `brand-car.png` (480×235, header), `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` (180, iOS Home Screen), `icon-maskable-512.png` (car at 72% width inside the safe zone), and `icon.svg` (the 256 px icon embedded as a PNG, used as the favicon and the manifest's `any` SVG). All keep their old file names, so `manifest.webmanifest`, the `<link>` tags and `sw.js` `FILES` needed no change.
- **Header:** the logo sits on a small white rounded badge (88×43 px, 68×33 px under 360 px) in the yellow header, because the logo has its own white background and its blue / orange colours would clash with the yellow header without one. The subtitle is capped at 142 px so it ends before the navy curve.
- The icon is the logo centred on white (92% width); iOS rounds the corners itself. Push notifications use `icon-192.png`, so they show the new logo too.
- Version v1.134, cache v198 (the images are cached shell files). Installed Home Screen apps keep the old icon until the app is removed and added again (iOS caches the icon).
- Files: `brand-car.png`, `icon*.png`, `apple-touch-icon.png`, `icon.svg`, `index.html` (v1.134, image size), `styles.css`, `sw.js` (cache v198), this file. No JS/data change. Not tested on a real iPhone.

## v1.133 — Lesson in progress card at the top, and a clearer "Lesson completed" dialog (2026-11-18; owner approved the samples)
- **Timer card:** while a lesson timer runs, the card is the first thing on Overview (moved above the stat cards in the markup; `#timerBar` and every inner ID are unchanged): student name and LIVE / PAUSED, a big remaining time (48 px), "elapsed" text, a thin green progress bar (the existing `#timerFill`) and two buttons, **Pause / Resume** and a red **End lesson**. The round ring was removed visually. The "Next lesson" card is hidden while a timer runs (`body.timing`). Timer logic, the session audio and Pause/End/Cancel are unchanged.
- **Lesson completed dialog:** big green tick, the student name and info, then the WhatsApp (or Copy) button first and full-width, Close / Undo below; the WhatsApp message box is shorter (92 px, still editable). The same dialog is used when reopening a completed lesson.
- Files: `index.html` (v1.133), `styles.css`, `sw.js` (cache v197), this file. No JS change. Not tested on a real iPhone.

## v1.132 — Next Day as one row and status chips with icons (2026-11-18; owner approved the samples)
- **Next Day:** the heading + "Tomorrow's lessons" + list is now one tappable row ("Next Day · Thu, 19 November / 1 lesson scheduled ›", `<details id="nextDayBox">`). It expands to the same `#nextDayList` rows (open record, WhatsApp keep working); with no lessons it shows "No lessons tomorrow" and does not expand.
- **Status chips:** `statusChip()` replaces the plain text chip in the Today and Next Day rows: **Running** (this lesson's timer is on), **Unpaid** (card icon), **Paid** (tick), **Completed** (finished Course/Package lesson) — colour plus icon, so meaning never depends on colour alone. The default Course / Package chip stays hidden. Starting or cancelling a timer now calls `render()` so the Running chip appears and disappears.
- Not changed: timer logic, completion, payments, prayer logic, data.
- Files: `index.html` (v1.132), `app.js`, `styles.css`, `sw.js` (cache v196), `tests/overview-chips.test.js` (new), `tests/timer-voice.test.js` (one pattern), this file. Not tested on a real iPhone.
## v1.131 — Fix: pressing Start played all three voices together (2026-11-18; owner report)
- **Cause (found in the code, matches the symptom; not reproducible without an iPhone):** `unlockAudio()` (run inside the Start tap) called `unlockCueAudio()`, which "unlocked" the warning and end `<audio>` elements by playing them *muted* and pausing. On iPhone that muted play can be audible, so the start cue (the session file, v1.126), the 5-minutes-left cue and the finished cue all sounded together. The same unlock also ran on the first tap after a reload.
- **Fix (`app.js`):** `unlockCueAudio` and its call were removed — the session file carries the three cues at 0:00 / 50:00 / 55:00, so the single elements are only a fallback and need no unlocking. New `stopSingleCues()` pauses every single cue before another one plays and before the session file starts, so two voices can never overlap. Timer logic, the session file and the fallback chain are otherwise unchanged.
- Verification: Chromium with a fake clock and a real `<audio>` spy: the Start tap plays only `timer-session.mp3` (no muted plays at all), at 50 / 55 minutes the single cues stay silent while the file plays, the fallback still plays exactly one cue when the session file is refused; 155 node tests. **Not verified on a real iPhone** — please start a lesson and confirm only the first voice sounds.
- Files: `app.js`, `index.html` (v1.131), `sw.js` (cache v195), `tests/timer-voice.test.js`, this file.

## v1.130 — Calm Overview + floating "+" button (2026-11-18; owner: "isn't the screen too noisy?", then chose the floating button)
- **Floating add button:** "Add lesson" is now a 56 px round blue "+" button fixed at the bottom-right above the tab bar (`#overviewAddLesson`, same handler, `aria-label="Add lesson"`); it only exists on the Overview tab. The empty row where it used to sit is gone, and the Overview panel has 76 px of bottom padding so the button never hides the last card.
- **Calmer look (CSS, in place):** one accent colour (blue) instead of blue/green/amber/yellow; stat cards are neutral white with grey icons; the steering wheel, the mosque illustration, the yellow accent bar and the prayer progress bar are removed; shadows are gone (one light border per card). **Next lesson:** time, student and a solid blue "▶ Start Timer" only — the date / duration / status pill row is hidden because Today shows the same lesson (it stays in the markup, `display:none`). **Prayer:** one line "Maghrib 19:30 in 1 h 30 m", the five tiles with the next one outlined in blue, the source / booking-protection line kept as small grey text. **Today:** the default "Course" pill is hidden (only Paid / Unpaid show), number circles are grey, WhatsApp buttons are outlined.
- Page height to the end of the Today list at 430 px: 1073 px (v1.127) → 748 px (v1.128) → 622 px.
- Not changed: timer, prayer logic, booking, payments, data, other tabs; all IDs and handlers (including `#overviewAddLesson`). A floating button can cover the right edge of a card at the bottom of the screen; scrolling moves the content away.
- Files: `index.html` (v1.130), `styles.css`, `sw.js` (cache v194), this file. Not tested on a real iPhone.

## v1.129 — Overview: heading and date line hidden (2026-11-18; owner request)
- The "Overview" heading and the date line ("Wed, 18 November") are no longer shown. Only the "Add lesson" button remains in that row (right-aligned), which gives the cards about 50 px more room. The `<h1>` and `#overviewDate` stay in the markup, visually hidden (1 px clip), so VoiceOver still announces the page heading and today's date and `render()` can still fill the date.
- Files: `styles.css` (one small block), `index.html` (v1.129), `sw.js` (cache v193), this file. No JS/data change. Not tested on a real iPhone.

## v1.128 — Overview made compact (2026-11-18; owner: "These are so big. Compact.")
- The v1.127 dashboard looked too large on the owner's iPhone. Heights at 430 px wide (header / intro / stats / Next lesson / Prayer / Today incl. heading): 76 / 66 / 84 / 228 / 320 / 211 px → **62 / 48 / 59 / 123 / 223 / 173 px**; the page down to the end of the Today list went from 1073 px to 748 px, so Today's lessons now fit on the first screen. No content or function was removed.
- How: the v1.127 CSS block was rewritten in place (no extra override layer): header 62 px (the ≤720 px header rule needs `!important`), "Overview" 26 px with a 14 px date line, stat cards 58 px with 22 px numbers and 12 px labels, **Next lesson** is a two-column card (text left, "▶ Start Timer" right; stacked full-width under 400 px; the steering wheel is a small faint mark; the calendar icon in the detail row is hidden), **Prayer** card with a smaller header, a 12 px-padded next-prayer panel, 6 px-padded tiles and a 12 px status line, **Today** rows 46 px with 16 px time / 13 px name. Text never goes below 11 px; touch targets keep the 44 px hit area ("View All" got an invisible one).
- Not changed: markup, IDs, handlers, timer, prayer logic, data, other tabs.
- Verification: Chromium at 430, 390 and 320 px, synthetic data, fake clock: all six tabs, Add Lesson, gear/bell, Prayer Edit, View All, Start Timer ("Timer running"), prayer values and countdown unchanged, no overflow, hit-area probe, no CSP violations or console errors; 154 node tests and the smoke suite pass. Not tested on a real iPhone (the owner's report came from one).
- Files: `styles.css`, `index.html` (v1.128), `sw.js` (cache v192), this file.

## v1.127 — Overview dashboard redesign to the owner's reference screenshot (2026-11-18; owner request)
- **Header:** yellow gradient with a curved navy accent at the bottom-right (kept the car logo, separator, title/subtitle) plus two new 44 px round buttons: **bell** and **settings gear**. Both open Log → Settings (`openSettings`); the bell also scrolls to the Lock-screen Notifications card. The bell has no red dot (nothing in the app produces unread notifications; the reference mock-up's dot was not reproduced).
- **Overview page:** no big white panel any more; "Overview" heading + date line with a calendar icon (`#overviewDate`, filled in `render()`); the kicker and subtitle lines were removed. Stat cards (Lessons / Completed / Upcoming) have icons and the blue / green / amber accents. **Next lesson card:** white with a yellow left accent bar, calendar / person icons, date | duration | status pill, a steering-wheel illustration (CSS data-URI SVG) and a full-width navy→blue "▶ Start Timer" button (`data-timer`, unchanged behaviour). **Prayer card:** white, yellow mosque icon, "Prayer Times" heading, light-blue next-prayer panel with a mosque illustration, yellow progress bar, five tiles with the next prayer highlighted, shield icon on the status line. **Today:** layers icon, "Today · N lessons", a new "View All ›" (`#todayViewAll`, opens Calendar day view), compact rows (number, time, name, status pill, WhatsApp, chevron).
- **Kept functional:** the lesson "Done" and "Paid" actions stay in the Today rows. Done is now a round ✓ button (still `aria-label="Mark … lesson completed"`), which differs from the reference (which shows none). The status pill is hidden on very narrow screens by an older rule (≤360 px).
- **Not changed:** timer logic, prayer-time calculation / manual times / countdown, booking, payments, reports, data. All existing IDs and handlers are preserved (new: `hdrBell`, `hdrSettings`, `overviewDate`, `todayViewAll`).
- **CSS:** one new scoped block at the end of `styles.css` (header + `#overview`); it overrides the older layered Overview rules by specificity (the older ID-based `#overview #nextCard` rule needed an equal-specificity later rule). The ≤720 px header rule uses `!important`, so the 320 px header sizes use it too. Old unused Overview rules were not removed (a later CSS clean-up can).
- **Brief items not delivered / limits:** dark mode (the app has none); "the timer must work in the background" is limited by iOS (see v1.126); Today rows show the status pill only above 360 px.
- Files: `index.html` (v1.127), `styles.css`, `app.js` (templates + 3 handlers), `sw.js` (cache v191), this file.

## v1.126 — Timer voice keeps playing when the phone is locked or another app is open: one 55-minute session file (2026-11-18; owner chose "Option B")
- New `timer-session.mp3` (3.3 MB, mono 22.05 kHz, 55:03): the owner's three cues placed on one timeline — start cue at 0:00, "5 minutes left" at 50:00, "finished" at 55:00 — silence in between (verified with `volumedetect`: cue peaks at the three offsets, −91 dB elsewhere). Rebuild with `tools/make-timer-session.sh` (ffmpeg + libmp3lame). Added to the service worker's persistent `AUDIO` cache list (downloaded in the background, available offline).
- The Start tap now plays this file with an HTML `<audio>` element (`sessionPlay`), which iOS treats like a podcast: it can keep playing when the phone is locked or another app is open, and it ignores the silent switch. Lock-screen "Now Playing" shows "Lesson timer · <student>". While it is playing, `playCue()` skips the single cues; the single cues (HTML audio → Web Audio → Bengali speech, v1.125) remain the fallback if the file cannot start or has been paused.
- Timer integration: Pause stops the file, Resume restarts it at the elapsed time; Cancel/End/lesson deleted stop it (`renderTimer`); at 55:00 the file is left to finish the end cue (`sessFinishing`); the first tap after a page reload resumes it at the elapsed time; turning voice off stops it. The timer/accounting logic is unchanged.
- Verification: Chromium with a fake clock and spies (see PR); **not tested on a real iPhone**, and this is the part most likely to differ there: whether iOS keeps the audio running with the phone locked for 55 minutes in the Home Screen app, whether pausing from the lock screen/Control Center leaves the timer running (it does; the file stays paused until the next tap in the app), battery use. Known limits: another audio (Islamic player) may interrupt it; Web Push remains the only truly reliable lock-screen alert (backend not deployed).
- Files: `timer-session.mp3`, `tools/make-timer-session.sh`, `app.js`, `index.html` (v1.126), `sw.js` (cache v190), `tests/timer-voice.test.js`, this file.

## v1.125 — Timer voice on iPhone: plays in silent mode too (2026-11-18; owner report "voice did not come when I press Start")
- Likely cause (not yet confirmed on the owner's phone): on iOS, Web Audio output is muted by the ringer/silent switch, while HTML `<audio>` and speech are not. The recorded cues (v1.110) used Web Audio only, and a muted context raises no error, so the Bengali fallback never ran either.
- Fix (`app.js` only). `playCue()` now tries, in order: (1) **HTML `<audio>` elements** (`cueAudio`/`playHtmlCue`) — on iPhone these ignore the silent switch; the warning and end elements are unlocked once, muted, inside the Start tap (`unlockCueAudio`) so they can play at 50/55 minutes without another tap; (2) Web Audio (`playWebCue`, with `navigator.audioSession.type="playback"`, resume + silent unlock tick, 0.8 s wait); (3) Bengali speech if both fail.
- Verification: Chromium with a fake clock and spies — Start tap plays `timer-start.mp3` through `<audio>`, 50 min `timer-warning.mp3`, 55 min `timer-end.mp3`, no Web Audio or speech needed, lesson still completes with 55 min; `<audio>` refused → Web Audio plays; both refused → speech; voice off → silent; real unspied `<audio>` playback of `timer-start.mp3` ends after 1.88 s; 390 and 320 px, no errors. New/updated tests in `tests/timer-voice.test.js`. **Not tested on a real iPhone** (silent switch on/off).
- Known limit: when the app is in another app or the phone is locked, iOS suspends the page, so no JS timer or `<audio>` cue can fire. Lock-screen alerts need Web Push (backend not deployed) or another background strategy — owner decision pending.
- Files: `app.js`, `index.html` (v1.125), `sw.js` (cache v189), `tests/timer-voice.test.js`, this file.

## v1.124 — Settings: Voice card polish (2026-11-18; owner request after an iPhone screenshot)
- **Toggle overflow:** in Voice Announcements the "On" text spilled outside the card's right border (the toggle label shrank to the checkbox width). `.settings-toggle` is now `flex:none` + `nowrap` inside `#logSettingsPanel`.
- **Stale text:** the list of the three Bengali sentences is replaced by one line saying the Bengali message is only spoken if a recorded voice cannot load (the owner's mp3 files play since v1.110).
- **Disabled look:** a disabled button in a Settings card (e.g. "Notifications setup pending") is grey instead of the blue primary style. The push logic and backend are untouched (still not configured).
- Files: `index.html` (v1.124), `styles.css`, `sw.js` (cache v188), this file. No JS/data change. Not tested: real iPhone.

## v1.123 — Review follow-ups for v1.122 (2026-11-18; owner request)
- Learning-activity chart label now says "1 lesson" instead of "1 lessons" (`app.js`, aria-label only).
- Behaviour note for v1.122 (not mentioned there): zero-hour months in the student activity chart are now empty (`activity-pct-0` is `display:none`); before, they showed a 3% stub. The "–" label under the bar is unchanged.
- Tests: the expense-history assertion now tolerates later calls after `renderExpenseHistory()` (it still pins the call order); new `tests/version-parity.test.js` fails if the Settings version, the footer version and the newest PROJECT_STATE entry differ, and pins the singular/plural label. 150 tests pass.
- Files: `app.js`, `index.html` (v1.123), `sw.js` (cache v187), `tests/expense-history.test.js`, `tests/version-parity.test.js`, this file. No data/logic change. Not tested: real iPhone/VoiceOver.

## v1.122 — Fix regression workflow: version parity and CSP-safe activity chart (2026-11-18)
- GitHub Actions run #124 (Multiple Booking regression) checked out merged main commit `811a719`. The run found 11 failures: 9 legacy version-parity assertions, 1 stale expense-history source assertion, and 1 real CSP violation in the student activity chart.
- Fixed Settings version text to match footer at v1.122 (footer was v1.121 while Settings still displayed v1.114).
- Replaced the student activity chart's generated inline `style="height:…"` with a bounded 5%-step class (`activity-pct-0…100`) and matching CSS rules. This keeps the chart data-driven while respecting the app's `style-src 'self'` Content Security Policy.
- Updated the expense-history regression assertion to account for the already-existing `updateLessonBookingPreview()` call after `renderExpenseHistory()`; no runtime behavior changed there.
- Bumped service-worker shell cache v185 → v186. Updated both visible version labels to v1.122.
- Validation before CI: source-level replacement checks only. Full Node regression workflow must pass before release; real iPhone/Safari QA remains separate.
- Files: `app.js`, `styles.css`, `index.html`, `sw.js`, `tests/expense-history.test.js`, this file, `AGENT_SYNC.md`.

## v1.121 — Compact Overview lesson and prayer cards (2026-11-18; owner-approved design direction)
- Refines the Overview only: compact Next Lesson card with the existing Start Timer action aligned beside the lesson details; tighter Prayer Times card with a smaller next-prayer summary and denser five-prayer row; reduces statistics and Today's lesson row spacing to reveal more useful content above the fold.
- Preserves the six-tab navigation, existing white native-iOS header, brand identity, card colour identity, all existing element IDs, timer actions, prayer-time source selection, countdown calculation, booking-protection status and Edit action.
- CSS-only presentation change. No JavaScript, HTML structure, database, lesson/payment calculations, scheduling rules or prayer settings changed.
- Service worker shell cache: v184 → v185. Footer version: v1.114 → v1.121.
- Validation performed for this change: source-level checks only (CSS block added, cache and footer versions updated, no JS/HTML structure changes). Browser screenshot sweep, real iPhone Safari and VoiceOver validation remain to be run.
- Files: `styles.css`, `sw.js`, `index.html`, `PROJECT_STATE.md`, `AGENT_SYNC.md`.
- Status: implemented on `ui/compact-overview-next-prayer-v1-121`; pending PR review/merge and device QA.

## v1.114 — Tab bar: current page announced from first paint (2026-11-17; owner request, Phase 4 of UI/UX review)
- `switchTab()` already set `aria-current="page"` on the active tab, but the Overview tab that is active on first paint had no `aria-current` until the user switched tabs. `index.html` now carries `aria-current="page"` on that button, so VoiceOver announces the current page from the start. No visual change, no JS/CSS/data change.
- Correction of an earlier review note: it said the tab bar had no `aria-current`; it did, set by JS after a switch (the initial markup was the gap).
- Deliberately NOT done: reducing the 6-tab bar to 5 (Apple HIG suggests at most 5). That changes navigation structure and product design, so it needs an owner decision (e.g. which tab moves into a "More" screen).
- Verification: Chromium at 390×844 — `aria-current` is on exactly one tab at first paint and after switching through all six tabs, no page errors; new `tests/nav-aria.test.js`; 144 node tests pass; smoke suite passes. Not tested: real iPhone/VoiceOver.
- Files: `index.html` (v1.114), `sw.js` (cache v177), `tests/nav-aria.test.js`, this file.

## v1.113 — Design tokens (colours and radii), no visual change (2026-11-17; owner request, Phase 3 of UI/UX review)
- `styles.css` gets a new first `:root` with named tokens, and literal values are replaced by `var(--token)` only where the value is identical: `--white` (#fff, 176 uses), `--ink-2` #34425b, `--ink-3` #59677d, `--faint` #9aa4b4, `--ok` #1fa855, `--danger` #e5484d, `--line-2` #edf0f5, `--tint` #f8faff, `--panel` #f5f7fb, plus existing `--blue`, `--green`, `--orange`, `--red` (291 colour replacements) and `--radius-sm/md/lg/xl` = 10/12/14/16px (135 `border-radius` replacements). Odd radii (9, 11, 13, 15, 18, 20px) are deliberately untouched until the owner decides on a unified scale.
- Lesson learned: the older tokens `--navy`, `--ink`, `--muted`, `--line`, `--bg` are **redefined** by the later "Premium design foundation" `:root` (line ~717), so replacing their old literal values with `var()` silently changed colours. Those literals were left alone. Before adding a token for a literal, check its effective (last) value.
- Verification: computed-style comparison (colour, background, border colour, radii, shadows, gradients, outline) of ~1,450–1,640 elements on all six tabs + a profile, before vs after: 0 differences; 138-state screenshot sweep (390×844, 320×568, 1024×768): 137 identical, 1 differs by at most 1/255; 142 node tests; smoke suite. No JS/HTML/data change. Not tested: real iPhone.
- Files: `styles.css`, `index.html` (v1.113), `sw.js` (cache v176), this file. Phases 4+ (nav `aria-current`/6-tab bar, dark mode, unified radius/type scale) not started.

## v1.112 — Minimum text size 11px (2026-11-17; owner request, Phase 2 of UI/UX review)
- 71 `font-size` declarations in `styles.css` that were below 11px (8.8/9/9.5/10/10.5px) are raised to 11px (Apple HIG minimum). Values only; selectors, cascade order and all other properties unchanged. No JS/HTML/data change.
- Deliberate exceptions that stay smaller because the space is physically tight: week-view lesson blocks `.wkles`, calendar day/week cells (`.calday`, `.wkday`, `.calcount`), and the bottom tab bar labels at narrow widths (they were restored to the previous 9.5px / 8.8px after "Overview Calendar" touched at 320px). Remaining sub-11px declarations: tab bar + those calendar cells.
- Verification (Chromium, synthetic data): 138-state screenshot sweep before/after at 390×844, 320×568 and 1024×768 reviewed; clipped/overflowing-text detector over all tabs, calendar views and profile tabs at 390 and 320: 4 findings before, 4 after, none new; 142 node tests; smoke suite passes. Layout grows slightly where text wraps (e.g. Students stat labels at 320px). Not tested: real iPhone, Dynamic Type.
- Files: `styles.css`, `index.html` (v1.112), `sw.js` (cache v175), this file.

## v1.111 — Touch targets: 44×44 hit areas, same look (2026-11-17; owner request, Phase 1 of UI/UX review)
- Every interactive control on Overview, Calendar (day/week/month), Log, Students, Reports and Islamic now has a hit area of at least 44×44 CSS px (Apple HIG). Done with an invisible `::after` on the control that only grows an axis smaller than 44px (`top/bottom/left/right:min(0px,calc((100% - 44px)/2))`); the visible size is unchanged. Range sliders (`#duaSeek`, `.isseek`) are 44px tall with negative margins; `#cloudRepo`/`#cloudToken` inputs have `min-height:44px`.
- Overlap prevention: Student-card action buttons are 34px wide with 10px gaps (32px + 12px at ≤380px) so the three enlarged areas tile exactly; `.tztargets` row-gap 8px.
- Known exceptions: week-view lesson blocks (`.wkles`, 42×31, positioned by time inside 7 narrow columns — enlarging would steal taps from neighbouring blocks/day columns); at 320px width the calendar day/week/month cells are ~41px wide (7 columns, no gaps). Both still exceed the WCAG 2.2 24px minimum.
- Verification (Chromium, 390×844 and 320×568, synthetic data): hit-area probe via `elementFromPoint` at the edges of each 44×44 area = 0 failures at 390 except `.wkles`; 142 node tests pass; smoke suite passes; no unnamed controls; keyboard focus ring visible on sampled controls; no new animations (reduced-motion unaffected). Screenshot sweep vs main: Overview/Calendar/Reports/Islamic pixel-identical apart from the version text; Students cards differ only by the 4px wider button gap. No JS/data/business-logic change. Not tested: real iPhone.
- Files: `styles.css`, `index.html` (v1.111), `sw.js` (cache v174).

## v1.110 — Owner's own recorded voices for the lesson timer (2026-11-16; owner request)
- The three Bengali speech-synthesis announcements are replaced by the owner's mp3 files: `timer-start.mp3` (lesson start, after the Travel Dua step), `timer-warning.mp3` (at 50 min = 5 minutes left), `timer-end.mp3` (at 55 min, lesson finished). Timer logic is unchanged (55-minute lesson, `spoken50` flag, `finishTimerAt55`).
- Playback uses Web Audio (`TIMER_CUES`, `loadCue`, `playCue` in `app.js`) on the `AudioContext` unlocked by the Start tap, so it works on iOS; after a page reload the first tap re-unlocks it and cues are preloaded. If a file cannot be loaded the old Bengali speech is the fallback. The existing voice on/off switch still silences everything. Settings text now says "recorded voice" and the button is "Test the 3 voices".
- The files are in the service worker's persistent `AUDIO` cache (not in `FILES`), so they work offline and survive cache-version bumps.
- Verification: Chromium with fake clock + Web Audio spy at 390×844 and 320×568 — start cue once, 50-min cue, 55-min cue, no speech used, lesson still completes with 55 min, voice-off silent, missing file falls back to speech, offline fetch of all three files from cache works, no overflow/errors. 142 node tests pass (new `tests/timer-voice.test.js`). No data/schema change.
- Files: `app.js`, `index.html` (v1.110), `sw.js` (cache v173, AUDIO list), 3 mp3 files, `tests/timer-voice.test.js`. Not tested: real iPhone (Silent switch / Bluetooth / lock screen behaviour); Pages deploy.

## v1.109 — styles.css clean-up: provably unused CSS removed (2026-11-15; owner request)
- `styles.css` 252,315 → 213,273 bytes (−15.5%; gzip 50.8 → 44.6 KB); `!important` 118 → 69. No visual change intended.
- Two removals only, done by the new source-preserving tool `tools/css-clean.py` (comments and formatting kept): (1) **dead rules** — selectors needing a class/id that appears nowhere in `index.html` or any `*.js` and cannot be built by a template (126 rules, 11 selector lists trimmed, e.g. old `.pblock`, `.brandmark`, `.statstrip`, `.fab`); (2) **overridden declarations** — a declaration in a single-selector rule is removed when a later rule with the identical selector, in the same `@media` context or unconditioned, sets the same property with equal-or-higher importance and a plain value (1,211 declarations, 293 rules became empty). Later declarations using dvh/env()/min()/clamp()/vendor values are never treated as overriding (an older browser could reject them and need the earlier fallback). `.brand .brandcar` is protected because a test asserts its exact text.
- Verification: deterministic screenshot sweep (fixed clock, synthetic data) of 138 states at 390×844, 320×568 and 1024×768 — all tabs, 3 calendar views, lesson/multi/expense/student/course/receive dialogs (top and bottom), 3 student profiles with their tabs, Log settings, Reports, Islamic, timer — **all 138 pixel-identical** to the pre-clean baseline (two shots are flaky on focus timing in both versions and matched on a re-run). 139 node tests pass; functional Chromium suites (smoke, prayer card, swipe, receive payment, students order, lesson confirmation) pass.
- Honest limit: the file is still large because many rules are layered across releases with different selectors; removing those needs a visual rewrite section by section, not an automatic tool. Since v1.98 the app opens from the cache, so the size does not slow launch.
- Files: `styles.css`, `tools/css-clean.py`, `index.html` (v1.109), `sw.js` (cache v172). No JS/data change. Not tested: real iPhone; states outside the sweep (e.g. legacy package cards, cloud-sync panels, print layout).

## v1.108 — "Did these lessons happen?" confirmation on Overview (2026-11-15; owner-approved audit item 3)
- Background: a lesson counts as completed once its end time has passed (`isDone`), so a lesson that did not take place still adds hours and income unless the owner opens it and unticks it. That rule is **unchanged**.
- New Overview card (above Today) lists lessons of the last 3 days (today + 2 days back) that have ended and were never confirmed (`done` undefined, with start and end). Per lesson: **Yes** → `done=true`, `actualMin` = scheduled minutes if not set, `completedAt` set (same fields as ticking "Lesson completed"); **No** → asks to confirm, saves a safety copy `before-lesson-confirm`, then `done=false` and `actualMin` removed (same as unticking: hours and income removed, course hours given back). **Yes to all** confirms every listed lesson. Totals do not change on Yes; they only change on No. Older lessons, future lessons and lessons already marked done / not done are never listed or touched. The card disappears when nothing is left.
- Files: `app.js`, `index.html` (v1.108), `styles.css`, `sw.js` (cache v171), `tests/confirm-lessons.test.js`. No schema change (uses the existing `done`/`actualMin`/`completedAt` fields).
- Tests: node --check all JS; 139 node tests; Chromium (fake clock) at 390×844 and 320×568, synthetic data: correct list, No+cancel changes nothing, No on a course lesson (revenue −20, hours −1, course free +1, safety copy), Yes keeps totals, Yes to all, untouched older/future/done/not-done lessons, no overflow, 0 errors; all-tab smoke passes. Not tested: real iPhone; cloud sync round trip (ordinary lesson fields).

## v1.107 — Prayer card shows tomorrow after Isha; Calendar strip starts at today (2026-11-15; owner-approved audit items 1+2)
- Prayer card: after Isha the card used to show tomorrow's Fajr as "next" above today's tiles (confusing when the mosque time changes overnight, e.g. 06:15 → 06:30). Now it switches to tomorrow's five times, headed "Tomorrow · <date>", with Fajr highlighted and nothing dimmed.
- Calendar Day view strip: shows today + the next 6 days while the selected day is inside that window (tomorrow is always visible, also on Sundays); for other days it shows that day's Mon–Sun week (`calStripDays`). Navigation, swipe and the selected-day logic are unchanged.
- Also: `tests/expense-history.test.js` no longer pins the version to v1.106 (it would fail on every later release); it still checks footer and Settings match.
- Files: `app.js`, `index.html` (v1.107), `sw.js` (cache v170), `tests/prayer-tomorrow-strip.test.js`, `tests/expense-history.test.js`. No data/schema change.
- Tests: node --check all JS; 135 node tests; Chromium (fake clock Sun 22:40) at 390×844 and 320×568: card shows tomorrow's times, strip 15–21 with tomorrow tappable, strip follows the week after 8× next, no overflow, 0 errors. Not tested: real iPhone.

## v1.106 — Expense history in the New expense sheet (2026-11-14; owner request)
- The New expense sheet now ends with an **Expense history** section: all non-lesson, non-note records (Fuel, Expense, Insurance, Maintenance, Refund), newest first, 10 at a time with "Show more". Each row reuses the Log row (type, date, comment, amount; refunds with a minus sign). Tapping a row closes the sheet and opens that record for editing.
- Read-only list: no totals or accounting definitions added, nothing saved or recalculated. Hidden for Lesson/Note types.
- Files: `app.js` (`renderExpenseHistory`), `index.html` (`#expenseHistory`; v1.106), `styles.css`, `sw.js` (cache v169), `tests/expense-history.test.js`. No data/schema change.
- Tests: node --check all JS; 133 node tests pass; Chromium (synthetic data) at 390×844 and 320×568: list renders, no horizontal overflow, no console errors, tap opens the record for edit. Real iPhone Safari not tested. Not deployed until the Pages workflow succeeds.

## v1.89 — Clear expense amount label (2026-11-11; owner request)
- In the New expense form, the existing `fCost` field is labelled **Amount (€)** instead of **Cost (€)** so the amount paid is clear. The field, stored `cost` value, Fuel odometer, date, category controls and Save workflow are unchanged. The Hourly rate remains lesson-only through the existing `.lessonfield` visibility logic; no lesson pricing behavior changed.
- Files: `index.html`, `sw.js`, `tests/expense-form-label.test.js`, `AGENT_SYNC.md`, `PROJECT_STATE.md`. Footer v1.89; Service Worker cache v152.
- No storage keys, record fields, existing records, accounting calculations, payment behavior, booking/course allocation, backup/restore, cloud sync or Full-Time Students isolation changed.
- GitHub Actions workflow #94 passed: syntax-check of every JavaScript file and `node --test tests/*.test.js` (including the new expense-form regression tests). Rendered browser checks at 390×844 / 320×568, real iPhone Safari/PWA QA and Pages deployment are not run; this branch is not deployed.


## v1.105 — Overview prayer card, Mawaqit-style (2026-11-14; owner request)
- Owner set manual prayer times (booking protection off) and asked to see them on Overview in a Mawaqit-app style.
- New card under the Next-lesson card: deep green gradient, today's date, **next prayer** name + time (gold) + countdown ("in 2 h 15 m") and a progress bar from the previous prayer, then five tiles (Fajr, Dhuhr or **Jum'a on Fridays**, Asr, Maghrib, Isha): passed ones dimmed, the next one outlined in gold; after Isha the next prayer is tomorrow's Fajr. Footer says where the times come from (Your own times / Mosque timetable / Calculated times) and whether booking protection is on (N min) or off. An **Edit** button opens the prayer settings (same as the old "Edit times"). Refreshes every 20 s while Overview is visible.
- Read-only: new `prayerTimesFor(iso)` copies the same time selection as the booking guard (own times, else Mawaqit, else calculated) but works with protection off. `prayerBlocks`, free-slot, prayer-overlap warning and all settings code are unchanged. The old collapsed `#prayerLine` is hidden by CSS (ids kept) because the card shows the same information.
- Files: `app.js`, `index.html` (v1.105), `styles.css`, `sw.js` (cache v168), `tests/prayer-card.test.js`. No data/schema change.
- Tests: node --check all JS; 129 node tests; Chromium (fake clock) at 390×844 and 320×568 with owner-like manual times: before Fajr, daytime, after Isha (tomorrow's Fajr), Friday Jum'a, protection off and on, Edit opens settings, no overflow, 0 errors; calendar suite and all-tab smoke still pass. Not tested: real iPhone.

## v1.104 — Premium minimal Calendar (2026-11-14; owner design brief) — DRAFT, awaiting the owner's visual approval
- Presentation only. Header 76 px content height (was 76, softer yellow gradient, smaller brand text); page background #F8FAFC with white cards, subtle borders and no heavy shadows; segmented Month/Week/Day full width; compact week strip; **Add lesson** one full-width primary button (46 px, 14 px radius, same action); **4 equal compact stat cards** (smaller sizes on narrow phones so numbers never clip); **WhatsApp reminders** compact with a "N pending" badge, smaller chips that wrap, same links/messages/eligibility; **Available time** compact two-column slot cards with a clear blue "+ Book" (single column under 340 px), same slot calculation and actions; **timeline** is the visual focus: white card, clearer hour labels and separators, cards with time range, name, duration, Paid/Unpaid/Course state and price, tinted by state (green / amber / blue); **bottom bar** keeps the six items (Overview, Calendar, Log, Students, Reports, Islamic) with a refined active pill, 22 px icons, safe-area padding.
- Only JS change: the reminder heading now shows `<span class="remindcount">N pending</span>` (N = reminders not yet sent). No calculation, booking, WhatsApp link/message, swipe, navigation, storage or data code changed.
- New CSS block `v1.104` in `styles.css` (tokens `--pc-*`); `index.html` v1.104; `sw.js` cache v167; `tests/premium-calendar.test.js`. No data/schema change.
- Tests: node --check all JS; 125 node tests pass; Chromium at 390×844, 375×812 and 320×568 with synthetic data: header height, six nav items and each tab opens, 4 equal stat cards not clipped, 5 reminder links kept, slots shown, Add lesson and free-slot booking open the form (date/time prefilled), 5 timeline cards with time + state and not cut vertically, tapping a lesson opens edit, last calendar element above the bottom bar, month/week/day views without overflow, swipe suite (16 checks), smoke sweep of all tabs, 0 console errors. Before/after screenshots at all three sizes plus month/week. Not tested: real iPhone. Known limitation: an extremely long student name is cut with an ellipsis inside a 1-hour timeline card at 320 px (the full name is in the student list below).

## v1.103 — Calendar: Day view with a week strip, colours instead of dots (2026-11-14; owner-approved redesign, step 1+2 of the plan)
- Day is now the default Calendar view (a saved Month/Week choice is kept). In Day view a week strip (Mon–Sun, tap a day) sits under the title; the timeline comes before the student list; the legend explains the colours.
- No dots anywhere: lessons are shown by a plain count number; the empty grey placeholder pills in Month view are gone. Colours: **blue** day = has a course/package lesson, **red** day = holiday (existing holiday list), **orange count** = money still due that day (`unpaidAmt`). Selected day keeps the blue circle; today keeps the ring.
- Month cells are a little more compact so the selected day's lessons appear sooner.
- Not done yet (asked/proposed): a "day off" colour (the app has no day-off setting; needs an owner decision because it would add data), the quick-booking sheet from a free slot (step 3), and turning the selected-day panel into a slide-up sheet.
- Files: `app.js` (`calDayClass`, `renderCalStrip`), `index.html` (`#calStrip`, `#calLegend`; v1.103), `styles.css`, `sw.js` (cache v166), `tests/calendar-today-view.test.js`. No data/schema change.
- Tests: node --check all JS; 119 node tests; Chromium 390×844 and 320×568, synthetic data: Day default, 7-day strip, today's cell shows count + course + due colours, strip tap selects, timeline above students, no empty pills, holiday and course tints, legend in Month/Day only, no overflow, 0 errors. Not tested: real iPhone.

## v1.102 — Calendar swipe no longer fires on slight touches (2026-11-13; owner iPhone report)
- Problem: the Calendar board changed month/week/day for any sideways drift above 60 px, regardless of vertical movement or speed, so a slight touch or a diagonal scroll could jump to another month.
- Fix: `calSwipeDir` — only a deliberate, mostly-horizontal swipe counts: sideways distance at least max(110 px, 30% of the board width), vertical movement at most 45% of it, finished within 0.7 s, one finger only, and the page must not have scrolled during the touch (`touchcancel` resets). The ‹ › arrow buttons are unchanged.
- Files: `app.js`, `index.html` (v1.102), `sw.js` (cache v165), `tests/calendar-swipe.test.js`. No data/schema change.
- Tests: node --check all JS; node tests pass; Chromium with real touch events (CDP) at 390×844 and 320×568: 70 px / 100 px / diagonal / slow drags do not change the month, a deliberate swipe goes next and back, arrows work, 0 errors. Not tested: real iPhone finger feel (thresholds may need a small tune).

## v1.101 — Students list "Recent activity" (2026-11-13; owner request)
- Owner: the Students list should show first the students opened/searched most recently and those who most recently completed a lesson.
- New first and default sort **Recent activity**. A student's activity time = the later of (a) when you last opened their profile (from the list, search or a duplicate hint) and (b) their most recent completed lesson (date + end time; scheduled or not-completed lessons ignored). Ties fall back to Recently joined, then name. The heading reads "Recent activity". The list re-orders when a profile is closed. All other sorts (Recently joined, Name A–Z, Most lessons, …) are unchanged and still selectable.
- Recently opened students are kept in a separate device-only localStorage key `driving-log-pro-v1-recent-students` (last 40, `{id,t}`), NOT in the app data, backup, export or cloud sync, so there is no schema change and opening a profile never triggers a save/sync. A damaged value is ignored. On a new device the list starts from completed lessons only.
- Files: `app.js`, `index.html` (v1.101), `sw.js` (cache v164), `tests/students-recent-activity.test.js`, `tests/profile-render.test.js` (heading assertion). No data/schema change.
- Tests: node --check all JS; node tests pass; Chromium 390×844 and 320×568, synthetic data: completed-lesson order, opened student jumps first, newest opened first, search-then-open, recents not inside app data, Name A–Z still works, no overflow, 0 errors. Not tested: real iPhone.

## v1.100 — Receive payment: money that already includes today's Paid lesson (2026-11-13; owner screenshot)
- Problem: owner entered 70 € (what the student handed over, including today's lesson already marked Paid 22 €). v1.99 could not cover an already-Paid lesson, so Total paid became 92 € (70 + the old 22).
- Fix: the lesson list now also offers lessons of the received date that are already marked Paid (note: "Already marked Paid (22 €). Tick it only if the money you received includes it"). They are never pre-ticked. If ticked, the lesson is linked to the new course and its own Paid flag is cleared, so its payment is replaced by this payment (no separate 22, no retained receipt). The form shows "Total paid for this student becomes X" before confirming (e.g. 70 → 92 if not ticked, 70 → 70 if ticked). Lessons with a retained receipt, older paid lessons, other dates and other students are never offered or touched. Lessons already linked to a course or package are excluded.
- How to repair a v1.99 entry that doubled (no code needed): open today's lesson and save it with Course hours (the 22 € stays as "Individual lesson payment retained"), then in the student's Payments tab remove that retained receipt (existing v1.78 button, asks to confirm, saves a safety copy). Verified on synthetic data: Total paid 92 → 70.
- Files: `app.js`, `index.html` (v1.100), `styles.css`, `sw.js` (cache v163), `tests/receive-payment.test.js`. No data/schema change.
- Tests: node --check all JS; node tests pass; Chromium 390×844 and 320×568, synthetic data, three cases (tick today's paid lesson: Total paid +48 net, no retained receipt, credit 0.18 h; leave unticked: warned in the preview; enter only the extra 48: today's lesson untouched); older paid lesson and another student untouched; 0 errors. Not tested: real iPhone.

## v1.99 — "Receive payment" for money paid in advance (2026-11-13; owner-approved design)
- Owner problem: an hourly-rate student paid in advance (70 €, including today's lesson) and the app had no simple way to record it (only Add course with 0.5-hour steps and hours/price maths).
- New: student profile button **€ Receive payment** → small form: Amount received, Price per hour (default = the student's latest lesson rate), Date. Amount ÷ price = prepaid hours (4 decimals). The student's scheduled, unpaid, not-yet-linked lessons are listed with tick boxes, pre-ticked in date order up to the hours the payment covers; ticking more than that is blocked. Confirm → a course named "Prepaid payment" (hours, price = amount, `v:1`) with one payment record is created, ticked lessons get `course=<id>`. Nothing else is touched: other students, completed/paid/package lessons, unticked lessons, other courses. A safety copy `before-receive-payment` is saved first (listed under restore points).
- No new data type: it uses `state.courses` and `state.coursePayments` only, so backup, restore and cloud sync are unchanged. The Add course form is unchanged (its 0.5-hour rule stays; the new path stores decimal hours such as 2.1818, which the course maths already supports).
- Accounting effect (existing rules): Total paid +amount; Collected +amount on the date received; the linked lessons count at the course rate (price ÷ hours = the entered price per hour) when completed; credit left = hours not yet used. A lesson already marked Paid keeps its own receipt; enter only the extra money.
- Files: `app.js`, `index.html` (v1.99), `styles.css`, `sw.js` (cache v162), `tests/receive-payment.test.js`.
- Tests: node --check all JS; 106 node tests; Chromium (390×844 and 320×568, synthetic data): 48 € at 22 €/h → 2.18 h, 2 of 3 lessons pre-ticked, third blocked, Total paid 22→70, credit 0.18 h, Collected 70, other student/third/paid lesson untouched, empty/negative rejected, cancel changes nothing, no overflow, 0 errors. Not tested: real iPhone; showing credit prominently in the profile (the existing Courses/Payments tabs show it).

## v1.98 — App opens from the cache at once; audio in its own cache (2026-11-12; owner-approved, slow/blank launch)
- Problem: `sw.js` was network-first for the page and every file, with no timeout, so each launch waited for index.html, styles.css, app.js and ~8 scripts from the network (blank/black then white screen on weak connections), and every release re-downloaded all files including ~7 MB of audio.
- Fix: navigation and shell files are served from the versioned cache first (instant, offline-safe). New releases arrive through the service worker (`sw.js` changes → new shell downloaded in the background → existing "new version ready" banner → Reload). `app.js` now also calls `reg.update()` right after registering. The 11 audio files moved to a separate persistent cache `nahians-audio-cache-v1` that survives version bumps; the first install reuses audio from the old cache (no re-download) and fills any missing file in the background, never blocking an update.
- Rule unchanged and now essential: every change to a cached asset must bump `CACHE` in `sw.js` (CLAUDE.md §8). New test `tests/sw-cache.test.js` checks every local asset the page loads is cached.
- Measured (Chromium, local server with 4 s delay per request): old code did not render within 30 s; new code rendered in ~0.1 s; offline works; release flow (old shell opens → banner → Reload → new version) and migration from cache v160 verified; audio files not requested again after a release.
- Files: `sw.js`, `app.js`, `index.html` (v1.98), `tests/sw-cache.test.js`. No data/schema change; localStorage untouched.
- Not tested: real iPhone Safari/Home Screen (iOS still shows its own black launch screen before the page; no startup images added). First launch after this release still downloads once; from the next release on, updates need one extra open/Reload to show.

## v1.97 — Calendar "Add lesson" pre-fills a free time (2026-11-12; owner-approved)
- Before: Add lesson on a selected day always opened at 10:00–11:00, even if that time was already booked.
- Now: if 10:00–11:00 is free it stays; otherwise the first free slot of that day is used (a slot of at least 1 hour if one exists), counting booked lessons, prayer blocks, time already passed today and working hours. Past days and days with no free slot keep the old default. Free-slot buttons, Overview Add lesson and all save-time checks (12-hour, prayer, overlap, working hours, course, payment) are unchanged. Only Start/End are pre-filled.
- Files: `app.js` (`addLessonOnSelectedDay`), `index.html` (v1.97), `sw.js` (cache v160), `tests/calendar-add-free-slot.test.js`. No data/schema change.
- Tests: node --check all JS; node tests 97 pass; Chromium cases: busy day → 11:00–12:00, empty day → 10:00–11:00, past day unchanged, today → first free time after now/prayer, nearly full day → 21:15–22:00. Not tested: real iPhone.

## v1.96 — Reports "Collected" includes retained individual-lesson receipts (2026-11-12; owner-approved accounting change)
- Problem: when a paid individual lesson is moved into a course, its money stays on the lesson as a retained receipt (`courseTransferPaid`/`courseTransferDate`). The student profile counted it in Total paid but Reports "Collected" skipped it (course lessons were excluded), so the same cash showed 20 € in the profile and 0 € in Reports.
- Fix: `dashCollected` adds each retained receipt once, in the period of its `courseTransferDate` (fallback lesson date), only while the lesson is still a course lesson (so an orphaned lesson already counted as a paid individual lesson is not counted twice). Not a course payment; Revenue, Net profit, Outstanding, course ledger, stored data and the profile are unchanged.
- Synthetic results: receipt only → Collected 20 (was 0); receipt dated in another month → 0 this month; receipt 20 + course payment 50 → 70; orphan paid lesson counted once. Earlier cases (individual, course, refund) unchanged.
- Files: `reports-dashboard.js`, `index.html` (v1.96), `sw.js` (cache v159), `tests/collected-retained-receipt.test.js`. No data/schema change.
- Not tested: real iPhone; the student profile has its own separate behaviour for an orphaned course reference (not touched).

## v1.95 — CSV keeps negative numbers as numbers (2026-11-12; owner-approved)
- Bug: `csvCell` prefixed an apostrophe to any value starting with "-" even when it was a number, so a negative Net profit exported as text `'-20`. Now the formula-injection guard applies to text only; numbers are written as they are. Text beginning with = + - @ tab CR is still neutralised.
- Files: `app.js`, `index.html` (v1.95), `sw.js` (cache v158), `tests/csv-cell.test.js`. No data/schema change; CSV layout unchanged.
- Tests: node --check all JS; node tests pass; Chromium export of a negative-profit month. Not tested: opening the CSV in Excel/Sheets on a device.

## v1.94 — Expense Amount entry and Date row (2026-11-11; owner iPhone screenshot)
- Amount/Odometer started at "0" and typing appended to it (value drifted right). Now a lone 0 is cleared on focus (grey 0 placeholder), restored to 0 on blur if left empty; saving still reads via `num()` (empty = 0). Date label/value share one centred line on iPhone; heavy focus box on list rows replaced by a soft row highlight.
- Files: `app.js`, `index.html`, `styles.css`, `sw.js` (cache v157), `tests/expense-amount-entry.test.js`. No data/schema change; stored amounts unchanged.
- Tests: node --check all JS; 91 node tests; Chromium flow (focus→type→blur→save: cost 25.5, km 1200). Not tested: real iPhone keyboard behaviour (the iOS keyboard also scrolls the sheet up; not changed).

## v1.93 — New expense as a full-height iPhone-style sheet (2026-11-11; owner screenshot)
- Owner: sheet looked half-height and layout shifted between expense types. Now the sheet always fills the screen below the status area (same height for Fuel/Expense/Insurance/Maintenance/Refund, geometry measured identical), light grey page with white grouped cards, list rows (label left, value right), sticky Cancel/Save.
- Phones only (max-width 720px); lesson form unchanged. CSS only. Files: `styles.css`, `index.html` (v1.93), `sw.js` (cache v156), `tests/expense-fullscreen.test.js`. No data/schema change.
- Tests: node --check all JS; 89 node tests (one obsolete v1.91 assertion updated); Chromium 390×844 and 320×568, all five types. Not tested: real iPhone Safari/PWA.

## v1.92 — New expense sheet polish + version in Settings (2026-11-11; owner request)
- New expense: type chips are icon tiles (Fuel, Expense, Insurance, Maintenance, Refund; inline SVG, no inline style), Date and Payment are card sections, Amount is bold and larger, sheet opens with a short slide-up (disabled for reduced motion). Lesson form unchanged.
- Settings (Log tab → menu) now ends with "Driving Log Pro · Version v1.92" because the footer is hidden on phones (`footer{display:none}` under max-width 720px since the scroll-containment PR).
- Files: `index.html`, `styles.css`, `sw.js` (cache v155), `tests/expense-sheet-polish.test.js`. No data/schema change.
- Tests: node --check all JS; 87 node tests; Chromium 390×844 and 320×568 screenshots. Not tested: real iPhone Safari.

## v1.91 — New expense sheet spacing fixed (2026-11-11; owner iPhone screenshot)
- Problem: the New expense bottom sheet has a fixed height; the form grid stretched its rows to fill it, so the type chips became tall ovals and sections had huge gaps.
- Fix (CSS only): `#recordDialog .formgrid{align-content:start;align-items:start}`, chips `flex:0 0 auto`, and the expense-mode sheet is `height:auto`. Lesson sheet height unchanged.
- Files: `styles.css`, `sw.js` (cache v154), `index.html` (footer v1.91), `tests/expense-sheet-spacing.test.js`. No data/schema change.
- Tests: node --check all JS; 84 node tests pass; Chromium 390×844 and 320×568 screenshots checked. Not tested: real iPhone Safari.

## v1.90 — Hourly rate no longer shows on expense forms (2026-11-11; owner iPhone screenshot)
- Bug: in New expense (Fuel, Other Expense, Insurance, Repair, Refund) and for Note, the lesson-only "Hourly rate (€)" field and its helper text were visible. Root cause: my v1.80 change in `updateCourseField()` did `rateField.classList.toggle("hidden",courseSelected)`; `toggleLessonFields()` hides the rate field for non-lessons and then calls `updateCourseField()`, which removed `hidden` again because `courseSelected` is false for non-lessons. Not a stale cache: it affected every version since v1.80 (v1.89 was current in the screenshot).
- Fix (one condition): `toggle("hidden",courseSelected||!lesson)`. Lesson behaviour is unchanged (Individual shows the field, Course hours hides it and shows the course-rate note). No CSS workaround, no data change.
- Files: `app.js`, `sw.js` (cache v153), `index.html` (footer v1.90), `tests/expense-form-label.test.js` (new regression test), `tests/profile-render.test.js` (updated v1.80 assertion). Checked in Chromium at 390×844 and 320×568: before the fix 14 checks fail on `main`, after the fix all pass (Fuel/Other Expense/Insurance/Repair/Refund hide the rate, its helper and the course note; Amount shown; Odometer only for Fuel; repeated switching; Lesson Individual/Course unchanged). Real iPhone not verified.

## Completed v1.75 — Recoverable Lesson Deletion + Hybrid Audit (2026-11-10; PR #155 merged at `df510f4`, Pages run #207 succeeded)
- **Storage fields (additive, optional):** `state.lessonRecovery[]` rows `{id,lesson|null,status:"deleted"|"restored",deletedAt,restoredAt,purgedAt,updatedAt,deletedBy,restoredBy}` and `state.lessonAudit[]` events `{id,lessonId,action:"deleted"|"restored"|"expired",at,actor,student,date,start,end}`. Included in `snapshot()` (cloud sync, daily cloud backup) and in JSON backups; `validBackup` validates them; older backups without them stay valid. Storage keys unchanged.
- **Lifecycle:** soft delete -> 30 days restorable -> `cleanup()` purges the lesson copy but keeps the tombstone and an `expired` event. A backup restore re-activates lessons that the backup holds as active (`adopt()`, audited). `lesson-recovery.js` is in the service-worker cache list.
- **Tests:** 60 node tests pass; browser UI flow and fake-GitHub sync scenarios pass at 390×844 and 320×568; real iPhone and real GitHub API not tested.
- Owner approved the hybrid audit architecture: retain audit events in the app's main local data, include them in full JSON backups and the existing private GitHub Cloud Sync. No separate cloud service, token, repository or backend is introduced.
- Lesson deletion is now soft deletion: the lesson leaves active `state.entries` immediately (so existing lesson/course calculations continue to derive only from active entries) and a recoverable copy is retained for 30 days. Reports → Backup & restore will show deleted lessons with a Restore action and remaining recovery time.
- New `state.lessonRecovery` lifecycle records retain a small tombstone after the 30-day payload expires, preventing stale cloud devices from resurrecting deleted lessons. A later restore has a newer lifecycle timestamp and wins conflict resolution. Purged lesson payloads are removed on save/startup; the audit event remains.
- New append-only `state.lessonAudit` events record deleted, restored and expired actions with lesson ID, student label, date/time, actor and timestamp. No audit-history delete UI or expiry is provided; sync merges events by immutable event ID and unions them across older clients.
- Backward compatibility: older JSON backups without the new fields remain accepted; restore preserves the current device's recovery/audit history and reconciles restored/deleted lesson state. New snapshots/backups include both collections. Older cloud clients that omit these fields do not erase known recovery records/events on a newer client.
- New `lesson-recovery.js` is loaded before `app.js`; `full-time-students.js`, its storage key, CSV flow and historical accounting are untouched. Full-Time records are not added to lesson recovery/audit.
- No changes to lesson booking, student management, accounting definitions, payment logic, course/package allocation or legacy archive behavior. Non-lesson record deletion retains its existing behavior.
- Files: `app.js`, `index.html`, `styles.css`, `sw.js`, `lesson-recovery.js`, `tests/lesson-recovery.test.js`, `AGENT_SYNC.md`, `PROJECT_STATE.md`. Footer v1.75; Service Worker cache v138.
- Targeted Node 22.16.0 run of the exact recovery helper and test file: 8/8 tests passed. Initial GitHub Actions run #76 passed all-JS syntax checks and all 45 existing tests, but the 8 new tests first failed because the VM harness lacked `window`; that harness was corrected and the cross-realm assertion made realm-safe. A fresh Actions run for the latest head has not yet run, so the combined suite is not yet confirmed green. Rendered browser checks at 390×844 / 320×568, real iPhone Safari/PWA QA and deployment are not run. Keep PR Draft; do not merge or deploy until owner review.
- Risk: audit history is intentionally unbounded and shares browser storage capacity with app data. If local storage is cleared or exhausted, the private cloud sync and user-exported backups are the additional copies; this is not a separately administered immutable server archive.














## v1.88 — Calendar day without lessons: no empty hour timeline (2026-11-11; owner request)
- In the Calendar Day view a day with no lessons used to show the whole working day as an empty hour-by-hour list (08:00-22:00, the v1.61 fallback). It now shows one short line, "No lessons on this day.", in that place. A day with lessons keeps the compact timeline (first to last lesson). The "Available time" slots, the lesson list, the Week view and all data are unchanged.
- Files: `app.js` (one render line), `styles.css`, `index.html` (footer v1.88), `sw.js` (cache v151), `tests/profile-render.test.js`. Checked in Chromium at 390×844 and 320×568; real iPhone not verified.

## v1.87 — Header car kept from flattening on iPhone Safari (2026-11-10; owner screenshot)
- The owner's iPhone showed the header car squashed into a flat strip on the Overview tab (it was fine on other tabs and in Chromium, which could not reproduce it). Cause not proven (Safari cannot be run here); the image relied on `height:auto`. Now `.brandcar` has an explicit width and height with the image's own 480:298 ratio (96x60, 80x50 up to 720 px, 66x41 up to 360 px) plus `aspect-ratio` and `object-fit:contain`, so layout no longer depends on the image being decoded first.
- Files: `styles.css`, `index.html` (footer v1.87), `sw.js` (cache v150), `tests/profile-render.test.js`. Verified only in Chromium (sizes 80x50 / 66x41 at 390 / 320 / 430 wide); whether it fixes the iPhone is NOT verified.

## v1.86 — Manual prayer times (2026-11-10; owner request: one fixed set for all days)
- Log -> Settings -> Prayer Time: new switch **Set prayer times manually** with five time fields (Fajr, Dhuhr, Asr, Maghrib, Isha). When on, these times replace the mosque (Mawaqit) and calculated times on **every day**; Friday uses the existing Jum'a field instead of Dhuhr; a blank field falls back to the automatic time; booking blocks are jamaat..jamaat+minutes like the mosque times; booking still only warns. Off = exactly the previous behaviour. Overview's prayer line gets an **Edit times** button that opens these settings.
- Data: optional `manual` object inside the existing `state.prayer` (`{on,fajr,dhuhr,asr,maghrib,isha}`); settings saved before v1.86 read as manual off; it travels with the existing prayer setting in backup and cloud sync (`mergeVal`). No new storage key.
- Also fixed in the touched screen: the Settings switches (prayer protection, manual times) had a zero-width checkbox and clipped text on phones; they now show a real checkbox and wrap.
- Files: `app.js` (`prayerCfg`, `prayerBlocks`, `fillPrayerForm`, `savePrayer`, Edit times), `index.html` (footer v1.86), `styles.css`, `sw.js` (cache v149), `tests/profile-render.test.js`. Checked in Chromium at 390×844 and 320×568 (off/on, five times, Friday, 40 days later, lesson-guard warning at the manual Asr, saved + in the sync snapshot, blank fallback, Edit times, switch off restores the automatic times, no overflow/CSP/console errors); real iPhone not verified.

## v1.85 — WhatsApp several-lessons message: editable wording and period (2026-11-10; owner request, items 1 and 2)
- Log -> Settings -> WhatsApp Message Settings gains: **Several lessons (multiple booking)** text with a `{{lessons}}` placeholder (one "• Fri 13 Nov, 19:00–20:00" line per lesson; if the placeholder is removed the list is appended; an empty text falls back to the default) and **Which lessons to include**: only that day / that day and the next 3, 7 (default) or 14 days. Saved in the existing `driving-log-pro-v1-whatsapp-templates` object as `multi` and `days`; older saved objects with only `lesson` and `payment` keep working (defaults fill in), "Reset defaults" restores both. A single lesson still uses the editable one-lesson template.
- Files: `app.js`, `index.html` (footer v1.85), `styles.css`, `sw.js` (cache v148), `tests/profile-render.test.js`. No change to lesson, payment or student data. Checked in Chromium at 390×844 and 320×568 (old settings, edit/save, all four periods, missing placeholder, empty text, reset, no overflow/errors); real iPhone and real WhatsApp not verified.

## v1.84 — WhatsApp lesson message covers a multiple booking (2026-11-10; owner report)
- Report: after a multiple booking (several days), the WhatsApp reminder chip in the Calendar only contained the text for one day. `lessonMsg(e)` now checks the same student's not-yet-completed lessons from that lesson's date up to 7 days later; with 2+ lessons it builds one message: a greeting, "আপনার আসন্ন ড্রাইভিং লেসনগুলো:", one "• Fri 13 Nov, 19:00–20:00" line per lesson, and a closing line. With a single lesson the existing editable template (WhatsApp Message Settings) is used unchanged. Applies wherever `lessonMsg` is used (Calendar chips, profile "WhatsApp: lesson", quick dialog, Overview next-day list). Lessons already completed, other students' lessons and lessons more than 7 days later are excluded.
- Limits: the multi-lesson wording is built in (not yet editable in settings); the 7-day window is a choice. Files: `app.js`, `index.html` (footer v1.84), `sw.js` (cache v147), `tests/profile-render.test.js`. No data change. Checked in Chromium 390×844 and 320×568 (15 checks); real iPhone and real WhatsApp not verified.

## v1.83 — Business dashboard: Outstanding tile hidden (2026-11-10; owner request)
- The "Outstanding" tile in the dark Business dashboard hero (Reports) is hidden (`hidden` + `hero-hidden`); Expenses, Net profit and Collected stay and Collected uses the full row. The element and `#rUnpaid` stay so `reports-dashboard.js` keeps updating it. Not hidden (owner asked only for this tile): Outstanding on the Log page, in student profiles, the payments chart and the PDF/CSV export. Overview still shows no financial figures.
- Files: `index.html` (footer v1.83), `styles.css`, `sw.js` (cache v146), `tests/profile-render.test.js`. No data or calculation change. Checked in Chromium 390×844 and 320×568; real iPhone not verified.

## v1.82 — Students tab: "Recently joined" is simply newest first (2026-11-10; owner request)
- Removed the split of the Students list into "Recently joined · 3 or more lessons" and "All other students". With the default sort ("Recently joined", no search, filter "All students") the list is now one list under a "Recently joined" heading, newest join date first (`createdAt`, else first lesson date), whatever the number of lessons. Other sorts, search and filters are unchanged.
- Files: `app.js` (one render line), `index.html` (footer v1.82), `sw.js` (cache v145), `tests/profile-render.test.js`. No data change. Checked in Chromium at 390×844 and 320×568; real iPhone not verified.

## v1.81 — Long student names stay on one line in the profile header (2026-11-10)
- A very long student name (an address had been typed into the name field) wrapped to two lines and made the sticky profile header tall. The name is now one line with an ellipsis; the full name stays in the page (title and text), in Edit student and in lists. Header height 74 px at 390 and 320 wide. Files: `styles.css`, `app.js` (one line), `index.html` (footer v1.81), `sw.js` (cache v144), `tests/profile-render.test.js`. No data change. Checked in Chromium at 390×844 and 320×568; real iPhone not verified.

## v1.80 — Course lessons: no hourly-rate field (2026-11-10; owner idea, approved)
- In New/Edit record, choosing **Course hours** now hides the "Hourly rate" field and shows "Course rate: X per hour (from the course)" (or "Each course uses its own rate" when the student's open courses have different rates). **Individual** shows the field exactly as before. Reason: a course lesson is always valued at the course's own rate (price / hours), so a typed hourly rate was ignored but looked like it mattered.
- Calculations are unchanged (`income()`/`courseRate()` untouched); previously saved lessons keep any stored rate; a course lesson can be saved with no rate. Files: `index.html` (`#courseRateNote`, footer v1.80), `app.js` (`updateCourseField`), `styles.css`, `sw.js` (cache v143), `tests/profile-render.test.js`.
- Checked in Chromium 390×844 and 320×568 (synthetic data): visible/hidden rules, note text for one and for two courses with different rates, saving a course lesson with no rate (value = hours x course rate), editing a course lesson, no CSP/console errors. Real iPhone not verified.

## v1.79 — "Already in your list" suggestions in Add student (2026-11-10)
- Owner reported that typing a name in Add student showed no popup/suggestion (the New record form has one, Add student did not). Add student now lists existing students that match the typed name (2+ letters) or phone number (5+ digits) in a highlighted box: "Already in your list. Tap to open instead of adding again" (stronger wording on an exact name). Tapping a row closes Add student and opens that student's profile. Nothing is saved or blocked: a genuinely new name still saves normally, and editing a student never lists the student itself.
- Reuses `studentMatches()`; no data, storage, accounting or sync change. Files: `index.html` (`#studentDups`, footer v1.79), `app.js`, `styles.css`, `sw.js` (cache v142), `tests/profile-render.test.js`.
- Checked in Chromium 390×844 and 320×568 with synthetic data (26 checks); real iPhone not verified.

## v1.78 — Remove a retained individual-lesson receipt (2026-11-10; owner-approved, option 1)
- Background: when a lesson that was marked Paid as an individual lesson is moved into a course, the app keeps `courseTransferPaid` (hours x rate, e.g. 22,00 EUR) and `courseTransferDate` on that lesson. It shows in the student's Payments history as "Individual lesson payment retained" and only raises "Total paid"; it is deliberately not a course payment (CLAUDE.md section 6), so course Due is unchanged.
- New: a "Remove receipt" button on that history row, for the case where no money was actually received (the Paid tick was a mistake). After a confirmation (amount, "only if no money was received", safety copy) the app saves a safety copy `driving-log-pro-v1-before-receipt-remove` (listed under Safety copies; refuses to continue if there is no room) and deletes only `courseTransferPaid` and `courseTransferDate` on that one lesson.
- Not changed: course price, hours, allocation, course payments, lesson links, other lessons; the lesson stays in the course. Total paid drops by the receipt amount; course Paid/Due unchanged.
- Verified (Chromium 390×844 and 320×568, synthetic data): exact scenario reproduced through the real lesson form (paid individual lesson moved into a course creates the 22 EUR receipt), removal leaves course payment 120, price 340, hours 17 and the other lesson byte-identical, Full-Time key untouched, no CSP errors. 70 node tests pass. Real iPhone not verified.
- Files: `app.js`, `styles.css`, `index.html` (footer v1.78), `sw.js` (cache v141), `tests/profile-render.test.js`.

## v1.77 — Student profile tab strip and sticky header fixed (2026-11-10)
- From the owner's iPhone screenshots: (1) v1.74 added the Overview tab, but the tab strip was still a 4-column grid, so "Attendance" wrapped alone onto a second row; (2) the tab strip was sticky at the same position as the sticky name header, so while scrolling the strip hid behind the header with a clipped "Attendance" label peeking, and page content showed in the gap above the header.
- Fix (CSS + one line of JS): five equal columns at >=361 px; at <=360 px the tabs scroll horizontally and the selected tab is scrolled into view; the tab strip is no longer sticky (the name header with the close button stays sticky and now starts at the dialog top, no gap). Files: `styles.css`, `app.js`, `index.html` (footer v1.77), `sw.js` (cache v140), `tests/profile-render.test.js` (tab count must match grid columns). No data, accounting or sync change.
- Checked in Chromium 390×844 and 320×568 with synthetic data; real iPhone not verified.

## v1.76 — Student profile progress bars fixed (2026-11-10)
- Bug from v1.74 (Student Profile Overview): the course progress bar used `<i style="width:..%">`; the Content Security Policy blocks inline styles, so the browser rejected it and every course bar showed full width (also 2 CSP console errors each time a profile opened). The width is now carried in `data-pct` and applied by script (`el.style.width`, which the CSP allows).
- Found by tracing the CSP violation to `app.js` line 132 (student profile). New `tests/no-inline-style.test.js` fails if any `style="..."` appears in app scripts or `index.html`.
- Files: `app.js`, `index.html` (footer v1.76), `sw.js` (cache v139), `tests/no-inline-style.test.js`. No data, storage, accounting or sync change.

## Proposed v1.74 — Student Profile Overview UX (2026-11-10; Draft PR)

- Owner decisions: keep all existing Profile tabs and add Overview; keep Student Notes in its existing place inside Lessons; retain existing quick actions and improve layout only.
- Added Overview as the default for a newly opened student profile. Overview derives course progress, upcoming lesson and outstanding balance from existing records; it does not write data or create new financial definitions.
- Existing Lessons, Courses, Payments and Attendance tabs remain. Notes remain inside Lessons. Existing Add Lesson, Add Course, WhatsApp lesson/payment, Call and Edit Student actions/handlers remain.
- Presentation-only Profile scope. No schema, migration, student data, accounting, payment, course allocation, booking, backup, restore or cloud sync changes. Calendar-first workflow preserved.
- Full-Time Students script/storage remain isolated and untouched; no Full-Time records are merged into regular profiles.
- Footer v1.74; Service Worker cache v137. Branch `ui/student-profile-overview-ux-v1-74`.
- Static checks pending; rendered browser 390×844 / 320×568, interaction/regression QA, real iPhone and deployment are not yet verified. Draft PR only; do not merge without explicit owner approval.

# PROJECT_STATE — Driving Log Pro

## Proposed v1.73 — Better Forms Phase 1 (2026-11-10; Draft PR pending)

- Follow-up from owner screenshot: removed numbered section badges; fixed Add Student mobile dialog sizing so it is content-height when space allows, scrolls when constrained, and keeps Cancel/Save in normal document flow so they cannot cover the hourly-rate field. Added mobile keyboard-friendly scroll margins and retained safe-area padding. Visual QA is still pending.
- Add/Edit Student form reorganized into clear, unnumbered sections with optional field guidance, better placeholders/autocomplete/input types, touch-friendly controls, focus visibility, sticky action footer and responsive modal sizing.
- Existing record form IDs, validation, booking/payment controls and save handlers retained; shared focus/reduced-motion polish applied.
- No data/schema, accounting, payment, course allocation, booking or storage logic changed. Calendar-first flow and Full-Time Students isolation preserved.
- Footer v1.73; Service Worker cache v135. Branch: `ux/better-forms-phase1`, created from latest main.
- JS syntax/regression checks and rendered QA at 390×844 / 320×568, all-form interaction QA, iPhone and deployment checks pending.


## Proposed v1.72 — Bottom navigation footer polish (2026-11-10; Draft PR pending)
- CSS-only Minimal White redesign of the six-tab navigation: full-width white iOS-style bar, grey inactive items, blue active icon/label and slim underline, subtle top border/shadow, iOS safe-area padding, narrow-phone sizing, hover and reduced-motion states. Supersedes the initial dark floating-dock styling.
- Existing tab order/IDs/icons/data-tab handlers unchanged. Calendar-first flow and Full-Time Students isolation preserved. No data, booking, accounting or payment logic changed.
- Footer v1.72; Service Worker cache v134. Branch: `ui/bottom-tab-footer-polish`, based on latest main at branch creation.
- Browser visual QA at 390×844 / 320×568, all-tab interaction QA, real iPhone and deployment checks remain pending. Draft PR only; do not merge until reviewed.


## Proposed v1.71 — Students Tab Phase 1 (2026-11-10; Draft PR pending)
- Owner selected Phase 1 Essential UI Improvements and Compact Student Summary.
- Regular Students directory only: compact totals (all regular students, with outstanding, with course), clearer cards with phone / completed lessons / completed hours / course hours left / outstanding, filters for All / With Outstanding / Course Students, and sort by fewest course hours remaining.
- Existing search, call, WhatsApp and profile actions retained. Calendar-first booking remains unchanged. Full-Time register, script and storage remain isolated and untouched.
- No schema, student records, accounting definitions, payment behavior, booking behavior, backup, restore or Cloud Sync changes. Footer v1.71; Service Worker cache v133.
- Branch: `ui/students-tab-phase1-compact-summary`, based on main `a8e9bb30918ec3c1a4d4a31624a49e8d4101d7b1`. GitHub Actions check passed syntax-checking every JS file and existing Node regression tests for Multiple Booking, Mawaqit and profile render (run #42746081569). Rendered browser screenshots at 390×844 / 320×568, all-tab interaction QA, real iPhone and deployment checks remain pending.


> **Current source state (2026-11-10):** main `df510f4` (PR #155 merged), footer v1.75, cache `nahians-schedule-cache-v138`. GitHub Pages run #207 succeeded (build only; real iPhone not verified). Open PRs: #73 and #13.




## Learning Plan specification — owner-confirmed requirements (2026-11-10; PR #146 merged)
- PR #146 merged into main at 915d06925ae9e4c3129fb8ba6ec35f9cca789d86: https://github.com/hawnannahian/driving-log-pro/pull/146.
- See LEARNING_PLAN_SPEC.md for the complete Calendar-first product flow and conversion rules.
- Owner confirmed Convert All and accounting Option A: convert eligible completed Individual Lessons whether Paid or Unpaid; retain paid receipts separately and preserve unpaid amounts as separate individual outstanding balances.
- Proposed data architecture is documented in INDIVIDUAL_RECEIVABLE_DESIGN.md. It proposes separate receivable principal and append-only transaction ledgers, with required backup/restore/cloud merge integration.
- No app code, live student data, storage, accounting calculation, booking flow or deployment behavior changed by the merged specification.

## Individual Receivable Ledger design proposal (2026-11-10; merged PR #147)
- PR: https://github.com/hawnannahian/driving-log-pro/pull/147.
- See INDIVIDUAL_RECEIVABLE_DESIGN.md for the recommended data model, derived balance rules, conversion transaction sequence, reporting/payment integration, backup/restore/cloud sync compatibility, lifecycle safeguards and regression matrix.
- Documentation proposal only. No implementation or data migration authorized/performed. Student-deletion and conversion-reversal safeguards plus old/new app cloud compatibility must be confirmed before code changes.

## Commercial Product Architecture proposal (2026-11-10; DRAFT PR #148 — PAUSED BY OWNER)
- Owner clarified that Driving Log Pro is intended for sale to independent driving schools; new customers must start with independent, empty business data rather than inherit or be modelled only on the owner's current records.
- PR: https://github.com/hawnannahian/driving-log-pro/pull/148. Design: `COMMERCIAL_PRODUCT_ARCHITECTURE.md`.
- Current source is a single-user PWA: one global localStorage state/key, no authentication/workspace identity/first-run business setup, EUR/`pt-PT` formatting and default lesson rate hard-coded, and customer-configured GitHub private-repository sync with a browser-stored token.
- The design compares a hosted SaaS with isolated school workspaces against separate customer installations, and recommends SaaS only if the intended sales model is one shared hosted product. It documents workspace isolation, onboarding/business settings, secure backend sync, backup/restore and safe migration of the owner's existing records.
- Documentation only. No app code, authentication, data shape, live records, accounting, booking, backup, restore, cloud sync, licensing or deployment behavior changed.
- Owner said this decision will be made in the future. Therefore the SaaS-vs-separate-installation choice, staff access, currency-change policy, backend selection and all commercial implementation are deferred until the owner explicitly resumes the work. PR #148 remains open/draft; do not merge or implement anything from it without further instruction.

## Proposed v1.70 — Realistic car image in the header (2026-11-10)
- Owner rejected the drawn cartoon sedan (v1.69) and asked for a real car shape. A photo-style, brand-neutral white sedan (no badges/logos/text; red "learner" triangle on the roof) was generated with an image tool, the white background cut out locally (flood fill + edge feather, no paid tool) and saved as `brand-car.png` (480 px wide, transparent, ~168 KB). `brand-car.svg` (v1.69) is removed.
- Header = car + divider + title; Golden Yellow + Navy unchanged. Files: `brand-car.png` (new, in the service-worker FILES list), `index.html`, `styles.css`, `sw.js` (cache v132), footer v1.70. No JS, data, storage, backup or sync change.
- Licence note: the image is AI-generated for this project; keep a note if the app is sold. Checked at 390×844 and 320×568 in Chromium (no overflow/errors); real iPhone and Pages deployment not verified.

## Proposed v1.69 — Car illustration header (2026-11-10)
- Owner wanted a car in the header again (the DL monogram of v1.67 / PR #142 was merged instead of the car shown in ChatGPT's mock-up; the realistic car photo from that mock-up never existed in the repo). New brand-neutral flat vector white sedan `brand-car.svg` (own drawing, no third-party logo or brand), a thin divider, then the Driving Log Pro title; Golden Yellow + Navy header unchanged.
- Files: `brand-car.svg` (new, added to the service-worker FILES list), `index.html`, `styles.css`, `sw.js` (cache v131), footer v1.69. No JS, data, storage, backup or sync change. The old DL monogram CSS is left unused.
- Checked in Chromium at 390×844 and 320×568 (no overflow, no errors). Real iPhone and Pages deployment not verified.

## Proposed v1.68 — Daily cloud backup (2026-11-10)
- Owner-approved feature ("ক্লাউড backup শুরু করো"). After the first successful cloud sync of each calendar day the app also writes `backups/driving-log-YYYY-MM-DD.json` (same JSON as `driving-log.json`, no new data shape) to the owner's private data repo; an existing file is never overwritten (HTTP 422/409 = already there). Files older than 30 days are removed, but the newest 7 are always kept and only exact `driving-log-YYYY-MM-DD.json` names are ever deleted.
- Marker `driving-log-pro-v1-cloud-lastsnap` (localStorage) is set only after success, so offline/token failures retry on the next sync; failures never block normal sync and show a plain status line. Warning after 3 days without a backup. Marker cleared when cloud sync is disconnected.
- Reports → Data → Cloud sync: "Show cloud backups" lists dated copies with Download and Put back (uses existing `validBackup` + `replaceData`, so confirmation and a local safety copy come first).
- Not possible: an exact midnight run (a PWA cannot run while closed; a server cannot read phone-only data). Practical effect: one backup per day on first use of the day.
- Files: `app.js`, `index.html`, `sw.js` (cache v130), footer v1.68, `tests/daily-cloud-backup.test.js`. Existing sync/merge code and data shape unchanged.
- Backup files contain student data: the repo must stay private (`cloudConnect` already refuses public repos). Never commit backups to this public repo.

## Proposed v1.67 — Professional DL monogram logo (2026-11-10; draft PR #141)
- PR: https://github.com/hawnannahian/driving-log-pro/pull/141 (branch `ui/professional-dl-monogram-logo-v1-67`).
- Replaces the cartoon car header mark with a clean navy “DL” monogram and a subtle golden road-line accent; retains the Golden Yellow + Navy header.
- Footer v1.67; Service Worker cache v129.
- Header identity-only change; no student data, app logic, payments, booking, course allocation, storage, backup, restore or sync behavior changed.
- Automated tests, browser 390×844/320×568, real iPhone QA and Pages deployment remain unverified.

## Completed v1.65 — Golden Yellow + Navy brand header (2026-11-10; PR #139 merged)
- PR: https://github.com/hawnannahian/driving-log-pro/pull/139, merged to main at `fa537cc03d13561cde76fc58e464354dc42ce3e3`.
- Header uses a warm golden-yellow gradient with deep navy car mark, title and subtitle. Browser theme tint and iOS status-bar style updated for the light header.
- Footer v1.65; Service Worker cache v127.
- Header-only visual change; no student data, storage, booking, payment, accounting, course allocation, backup, restore or sync logic changed.
- Automated tests, rendered browser checks at 390×844/320×568, real iPhone QA and Pages deployment were not verified in this handover.

## Completed v1.64 — Student Course tab polish (2026-11-10; PR #138 merged at `b50f8a594077b25e525910d7d7208bcc15266279`)
- PR: https://github.com/hawnannahian/driving-log-pro/pull/138 (merged into `main`).
- Removes the duplicate Add payment action from course cards; payment entry remains in the Payments tab. Renames the profile tab label to “Courses”.
- Separates the course card metrics into Financial overview and Lesson progress. “Remaining” is clarified as “Not yet completed”; a note explains that Available to book excludes lessons already booked.
- Files: `app.js`, `index.html`, `styles.css`, `sw.js`. Footer v1.64/cache v126 on the PR branch.
- No storage, student data, course/payment calculations, accounting, booking, backup, restore or sync changes.
- Source-level checks passed before merge. Automated tests after the final update, browser 390×844/320×568, real iPhone and Pages deployment remain unverified.

## Completed v1.63 — Smart Lesson Time + Manual End Override (2026-11-10; PR #133 merged)
- Merged to `main` at `e946f7323bb75e2e56d4646a02efbed604dea0f2`; [PR #133](https://github.com/hawnannahian/driving-log-pro/pull/133).
- New lessons default to 60 minutes; Edit Record derives duration from saved Start/End. Changing Start updates End by the current duration; manual End edits recalculate duration, and subsequent Start changes preserve it.
- Duration chips, active state and live duration summary stay synchronized.
- Midnight-crossing duration is not silently clamped to 23:59; End is cleared and inline guidance asks for an earlier Start or shorter duration.
- Existing save-time 12-hour, overlap, prayer-time, working-hours, payment and course checks remain. Canonical stored time remains HH:mm; no schema change; multi-session booking unchanged.
- Files: `app.js`, `index.html`, `styles.css`, `sw.js`, `AGENT_SYNC.md`, `PROJECT_STATE.md`. Footer v1.63; Service Worker cache v125.
- GitHub Actions workflow #56 passed JavaScript syntax checks and existing Node regression suites. Node.js 20 deprecation and ubuntu-latest migration annotations were warnings/notices, not failures.
- Still pending: dedicated Smart Lesson Time edge-case regression tests, rendered browser checks at 390×844 / 320×568, real iPhone Safari/Home Screen QA, and post-merge GitHub Pages deployment verification. Do not claim deployed until the Pages workflow for the merge commit succeeds.
- No storage schema or live student data changed.

## Completed v1.61 — Compact Day Timeline (2026-11-09)
- Fresh branch from latest main: fix/calendar-dayview-compact-time-range-v1-61.
- Day view now sizes the timeline to the earliest and latest lesson on the selected date instead of always including the full configured working day.
- Time labels remain rounded to whole hours; a 15:44 first lesson starts the visible timeline at 15:00, not 08:00.
- If the selected day has no timed lessons, the configured working-hours range remains available as before.
- Week view retains its existing working-hours range.
- Footer v1.61; Service Worker cache v123.
- No booking, payment, accounting, student, sync or storage schema logic intentionally changed.
- Merged as PR #132; Pages run #186 succeeded. Real iPhone visual QA pending.

## Completed v1.60 — Calendar Today's Students First (2026-11-09)
- Fresh branch from latest main: ui/calendar-todays-students-first-v1-60.
- Moves the selected date's lesson list directly under the Calendar date heading, before metrics, reminders, availability and timeline.
- Dynamically labels the list “Today's students” for today and “Students on selected day” for other dates; displays lesson count, chronological order and a clear empty state.
- Removes the duplicate lesson list from below the timeline. Existing booking cards, click handlers and lesson data remain unchanged.
- Footer v1.60; Service Worker cache v122.
- No booking, payment, accounting, student, sync or storage schema logic intentionally changed.
- Merged as PR #131; Pages run #185 succeeded. Real iPhone QA pending.

## Completed v1.52 — Premium Calendar & Timeline (2026-11-09)
- Fresh branch from latest main: `ui/premium-calendar-timeline-v1-52`.
- Day view replaces tall Free Time timeline blocks with compact, tappable availability slots. Existing New Lesson form is still used and prefilled with the selected date/time.
- Adds selected-day summary metrics: lessons, hours, revenue, available time.
- Refines lesson/prayer timeline styling and mobile navigation safe-area/scroll clearance.
- Files: `app.js`, `index.html`, `styles.css`, `sw.js`; footer v1.52/cache v114.
- No intended changes to booking/payment/accounting/course/student data logic or storage schema.
- CI run #41 (`42555308428`) passed JavaScript syntax checks and Multiple Booking atomic-save regression tests. Static checks: 314 HTML IDs / 0 duplicates; CSS braces balanced; footer v1.52/cache v114 verified.
- Rendered 390×844 / 320×568, real iPhone Safari/Home Screen and live Pages deployment remain pending. PR #122 merged; Pages deployed.

## Completed v1.51 — iPhone Calendar/navigation polish (2026-11-09; PR #121 merged)
- Owner supplied iPhone screenshots; focused CSS polish to compact the fixed bottom navigation and increase scroll clearance.
- Branch: `ui/iphone-calendar-navigation-polish-v1-51`.
- Files: `styles.css`, footer v1.51, Service Worker cache v113.
- No app logic, data, booking, payment, accounting or sync changes.
- Source merged to main at `74e79a4`; rendered viewport, real-device and Pages deployment checks remain pending.


## Completed v1.50 — Unified New Record form (2026-11-09)
- PR #120 merged by owner; merge commit: `40fea4b2193ded124e994ebe8f027999676b9ea3`.
- One continuous New Record sheet, subtle dividers, mobile full-height bottom sheet, sticky heading/actions.
- CSS-only UI change plus footer v1.50 and Service Worker cache v112; no JS/data/schema changes.
- CI run #39 (`42553839244`) SUCCESS: JavaScript syntax checks and Multiple Booking atomic-save tests passed.
- Static checks: 312 HTML IDs / 0 duplicates; CSS braces balanced 2294/2294.
- Pending manual QA: 390×844 and 320×568 rendered screenshots, real iPhone Safari/Home Screen, and live Pages deployment check.


শেষ যাচাই: 2026-11-09 · সর্বশেষ main: `21c2625` (PR #120 merged; v1.50 unified New Record form; CI passed). Manual iPhone/browser/deployment QA remains pending.

## কাজের নিয়ম
- মালিককে উত্তর দিন বাংলায় এবং খুব সংক্ষেপে: কাজ শেষ হলে শুধু "হয়ে গেছে" + লিংক; না হলে অল্প কথায় কারণ।
- কাজ শুরুর আগে বর্তমান `main` এবং এই ফাইল পড়ুন।
- Claude/ChatGPT—কেউই পুরোনো divergent branch-এ push বা merge করবেন না। প্রতিটি নতুন কাজ `main` থেকে নতুন branch-এ শুরু করুন।
- প্রতিটি app asset পরিবর্তনের পর `sw.js` cache version বাড়ান।
- Public repository-তে কখনো student data, CSV/JSON backup, token বা private data commit করবেন না।
- Source update, Pages deployment success এবং real iPhone runtime test—তিনটি আলাদা verification status হিসেবে রিপোর্ট করুন।

## Historical verified state (main 7108022, checked 2026-11-08 — OLD, superseded by the Current state note at the top)

**Release:** footer `v1.37` (`index.html`), Service Worker cache `nahians-schedule-cache-v99` (`sw.js`). The v1.37/cache v99 assets were last changed at `0cd6ad143590a0450d61244facbadb8ed51a71a1`; current `main` `7108022` carries the same app assets forward in a docs-only commit.
**Latest change:** PR #99 merged at `0cd6ad1`. The existing weekly Repeat selector is visible for new Lesson records only (hidden for edits and non-lessons); `push-config.js` is included in the Service Worker precache. No storage schema, accounting, course allocation, backup/restore or sync merge logic changed.
**Deployment:** GitHub Pages workflow run #150 / #42530331667 for `0cd6ad1` completed successfully. This proves Pages workflow success only; it does not verify real iPhone behavior.
**PR #99 checks:** all eight JS files parsed; 307 HTML IDs / 0 duplicates; seven local script refs resolve; CSS braces balanced; focused Repeat visibility checks passed; synthetic pooled-repeat allocation and synthetic two-device merge checks passed. No rendered browser/Playwright, real iPhone, live two-device sync or push-delivery test was run.
**PR #98:** merged at `e6b03e2` (Pages run #149 succeeded); Legacy Archive deletion rebuilds FIFO allocations, budgets package hours from actual receipts, consumes allocations chronologically (including partial/extra-hour lessons), and only auto-marks fully funded completed lessons Paid. Existing explicit Paid status is preserved. Previously mis-marked historical Paid lessons are not automatically repaired.
**Push:** `push-config.js` is now precached, but its API URL remains empty; Cloudflare Worker backend is not deployed/configured. Precache does not activate Web Push. No Cloudflare secrets or VAPID keys were accessed.
**Open PRs:** #73 (older Log-settings follow-up) and #13 (WhatsApp pasted-number fix on a divergent branch) remain open and untouched.
**Tabs:** Overview, Calendar, Log, Students, Reports and Islamic. Student profile tabs (`PROFILE_TABS`): Overview, Lessons, Course, Payments, Legacy (only when an archive exists for the student), Attendance.
**PRs #79–#98 (merged to main; release sequence)**
| PR | What | Footer / cache at merge |
|---|---|---|
| #79 | Course Phase 1: purchased hours are an entitlement independent of payments; multiple courses per student; FIFO default; not-completed lessons release hours | v1.22 / v83 |
| #80, #81 | Claude Code guidelines; shared AGENT_SYNC handover | docs only |
| #82 | Custom Add course sheet; optional name, hours, price, date, optional first payment, rate preview; duration-aware default for "Use course hours" | v1.23 / v85 |
| #83 | Delete a course with payments but no linked lessons; confirm + safety copy; remove only its own payment rows | v1.24 / v86 |
| #84 | Add course sheet visual fix: solid card, sticky header/footer, iOS-safe date input | v1.25 / v87 |
| #85 | Professional UI/UX review rule in CLAUDE.md §7a | docs only |
| #86 | Multi-course profile summary and Add payment sheet; course name shown in Payments | v1.26 / v88 |
| #87 | Pooled course hours using additive `courseAlloc`; one lesson can draw from multiple courses | v1.27 / v89 |
| #88–#89 | Documentation handover/synchronization | docs only |
| #90 | Move Voice Announcements and Lock-screen Notifications from Overview into Log → Settings | v1.28 / v90 |
| #91 | Replace Log Settings sub-tab with compact three-dot overflow menu and Back to Records | v1.29 / v91 |
| #92 | Remove the dropdown: first tap on the three-dot control opens Settings directly | v1.30 / v92 |
| #93 | Handover documentation synchronization | docs only |
| #94 | Overview dashboard redesign; no financial metrics on Overview | v1.33 / v95 |
| #95 | Prayer-time conflict guard, timezone/Asr fixes and hard booking block | v1.32 / v94 |
| #96 | Standing GitHub handover rule documentation | docs only |
| #97 | New Record smart booking shortcuts and mobile modal scroll containment | v1.35 / v97 |
| #98 | Legacy Archive deletion payment status: actual paid-hour budget and chronological FIFO coverage | v1.36 / v98 |

**Merged PR #99:** https://github.com/hawnannahian/driving-log-pro/pull/99 — exposes the existing weekly Repeat selector for new Lesson records only and adds `push-config.js` to the Service Worker precache; released as footer v1.37/cache v99.

**Course model (current source)**
- `state.courses=[{id,student,date,hours,price,createdAt,v,name?}]` — hours and price are entered per student; there are no templates; `name` is optional/additive. UI word is "Course". Rate = price ÷ hours. Several courses per student are allowed.
- `state.coursePayments=[{id,course,date,amount}]`, counted once per id. Payments cannot exceed the outstanding amount (both Add payment sheet and first payment). Removing a payment changes money only (confirm dialog); it never affects hours.
- Hours are an entitlement: purchased hours are available regardless of how much is paid. Available = purchased − all linked lessons that are scheduled or completed (`done:false` lessons release their hours). Completed hours use the scheduled Start–End duration (`hours()`); timer elapsed minutes are informational.
- A course can be deleted only when no lesson is linked to it (including a share of a split lesson). Deleting removes the course and its own payment rows after confirm + a safety copy.

**Pooled course hours (PR #87) — `courseAlloc`**
- One lesson (still ONE record) may draw hours from several courses of the same student, oldest course first. Optional additive lesson field `courseAlloc:[{c:courseId,h:hours}]`, same idea as the legacy `alloc`. `lesson.course` stays the first course; a lesson without `courseAlloc` behaves exactly as before.
- Written only when a new/edited course lesson needs more hours than the oldest course has free; a single-course lesson stores no `courseAlloc`. An edit that keeps the same hours and student keeps the stored allocation; an edit that changes the length re-plans it (editing to a shorter time can drop the field).
- Shares are scaled to the lesson's current length (`allocParts`). Helpers: `allocParts`, `courseShareH`, `planCourseAlloc`, `pooledFreeH`, `applyAlloc`; `courseLessons/courseDoneH/courseUsedH/courseFreeH` use per-course shares. Record form default tick and "X h available across N courses" use the pooled free hours; not enough pooled hours → the save is refused with the pooled total. Quick booking uses the pool.
- Money stays per course: `income()` of a split lesson = Σ share × that course's own hourly rate; `coursePaid/courseDue/courseBalance` and payment rows are unchanged. Individual lessons stay separate. No existing lesson is migrated or rewritten.
- Weekly repeat copies allocate in turn (leftovers become individual lessons). On current `main`, the Repeat control is visible for new Lesson records only; it remains hidden for edits and non-Lesson records. This was merged in PR #99; the underlying repeat and course-allocation logic is unchanged.
- Compatibility: a device still running an older cached version counts the whole split lesson on `lesson.course` (first course) and ignores the second share until it updates; update all devices. Backup/restore carries `courseAlloc` (tested by Claude with a snapshot round trip); cloud-sync merge of it between two devices was NOT tested.

**Accounting invariants to keep** (see also CLAUDE.md §6): revenue, collected cash, outstanding, expenses and prepaid balances are different things; expenses are not income; a lesson linked to a course is never also counted as an individually paid lesson; a paid individual lesson converted to course hours keeps its original receipt separately (`courseTransferPaid/Date`), not as a course payment; the Legacy Archive and lessons linked by `e.pkg` stay read-only history.

**Known unfinished / open (verified in source or GitHub on 2026-11-08)**
1. **PR #98 is merged.** Legacy Archive deletion rebuilds FIFO allocations before conversion, budgets only money actually received per package, consumes package-funded hours chronologically (including partial/extra-hour lessons), and automatically marks only fully cash-covered completed lessons Paid. It preserves any existing explicit Paid state. Previously mis-marked Paid historical lessons are not automatically repaired.
2. On `main`, `push-config.js` is loaded by `index.html` and listed in `sw.js` `FILES` (merged PR #99, cache v99).
3. Push notification backend (`push-worker/`) is not deployed; `push-config.js` has an empty API URL. Cloudflare account access, VAPID key generation, private Worker secrets, real contact URI and deployment are still required.
4. Open PRs on GitHub: #73 (older Log-settings follow-up; likely superseded by merged #78, but verify before any action) and #13 (WhatsApp paste fix on `claude/intelligent-gates-shiyps`, based on an old main). Both remain open and were not changed in the v1.37 release.
5. A split lesson is shown like any other course lesson (no per-course breakdown) except in the profile Course card ("0.5 h of 1 h"). In an old test run the Calendar day/week blocks of a course lesson showed "Course · €value"; whether showing the value there is intended was not confirmed (that old test expected no amount).
6. Stale local test scripts (not in the repo): the older cfix2 check (4 failures that predate #82: it expects a hidden compatibility row/old calendar text), and the older delete-legacy, fresh-course and "p2" scripts fail on selectors from the replaced UI. They are known stale, not regressions of #82–#87.
7. Real iPhone testing of the Add course/Add payment sheets, default tick, pooled booking, weekly repeat, offline start and Pages behavior remains unverified. Two-device cloud sync of `courseAlloc` remains unverified; PR #99 passed only a synthetic merge test.
8. Prayer-time timetable has not been compared with a trusted Portugal timetable. The owner reported (2026-11-09) that the app times do not match the mosque's Mawaqit times: the app calculates adhan times astronomically (MWL 18°/17°, Lisbon coordinates) and has no mosque/Mawaqit data; the unused `PRAYER_YEAR` table in `prayer-times.js` is not read by `app.js`. **Resolved in v1.47** (Mawaqit snapshot file; live refresh still pending owner approval). Third-party audio/recording licences are unconfirmed (see Islamic Companion notes below).

### 2026-11-08 — v1.32 (cache v94): Prayer-time conflict guard (branch `fix/prayer-conflict-suggest`)
- **Not a false positive:** the reported case (lesson 16:30–17:30, Maghrib block 17:16–17:31) is a genuine overlap; the overlap test `a<blockEnd && blockStart<b` was already correct. The work fixed the real defects around it:
  1. **Timezone bug:** `prayerDay()` used the *device's* UTC offset, not the prayer city's. On a device outside Portugal times shifted by hours (verified on `main`: Maghrib 17:31 in Lisbon/UTC, 23:31 with a Dhaka device, 12:31 with a New York device). It now uses the city's IANA timezone (`tzOffsetHours()`, DST-aware). Identical results on every device timezone; DST steps verified (2026-03-29 about +60 min, 2026-10-25 about −60 min).
  2. **Asr was missing from autumn to spring** and wrong in summer: the code passed `90−asrAltitude` to the hour-angle function (unreachable → no Asr block between ~Sept and March; June gave 16:23). Now `hourAngle(asrAlt)` (standard shadow factor 1): Lisbon 2026-11-08 Asr 15:08, 2026-06-21 17:34. Because Asr blocks now exist in winter, some winter slots that used to be bookable are blocked; existing lessons are not touched. Timetable still not compared with a trusted Portugal timetable.
  3. **Quick booking could override a prayer block** ("Book anyway?"). Prayer overlap became a hard block there (v1.32); **v1.46 turned it back into a confirm warning at the owner's request**. The record save handler also checks prayer time *before* the lesson-clash prompt.
- New shared helpers: `lessonSpan`, `prayerConflict(date,start,end)` (overlap incl. past-midnight lessons, checks the next day's blocks, boundaries touching are allowed), `suggestLessonTimes()` (nearest valid start of the same length, snapped to 5 min, respects prayer blocks, other lessons, working hours, not in the past today; up to two: nearest before/after), `prayerMessage()`, `refreshPrayerGuard()`.
- Record form: inline amber warning `#prayerWarn` ("Your lesson overlaps with Maghrib (a–b). Suggested alternative: x–y.") with "Use x–y" buttons that keep the duration and recompute the end; **(superseded in v1.46: Save is no longer disabled, a confirm pop-up is used instead)** Save record was disabled while a new or moved lesson overlapped prayer time; revalidated on start/end/date/duration/type changes and again in the submit handler. A saved lesson whose date/start/end are unchanged is not locked out (it shows an informational note; the old "Keep existing lesson?" confirm remains). Expenses are never affected.
- Payments, rates, course/individual logic, dashboard design: unchanged. No data/schema change. At 320px time inputs lose the clock icon and get tighter padding so "PM" is not clipped.
- Not changed: CSV import (historical rows) and the Repeat-copy skip logic; the "next prayer" line still compares Lisbon clock times with the device clock (only correct on a Portugal-time device).

### 2026-11-09 — v1.46 (cache v108): Prayer-time overlap is a warning, not a block (owner-requested; branch `feature/prayer-conflict-warning-v1-46`)
- **Owner request:** booking a lesson during prayer time must show a pop-up warning and must NOT block. This supersedes the hard block from PR #95 (v1.32).
- Record form: the inline amber `#prayerWarn` box stays (with "Use x–y" suggestions) but **Save record is never disabled**; Save asks `confirm("This lesson overlaps Fajr (a–b). Book anyway?")` (wording "Save anyway?" when editing a moved lesson). Cancel keeps the form open. An unchanged saved lesson keeps its old "Keep the existing lesson?" confirm.
- Quick booking: prayer overlap now asks "Book anyway?"; the generic clash check skips prayer blocks (`conflictOn(...,skipPrayer)`) so there is one prompt, not two.
- Multiple booking (`saveMultipleBooking`): prayer overlap no longer throws; all overlapping sessions are listed in ONE confirm; declining restores state and saves nothing.
- Not changed: weekly Repeat copies still skip a copy whose slot overlaps a prayer block (`conflictOn`); free-slot search, calendar prayer shading and the "next prayer" line; prayer-time calculation (still astronomical MWL, Lisbon coordinates — NOT Mawaqit; see open item 8 above). No data/schema, accounting, course or sync change.

### 2026-11-09 — v1.47 (cache v109): Prayer times from the mosque's Mawaqit timetable (owner-requested; branch `feature/mawaqit-prayer-times-v1-47`)
- **Why:** the owner reported the app's prayer times did not match Mawaqit and said they were correct at the start. Cause: v1.0–v1.31 used a fixed mosque timetable (`PRAYER_YEAR`, jamaat times, block = jamaat..jamaat+minutes); commit `79e097a` (2026-11-08) replaced it with an astronomical MWL calculation (adhan times, block = adhan−minutes..adhan).
- **Now:** `mawaqit-times.js` (`window.MAWAQIT_TIMES`) holds the mosque's Baitul Falah Jam-E-Masjid-Reboleira adhan and iqama (jamaat) calendar plus the Friday Jumu'ah time, generated by `tools/update-mawaqit-times.mjs` from the public Mawaqit page (snapshot fetched 2026-11-09). `prayerBlocks()` uses the jamaat times: block = jamaat..jamaat+`minutes` (the existing "minutes" setting); Friday uses the mosque Jumu'ah time (13:30) instead of the app's Jumu'ah setting. Missing file/date → falls back to the previous astronomical calculation and block shape. The "Next prayer" line and the all-prayers list now show the jamaat time (`prayerAt`).
- Relative iqama entries on Mawaqit (e.g. "+15" on 29 Feb) are resolved to clock times by the generator, which fails without touching the file if any row is invalid.
- **Not live yet:** the file is a snapshot; it must be regenerated (`node tools/update-mawaqit-times.mjs`, then bump the cache) when the mosque changes its timetable. The browser cannot call Mawaqit directly (no CORS headers; the official API needs a token), so true live refresh needs a server-side step (scheduled GitHub Action or Cloudflare Worker) — owner approval pending.
- Location/Method settings only matter as a fallback while Mawaqit data exists. No storage/schema change. The unused `PRAYER_YEAR` table in `prayer-times.js` is untouched.

## Architecture
- Vanilla JavaScript PWA; build step নেই; GitHub Pages: `main`, root.
- Main files: `index.html`, `styles.css`, `app.js`, `reports-dashboard.js` (Reports dashboard, loaded after app.js), `islamic-content.js` (dua/tasbih text only) + `islamic.js` (Islamic tab), `prayer-times.js`, `full-time-students.js`, `sw.js`, `manifest.webmanifest`.
- Tabs: Overview, Calendar, Log, Students, Reports, Islamic.
- Main data localStorage key: `driving-log-pro-v1` (`entries`, `students`, `courses`, `coursePayments`, `legacy`, `islamic`, prayer/work settings; `packages` only as an input that is archived on load). Lesson records may carry the optional fields `course`, `courseAlloc`, `courseTransferPaid/Date`, `pkg`/`alloc`/`extraH` (legacy), `done`, `actualMin`.
- Full-Time historical register key: `driving-log-pro-full-time-v1`; records keyed by `legacy_student_id`, isolated from normal lesson accounting.
- Main app exposes a narrow `window.DrivingLogFullTime` bridge (getAll/replace/clear) so full-time data can participate in backup/sync without mixing into lesson accounting.
- Cloud sync stores `driving-log.json` in the user's own private GitHub data repository; token remains in that browser's localStorage.
- Historical note (superseded): this section's older cache/footer references describe earlier releases. Current `main` is footer `v1.37`, Service Worker cache `nahians-schedule-cache-v99` at `0cd6ad143590a0450d61244facbadb8ed51a71a1` (verified 2026-11-08). CSS comments may refer to feature revision, not app release.

## Fresh Course system + Legacy Archive (history; the Course bullet below is corrected for current main — see "Current verified state")
- **Legacy Archive (read-only):** old prepaid packages are moved once into `state.legacy.packages` (original objects verbatim + `archive:{at,v,lessonIds}`) by `migrateLegacy()` on load, restore and cloud merge. Idempotent: an archived id is never copied again or overwritten. A recoverable copy is kept first in `driving-log-pro-v1-before-legacy` (Reports → Safety copies); if it cannot be saved nothing is moved and `pkgs()` still reads leftover `state.packages`, so figures never change. `pkgs()` = archive + leftovers; the old engine (`recomputeAlloc`, `income`, `studentStats` legacy parts) keeps reading it, so historical revenue/hours/payments are identical (verified against `main` with a synthetic seed). Lessons keep `e.pkg` (history). Archived records are never edited; only the student label follows renames/merges.
- **Courses (current, corrected 2026-11-08):** `state.courses=[{id,student,date,hours,price,createdAt,v,name?}]` — custom hours and price per student (no fixed 17 h/€340 template any more); payments are separate rows `state.coursePayments=[{id,course,date,amount}]` (counted once per id). Lessons link with `e.course` (never `e.pkg`) and optionally `e.courseAlloc` for pooled hours (PR #87). Used/remaining/free hours are derived on every render from linked lessons. Purchased hours are an entitlement independent of payments; a lesson can be linked only if the student's pooled free hours cover it; a payment cannot exceed the outstanding amount; removing a payment changes money only; a course with no linked lessons can be deleted (with its own payments, after confirm + safety copy); several courses per student are allowed. Course lessons: income = share × that course's rate, never "unpaid", `e.paid` ignored. (The original text here described the 2026-11-06 design: single open course, 17 h/€340, linking limited by min(17, paid/20), only an empty course deletable — all superseded by #79, #82, #83, #87.)
- **Money rules:** Revenue = value of completed lessons (course lessons at the course rate); Collected = paid individual lessons + course payments (by payment date) + historical package payments; Outstanding = unpaid completed individual lessons + legacy package dues + course price − paid; Course prepaid balance = course paid − value of completed course hours. Legacy remaining hours/balances are no longer shown anywhere active.
- **Sync/backup:** snapshot adds `legacy`, `courses`, `coursePayments` and keeps `packages` (= archive, for older devices). `mergeAll`: missing keys from an older remote mean "unchanged" (never wipe), payments merge as separate rows, archive merges by union. Backup restore: old backups (top-level `packages`) are archived without duplicates; a backup without `courses` replaces courses with none (safety copy is kept first); the archive is always unioned, never dropped.
- **Delete Legacy Archive** (Reports → Backup & restore, shown only while an archive exists): two confirmations + a safety copy (`before-legacy-delete`); removes `state.legacy`/`packages`, sets `state.legacyDeletedAt` (a deletion beats copies on other devices/cloud in `mergeAll`/`fromSnapshot`/`useBackup`); lessons that used old packages become normal lessons marked Paid (unless their extra hours were unpaid) — still true on main 5bbb485, including upcoming lessons (known open issue, see Current verified state). Restoring a backup that has no deletion marker brings the archive back.
- **Known decisions to confirm:** (1) upcoming lessons that were already linked to an old package stay linked (they will use that package's remaining hours when completed); (2) legacy amounts still *due* (e.g. an unpaid old package) stay in Outstanding but cannot be paid because the archive is read-only; (3) the old "count earlier lessons in the course" feature is gone (a new course never takes old hours).
- Also fixed: `render()` threw on every call on `main` because `#logTodayDate` was removed from the HTML but app.js still set it (now guarded).

### 2026-11-08 — v1.27 (cache v89): Pooled course hours (owner-approved)
- One lesson can use hours from more than one of the student's courses, counted as one total (oldest course first). Still ONE lesson record.
- Data: optional additive field `courseAlloc:[{c:courseId,h:hours}]` on a lesson (same idea as the legacy `alloc`). `lesson.course` stays the first course, so lessons without `courseAlloc` behave exactly as before. Shares are scaled to the lesson's current length. It is written only when a new/edited lesson needs more hours than the oldest course has free; unchanged-hours edits keep the existing allocation. No migration; no existing lesson is rewritten.
- Money stays per course: a split lesson's value = Σ share × that course's own hourly rate; payments and `courseDue` are untouched.
- Functions: `allocParts`, `courseShareH`, `planCourseAlloc`, `pooledFreeH`, `applyAlloc`; `courseLessons/DoneH/UsedH` use shares. A course holding part of a split lesson cannot be deleted. Weekly repeats allocate each copy in turn; copies beyond the pool become individual lessons (existing behaviour).
- Compatibility: a device still on an older cached version counts the whole split lesson on `lesson.course` (first course) and ignores the second share until it updates; update all devices.

### 2026-11-08 — v1.26 (cache v88): Courses phase 2 (UI only)
- Profile: with 2+ active courses a compact summary (name, hours, due per course, total available, one Add payment) replaces stacked cards; one course still shows the single card.
- `prompt()` for course payments replaced by an Add payment sheet (`#payDialog`): course picker (only courses with a balance, oldest first, hidden when only one), amount pre-filled with the outstanding, payment date. Payment rows keep the shape `{id,course,date,amount}`.
- Payments tab uses the course name; one Add payment button preselects the oldest course with a balance.
- No accounting/booking change. (Pooled hours across courses was done afterwards in PR #87, v1.27.)

### 2026-11-08 — v1.25 (cache v87): Add course sheet styling
- CSS only: `.course-dialog` used an undefined `--card` variable (transparent background on iPhone). Now solid white card, sticky header/footer, iOS-safe date field (`appearance:none`, 100% width), sheet height fits content. No logic/data change.

### 2026-11-08 — v1.24 (cache v86): Delete course
- A course with no linked lessons can be deleted even if it has payment records; its own payment rows are removed with it (owner decision), after a confirm and an automatic safety copy (`before-course-delete`). Courses with linked lessons still cannot be deleted. Individual lessons and other courses are untouched. Sync deletion uses the existing three-way merge.

## Business rules
- Legacy/quick-booking and blank imported-rate fallback remains €20/hour for compatibility. Calendar → New Record individual lessons require a manually entered per-lesson rate; student profile rates are not auto-applied there.
- Income = lesson value; profit = income minus expenses; expenses are not income.
- Timer target: 55 minutes (the timer still stops at 55 min). Since 2026-11-08 (PR #76) completed hours and income use the scheduled Start–End duration only; timer elapsed minutes and old `actualMin`/`businessHours` values are informational/legacy and give no accounting credit (the 1-hour credit rule that used to be here is no longer true).
- Full-Time register is historical only and must not affect current lessons, packages, revenue or reports.
- Full-Time records use unique `legacy_student_id`; do not merge by name.

## Data protection — current implementation
- JSON export now includes `fullTime` alongside main app state.
- JSON restore validates optional `fullTime` records and restores them when present.
- Legacy backups without `fullTime` preserve the device's existing Full-Time register; they do not silently erase it.
- Automatic safety copies use the same combined snapshot.
- Cloud snapshot, three-way merge and restore include Full-Time records, using `legacy_student_id` as the merge key.
- Delete All explicitly clears the local Full-Time register as well as main app data; cloud copy remains untouched after this device disconnects.
- Full-Time CSV export/import remains available as an additional independent safety option.
- Public app repo contains code only; actual records and token must remain outside this repo.

## Current features
Lesson/expense log, student CRM, custom courses with pooled hours and per-course payments, legacy package archive (read-only), reports, CSV import/export, JSON backup/restore, safety copies, optional private GitHub cloud sync, calendar, 55-minute timer, Bengali voice announcements (device voice availability dependent), travel dua audio, and separate Full-Time Students historical register.

## Known limitations / verification still needed
1. Real iPhone Safari and Home Screen PWA testing is still required for timer audio, Bengali voice availability, screen wake, update prompt, clipboard/native paste and offline startup.
2. Cloud sync is optional and uses the user's private GitHub repository/token; it is not a managed database or guaranteed real-time service.
3. Cloud sync should be enabled only after a fresh JSON backup and confirmation that the chosen private data repository is private and token scope is limited.
4. Script order is verified in `index.html`: `prayer-times.js`, then `full-time-students.js`, then `app.js`. The Full-Time bridge is therefore defined before the main app initializes and calls `load()` / initial sync.
5. Test upgrade/restore scenarios using: current backup with Full-Time rows, legacy backup without Full-Time rows, empty Full-Time list, and simultaneous edits/deletions on two devices.
6. Never claim iPhone runtime verified solely from successful GitHub Pages deployment.

## Master scope vs current app (owner's handover document, checked 2026-11-06)
The owner's "Master Project Handover" lists the full business scope. It is a requirements list, not a description of the app. Source code on `main` (v1.20 at that time; rows below updated 2026-11-08 for v1.27 where noted) was checked against it; the app is **not** feature-complete and real iPhone testing is still pending (see Known limitations).

| Area | Status in code |
|---|---|
| Students: name, contact, lesson history, completed lessons, payment history | Done |
| Remaining lessons | Done through courses (hours left/available, paid, due; pooled across a student's courses since v1.27) |
| Lesson scheduling, duration, calendar, completed lessons | Done |
| Payments, financial records, business reports, analytics | Done |
| Search | Done (Log and Students) |
| Cloud sync, backup, offline, data export | Done (private GitHub repo sync, JSON/CSV, safety copies, PWA) |
| Cancelled / missed lessons | Partial: lessons can be "Marked not completed" (count in Attendance); no reason or cancellation history |
| Notifications | Partial: timer and voice announcements; Web Push source exists (`push-worker/`, SW push handler) but the backend is NOT deployed/configured (`push-config.js` API URL empty) |
| Multilingual | Partial: English UI with Bangla content and messages; no language switch |
| Driving progress | Partial: hours and attendance only; no skills/progress record |
| Instructor management | Not built |
| Vehicle management | Not built |
| Driving examination tracking | Not built |
| Personal documents and document expiry | Not built (sensitive data: device and private sync only, never the public repo) |
| Secure authentication, access control | Not built (single-user app, no login) |
| Error monitoring | Not built |
| GDPR compliance | Not formally addressed; data stays on the owner's devices and private data repo |

Owner's development rules (same intent as the rules above): never delete working features without permission; no unnecessary redesign; keep the current UI/UX; inspect code before changing it; avoid unnecessary data migrations; protect student and business records; test before completion; stay backward compatible with existing data and backups; keep the app stable and secure; document every significant change here; finish with a GitHub commit/PR. Never assume a listed feature exists: check the source.

Suggested next features (owner to choose): exam tracking and document expiry first, then cancellation history.

## Branch hygiene
- `origin/claude/intelligent-gates-shiyps` is permanently divergent (260 commits behind main, 1 unique commit, open PR #13, measured 2026-11-08); do not push, merge or force-push it.
- Previous feature branches may contain work already merged by PR; inspect diffs before reusing.
- Current main is the source of truth.

## Recent work
- Simplified Log and lesson flows: moved sort/payment totals behind compact disclosures; reduced quick lesson details and collapsed repeat-booking controls; Add Expense now hides Lesson/Note type choices. No accounting, package, payment, or booking calculations changed. Service-worker cache v50.
- Student form cleanup: removed optional Email, Address and Notes inputs from Add/Edit Student; existing stored values are preserved for backward compatibility and are not deleted. Contact details remain Name, Phone and WhatsApp; hourly rate remains editable.
- Reports: detailed charts, health, financial calendar, student payments and comparisons are inside a collapsible "Financial Reports" section (collapsed by default, `#finToggle`/`#finBody`); the hero KPIs, mini stats and insights stay visible. Only the layout changed; no calculation touched.
- Islamic Companion (6th tab, `islamic-content.js` + `islamic.js`): dua library with 5 categories, detail page (Arabic RTL, Bengali pronunciation, Bengali meaning, English, reference, text size, reading mode), favourites, Tasbih counter (separate counts and targets per dhikr). Data in `state.islamic` = {v,fav,tasbih,tz} — included in snapshot/JSON backup, restore (older backups keep this device's Islamic data) and cloud three-way merge. Reading prefs per device in `DB_KEY+"-islamic-prefs"`. One audio element (#duaAudio) is shared with the Overview Travel Dua player. Religious text status: prepared from well-known references, review by owner/scholar still pending; recordings: vehicle dua (travel-dua.mp3), Ayatul Kursi (ayatul-kursi.mp3, 49 s) and the Three Quls (three-quls.mp3, 60 s) — both cut from one owner-supplied video (TikTok @fro6w, source/licence not confirmed). Surah Al-Kahf 18:1–10 card with the owner's file surah-al-kahf-1-10-alafasy.mp3 (127 s, 192 kbps, unchanged; reciter as named by the owner). The other 7 duas use recordings from Hisnul Muslim (hisnmuslim.com/audio/ar/16, 207, 216, 217, 248, 53.mp3) and EveryAyah (Alafasy 017080.mp3), kept unchanged; licence not confirmed. Downloading them needs the session environment `driving-log-pro` (allows hisnmuslim.com, everyayah.com). The Overview player always switches the shared audio back to travel-dua.mp3.
- Reports dashboard (Phase 4, `reports-dashboard.js`): hero KPIs with count-up (Revenue earned, Expenses, Net, Collected, Outstanding), mini stats, factual insights vs the previous period ("so far" for the running period), revenue/expense chart with 6M/12M/All, expense donut (Fuel, Maintenance=Repair, Insurance, Other incl. refunds), 8-week activity, Business health (profit margin, collection ratio, revenue trend, schedule utilisation from working hours — "Insufficient data" when the inputs are missing), monthly financial calendar with day details, CSV/Share/Print and extra PDF section. Definitions are written at the top of `reports-dashboard.js`. The Calendar tab is unchanged.
- Overview (Phase 3): the lesson timer card now sits on Overview under the Next lesson card (same timer logic, same ids; still stops at 55 min with 1 h credit); other tabs show a small "⏱ … left" pill that opens Overview. Below Next Day: Voice announcements (on/off per device in `DB_KEY+"-voice"`, Test voice, voice status) and a Travel Dua player using the local `travel-dua.mp3` (12 s recitation of 43:13–14 supplied by the owner; cached by the service worker, range requests answered from cache for offline playback). Only one audio plays at a time; a voice announcement pauses audio. The pre-timer Travel Dua popup (full dua, remote Hisnul Muslim audio) is unchanged.
- Log (Phase 2): the floating ＋ button is removed; Log's button is "＋ Add expense" (record dialog without the Lesson type). Lessons are created from the Calendar (＋ in Calendar, tapping a day/slot) and from the student profile/quick booking. Log summary: lessons done today, hours, lesson value, collected, outstanding, expenses.
- (Superseded: profile tabs are now Overview, Lessons, Course, Payments, Legacy, Attendance.) Profile cleanup (Phase 1 of the master plan): profile tabs were Overview, Completed, Packages, Attendance. Overview shows only name + WhatsApp, the next 3 upcoming lessons and read-only notes (notes are edited in Edit student). Course payment history + Total paid moved under Packages. Lessons are marked paid with "Mark paid" in Completed. Contact fields are still stored.
- Decision (owner): the timer keeps the current rule — it stops at 55 minutes and credits 1 hour.
- (Superseded by `state.courses`/`coursePayments`; package payments below apply only to the read-only Legacy Archive.) Course payments (branch `claude/course-payments`): packages can hold `payments:[{id,date,amount}]` (partial advance payments; Due = price − paid). Old packages without `payments` keep the old Paid/Unpaid meaning. New package dialog: "Paid now (€)" and optional "Count earlier lessons" — *Hours only* stores `p.prior` (lesson ids; those lessons keep their own money, course rate = price ÷ remaining hours) or *Hours and money* links them with `e.pkg` and clears `e.paid`.
- (Superseded by the Add course sheet in #82/#86.) Student profile: "🎓 Start full course" (shown when no course is running) opens the same package dialog pre-filled (17 h, rate × 17, earlier lessons as hours only). A course card at the top of the profile shows hours done/left, paid/due and ＋ Add payment.
- PR #19: premium responsive Log screen with live KPIs and sorting.
- PR #17: clipboard paste button implementation; later the user requested removing custom Paste buttons, and the related buttons/logic were removed from main.
- Latest data-protection update: Full-Time historical register now participates in JSON backup/restore, cloud sync three-way merge, and Delete All. README updated; footer version v1.20; service-worker cache v36.

## Verification record — 2026-11-05
- Source reviewed on `main`: Full-Time bridge, JSON backup/restore validation, combined safety snapshot, Cloud Sync merge key, Delete All behavior, timer 50/55-minute announcements, service-worker registration and cache asset list.
- `index.html` script order confirmed: `prayer-times.js` → `full-time-students.js` → `app.js`.
- GitHub Pages workflow run #68 for commit `5b8db6f0a6586951fdfa8b8fb094cbaea0df477e`: build, artifact upload and deploy jobs all succeeded.
- This is source review plus Pages deployment verification, not a browser/device end-to-end test. No claim of JavaScript runtime, iPhone audio, offline, or two-device sync verification is made.

## Handover
- (Historical, 2026-11-05.) That audit was prepared on `maintenance/source-audit-2026-11-05`.
- No student data or tokens were accessed or changed during source maintenance.
- Remaining acceptance tests require a browser/device with the app's local data and, for Cloud Sync, the user's separately configured private repository.


## UI update — 2026-11-07
- Removed the Export CSV action from the Driving Log toolbar (other report exports and full backup remain available).
- Removed the Today-only filter; Driving Log now defaults to All records.
- Kept the today KPI summary and all record, payment, expense, and backup data unchanged.
- Bumped the service-worker cache to v51.
- Validation: source-level checks only; browser/iPhone runtime verification remains pending.


## Course lesson selection and payment UI — 2026-11-07
- New lesson records for a student with an active course now default to using prepaid course hours when enough prepaid hours are available.
- The course-hours choice remains optional: users can untick it to create an independent individual lesson.
- When a lesson is linked to course hours, the individual Paid checkbox is hidden and forced off; the lesson is accounted for through the course payment ledger only.
- Editing an existing individual lesson does not silently convert it to a course lesson.
- Service-worker cache bumped to v54. Static source review only; iPhone/browser runtime verification remains pending.


## Payment method selector — 2026-11-07
- Replaced the visible course-hours checkbox with mutually exclusive Individual lesson and Course hours selection cards in the Edit Record lesson form.
- Individual lesson retains the existing Paid/Unpaid checkbox; course-linked lessons hide and clear lesson-level Paid status and continue to use the separate course ledger.
- Existing lesson/course linking, prepaid-hour validation and financial calculations are preserved; the original course checkbox remains as a hidden compatibility control for the existing save logic.
- Service-worker cache bumped to v55. Source-level validation only; GitHub Pages and real iPhone runtime verification remain pending.


## Calendar New Record UX — 2026-11-07
- Started from the current `main` after verifying PR #43 was merged; isolated work on `feature/calendar-new-record-ux-2026-11-07`.
- Refined the New Record dialog for mobile: clearer category chips, horizontally scrollable recent-student and duration choices, improved input sizing/spacing, a compact completion panel, and sticky dialog header/actions with safe-area support.
- Kept the Calendar-selected date flow and existing student search/autocomplete. Student selection no longer silently fills the lesson hourly rate from the student profile.
- New Individual lessons start with a blank hourly-rate field; the instructor enters the rate per lesson. The app validates that a rate is entered before saving an individual lesson. Course-hour lessons continue to use the course's own rate and do not require a separate individual rate.
- Existing saved lesson rates and legacy accounting fallback remain unchanged; no student records, historical entries, or payment calculations are migrated.
- Service-worker cache bumped to v56.
- Validation status: source-level checks pending; GitHub Pages deployment and real iPhone runtime testing not yet performed.


## Premium Edit Record UI — 2026-11-07
- Updated the Calendar record dialog to a cleaner lesson-first mobile layout inspired by the approved visual direction.
- Removed the record-category chip bar from Edit Lesson mode; category controls remain available in the expense-entry flow so Fuel, Expense, Insurance, Maintenance, and Refund types remain selectable.
- Reorganized date, student, lesson time/duration, hourly rate/payment, completion, and comment into clearer sections; comment is now visible without a More options disclosure.
- Added a live duration summary and a sticky bottom action bar for Delete, Cancel, and Save.
- Kept existing form IDs and record save/payment/course calculations to preserve compatibility.
- Bumped service-worker cache to v57.
- Source-level checks performed after commit; live deployment and real-device testing pending.

## Hotfix — closed record dialog was visible (2026-11-07)
- `#recordDialog{display:flex}` (commit 752d094, PR #50) overrode the browser rule that hides a closed dialog, so the whole Edit Record form was drawn over every tab and swallowed taps. Added `dialog:not([open]){display:none!important}`. Rule for the future: never set `display` on a `dialog` element without `:not([open])` handling.

## iOS input zoom (2026-11-07)
- Owner screenshot: the student profile dialog looked zoomed in and cut off on the right on a real iPhone, while Chromium at the same width shows it fitting. Most likely cause (not verifiable without iOS WebKit): focusing a field with font-size < 16px makes iOS Safari zoom the page, and with body overflow hidden it stays zoomed. Touch devices now use 16px form controls and `touch-action:manipulation`. Needs confirmation on a real iPhone.


## Release versioning — 2026-11-07
- Adopt semantic app versioning in the visible footer. (Historical: v1.21 → proposed v1.22 for PR #59; footer v1.22 was on main by commit 6b040dc, v1.23 at #82, v1.27 at #87.)
- Patch increments (x.y.Z) for bug fixes, minor increments (x.Y.0) for backward-compatible features/UI updates, and major increments (X.0.0) only for breaking changes.
- Each app update must update the footer version, increment the service-worker cache name, and record release notes here. A proposed version is not released until its version PR is merged and GitHub Pages deployment succeeds.
- Proposed v1.22: premium Payments dashboard, course progress summary, payment history timeline, and All/Course/Lesson filters. This version metadata update is separate from the already-merged UI PR #59.

## Hotfix — app.js syntax error (2026-11-07)
- Commit ebc6398 (PR #59, student payments dashboard) left one extra `)` at the end of the `pays` array in `renderProfile` (app.js line ~99). A syntax error stops the whole file: no tab or button works, and islamic.js / reports-dashboard.js fail too (`$`/`DB_KEY` undefined). No data is touched in that state. Removed the extra parenthesis. Always run `node --check` on every JS file and load the page in a browser before merging.
- Also in the same commit: the payment progress bar used `style="width:..%"`, which the Content-Security-Policy (`style-src 'self'`) blocks (console error, bar not drawn). It now uses `data-w`, applied by script like every other progress bar. Rule: never write `style="..."` in generated HTML.


## Student Payments tab visual refinement — 2026-11-07
- Created isolated branch `design/payments-tab-premium-refinement-2026-11-07` from current main after PR #61 was confirmed merged.
- Refined the existing Student Profile → Payments presentation: clearer paid/outstanding hierarchy, compact course summary, more legible payment history cards and filters, improved touch targets, and narrow-screen wrapping down to 320px.
- CSS-only change to the Payments tab. No changes to payment calculations, student/course records, event handlers, storage keys, or data schema.
- Bumped service-worker cache from v67 to v68.
- Verification status: source review only. No real browser/Playwright session or real iPhone Safari session was available in this work session; do not treat the visual change as runtime-verified. PR must be tested at 390×844 and 320×568, including all six tabs, payment actions, overflow, closed dialogs, and console errors before merge.


## New Record form simplification — 2026-11-07
- At the owner's request, hid the Repeat every week control and Comment field in the Calendar New Record form for now.
- Kept both controls and their underlying IDs/logic in the markup; existing comment values and record data are not deleted or migrated. Repeat defaults and save behavior remain unchanged.
- Bumped service-worker cache from v68 to v69.
- Validation status: source-level change only; browser/Playwright and real iPhone Safari verification remain pending.


## Hotfix — repeat control hidden class — 2026-11-07
- Corrected the New Record repeat row markup: merged PR #63 accidentally left two class attributes, so the browser could ignore the `hidden` class.
- Consolidated the classes into one `class="lessonfield wide hidden"`; no repeat scheduling logic or saved data changed.
- Bumped service-worker cache to v70.
- Validation: source-level inspection only; browser/iPhone runtime verification remains pending.


## Premium New Record visual refinement — 2026-11-07
- Added a CSS-only visual refinement to the Calendar New Record form: clearer blue Lesson Time panel, green Payment panel, lavender Lesson Completion panel, refined duration chips/summary, payment selector cards, and stronger sticky Save action.
- Preserved existing HTML structure, form IDs, event handlers, validation, payment/course calculations, and data schema. Repeat and Comment remain hidden from the prior approved change.
- Bumped service-worker cache from v70 to v71.
- Verification status: source/CSS review only; no browser/Playwright or real iPhone Safari runtime test has been performed. Check at 390×844 and 320×568 before merge.


## Hide Actual length input — 2026-11-07
- At the owner's request, hid the Actual length (minutes) input row in the New Record form using the existing `hidden` utility class.
- Kept the Lesson completed checkbox visible and preserved the `fActual` input element/ID in the DOM so existing JavaScript behavior and stored data remain compatible; no data migration or calculation changes.
- Bumped service-worker cache from v71 to v72.
- Validation: source-level only; browser/Playwright and real iPhone Safari verification pending.


## Deep-check fix — Actual length remains hidden — 2026-11-07
- Deep review found `syncDoneBox()` removed the `hidden` class whenever Lesson completed was checked, which could reveal Actual length despite the markup change.
- Updated `syncDoneBox()` to keep the input row hidden in every state. Existing `fActual` value initialization and completion-duration calculation remain intact; completed lessons still default to scheduled duration when no actual value is supplied.
- Source-level review only; browser/Playwright and iPhone Safari verification pending.


## Premium New Record UI implementation — 2026-11-07
- Implemented a compact, mobile-first New Record modal presentation with a contained scroll area, compact header, clearer Lesson Time/Payment/Completion cards, compact course-hours row, and persistent bottom actions.
- Permanently hid Repeat every week in `toggleLessonFields()` as well as the markup; hidden repeat selector retains its default value of 1 (No repeat), so repeat scheduling is not triggered.
- Kept Comment and Actual length inputs hidden. `fActual` remains in the DOM for compatibility; completion uses the existing scheduled-duration fallback and existing historical actual duration data remains untouched.
- No payment, course allocation, student, lesson schema, or persistence logic changed.
- Bumped service-worker cache from v72 to v73.
- Validation: source-level review only. Browser/Playwright and real iPhone Safari checks remain pending at 390×844 and 320×568.


## Separate Use course hours option — 2026-11-07
- Per owner's clarification, moved course-hour selection back to a standalone checkbox outside the Payment card.
- The checkbox appears only for lesson records with an eligible active course and remaining prepaid hours; otherwise it remains hidden.
- Payment method tile UI is hidden. Existing checkbox-driven course allocation and paid-status behavior are retained.
- Bumped service-worker cache from v73 to v74.
- Source-level review only; browser/Playwright and real iPhone Safari verification pending.


## Revert PR #69 — restore PR #68 course-hours UI — 2026-11-07
- Owner preferred the PR #68 design. Reverted PR #69's separate standalone Use course hours checkbox presentation.
- Restored the PR #68 behavior: the Payment section contains Individual lesson and Course hours selection tiles; the separate legacy checkbox remains hidden.
- Restored course-selection checks in save and student-contact flows to use `paymentMethodRow`.
- No student/lesson/payment records or accounting calculations were modified.
- Bumped service-worker cache from v74 to v75.
- Source-level checks only; browser/Playwright and real iPhone Safari verification pending.


## Recent work — Calendar student autocomplete (2026-11-07)
- Added live autocomplete to Calendar → New Lesson student name and phone inputs. Suggestions match partial names, phone numbers and WhatsApp numbers; selecting a result fills the saved student name and phone, then refreshes the existing course/payment selection UI.
- Supports keyboard navigation (up/down, Enter, Escape), touch selection and a no-match state. Uses an in-app suggestion list rather than relying on iOS native datalist behavior.
- Existing student records, course allocation, payment/accounting calculations and save logic are unchanged. Service-worker cache bumped to v76.
- Source-level checks only; Playwright/Chromium and real iPhone Safari interaction tests remain required before claiming runtime verification.


## WhatsApp message editor on Driving Log — 2026-11-07
- Added an expandable WhatsApp Message Settings section at the bottom of the Driving Log page.
- Users can edit Lesson Reminder and Payment Reminder templates, preview dynamic values, save on the current device, or reset the editor to defaults.
- Supported placeholders: {{day}} and {{time}} in lesson reminders; {{amount}} in payment reminders. Existing quick WhatsApp actions now use the saved templates.
- Templates use a separate device-local storage key; no student, lesson, payment, backup, or cloud-sync records/schema are changed.
- Bumped service-worker cache from v76 to v77.
- Verification: source-level checks only. Browser/Playwright and real iPhone Safari interaction tests have not been run.


## Hotfix — allow completed individual lessons to switch to prepaid course hours — 2026-11-07
- Root cause: updateCourseField() only looked up an active course when the lesson was not completed, or already had a course, or was unpaid. A completed individual lesson marked Paid therefore resolved no active course, so tapping Course hours immediately reverted to Individual lesson.
- Removed that completed/paid exclusion. When editing a lesson, the app now resolves the student's own linked course or active course regardless of completion/payment state, then applies the existing prepaid-hours availability check.
- If no active course exists for the selected student, Course hours is now visibly disabled with a clear explanation instead of appearing selectable and silently reverting.
- Existing save validation remains authoritative: switching to Course hours still requires enough prepaid/free hours; on save the lesson is linked to the course and marked not individually paid. Existing completion timestamp/duration are preserved.
- No student, course, lesson, payment, or accounting records are bulk-modified. Change applies when the user edits and saves the specific lesson.
- Bumped service-worker cache from v77 to v79.
- Source-level checks only; automated browser and real iPhone Safari tests have not been run.


## Accounting safeguard — preserve individual payment history on course conversion — 2026-11-07
- When a previously paid individual lesson is reassigned to prepaid course hours, preserve its original collected amount and date as a separate historical payment marker on the lesson.
- Student paid totals and Payment History include the retained receipt. It is not added to coursePayments, does not increase prepaid course hours, and is not double-counted as a course payment.
- If the lesson is later changed back from course to individual, restore its Paid state and remove the separate transfer marker.
- No existing records are bulk-migrated; this applies only when a user edits and saves a lesson after the update.
- Source-level checks only; browser/Playwright and real iPhone Safari testing remain outstanding.


## Completed hours independent of timer — 2026-11-08
- Student completed hours, course used hours, remaining hours and lesson income now use the lesson's scheduled Start–End duration only.
- Lesson timer remains an alarm/countdown and its elapsed minutes are informational only; timer completion no longer grants a separate 1-hour accounting credit.
- Existing `actualMin` and legacy `businessHours` values are retained for compatibility/history but are ignored by hour and course accounting.
- Service-worker cache bumped to v80. Source-level verification only; browser/iPhone runtime and Pages deployment still need verification.


## iPhone lock-screen lesson notifications — 2026-11-08
- Added a separate Web Push implementation for the installed iOS Home Screen app: a visible reminder at 50 active timer minutes and a final notification at 55 active timer minutes.
- The browser client subscribes only after a direct user tap, sends a random device ID and PushSubscription to the backend, and syncs schedule/pause/resume/cancel actions.
- The Service Worker displays push payloads immediately and opens the app when a notification is tapped.
- Added `push-worker/` Cloudflare Worker + Durable Object scheduler, VAPID key generation script, deployment instructions, and `push-config.js` placeholder.
- Push backend is NOT deployed/configured yet. `push-config.js` intentionally has an empty API URL. Cloudflare account deployment, VAPID secrets, exact app origin, API URL configuration, and real iPhone lock-screen testing are still required before notifications can work.
- Push requests contain no student name or lesson/payment/course data. The backend stores only a subscription, random device ID, timer session and reminder timestamps.
- App service-worker cache bumped to v81.
- Accounting remains independent of timer elapsed duration; notifications do not alter lesson or course hours.


## Log Settings — Working Hours and Prayer Time (2026-11-08)
- Added a Records / Settings sub-navigation inside the existing Log tab; settings are not a new top-level tab.
- Working Hours remain manually configured (default 08:00–22:00). New lesson bookings outside this window are blocked; edits to existing lessons outside the window require confirmation. Existing records are not automatically changed.
- Prayer Time uses local astronomical calculation for Lisbon/Amadora by default, with Lisbon, Porto and Faro city choices and Muslim World League, ISNA and Umm al-Qura methods. Friday uses the manually configured Jum'a time (default 14:00).
- Default prayer booking protection is enabled with a 15-minute block immediately before each prayer. New bookings overlapping a prayer block are blocked; existing lessons remain stored and are not silently changed.
- Timer behavior and lesson-hour/accounting calculations are untouched. Prayer/work settings remain inside the existing main app state and therefore follow current backup/sync behavior.
- Service-worker cache bumped to v82. Source-level validation only; no browser, iPhone, Pages deployment or astronomical timetable comparison test claimed.


## Student Package Calculation — Phase 1 (2026-11-08)
- Based on the owner's decisions: fixed + custom package model planned; no expiry; partial payment must not restrict purchased-hour usage; multiple packages per student; balances shown separately with a combined total.
- Phase 1 code changes: course entitlement hours now equal purchased hours regardless of payment amount; booking capacity is purchased hours minus all linked scheduled/completed lessons; payment removal changes money due only and does not affect hour eligibility; multiple course records can be created for one student; FIFO selects the oldest course with booking capacity when a lesson is linked automatically; student profile's Course Hours Left is the combined remaining balance across courses.
- Student payment view labels purchased/remaining hours rather than paid/prepaid hours. Legacy archived packages and lessons linked by the old package ID remain read-only/historical; no migration or record mutation performed.
- (Owner later decided there are no templates — every course is custom — and all of the following except the audit log were implemented in #82/#86/#87.) Not yet included in Phase 1: package templates/custom package editor, explicit per-lesson package selector when multiple packages exist, manual hour adjustments/audit log. These are later implementation steps.
- Verification: app.js parses with new Function; source review only. No browser/Playwright, real iPhone, backup/restore, cloud-sync, Pages deployment, or live data test performed.
- Service-worker cache bumped to v83.


## Custom Course Entry Sheet — 2026-11-08
- Replaced the fixed 17-hour / €340 prompt flow with a custom Add Course sheet: optional name, 1–100 hours in 0.5-hour steps, price from €0, start date, optional first payment, and live hourly-rate preview.
- Active course UI now says “Course” and displays an optional custom course name. Existing course records remain valid; missing names use the hours-based fallback label.
- “Use course hours” now defaults on only when the selected course has enough available hours for the lesson duration; an explicit user choice is preserved while editing the form.
- No existing student, course, lesson or payment records were migrated or rewritten. New course name is an optional additive field; existing hours/price/date/payment structure remains unchanged.
- Service-worker cache bumped to v84; footer version updated to v1.23.
- Verification when written: source-level checks pending. Later (2026-11-08) Claude tested #82 in Chromium (390×844, 320×568, synthetic data): sheet, validation, rate preview, first payment, additive `name`; found and fixed the default-tick bug (see Current verified state). Real iPhone not tested.


## Overview cleanup — Voice and lock-screen controls moved to Log Settings (2026-11-08)
- Removed the Voice Announcements and Lock-screen Notifications cards from the Overview dashboard and moved them into the existing Log → Settings panel.
- Preserved the existing control IDs (voiceOn, voiceStatus, voiceTest, pushStatus, pushEnable) so the existing speech preference, Bengali voice test, Web Push permission/status flow and timer reminder behavior remain connected to the same handlers.
- Overview retains Today / Next Day lesson lists, active lesson timer, Travel Dua and existing navigation. No earnings, revenue, collected, expenses or profit metrics were added to Overview; financial reporting remains in Reports.
- No localStorage keys, record schemas, student/course/lesson/payment data, timer rules or notification backend behavior changed.
- Proposed release footer v1.28; service-worker cache v90.
- Verification for this PR: source-level checks only. Browser/Playwright at 390×844 and 320×568, real iPhone Safari/Home Screen, notification permission flow and live push delivery must be checked separately; push backend remains not deployed/configured.


## Log Settings overflow menu — proposed PR (2026-11-08)
- Replaces the full-width Records / Settings sub-tab bar with a compact vertical three-dot menu at the top-right of the Driving Log heading.
- The menu opens a small Settings dropdown. Selecting it hides Records and shows the existing Settings panel; a Back to Records control returns to the records view.
- Preserves the existing Settings cards and controls, including Voice Announcements, Lock-screen Notifications, Working Hours, Prayer Time and WhatsApp Message Settings. Existing setting IDs and their storage/notification/voice behavior remain unchanged.
- Menu closes after selection, on outside click and on Escape; the trigger exposes aria-haspopup, aria-expanded and aria-controls.
- No student, lesson, course, payment, expense, accounting, backup, sync or notification-backend data/logic changes.
- Proposed footer v1.29 and service-worker cache v91.
- Source-level checks: all seven repository JavaScript files parse. Playwright screenshots at 390×844 and 320×568, real iPhone testing and Pages deployment were not available in this workflow and are not claimed.


## Log Settings direct-open control — merged PR #92 (2026-11-08)
- The top-right vertical three-dot control on the Driving Log heading opens the existing Settings panel immediately on the first tap.
- There is no dropdown, intermediate Settings menu, or separate Settings tab. Settings remains inside the Log main tab; Back to Records returns to records.
- Existing Voice Announcements, Lock-screen Notifications, Working Hours, Prayer Time and WhatsApp Message Settings remain in place. Existing IDs, storage keys, handlers and behavior are preserved.
- No student, lesson, course, payment, expense, accounting, backup, sync or notification-backend data/logic changes.
- Footer is v1.30; service-worker cache is v92.
- PR #92 merged as `d1d9377`. Source-level checks are recorded above. Browser/Playwright screenshots at 390×844 and 320×568, real iPhone testing and Pages deployment were not verified in this handover.

### 2026-11-08 — Overview dashboard refresh (proposed v1.33 / cache v95)
- Owner-approved UI task: refresh the existing Overview screen using its real current content and interactions, not the earlier generic mockup.
- Added a clear Overview heading and an Add lesson shortcut wired to the existing `newRecord()` flow. Restyled the existing next-lesson card, Today/Next Day lesson rows, prayer line, Travel Dua card, app header and bottom navigation for a cleaner blue/white mobile-first presentation.
- No earnings, revenue, collected cash, expenses, profit or financial charts were added to Overview. Financial reporting remains on Reports.
- Voice Announcements and Lock-screen Notifications remain in Log → Settings as established by PR #90; they were deliberately NOT moved back to Overview despite appearing in the initial concept image.
- No lesson, timer, payment, course, allocation, student, storage or sync logic/data schema changed. Existing timer remains its floating compact timer; lesson rows and Travel Dua keep their existing IDs and handlers.
- Claude (at the owner's request) enlarged the Travel Dua "Open in Islamic tab" link to a 44px tap area (CSS only).
- Footer version proposed as v1.33; service-worker cache proposed as v95 (renumbered from v1.31/v93 after PR #95 merged as v1.32/v94). Main `e97cc72` was merged into this branch on 2026-11-08 at the owner's explicit direction; conflicts were only in `sw.js`, `index.html` footer and `styles.css` (both appended CSS blocks kept). The PR #95 prayer-guard code is unchanged.
- Browser screenshots at 390×844 and 320×568, all-tab interaction checks, real iPhone testing and deployment have not yet been verified. Do not claim completion until actual checks are performed.


### 2026-11-08 — v1.34 (cache v96): New Record smart booking UX
- Recent-student chips now show the six most recently completed lessons only; explicitly not-completed lessons are excluded. Ordering uses `completedAt` when available, otherwise the scheduled lesson end. Selecting a chip keeps the existing student/contact resolution path.
- Student autocomplete keeps prefix matches first, then ranks other matches by most recent completed lesson. Existing name/phone matching and selection behavior remain intact.
- Added Today and Tomorrow date shortcuts to the New Record date panel. They update the date field and re-run the existing prayer-time guard.
- Existing duplicate-lesson validation, prayer-time hard block, payment/course logic and data model were preserved. No stored data, accounting rules, backup format or sync semantics changed.
- Narrow mobile form controls retain 16px text to avoid iOS Safari focus zoom. No broader layout/scroll architecture changes.
- Source changes only. Browser screenshots, Chromium interaction tests, real iPhone tests and GitHub Pages deployment are not verified by this entry.


## New Record scroll stability — PR #97 merged update (2026-11-08)
- The New Record dialog shell is constrained to the visible viewport and does not scroll. The form is a flex column: its field grid is the only vertical scroll surface; the heading, validation message and Save/Cancel/Delete action row remain outside that scroller.
- Removed the nested-scroll arrangement in which the dialog/form could both scroll. Horizontal overflow is clipped in the modal; vertical overscroll is contained in the field grid. The page behind the native modal remains overflow-locked while it is open.
- Existing field markup, IDs, event handlers, prayer-time guard, duplicate protection, student selection, course/payment rules and stored data are unchanged.
- Footer version proposed v1.35; service-worker cache proposed v97. This supersedes the v1.34/cache v96 proposal in the earlier PR #97 entry.
- Static checks on the updated branch: V8 syntax parse passed for all eight JavaScript files (`app.js`, `reports-dashboard.js`, `islamic-content.js`, `islamic.js`, `full-time-students.js`, `prayer-times.js`, `push-config.js`, `sw.js`); 307 HTML IDs with 0 duplicates; all seven local script references resolve; CSS braces balance; cache v97 and footer v1.35 verified. These are static checks, not rendered-browser verification.


## Merged Legacy Archive deletion fix — PR #98 (2026-11-08)
- Branch: `fix/legacy-archive-delete-payment-status-2026-11-08`, based on main `b3caa4e`.
- `deleteLegacyArchive()` now calls `recomputeAlloc()` immediately before conversion, then builds a per-package paid-hour budget from money received divided by the existing package rate (capped at billable package hours).
- Completed package lessons are processed in the same chronological order as FIFO allocation. Each lesson consumes its allocated hours from each package budget even if it contains extra hours or is only partly funded; only a fully funded completed lesson with no extra hours is automatically marked Paid. Upcoming/uncovered/partly funded lessons are not auto-paid. Existing explicit Paid states are preserved.
- The existing two confirmations, safety-copy gate, archive deletion marker, and save/cloud deletion semantics are unchanged. No student records, package records, lesson records, storage keys, schema, backup format or sync rules are migrated or bulk-edited by this code change; the normal user-initiated deletion still performs its existing conversion.
- Merged release footer v1.36 / service-worker cache v98; GitHub Pages workflow run #149 / #42529356204 succeeded after merge.
- Checks run on the branch: V8 syntax parse for all eight JS files passed; six targeted helper scenarios passed (upcoming, fully funded, insufficient funds, extra-hour budget consumption, multi-package partial coverage, preservation of existing Paid status); an integration harness verified completed covered lessons become Paid while an upcoming lesson and an extra-hour lesson remain unpaid. No live student data used.
- Not run: browser/Playwright, iPhone Safari/Home Screen, two-device sync or live-data test. Pages workflow success is not proof of real-device behavior.


### 2026-11-08 — v1.37 proposal (cache v99), Draft PR #99
- Main base: `e6b03e2c2c1478a36c64f6e6b39be097d63b5f37` (v1.36/cache v98); Pages workflow #149 succeeded.
- Draft PR: https://github.com/hawnannahian/driving-log-pro/pull/99.
- `app.js`: weekly Repeat selector is visible for new Lesson records only; it remains hidden for edits and non-Lesson records. Existing repeat booking/course allocation path is reused; no allocation helper or accounting rule changed.
- `sw.js`: add `push-config.js` to `FILES`, bump cache to v99. `index.html`: footer v1.37.
- Tests: all 8 JS files parse; 307 HTML IDs, 0 duplicates; all 7 script references resolve; CSS braces balanced; visibility checks pass; synthetic repeat allocation used the oldest course first and stopped when the pool was exhausted; synthetic two-device merge preserved pooled `courseAlloc`, courses, course payments and Full-Time rows.
- Not run: rendered browser/Playwright, 390×844 / 320×568 screenshots, real iPhone, live two-device sync, push delivery, Cloudflare deployment. No live student data or credentials accessed.
- Not merged or deployed.

### 2026-11-08 — ChatGPT handover refresh after PR #99 merge
- Verified `main` at `0cd6ad143590a0450d61244facbadb8ed51a71a1`; PR #99 merged at this commit. Footer v1.37 and Service Worker cache `nahians-schedule-cache-v99` confirmed from source.
- GitHub Pages workflow run #150 / #42530331667 completed successfully for `main` commit `0cd6ad1`.
- PR #99 release: existing weekly Repeat selector shown only for new Lesson records (hidden for edits and non-Lesson records); `push-config.js` added to Service Worker precache. No accounting/course allocation/schema/sync logic changed.
- Checks recorded in merged PR: all 8 JS syntax parses; 307 HTML IDs with 0 duplicates; 7 local script references resolve; CSS braces balanced; Repeat visibility checks; synthetic pooled-repeat allocation check; synthetic two-device merge check.
- Not run: rendered browser/Playwright screenshots at 390×844 / 320×568, real iPhone Safari/Home Screen test, live two-device cloud sync, push delivery or Cloudflare deployment. Pages success is not device verification.
- Push remains inactive: `push-config.js` API URL is empty and Cloudflare Worker is not deployed/configured. Precache alone does not enable Web Push.
- Open PRs #73 and #13 remain untouched; inspect their base/overlap before any future merge. Previously mis-marked Paid historical lessons from the Legacy Archive are not automatically repaired.
- This documentation refresh changes no app code, data, cache version or footer.


## Multiple Booking v1.38 — implementation in progress (2026-11-08)
- Owner approved a separate Multiple Booking mode for new Lesson records. Single Booking remains the default; its existing submit path is preserved.
- Work branch: `feat/multiple-booking-atomic-batch-v1-38`, based on main `7108022d17710eff74a8b80fe695cdcd9b403291`. This entry describes proposed source only; it is not merged or deployed.
- One student per batch; add/remove an arbitrary number of individual session cards; each session has its own date, start/end and Individual Payment or Course Hours choice. Individual rows have their own Paid checkbox; hourly rate is shared across individual sessions in the batch.
- Atomicity: build against a JSON-cloned staged state; validate every row (date/time/duration, student overlap, instructor overlap, working hours, prayer blocks, duplicate rows and FIFO pooled Course Hours); write once only after all rows pass; restore original in-memory state on preflight or storage failure; render/schedule sync only after successful persistence.
- Each successful session is a normal Lesson record. No batch record, storage-key change, schema change, accounting-helper change, backup/restore change or sync merge change is intended. Existing course allocation helpers are reused without edits.
- Draft PR #100: https://github.com/hawnannahahian/driving-log-pro/pull/100. Proposed release: footer v1.38 / Service Worker cache v100. Not released until owner approval, merge and Pages workflow success.
- Focused synthetic Node harness: 9/9 scenarios passed (2/3/4 sessions, mixed payment, all-or-nothing late failure, insufficient hours, student/instructor overlap, duplicates, invalid date/prayer/working hours, previous-day overnight overlap, pooled FIFO course allocation, storage rollback). Full syntax parse passed for all 7 script references and the test file; 315 HTML IDs with no duplicates; CSS braces balanced 2076/2076.
- GitHub Actions workflow is present, but no workflow run was returned/confirmed yet. Not run: rendered browser/Playwright at 390×844 or 320×568, real iPhone Safari/Home Screen, live two-device sync, or deployment.

### 2026-11-08 — Multiple Booking review fixes (Claude, at the owner's explicit request; PR #100 branch, v1.38 / cache v100 unchanged — unreleased)
- Claude's browser test of PR #100 found four issues; fixed on the PR #100 branch (ChatGPT's atomic save logic and protected course helpers were NOT changed):
  1. The global "Paid" checkbox stayed visible but ignored in Multiple mode: `#recordDialog .checklabel{display:flex!important}` overrode `.hidden`. Added `#recordDialog .checklabel.hidden{display:none!important}` (also makes the existing hide-when-Course-hours behaviour effective).
  2. The Single/Multiple switch sat below the student field and jumped when the suggestion list closed (first finger tap missed). It is now the first control in the form. `newRecord()`/`openRecord()` now call `resetRecordScroll()` because `.formgrid` reopened at its old scroll position and could hide the switch.
  3. "Mark as paid" is one inline 44px row; Remove buttons >= 40px; Start/End time fields no longer lose the picker icon space at <= 360px (no clipped "AM/PM").
  4. A prayer overlap in Multiple mode now reports "Session N: Your lesson overlaps with <prayer> (a–b). Suggested alternative: x–y." using the PR #95 helpers (`prayerMessage`, `suggestLessonTimes`).
- Tests: `tests/multiple-booking.test.js` harness got `suggestLessonTimes`/`prayerMessage` mocks and a new test (10/10 pass; still a mocked harness). Real-browser checks outside the repo (Chromium 390×844 and 320×568, synthetic data): 90 checks incl. all-or-nothing failures, FIFO course allocation, one sync per batch, first-tap mode switch, Paid hidden, layout; regression suites for prayer guard, course sheet, delete course, Add payment, pooled hours, Overview all pass. Not tested: real iPhone, two-device sync, deployment.

### 2026-11-09 — v1.39 (cache v101): iOS date/time input layout hardening (CSS only)
- Owner's real-iPhone screenshot of the New record form (main v1.38): the Date field extended past the right edge of its card and the Start/End time boxes overlapped. Cause (hypothesis, not reproducible in Chromium): iOS Safari renders native date/time inputs with an intrinsic width and ignores `width`/`min-width`, so they overflow their grid cell.
- Fix (CSS only, `styles.css`): inside any `dialog` (and the Working-hours settings cards) `input[type=date|time]` now use `appearance:none; display:block; box-sizing:border-box; width:100%; min-width:0; max-width:100%; min-height:44px; overflow:hidden`; `::-webkit-date-and-time-value{min-width:0;text-align:inherit}`; the grid-cell labels get `min-width:0`. At <= 360px dialog time inputs get tighter padding and no picker-icon space so "AM/PM" is not clipped (this was also visible in the quick-booking dialog).
- Not changed: logic, data, IDs, validation, prayer guard, Multiple Booking.
- Verification: Chromium only (390×844, 375×667, 320×568, synthetic data): before/after widths identical on Chromium (no regression), Date inside the dialog, Start/End not overlapping, quick-booking and Multiple Booking date/time fields inside their cards, fonts >= 16px, no console errors; regression suites (prayer guard, course sheet, delete course, Add payment, pooled hours, Overview, Multiple Booking, 10 node tests) pass. **NOT verified on a real iPhone — the owner must confirm the overflow/overlap is gone.** WebKit is not installed in the test environment.



## 2026-11-09 — Premium Compact Student Profile v1.41 (Draft PR)
- Base `main`: `675c2f42001a92860b74dc4aaa28036ee9ffc2fd`; PR #105 is already merged (Payment Method choice chips, Design C).
- Owner-approved Student Details redesign: compact header and KPI cards; full-width primary Add lesson; secondary actions in a two-column grid; Course content moved into Course tab; only four profile tabs remain: Lessons, Course, Payments, Attendance.
- Upcoming bookings and student notes are shown in Lessons. Student name, phone/WhatsApp and join date remain in the profile header.
- Legacy Archive remains read-only and accessible as a collapsed section inside Course; no historical package records or payment data are removed.
- UI-only: no changes to storage schema, database, API, sync, booking, course allocation, payment calculations, Prayer Time calculations/integration, or student records.
- Footer version v1.41; Service Worker cache v103.
- Draft PR #107: https://github.com/hawnannahian/driving-log-pro/pull/107. Workflow #42545286024 passed (all JS syntax checks and Multiple Booking tests); static checks: 312 HTML IDs / 0 duplicates, 7 local script references resolve, CSS braces balanced. Rendered 390×844 / 320×568 screenshots and real iPhone Safari remain untested. Not deployed; owner approval is required before merge/deployment.


### 2026-11-09 — v1.42 proposal (branch `ui/boxed-section-design-v1-42`)
- Phase 1: consistent, separate card styling for the existing New Record form sections (Date, Student, Lesson time, Payment/rate, Lesson completion).
- Visual direction: preserve individual boxed sections; white surfaces, subtle blue-grey borders, blue accent, compact spacing, 44px+ touch controls and 16px+ text inputs remain governed by existing styles.
- Presentation-only CSS. No markup, JavaScript, data schema, accounting, booking, course allocation, sync, Prayer Time or integration changes.
- Footer v1.42 / Service Worker cache v104 on the feature branch only. Not merged, not deployed; browser/iPhone checks pending.


## 2026-11-09 — v1.48 Car brand header (Draft PR #117)
- Owner requested the app header to match the supplied reference: white outline car icon, `Driving Log Pro` title, `Driving Lesson Management` subtitle, deep navy background.
- Rebased cleanly by creating `ui/car-brand-header-v1-48-rebased` from latest main `e02a96d877654ac683ed2aa6e208eccd82f0e5c7`; this replaces the earlier divergent PR #115 branch.
- App changes: accessible inline outline car SVG in `index.html`; responsive navy header styling in `styles.css`; footer v1.48 and Service Worker cache v110 in `sw.js`.
- No JavaScript, data, booking, accounting, course, payment, sync, prayer-time or notification logic changed. No student data added.
- Static checks: header markup/title/subtitle present; footer v1.48; cache v110; no duplicate HTML IDs; CSS braces balanced.
- Browser screenshots/visual review at 390×844 and 320×568, real iPhone Safari, and Pages deployment remain unverified. Draft only; no merge/deploy without owner approval.


## 2026-11-09 — Settings mobile polish v1.49 (Draft PR)
- Based on latest main `3525e960845be19eade58c6e7cd8fabecf267fb4`, which includes PR #118 and the v1.48 navy car-brand header.
- Owner asked to apply the UI/UX review to the Settings screen: improve Settings heading alignment and hierarchy, keep individual white cards visually consistent, make the WhatsApp disclosure easier to identify/focus, and prevent the fixed bottom navigation from covering the lower settings content on mobile.
- Presentation-only CSS plus footer/cache versioning: `styles.css`, footer `v1.49` in `index.html`, Service Worker cache `nahians-schedule-cache-v111` in `sw.js`.
- Existing HTML structure, IDs, event handlers, WhatsApp templates/save/reset behavior, voice announcements, lock-screen notification behavior, working hours, prayer-time settings, data schema, accounting, booking, sync and student records are unchanged.
- Static source review only. Automated tests, rendered 390×844 / 320×568 screenshots, real iPhone Safari and GitHub Pages deployment are not yet verified. Draft PR; no merge/deploy without explicit owner approval.

### 2026-11-09 — v1.53 (cache v115): Hotfix — student profile would not open (branch `fix/student-profile-row-undefined`)
- Owner report (real iPhone, v1.5x): tapping any student in Students does nothing.
- Root cause (reproduced in Chromium on main v1.52): PR #107 (v1.41 compact student profile, commit 68f79cc) deleted `const row=(k,v)=>...` inside `renderProfile()`, but the Attendance tab still calls `row("Lessons completed",...)`. `renderProfile()` throws `ReferenceError: row is not defined` before the dialog is shown, so NO student profile opened from v1.41 to v1.52 (all students, all data). Lesson: run the page in a browser and open a profile before merging UI work.
- Fix: restore the one-line helper in `renderProfile()`. No other logic changed; no data, accounting or schema change.
- Regression guard: `tests/profile-render.test.js` (static check that `renderProfile()` defines every local helper it calls and builds the Lessons/Course/Payments/Attendance tabs; it FAILS on v1.52 source and passes after the fix). CI step now runs all `tests/*.test.js` (was only the Multiple Booking file).
- Verification: Chromium (iPhone 14 Pro emulation and 320×568, synthetic data): all 5 students including phone-only names, a student with 2 courses and a legacy-package student open their profile; smoke sweep of all 6 tabs, every profile tab, Calendar day/week/month, New record single/Multiple, expense form, edit record, quick booking, Reports: 0 console/page errors; node tests 21/21. **Not tested: real iPhone, deployment.**
- Known stale local (outside-repo) browser suites after the v1.41–v1.52 redesigns: `t_pr82`, `t_payui` (selectors), `t_prayer`, `t_multi` Single-prayer check (prayer overlap is now a confirm-warning per owner decision, Mawaqit times), `t_datetime`; `t_delc` and `t_pool` pass.

### 2026-11-09 — v1.54 (cache v116): Compact New Record sheet (branch `ui/compact-new-record`)
- Owner request: make the New record page "more tiny"; the upper part (mode switch, date, student) used most of the screen while the real work (time, duration, payment, Save) was below.
- CSS only (+ one JS word, below). Content height 1093 → 763 px at 393×844 (first screen now shows Lesson time, Duration and Payment method with Save sticky); 320×568: 1254 → 776 px and Start/End visible on the first scroll. What changed: slimmer header (20px title, 38px close), slim mode switch (34px), Date and Today/Tomorrow on ONE line (stacked only below 300px), "Recently completed" label visually hidden (still read by screen readers), 40px inputs, tight panels/gaps, plain small headings for Lesson time/Payment/Lesson completion instead of tall coloured bars, slim Duration summary, 40px hourly-rate input, "Lesson completed" explanation visually hidden (still read by screen readers), suggestion rows 44px. Two columns kept at 320px (name|phone, start|end). Nothing removed from the DOM; IDs, handlers, validation, prayer warning, Multiple Booking unchanged.
- Real bug found and fixed: on <= 720px the record sheet was `width:100%` but `left:12px`, so it stuck out 12px past the right edge of the screen (rect 12→405 on a 393px phone). This is why the close button, date field and Save button looked cut off on the owner's iPhone. Now `left:0;right:0`.
- Real bug found and fixed (JS, one word in `bindStudentAutocomplete()`): the student suggestion list closed on `pointerdown`, which moved the layout under the finger, so the first tap on a lower control (e.g. a payment tile) after typing a name missed. It now closes on `click`.
- Verification (Chromium, synthetic data, 393×852, 390×844, 320×568; desktop 1024/768 sanity): sheet inside the viewport, Save visible, no horizontal overflow, 0 console errors; smoke sweep (6 tabs, every profile tab, calendar views, forms, quick booking, Reports), all 5 student profiles open, `t_delc`/`t_pool` and 21 node tests pass. Known stale local suites (not regressions): `t_multi` Single-prayer-block check (prayer overlap is now a confirm-warning), `t_pr82`, `t_payui`. **NOT tested on a real iPhone — the owner must confirm.** At >= 721px the "Payment" heading renders after the rate field (pre-existing, not changed).

### 2026-11-09 — v1.55 (cache v117): New Record sheet — Cancel/Save anchored to the bottom (branch `ui/record-actions-bottom`, CSS only)
- Owner (real iPhone screenshot of v1.54): "why Cancel and Save record did not go more down?" — the compact form now fits the screen, but the Cancel/Save bar only stuck to the bottom while the form scrolled; with a short form it simply followed the content and left an empty white area at the bottom of the sheet.
- Cause 1: the sheet was a block of content height (`form` sized to content), so `.dialogactions` was never pushed down. Cause 2 (found while measuring): on phones up to ~900pt tall the sheet was positioned with the base `inset:12px` offset, i.e. top −12px and 12px above the bottom edge (393×852: top −12, bottom 840).
- Fix (≤ 720px, scoped to `#recordDialog[open]`, closed-dialog safeguard untouched): sheet `top:auto;bottom:0`, flex column; `form` flex column filling the sheet; only `.formgrid` scrolls; header and Cancel/Save bar `flex:none` with the bar `margin-top:auto`. No JS/HTML/data change.
- Measured (Chromium, 393×852, 440×956, 430×932, 390×844, 320×568): sheet bottom = viewport bottom, Cancel/Save always 9px above the sheet bottom, at 393×852 and the larger phones the whole form fits without scrolling; at 390×844 and 320×568 the form scrolls above a fixed bar. Multiple Booking (3 sessions): bar visible, last card reachable. Closed sheet stays hidden. Smoke sweep (6 tabs, all profile tabs, forms), all 5 profiles open, `t_delc`/`t_pool`, 21 node tests pass. **Not tested on a real iPhone (owner to confirm).**

### 2026-11-09 — v1.56 (cache v118): Today/Tomorrow buttons removed from New record (branch `ui/remove-today-tomorrow`)
- Owner request: "from the top remove today tomorrow tabs". The two quick-date buttons (`data-date-shift`) under the Date field of the New record sheet are removed from `index.html`; the Date field now uses the full width (`#recordDialog .record-date-panel{grid-template-columns:minmax(0,1fr)}`). The `data-date-shift` click handler in `app.js` is left untouched (it iterates over zero elements — harmless). No data, logic, validation or other screen changed; the date is still chosen with the native date field (and from the Calendar day when opening New record from a day).
- Verification (Chromium, 393×852 and 320×568, synthetic data): 0 `[data-date-shift]` elements, date field full width and inside the sheet, 16px font, no overflow, a lesson with a typed date saves, 0 console errors; smoke sweep, all 5 profiles open, `t_delc`/`t_pool`, 21 node tests pass. Not tested on a real iPhone.

### 2026-11-09 — v1.57 (cache v119): "Paid" and "Lesson completed" side by side (branch `ui/paid-completed-toggles`)
- Owner request: bring the bottom "Paid" and "Lesson completion" controls next to each other with a more attractive design.
- Markup (`index.html`): the Paid label was moved out of the Payment panel and, together with the Lesson-completed block, wrapped in `.record-toggle-row`. IDs are unchanged (`fPaid`, `fPaidRow`, `fDone`, `fActual`, `.donebox`), so the existing JS (`updateCourseField`, `syncBookingModeUI`, save handler) is untouched. The old tall "Lesson completion" heading bar is gone; the Payment panel's rate field now uses the full width.
- Design (`styles.css`): two equal tappable cards (>= 56px), custom rounded check box with a check mark; Paid turns green when ticked, Lesson completed turns blue. With Course hours selected (Paid hidden) Lesson completed fills the row; the row is hidden for expenses and in Multiple Booking (per-session "Mark as paid" is used there). At <= 360px the Paid card is 34% wide and the text wraps by word. The `:has()` tint needs iOS 15.4+ (older iOS still shows the custom check box state). The long "Finished lessons count automatically…" explanation stays visually hidden for screen readers.
- Verification (Chromium, 393×852, 320×568, synthetic data): cards side by side on one row, no overlap, inside the sheet, check boxes vertically centred, tapping ticks `#fPaid`/`#fDone`, a saved lesson is Paid + completed, Course hours hides Paid, expense and Multiple Booking hide the row, 0 console errors; smoke sweep, all 5 profiles, `t_delc`/`t_pool`, 21 node tests pass. Not tested on a real iPhone.
- Release note: this branch was cut from main v1.55 (cache v117) and uses v1.57/v119 because open PR #126 uses v1.56/v118; whichever merges second must merge main first (conflicts only in footer, sw.js and the docs).

### 2026-11-09 — v1.58 (cache v120): bottom dock at the very bottom, no huge gap above it (branch `ui/footer-gap`, CSS only)
- Owner (real iPhone Home Screen screenshot of Overview scrolled to the end): "I want the footer at the very bottom. There is a huge gap here" — about 167pt of empty space between the last card and the bottom tab dock, and the dock itself floating ~90pt above the screen bottom.
- Causes: (1) `main` (the scroll container, `overflow:auto`) reserved `padding-bottom:calc(230px + env(safe-area-inset-bottom))` although the dock is only ~70px tall; (2) the dock and the timer pill/toast were lifted by the full `env(safe-area-inset-bottom)`, which is large on the owner's Home Screen app.
- Fix: `:root{--dock-safe:min(env(safe-area-inset-bottom),14px)}`; at <= 720px `main` bottom padding `88px + --dock-safe` (166px while a timer runs), dock `bottom:6px + --dock-safe` (6–20px from the screen bottom), and the timer pill / toast / floating timer bar offsets use the same capped value. No JS/HTML/data change.
- Measured in Chromium with a simulated inset of 93px (reproduces the owner's screenshot): empty gap above the dock 166px → 18px on Calendar, Log, Students, Reports and Islamic; dock 93px → 20px above the bottom (6px with no inset); the last content is never hidden behind the dock. Smoke sweep, all 5 profiles, `t_delc`/`t_pool`, Paid/Completed toggle suite, 21 node tests pass. **Not tested on a real iPhone.** The running-timer layout (`body.timing`, the timer pill) was not verified visually (starting the timer opens the Travel Dua popup/full-screen timer in the test; the offsets were changed by the same capped value).
- Observation, not changed: the pre-timer "Travel Dua" popup sheet also ends above the bottom with an empty area under its Skip/Start bar (same pattern as the New record sheet before v1.55).

### 2026-11-09 — v1.59 (cache v121): Travel Dua popup — Skip/Start pinned to the bottom (branch `ui/dua-popup-gap`)
- Owner request: "Fix Travel Dua popup gap" (the pre-timer popup `#travelDuaDialog` had an empty area under its Skip/Start bar; in Chromium the sticky bar was even clipped at the bottom edge).
- Cause: the whole dialog was one scroll container with a sticky action bar (`bottom:-1px`) inside a padded inner block, so the bar floated/clipped instead of sitting at the sheet bottom.
- Fix: markup — the middle content (intro, Arabic text, audio card, sections, source) is wrapped in `.traveldua-body` (all IDs unchanged: `travelDuaDialog`, `duaClose`, `duaSkip`, `duaStart`, `travelDuaAudio`). CSS (`.traveldua[open]`, scoped, closed-dialog safeguard untouched): flex column, only `.traveldua-body` scrolls, the header and `.dua-actions` are fixed, the bar sits ~11px above the bottom (uses the capped `--dock-safe`); at <= 720px the popup is a full-width bottom sheet (like New record), on larger screens it stays a centred modal. No JS/data change.
- Verification (Chromium, synthetic data, 393×852, 320×568, desktop 1024×768; screenshots reviewed): sheet flush with the bottom, bar visible before and after scrolling the text to the end, no overflow, Start closes the popup and starts the lesson timer (running-timer Overview screenshot also looks correct, which closes the open item from v1.58), Skip closes, X closes and the closed popup stays hidden, 0 console errors; smoke sweep, all 5 profiles, `t_delc`/`t_pool`, Paid/Completed toggle suite, 21 node tests pass. Not tested on a real iPhone.
- Reminder for the sales preparation: the popup's audio card streams `https://www.hisnmuslim.com/audio/ar/207.mp3` (third-party, needs internet) — owner's audio decision (remove all / keep) is still open.

## v1.122 — Regression workflow verified (2026-11-18)
- GitHub Actions: `Multiple Booking regression`, run #125, commit `a49dd18328aea67988bcda7f0e9735dccae4bd88` (PR #215).
- Result: **success**. JavaScript syntax check passed; all 148 Node tests passed (148 passed, 0 failed).
- Confirms the v1.122 fixes: Settings/footer version parity, CSP-safe student activity chart, and updated expense-history regression assertion.
- Live GitHub Pages deployment and real iPhone Safari/VoiceOver QA were not verified by this workflow.
