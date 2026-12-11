> Part of [plan 2](plan-v2.md). Process lives in the [plan index](index.md).

### Step 2.1 - Move time precision to hundredths

Status: pending. Dependencies: none.

**Implementation prompt.** In `src/lib/time.ts` replace the tenths rounding helpers with hundredths equivalents, change `formatTime` to output `m:ss.ss` (or `h:mm:ss.ss`), and make `parseTime` round to hundredths (D-2-3). Update `clampRange` in `src/lib/loop.ts` to round and floor to hundredths while keeping `MIN_LOOP_LENGTH` at 0.5. Update the `TimeInput` error hint to `m:ss.ss`. Leave the slider `step={0.1}` unchanged (D-2-7). Update every caller of the renamed helpers.

**Focused checks.** Failing-first tests: `formatTime(1.23)` is `0:01.23`; `parseTime('1:02.34')` is 62.34; `clampRange` keeps hundredths and still enforces 0.5s minimum and the video-end limit; float error cases such as 100.01 do not drop a hundredth.

**Acceptance.** All time values round-trip through parse and format at hundredths; existing behaviour at tenths inputs is unchanged apart from the extra digit; `npm test` and `npm run lint` pass.

### Step 2.2 - Add nudge buttons to Start and End

Status: pending. Dependencies: 2.1.

**Implementation prompt.** In `LoopControls`, under each of the Start and End `TimeInput`s, add a row of buttons: for each of 10, 1, 0.5 and 0.01 seconds, a minus and a plus button (D-2-1, D-2-2, D-2-4). Each click calls `apply({ ...range, start: range.start ± step })` or the same for `end`. `apply` already clamps and calls `onChangeEnd`, so out-of-range nudges clamp (D-2-5) and behave like typing (D-2-6). Buttons are disabled when the controls are disabled. Give each an accessible label such as "Start +0.5s".

**Focused checks.** Failing-first component tests: each of the 16 buttons changes the right field by the right amount; a nudge past 0, the video end or the 0.5s minimum clamps; `onChangeEnd` is called once per click; buttons are disabled when `disabled` is set.

**Acceptance.** All 16 buttons work and are labelled; no other control changed; `npm test` and `npm run lint` pass; checked once in the running app.
