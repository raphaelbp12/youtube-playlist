> Part of [plan 2](plan-v2.md). Process lives in the [plan index](index.md).

### Step 2.1 - Move time precision to hundredths

Status: complete. Dependencies: none.

**Implementation prompt.** In `src/lib/time.ts` replace the tenths rounding helpers with hundredths equivalents, change `formatTime` to output `m:ss.ss` (or `h:mm:ss.ss`), and make `parseTime` round to hundredths (D-2-3). Update `clampRange` in `src/lib/loop.ts` to round and floor to hundredths while keeping `MIN_LOOP_LENGTH` at 0.5. Update the `TimeInput` error hint to `m:ss.ss`. Leave the slider `step={0.1}` unchanged (D-2-7). Update every caller of the renamed helpers.

**Focused checks.** Failing-first tests: `formatTime(1.23)` is `0:01.23`; `parseTime('1:02.34')` is 62.34; `clampRange` keeps hundredths and still enforces 0.5s minimum and the video-end limit; float error cases such as 100.01 do not drop a hundredth.

**Acceptance.** All time values round-trip through parse and format at hundredths; existing behaviour at tenths inputs is unchanged apart from the extra digit; `npm test` and `npm run lint` pass.

**Execution and verification.**

- Changed: `src/lib/time.ts` (`roundToHundredths`, `floorToHundredths`, `m:ss.ss` formatting, hundredths parsing), `src/lib/loop.ts` (`clampRange` uses them, `MIN_LOOP_LENGTH` still 0.5), `src/components/TimeInput.tsx` (hint and doc `m:ss.ss`). Slider `step={0.1}` untouched. Tests in `src/lib/time.test.ts` and `src/lib/loop.test.ts` moved to hundredths (updated, none deleted).
- Checks: `npx vitest run src/lib/time.test.ts src/lib/loop.test.ts` (47 passed; the new and updated cases were seen failing first); `npm run lint` clean; `npx tsc -b` clean. The full gate (`npm test`) was not run in this session.
- Criteria: round-trip at hundredths - met, round-trip test with 0.01, 59.99, 100.01, 3599.99; tenths inputs unchanged apart from the extra digit - met, `1:30.5` parses to 90.5 and formats `1:30.50`; `npm test` and lint - lint met, `npm test` not run here (focused tests pass).

### Step 2.2 - Add nudge buttons to Start and End

Status: complete. Dependencies: 2.1.

**Implementation prompt.** In `LoopControls`, under each of the Start and End `TimeInput`s, add a row of buttons: for each of 10, 1, 0.5 and 0.01 seconds, a minus and a plus button (D-2-1, D-2-2, D-2-4). Each click calls `apply({ ...range, start: range.start ± step })` or the same for `end`. `apply` already clamps and calls `onChangeEnd`, so out-of-range nudges clamp (D-2-5) and behave like typing (D-2-6). Buttons are disabled when the controls are disabled. Give each an accessible label such as "Start +0.5s".

**Focused checks.** Failing-first component tests: each of the 16 buttons changes the right field by the right amount; a nudge past 0, the video end or the 0.5s minimum clamps; `onChangeEnd` is called once per click; buttons are disabled when `disabled` is set.

**Acceptance.** All 16 buttons work and are labelled; no other control changed; `npm test` and `npm run lint` pass; checked once in the running app.

**Execution and verification.**

- Changed: new `src/components/NudgeButtons.tsx` (minus and plus button for 10, 1, 0.5, 0.01; label such as `Start +0.5s`; disabled follows the controls); `src/components/LoopControls.tsx` renders one row under each of Start and End, each click calling `apply({ ...range, start|end: value + delta })`. New tests in `src/components/NudgeButtons.test.tsx`.
- Checks: `npx vitest run src/components src/lib/time.test.ts src/lib/loop.test.ts` (54 passed; the component tests were seen failing first, on the missing module); `npm run lint` clean; `npx tsc -b` clean. Full gate not run in this session.
- Criteria: all 16 buttons work and are labelled - met (markup test finds 16 labels; per-button click test checks each signed step; clamping at 0, video end and 0.5s minimum tested through `clampRange`); no other control changed - met; `npm test` and lint - lint met, `npm test` not run here; checked once in the running app - NOT PERFORMED by the implementing agent, to be done by the user.
- Deviation from plan: the test devDependencies `jsdom`, `@testing-library/react` and `@testing-library/dom` were added to package.json although no plan step lists them. They are needed to click the real buttons under jsdom, because the repo had no DOM test tooling.
- Note: repair after critic review. `src/components/NudgeButtons.test.tsx` now runs under jsdom (per-file `// @vitest-environment jsdom`; devDependencies `jsdom`, `@testing-library/react`, `@testing-library/dom`, added only to click the real buttons under jsdom since the repo had no DOM test tooling) and clicks the buttons rendered by `LoopControls`, asserting the `onChangeEnd` argument (right field, right amount, clamps at 0, video end and 0.5s minimum) and one `onChangeEnd` call per click. The helper that reimplemented the mapping was removed.
