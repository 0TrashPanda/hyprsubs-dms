# hyprsubs DMS widget

A DankMaterialShell bar widget for [hyprsubs](https://github.com/0TrashPanda/hyprsubs) that shows its groups and their subs. It takes the place of the built-in `workspaceSwitcher`, which draws one shape per workspace (so every sub shows up as its own shape).

> Status: v1 implemented. Target: DMS **1.6.2**. Needs a hyprsubs build that sends the `hyprsubs>>` change event.

## Install

Needs [hyprsubs](https://github.com/0TrashPanda/hyprsubs) installed and loaded (a build that sends the `hyprsubs>>` event), and DankMaterialShell **1.6.2** or newer.

The widget is plain QML, so nothing gets built. Clone it somewhere stable and link the `hyprsubs/` directory into DMS's plugin folder:

```bash
git clone https://github.com/0TrashPanda/hyprsubs-dms ~/.local/src/hyprsubs-dms
ln -s ~/.local/src/hyprsubs-dms/hyprsubs ~/.config/DankMaterialShell/plugins/hyprsubs

dms ipc call plugin-scan scan          # or restart DMS
dms ipc call plugins enable hyprsubs   # or DMS settings -> Plugins
```

Then in DMS settings → Bar, remove **Workspace Switcher** and add **hyprsubs** in its place (left section).

To update:

```bash
git -C ~/.local/src/hyprsubs-dms pull
dms ipc call plugins reload hyprsubs
```

This is the `two-screens` branch: add `-b two-screens` to the `git clone` above to get it. See [Multiple screens](#multiple-screens) for the setup it expects.

To uninstall, disable the plugin, delete the symlink and put the workspace switcher back.

---

## Multiple screens

Each screen's bar and overview show only the groups on that screen. This branch assumes every screen has its own range of ten group numbers, of which it uses nine:

| Screen | Groups | Shown as |
|---|---|---|
| first | 1-9 | 1-9 |
| second | 11-19 | 1-9 |
| third | 21-29 | 1-9 |

The ranges come from your Hyprland config: a workspace rule with a `monitor` for each workspace, and binds that add the screen's offset. If you use groups 10 and up on a single screen, use the `main` branch: here group 12 is shown as 2.

**Workspace names must be unique.** Don't give workspaces on different screens the same `default_name` (such as `1` for both 1 and 11). Quickshell looks workspaces up by name when they are created, so a duplicate overwrites the other screen's workspace and the bars show the wrong groups. Leave `default_name` out: the widget gets its numbers from the workspace IDs.

## Look

One pill per group, in group order. Inside each pill, the group's number and one dot per existing sub. The dots are left out when the group only has sub 1. Turn off **Show desktop numbers** in the widget's settings to leave the numbers out; every sub is then a dot, also a lone sub 1.

```
( 1 )  ( 2 ● ○ ○ )  ( 3 ○ ○ )  ( 4 )      ▦
                                          row mode on
```

- **Dots** are in sub order, left to right (sub 1 first), whatever `subs_above` is set to.
- **Current position:** the current sub's dot is filled, and the pill of the current group uses the active colour. Every other dot is hollow.
- **Gaps** (2.1 and 2.3 exist, 2.2 doesn't) are not drawn: the pill just has two dots.
- **Colours and sizes** come from the DMS theme (`Theme.*`), so the widget follows matugen colours and the bar's size and scaling like the built-in switcher.
- **Pill width** grows with the number of dots. Changes (a sub appears, you switch sub) animate with the theme's standard duration.

## Which groups are shown

- Groups that have at least one window, plus the group the screen is showing (even if it's empty).
- This is the same set that the horizontal swipe moves between, so the bar matches what a swipe will do.
- Inside a shown group, **every existing sub** is drawn, empty ones included. That means the current empty sub, plus any sub kept alive by a persistent workspace rule.
- Only the groups on the bar's own screen, see [Multiple screens](#multiple-screens).

## Row mode indicator

- A small icon after the last pill, shown only while the row-mode toggle is on.
- Clicking it runs `hyprsubs:rowmode off` (`hl.plugin.hyprsubs.rowmode("off")` with a Lua config).
- Nothing is shown while row mode is off, so there is nothing to click to turn it on. Use the bind or dispatcher for that.

## Mouse

- **Click a pill:** the same as `SUPER + N`. That means the group's last-used sub, or cycling to the next sub when you're already in that group.
- **Ctrl + click a pill:** creates a new empty sub in that group and goes there, the same as `SUPER + CTRL + N`.
- Both run `hyprsubs:click N` (or `hl.plugin.hyprsubs.click(N)` with a Lua config); the plugin checks whether Ctrl is held, because the bar can't see it without keyboard focus. This needs a hyprsubs build with the `click` action. With an older one, a Lua config falls back to a plain click; with a hyprlang config clicks do nothing.
- No scroll handling. There's no per-dot click either: clicking anywhere on the pill counts as clicking the group.

## Data

The state comes from the hyprsubs plugin, in the `hyprctl hyprsubs -j` shape. Each group's `windows` count tells occupied groups from empty ones:

```json
{ "group": 2, "subs": [1, 2, 3], "total": 3, "last_used": 1, "windows": 4 }
```

- **On load** (and on `configreloaded`), the widget runs `hyprctl hyprsubs -j` once.
- **After that,** the plugin pushes every change as a Hyprland IPC event carrying the same JSON on one line: `hyprsubs>>{...}`. The widget listens with Quickshell's `Hyprland.rawEvent` and doesn't poll or spawn processes. The plugin sends the event after workspace, window and monitor-focus changes and after a row-mode toggle, batched and deduplicated.

If the first query fails (hyprsubs not loaded), the widget stays hidden instead of showing stale or empty state.

## Packaging

- The DMS plugin is the `hyprsubs/` directory (`plugin.json` + the QML files and `Screens.js`), following the DMS plugin layout (`PLUGINS/README.md` in the DMS tree). See [Install](#install).
- No settings UI in v1.

## Not in v1

- Scroll to cycle groups or subs.
- Clicking a dot to jump to that sub.
- App icons per group or sub.
- Hover tooltip with the grid.
- Vertical bar layout (left / right bar positions). Your bar is at the top; a vertical bar would stack pills vertically, with the dots inside running top to bottom.
