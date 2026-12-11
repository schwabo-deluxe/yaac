# Central controls

One block that commands the blinds or the heating of many rooms and plans: all blinds up, wind protection, a party mode for the whole house, a global heating offset. No wires and no changes to the room plans.

[Back to the README](../README.md)

## What they are

| Block | Library name | Controls | Linked blocks |
| --- | --- | --- | --- |
| `CENTRAL_SHADE` | Central blinds | blinds of many rooms | `BLINDS` blocks |
| `CENTRAL_HEAT` | Central heating | heating of many rooms | `SETPOINT_MODE` (offset, forced mode) and `HAND_OVERRIDE` (end manual pauses) |

Both sit in the library section *Inputs/Outputs*. A central block belongs to one plan (usually a plan of its own in a group such as "House control"), but its **targets** can be blocks in any plan. The targets are not changed and need no extra input: they follow the central block over YAAC's internal central bus. A linked block shows a small **central symbol**; hover for the active central states, click to jump to the central block.

The manual page of each block (properties → `?`) has the full reference, see [Block documentation](operations.md#block-documentation).

## The target table

Open the properties of a central block. The section **Targets** is a table of every block of every plan that can follow this kind of central block:

![Target table of a central blinds block](central-targets.png)

- Columns: name, room, plan, sheet, type, the functions the target supports, its run state (running, plan or sheet off, faulty) and the other central blocks that already address it ("Also in").
- Filter by text, by function, "Not linked yet" or "Running plans only"; the buttons *All*, *None*, *Invert*, *Reload* act on the filtered rows. The chips below the buttons show how many of the selected targets support each function (e.g. "Frost protection 3/4"), so you see at once which blind ignores frost.
- The **jump button** at the end of a row opens the target's plan and sheet with the block selected (it asks first when target changes are not applied yet).
- A target that was removed from its plan stays in the list as *missing* (and a repair issue tells you) until you remove the link.
- *Apply* saves only the plan of the central block (one revision). The plans of the targets are not touched. A copy of a target block is not linked.
- The room name in the table is the `room` parameter of the target, else its title, else the title of the area it sits in, else the plan name.

## Commands and states

- **Commands** are rising edges and run once in every running target. A target that is off (plan or sheet off) misses the command; it is never made up later, so a blind does not move hours afterwards. An edge that is already there at the plan start is no command.
- **States** are levels. The bus keeps them: a target that starts later (restart, save, switched-on sheet) gets them at once. With several central blocks on one target they are combined.

### `CENTRAL_SHADE`

| Input | Kind | Effect on all linked `BLINDS` |
| --- | --- | --- |
| `UP`, `DOWN`, `POS` | command | all up / down / to a position (kept like a manual position) |
| `AUTO` | command | back to automatic |
| `SHADE_NOW` | command | shade now |
| `LOCK` | state | the blinds do not move at all, ends after `lock_max_h` (default 4 h) |
| `WIND`, `FROST`, `RAIN` | state | protection: up, not below the frost position, awnings in (held `protect_hold_min` after the input ends) |
| `SHADE_OFF` | state | sun protection off |

Priority at the target, highest first: lock, protection, command, manual position, sun protection off, automation. See the section *Central control* of the [`BLINDS`](templates.md#blinds-block-all-blinds-of-a-room-in-one-block) manual page.

### `CENTRAL_HEAT`

| Input | Kind | Effect on the linked rooms |
| --- | --- | --- |
| `OFS` (K) | state | added to the comfort and eco setpoint of every room (weighted by its `ofs_gain`, limited to its `max_ofs_k`) |
| `FORCE` (`comfort`, `eco`, `protect`) and `FORCE_H` | state | the rooms take this mode instead of the house mode; ends after `FORCE_H` hours (0 = until taken back); a local mode of a room still wins |
| `RESET` | command | ends the manual pauses of all linked `HAND_OVERRIDE` blocks |

Several central heating blocks on one room: the offsets add up, the strongest mode wins (protect over eco over comfort), the last `RESET` wins.

## Feedback

The outputs count what the targets report: `N` linked, `N_ON` running, `N_HAND` manual, plus `N_UP` / `N_DOWN` / `N_PROTECT` / `N_LOCK` for blinds and `N_ECO` / `N_PROTECT` / `SP_MIN` / `SP_MAX` for heating, `FAULT` when a target is missing or faulty. `WHY` summarises it in words (e.g. "3 of 5 down, 1 manual (Kitchen), 1 offline (Bath)"), `STATUS` has the counters and one entry per target.

## Home Assistant entities

With `expose` (default on) a central block offers its functions as entities, so a dashboard button or a voice assistant can use them without wires:

- `CENTRAL_SHADE`: switches for lock, wind, frost, rain and sun protection off, buttons for all up, all down, automatic and shade now, a number for the position.
- `CENTRAL_HEAT`: number `number.<name>_heating_offset` (-3 to +3 K), select `select.<name>_heating_mode` (none, comfort, eco, protect), button `button.<name>_end_manual_pauses`.

Entities and inputs combine (switches are OR-ed, offsets add up, the strongest mode counts). The switch, number and select states survive a restart.

## When the central plan does not run

If the plan of a central block stops, is disabled or fails, its states end at once and the rooms follow their own automation. Wind, frost and rain protection of `CENTRAL_SHADE` is held 5 more minutes. A repair issue shows when an enabled central plan does not run. Saving the plan is no stop.

## Typical setup

1. Create a plan "Central controls" in a group of its own. It stays small: a few inputs and the central blocks.
2. Insert **Central blinds**. Wire `WIND` from the wind alarm (`IN_BOOL`), `LOCK` from a "cleaning" switch, `UP` / `DOWN` from your wall switches or leave the inputs open and use the Home Assistant buttons.
3. Open the properties, tick the blinds of all rooms in the target table, check the function chips, *Apply*, **Save**.
4. Insert **Central heating**, wire `OFS` (e.g. a global correction over the outdoor temperature), link the rooms' `SETPOINT_MODE` blocks and, for the "end all manual pauses" button, their `HAND_OVERRIDE` blocks.
5. Enable the plan. The linked blocks in the room plans show the central symbol.

The same central bus also carries the house mode (`HOUSE_MODE` targets) and the lamp claims of `LIGHT_SCENE_MGR` and `LAMP`; see their manual pages.
