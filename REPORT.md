# Reel Window

Creative production · Product report · Version 0.2.0 · 15 December 2026

**Choose which archive tapes to transfer in a limited session using playback compatibility, running times, changeovers and curator priorities.**

## Who would open it

As a sound archivist, you have a 90-minute transfer session. Two 40-minute tapes fit with a ten-minute format change. A third tape uses an unavailable deck. Use your inventory and curator rankings to compare the session with a longer booking.

## Choose a shorter transfer session

A transfer room that opens late may no longer fit the selected tapes. Reel Window gives a booked and an extended session, yet it cannot tell the archivist how far the booking can shrink before dropping a tape, or whether part of a proposed extension earns anything.

The budget table now shows every change in the best session from zero minutes through the extended booking.

Select `budgets` in **Results**. Find the inclusive minute interval containing the usable booking. Check order and tapeRows for its transfers, then read the next improvement to see which tapes would enter or leave.

**Worked example** — From 55 through 89 minutes Market and Ferry earn 11 points. At 90 minutes Wedding replaces Ferry for 15 points. All three fit at 105.

## Research and comparison

* [Case Western Reserve audio digitization FAQ](https://researchguides.case.edu/audio-digitization/FAQs) — A sixty-minute tape takes sixty minutes to digitize in real time, and setup affects the work. Complete running times belong in the plan even when the booking changes.

* [Smithsonian audiovisual preservation readiness assessment](https://siarchives.si.edu/sites/default/files/pdfs/AVPRA_Final%20Report_v20190717.pdf#page=23) — The costing method separates preparation, digitization and quality control. The time available for playback can be smaller than staff time reserved for the project.

The Smithsonian assessment budgets several work phases. A curator can set aside that overhead and use the planner’s already computed combinations to select a complete transfer session for the remaining minutes.

## Design and verification for version 0.2

Show the best schedule for every interval of usable minutes through the extended booking. List the first and last budget where it wins, the tape order, changeover time, priority and the tapes exchanged at the next improvement.

Walk attainable elapsed times in ascending order after the existing format-group calculation. Keep only strict increases in priority, retaining the faster plan on ties. End each interval just before the next improvement and compare selection masks to explain substitutions. Include zero minutes and exclude incompatible formats. At most 721 budgets are considered.

**Check this case** — The sample earns 11 points with Market and Ferry from 55 through 89 minutes. At 90 it trades Ferry for Wedding and earns 15. Only at 105 can all three fit for 18. An incompatible DAT tape remains absent even during spare time. With no compatible tapes the entire interval stays empty.

The schedule assumes whole tapes, one block per format and a constant changeover. Actual preparation and quality-control time must be reserved separately.

**Implementation limits** — Reserve time for preparation and checks separately. A very long tape list is abbreviated beside its complete input row numbers.

## Follow-up review

Each budget interval gives the original tape rows entering and leaving the next higher-priority session.

Use addNextRows and dropNextRows in budgets to verify substitutions when tape names are abbreviated or contain arrows.

**Regression case** — With an arrow in Wedding’s label and a shortened Ferry label, the 55-minute plan still adds row 2 and drops row 4 at 90 minutes.

Row numbers refer to the current input order and change if the tape inventory is reordered.

## Alternate example · A DAT deck becomes available

Add DAT to the compatible formats. Market, Ferry and Studio earn 21 points in 77 minutes, and the extra 15 minutes no longer improve the score.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `sessions` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Check whether each tape fits alone before extending the booking. A tape that fits can still lose its place when a different combination earns more points.

## Why build a separate tool

Budget for switching formats and show which compatible items would enter the plan with more session time.

Try that task with [archivesspace/archivesspace](https://github.com/archivesspace/archivesspace) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`audiovisual preservation stars:>=1000`](https://github.com/search?type=repositories&q=audiovisual+preservation+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`audiovisual preservation in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=audiovisual+preservation+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`tapes`** — Give each unique tape its format, positive whole minutes of transfer time and positive integer priority points assigned by a curator.

* **`settings`** — One row lists compatible formats separated by pipes, positive whole minutes for the session, and nonnegative whole switchMin per format change and extraMin for the comparison.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Group compatible tapes by format. Within each group, calculate the best priority at each duration by considering each tape once. Combine these options across groups and charge a changeover for each additional active format. Prefer higher points, then less elapsed time. Run both budgets with up to 150 tapes, ten formats and 720 minutes including the extension.

## What to do with the result

The transfer lead checks sessions for time spent playing and switching formats. The decisions table identifies incompatible tapes and changes between selections. Adjust a priority or transfer estimate and rerun before booking equipment.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`tapes`** — `tape` (string), `format` (string), `minutes` (number), `priority` (number)

* **`settings`** — `formats` (string), `minutes` (number), `switchMin` (number), `extraMin` (number)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`sessions`** · 2 → 2 rows. `scenario`, `budget`, `transferMin`, `changeMin`, `elapsedMin`, `spareMin`, `priority`, `order`.

* **`decisions`** · 4 → 4 rows. `tape`, `format`, `minutes`, `priority`, `booked`, `extended`, `status`, `fitsBookedAlone`, `fitsExtendedAlone`.

* **`budgets`** · 6 → 5 rows. `fromMin`, `throughMin`, `booked`, `priority`, `transferMin`, `changeMin`, `order`, `nextImprovementMin`, `priorityGain`, `addNext`, `dropNext`, `tapeRows`, `addNextRows`, `dropNextRows`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

Grouping assumes each format can be handled in one block. The curator supplies priorities and confirms equipment and material readiness separately.

## Acceptance cases

One format incurs no switch. Two 40-minute tapes with a ten-minute change fit exactly in 90 minutes. Unsupported formats stay excluded after extending the session.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* A ten-minute change exactly fills the booking
* One format never pays setup cost
* Prefer the shorter of equal scores
* Too large a session must be split
* Displaced tapes and tapes longer than the whole session are distinct
* The last minute changes the booking and the full extension earns another transfer
* No compatible deck leaves a single interval from zero
* Every minute agrees with brute force including format changes and zero reserve
* Exchanges keep complete input row references for arrow labels and abbreviated names

## Pilot before broader release

Compare the plan with a completed session log. Record actual overruns and priority points transferred within the available time.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
