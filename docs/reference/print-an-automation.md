[Docs](../README.md) › [Reference](README.md) › Print an automation

# Print an automation

Put an automation on paper, or save it as a PDF: a flow chart with the path its last run took, every step in plain words, and its YAML. Use it for your own records, to show someone how your home works, or to think a complicated one through with a pen.

<img src="../screenshots/print-automation.webp" width="600" alt="The print page of an automation called Welcome home lights: a bar to pick what is on the page and which run to show, and a sheet with a flow chart in which the path of the run is a thick blue line and the other branches are dashed">

## Print it

1. Go to **Settings > Automations & scenes** and open an automation.
2. Press the printer button at the top, next to the three dots. It is on the automation's **Traces** page too.
3. Choose what to put on the page, and which run to show.
4. Press **Print or save as PDF**. In the window your browser opens, pick a printer, or **Save as PDF**.

You need to be an administrator, as for the automation editor itself. It works with any theme. The sheet is always dark on white, so a dark theme doesn't use up your ink.

## What is on the page

| Part | What it shows |
| --- | --- |
| **Flow chart** | The triggers, the conditions and the actions from top to bottom, with the branches of a choose, an if or a parallel step next to each other. When there are too many to fit side by side, the inner ones go one under the other |
| **Steps** | The same steps in order, as in the visual editor, with every setting. The number of a step, such as 2.1, is the same in the flow chart |
| **YAML** | The automation as text. You can paste it into **Edit in YAML** of another automation |

Your browser remembers which parts you turned off.

An automation made from a blueprint shows the blueprint's steps with your choices filled in. Its YAML is what Home Assistant stores: the blueprint's name and your choices.

## The path of a run

Home Assistant keeps the last few runs of each automation. The newest one is shown when you open the page. Pick an older one under **Path of a run**, or **No run** for a plain chart.

- **A thick blue line** is the way the run went. What it didn't reach is dashed, so it is also clear on a black and white printer.
- **Red** is a condition that wasn't met, or a step with an error. The error's text is in the steps.
- **A time**, such as +0.81 s, is how long after the start a step began.

From the **Traces** page, the page shows the run you were looking at, with the automation as it was at that moment.

## When something doesn't work

- **There is no printer button.** Refresh the page once after an update of Halcyon. An automation that is written in a file of your own without an `id` can't be opened in the editor, so it has no button either.
- **It says that the automation was changed after this run.** The steps of the run no longer match, so no path is drawn. Let it run again, or open that run under **Traces** and print it from there.
- **It says that there is no saved run.** The automation hasn't run yet, or its runs are gone. Home Assistant keeps five for each automation, unless you set [`stored_traces`](https://www.home-assistant.io/docs/automation/troubleshooting/).
- **You are in the Home Assistant app on a phone.** The app can't print. Open Home Assistant in the phone's browser.
- **The colours are missing on paper.** Turn on **Background graphics** (or **Print backgrounds**) in the browser's print window.

## Related

- [Languages](languages.md): the words on the page can be changed or translated, their keys start with `print.`
- [What Halcyon reads, stores and sends](privacy-and-data.md)
