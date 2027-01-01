# Driving Log Pro — design rules

Approved by the owner on 2026-12-31 (step 2 of the design plan). Every tab moves to these rules one at a time, with a sample first. Done so far: Students (v1.334), Overview and Calendar (v1.336), Log (v1.337, no page title by owner request), Reports and Islamic (v1.338). All six tabs done. Forms and profile (v1.341).

The tokens live in `styles.css` as `--ds-*` custom properties. Use them; do not add new hex colours.

## 1. Colours

| Token | Hex | Use |
|---|---|---|
| `--ds-bg` | #F2F2F7 | Page background (planned; still per-tab today) |
| `--ds-card` | #FFFFFF | Cards and lists |
| `--ds-ink` | #1C1C1E | Main text |
| `--ds-ink2` | #55555B | Secondary text, inactive switch labels |
| `--ds-ink3` | #6E6E73 | Captions, hints, section labels |
| `--ds-line` | #E5E5EA | Separators |
| `--ds-fill` | #E3E3E8 | Switch track, search field |
| `--ds-blue` | #0062CC | Actions, links, + button |
| `--ds-ok` | #15803D | Paid, profit |
| `--ds-warn` | #B45309 | Owes money, unpaid |
| `--ds-bad` | #C62828 | Loss, delete |
| Manual car | #007AFF | Car badge only |
| Auto car | #8E4EC6 | Car badge only |

Every text colour passes WCAG 4.5:1 on its background.

## 2. Text sizes (7)

| Name | Size / weight | Example |
|---|---|---|
| Large title | 34 / 700 | Page title |
| Amount | 28 / 700 | Big money figure |
| Section title | 22 / 700 | Card heading |
| Headline | 17 / 600 | Student name |
| Body | 17 / 400 | Normal text, inputs |
| Secondary | 15 / 400 | Second line of a row, switch labels |
| Caption | 13 / 400, uppercase for section labels | RECENT ACTIVITY |

Smallest text is 12 (only for a unit under a figure). The tab bar stays at 11 (iOS standard). Inputs are at least 16 so iPhone does not zoom.

## 3. Corners, spacing, touch

- Corners: 10 for controls (`--ds-r1`), 14 for cards and lists (`--ds-r2`), fully round for badges and the + button.
- Spacing steps: 4 · 8 · 12 · 16 · 24 · 32. Page side margin 16.
- Every tap target is at least 44 × 44 (visible size or an invisible `::after` tap area).

## 4. Same parts everywhere

- **Page header:** large title on the left, round blue 44 px + on the right.
- **Switch (segmented control):** grey track `--ds-fill`, radius 10, 36 px segments, the chosen one white with a light shadow. Short labels.
- **Search field:** filled `--ds-fill`, no border, radius 10, 44 px high.
- **Section label + action:** caption on the left, blue text action on the right (e.g. "Sort ⌄").
- **List row:** 44 px avatar, headline + one secondary line (cut with … if too long), the figure on the right, chevron. Inset separator.
- **Buttons:** main = blue fill, white text; second = grey fill, blue text. 50 px high.

## 5. Kept on purpose

- The yellow top banner with the car stays (owner's choice, option A).
- Rarely used historical data goes in Settings › Data, not in a tab's top switch (v1.335: Old full-time register).
