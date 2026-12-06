# Using the editor

Detailed editor usage.

[Back to the README](../README.md)

## Usage (short)

| Action | How |
| --- | --- |
| Insert block | drag from the library |
| Move | drag; the block under the pointer snaps its ports onto the raster (hold `Alt` for the fine grid) |
| Insert next block | click an output (edit mode) or select a block and press `Shift+Enter`, type to search, Enter (or click) adds it right of the output, wired, and the search moves on to the new block; it also opens after dropping a block from the library; arrow keys pick, Esc closes |
| Wire | drag from output to input (or vice versa) |
| Move a wire segment | select the wire, drag the grip on the segment (double-click = automatic); a branched wire can be dragged past nearer targets, they branch off along the way |
| Properties | double click or Enter |
| Documentation of a block | properties → `?` in the header opens the block's manual page in a new browser tab (see [Block documentation](operations.md#block-documentation)); `ⓘ` shows the summary, inputs, outputs and parameters in the dialog |
| Label an area of the sheet | library → "Area", double click to set the title, drag the bottom-right corner to resize; dragging the area takes the blocks inside it along |
| Rename block id | properties → click the id below the title |
| Negate BOOL input | double click on the input |
| Pan | two-finger scroll on a touchpad, middle mouse button or Space + drag |
| Zoom | mouse wheel, pinch on a touchpad or Ctrl + scroll |
| Fit | `F` |
| Arrange | `A` or "Arrange" (click again for the next variant) |
| Untangle crossing inputs | `U` (also in the canvas and toolbar menu): swaps the wires on interchangeable inputs (+ × Ø MIN MAX & ≥1 =1, both inputs of = and HYP) of the selection or the sheet so that they cross less; blocks only move apart (whole raster steps, at most 3) when a swap needs room for its wires; the plan computes the same |
| Save | `Ctrl+S` |
| Old versions of a plan | right-click the plan → "Versions…" (or the clock button): *Show* (read-only, `Esc` closes) or *Restore* |
| Restore a deleted plan | navigator → "Deleted plans" → click it (it comes back disabled) |
| Online mode | **Online** button (live values); a second click on it goes back to edit mode |
| Backtest / Simulation | click the YAAC logo (top left) → **Backtest** or **Simulation** (on small screens in the ⋯ menu); *Edit* returns to edit mode |
| Force / manual (online) | click an output |
| Move blocks (online) | drag them (positions only); save as usual, the plan keeps running |
| Manual (editor) | properties → manual mode |
| Add / rename sheet | `+` in the tab bar / double click the tab |
| Switch a sheet off / on | right-click the tab (or the sheet in the navigator) → "Switch sheet off"; online too |
| Move selection to another sheet | tab bar → "Move selection to …" |
| Jump to reference target | click the label below the page reference or jump mark |
| Wire ↔ jump mark | right-click (long press) a wire → "Replace with jump mark"; a jump mark → "Wire jump mark again" |
| Save snippet | select blocks → snippet button in the toolbar |
| Insert snippet | library → "Snippets", drag or click |
| Save area as block type | area properties → "Save as block type…" |
| Edit block type | double-click it in the library, or instance properties → "Edit block type" |
| Look inside an instance (online) | double-click the instance; `Esc` or the bar at the top goes back |
| Insert template | library → "Templates", drag or click, then pick the entities of the red-marked blocks |

### Touch

| Action | How |
| --- | --- |
| Pan / zoom | drag the empty canvas with one finger (or anywhere with two), pinch; double tap zooms in |
| Fit | the fit button below the canvas: on a small screen it shows the plan readable from its top-left corner, tap again for the whole plan |
| Edit | the lock button in the toolbar (a touch-only device starts view-only; the choice is remembered); online it decides whether a drag on a block moves it or pans |
| Select / move | tap a block; drag it |
| Wire | drag from a port and let go near the other one (bigger snap radius), or tap a port and then the other one |
| Context menu | long press a block, port, wire or the empty canvas (properties, copy, duplicate, delete, negate, next block, paste, select all, select area, arrange, untangle inputs, fit); long press in the plans drawer for the plan menu, on a sheet tab for the sheet menu (show, rename, switch on/off, delete) |
| Insert block | open the library drawer and tap a block: it lands in the middle of the view |
| File and edit commands | ⋯ in the toolbar |

### Groups, plans, sheets, page references

The navigator on the left shows **group ▸ plan ▸ sheets**. The group is set in the plan settings (e.g. "Globale Regelungen", "Raumregelung"). A plan runs on its own; its sheets are just pages for structure.

