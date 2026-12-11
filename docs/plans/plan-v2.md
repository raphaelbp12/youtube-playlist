# Plan 2 - Nudge buttons for the loop start and end

Process and plan status live in the [plan index](index.md).

## Sources And Decision Authority

The repository (`src/components/LoopControls.tsx`, `src/components/TimeInput.tsx`, `src/lib/time.ts`, `src/lib/loop.ts`) and the owner's answers on SAFE-73 are the only sources. Where they differ, the owner's answers win.

## Completed Baseline

| Plan | Title | Status |
| --- | --- | --- |
| 1 | Add a CONTRIBUTING file with test instructions | complete |

## Confirmed Design

- Adds nudge buttons under the Start field and under the End field in `LoopControls`.
- Times move from tenths to hundredths of a second everywhere (storage, parsing, formatting, clamping).
- Does not change the range slider drag step, the 0.5s minimum loop length, the repeats control or the share URL format.

## Recorded User Decisions

- **D-2-1** - Step sizes are exactly 10s, 1s, 0.5s and 0.01s.
- **D-2-2** - Each step has a minus and a plus button, for both Start and End.
- **D-2-3** - Time precision becomes hundredths of a second everywhere; display format becomes `m:ss.ss`.
- **D-2-4** - One row of buttons under each of Start and End (no shared row).
- **D-2-5** - A nudge that would break the 0.5s minimum length, 0 or the video end is clamped to the nearest allowed value, as typing is today.
- **D-2-6** - A nudge behaves like typing a time: it calls the same change-end handler, no new playback rule.
- **D-2-7** - The range slider keeps its 0.1s drag step.

## Architecture

- `src/lib/time.ts`: rounding, formatting and parsing work in hundredths.
- `src/lib/loop.ts`: `clampRange` rounds to hundredths.
- `LoopControls` renders the button rows and routes each click through the existing `apply` function.

## Approved Scope And Review Gates

In scope: the files above, `TimeInput` display, and their tests. Review gate: `npm test` and `npm run lint` pass; existing tenths-based tests are updated, not deleted.

## Phase Index

| Phase | Title | Status | Dependencies | File |
| --- | --- | --- | --- | --- |
| 2 | Hundredths precision and nudge buttons | complete | none | [phase-2.md](phase-2.md) |

## Phase 2 - Hundredths precision and nudge buttons

Status: complete. Outcome: times are stored and shown in hundredths, and Start and End each have 16-button nudge rows; the in-app check is still to be done by the user.

- 2.1 - Move time precision to hundredths - complete - no dependencies.
- 2.2 - Add nudge buttons to Start and End - complete - depends on 2.1.
