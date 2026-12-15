# Reel Window

Choose which archive tapes to transfer in a limited session using playback compatibility, running times, changeovers and curator priorities.

As a sound archivist, you have a 90-minute transfer session. Two 40-minute tapes fit with a ten-minute format change. A third tape uses an unavailable deck. Use your inventory and curator rankings to compare the session with a longer booking.

## Choose a shorter transfer session

The budget table now shows every change in the best session from zero minutes through the extended booking. From 55 through 89 minutes Market and Ferry earn 11 points. At 90 minutes Wedding replaces Ferry for 15 points. All three fit at 105.

Each budget interval gives the original tape rows entering and leaving the next higher-priority session.

![Reel Window offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `budgets` in Results. Find the inclusive minute interval containing the usable booking. Check order and tapeRows for its transfers, then read the next improvement to see which tapes would enter or leave.

Use addNextRows and dropNextRows in budgets to verify substitutions when tape names are abbreviated or contain arrows.

Reserve time for preparation and checks separately. A very long tape list is abbreviated beside its complete input row numbers. Row numbers refer to the current input order and change if the tape inventory is reordered.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**A DAT deck becomes available** — Add DAT to the compatible formats. Market, Ferry and Studio earn 21 points in 77 minutes, and the extra 15 minutes no longer improve the score.

Choose **Compare examples** to load the second case and inspect `sessions`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Check whether each tape fits alone before extending the booking. A tape that fits can still lose its place when a different combination earns more points.

## Input reference

- **`tapes`** · Give each unique tape its format, positive whole minutes of transfer time and positive integer priority points assigned by a curator.
  
  Headers — `tape`, `format`, `minutes`, `priority`
- **`settings`** · One row lists compatible formats separated by pipes, positive whole minutes for the session, and nonnegative whole switchMin per format change and extraMin for the comparison.
  
  Headers — `formats`, `minutes`, `switchMin`, `extraMin`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `sessions` · 2 sample rows
- `decisions` · 4 sample rows
- `budgets` · 6 sample rows

First row of `budgets` from the included example

```json
{
  "fromMin": 0,
  "throughMin": 14,
  "booked": false,
  "priority": 0,
  "transferMin": 0,
  "changeMin": 0,
  "order": "",
  "nextImprovementMin": 15,
  "priorityGain": 3,
  "addNext": "Ferry",
  "dropNext": "",
  "tapeRows": "",
  "addNextRows": "4",
  "dropNextRows": ""
}
```

The transfer lead checks sessions for time spent playing and switching formats. The decisions table identifies incompatible tapes and changes between selections. Adjust a priority or transfer estimate and rerun before booking equipment.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv budgets
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace tapes=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `reel-window --demo`. Remove it with `npm uninstall --global reel-window`.

## Method and limits

Group compatible tapes by format. Within each group, calculate the best priority at each duration by considering each tape once. Combine these options across groups and charge a changeover for each additional active format. Prefer higher points, then less elapsed time. Run both budgets with up to 150 tapes, ten formats and 720 minutes including the extension.

Grouping assumes each format can be handled in one block. The curator supplies priorities and confirms equipment and material readiness separately.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