**Switching a sheet off:** right-click (long press) a sheet tab or the sheet in the navigator → "Switch sheet off", or the checkboxes under "Sheets" in the plan settings. An off sheet behaves like a stopped plan, limited to that sheet: its blocks do not run at all (no computing, no timers, no Python runs) and nothing leaves it: no entity writes (`OUT_*`), no service calls or notifications (`OUT_DATA`), no network sends (`NET_*`), no messages. Its values are invalid wherever they cross sheets: blocks on other sheets wired to it see invalid inputs, and its page references (`REF_OUT_*`) count as not running, so `REF_IN` elsewhere is invalid. Exposed sensors and manual controls behave as for a stopped plan. The tab and the navigator entry show it struck through with an "off" badge, and a banner over the canvas offers to switch it on again. Switching a sheet on starts it like a plan start: retained states (timers, latches, Python `state`) continue where they were when it was switched off, and its outputs send under the start rules (only when they differ from the entity or the last sent data, manual mode). In edit mode the switch is an undoable change saved with the plan; online it is applied at once without a restart. Each switch is a new plan revision ("Sheet switched on/off" in the versions) and an event log entry. Simulation, backtest and replay use the sheets as saved.

Drag a plan onto another group to move it (or onto "new group" at the bottom). Right-click a plan for open, rename (also double-click), settings, versions, copy, export, enable/disable and delete; right-click a group for a new plan in it or to rename the group; right-click the empty area for a new plan or import. Renaming and moving do not restart a running plan.

**HA log:** when Home Assistant logged warnings or errors naming an entity of the open plan (e.g. a rejected setpoint), a warning sign appears at the top right of the canvas. Click it for the entries; clicking an entry selects the block using that entity.

**Jump marks** connect signals across sheets inside one plan and behave exactly like a wire: `JUMP_OUT` (a tag pointing right) takes a value under a name, every `JUMP_IN` (notched tag) of the same plan with that name delivers it. The engine turns them into wires when the plan loads: same computation, TEXT/DATA keep their value, the loop check sees them, simulation and backtest run them. One `JUMP_OUT` per name and plan; a missing or second source is a save error. Both ends share a colour taken from the name; hovering or selecting one highlights its counterparts, the label below jumps to them. Right-click (long press) a wire → "Replace with jump mark" puts a pair next to its ends; a jump mark → "Wire jump mark again" turns it back into wires (targets on the source's sheet). Moving blocks to another sheet offers to replace the wires it would cut by jump marks. Use jump marks inside a plan and page references between plans.

Page references connect signals across sheets and plans: `REF_OUT` (`---|>`) publishes a value under a name, every `REF_IN` (`|>---`) with the same name receives it. A name may have only one `REF_OUT`. If no source is running, the input is invalid. A BOOL reference delivers every change, so a short pulse arrives: a receiving plan in event mode computes it at once; a plan in cycle mode sees it at its next cycle for one cycle (pulse catching, also for `IN_BOOL`), then the current value, even when the pulse went back in between. No pulse stretching is needed for that; every change is seen, delayed by at most one more cycle. REAL references and inputs take the newest value at the cycle.

TEXT and DATA references (`REF_OUT_TEXT`/`REF_OUT_DATA` → `REF_IN_TEXT`/`REF_IN_DATA`) are message channels: any number of outputs in any plans may share a name, and each new message is delivered to the inputs. Use them to send notifications from all plans to one notification plan (one `OUT_DATA` per phone calling `notify.send_message`). Only changes are messages: the value at a plan start is not sent, a stopping sender sends nothing, and a restarted receiver waits for the next message. A sender sends the same message twice in a row once; different senders, or one receiver forwarding to another channel, deliver every message. `mode` decides what a receiver does with messages that arrive at the same time (several senders in one computation) or while it is still busy: `latest` (default) – only the newest counts, of several at once only the last arrives; `fifo` – every message in arrival order, each in a computation of its own; `pipeline` – like fifo, the next one only `gap_s` seconds after the previous one; `first` – the first message, the others within `gap_s` are dropped; `last_pending` – while busy (`gap_s`) only the newest waiting message is kept and delivered when free. At most `max_queue` messages wait (default 20); when full the oldest is dropped and the block shows an error until the queue is empty again. Every delivered message is an event: the blocks wired to `OUT` run again even when it equals the one before. Waiting messages are dropped when the plan stops or the sheet is switched off; nothing arrives while it is stopped or off. Under a `REF_IN` with several senders ("← 3 senders") or a `REF_OUT` with several targets, a click on the label opens a menu of all counterparts (plan / sheet / block) to jump to.
