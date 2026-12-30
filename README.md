# AlfBerht's Stuff — dependency map

An interactive map of the AlfBerht's Stuff plugins for Unreal Engine: Core, Save System, Travel System and Menu System.

The map describes version 1.0 of the plugins.

**Open the map:** [English](https://alfberht.github.io/AlfberhtsStuff/en/index.html) · [Russian](https://alfberht.github.io/AlfberhtsStuff/index.html)

**Read the documentation:** [English](https://alfberht.github.io/AlfberhtsStuff/docs/) · [Russian](https://alfberht.github.io/AlfberhtsStuff/docs/ru/)

## What you can do

- See which systems need each other, and which do more together.
- Open a system: what it can do, and what you place, add or change yourself. Double-click a box or press Open the system.
- Click a box to read what it is, what you decide in it and what another system adds, and to go to its place in the documentation.
- Search by name.

## Files

- `index.html`: the map in Russian.
- `en/index.html`: the map in English.
- `docs/`: the documentation in English, `docs/ru/` in Russian. Styles, scripts and fonts are in `docs/assets/`.

Each page is one file. The map data, the graph library and the fonts are all inside it. Nothing is loaded from other sites.

You can also open a page with a double-click. No server needed.

## Update the map

Replace `index.html` or `en/index.html` with a new version and commit. GitHub Pages rebuilds the site in a minute or two.

## Libraries and fonts inside the pages

- [Cytoscape.js](https://js.cytoscape.org) 3.30.2: MIT license, © The Cytoscape Consortium.
- [Inter](https://rsms.me/inter/): SIL Open Font License 1.1, © The Inter Project Authors.
- [Space Grotesk](https://github.com/floriankarsten/space-grotesk): SIL Open Font License 1.1, © The Space Grotesk Project Authors.
- List Star: one star for the lists, drawn for this documentation. © AlfBerht.

The full license texts of Inter and Space Grotesk are in `docs/assets/fonts/`: `OFL-Inter.txt` and `OFL-SpaceGrotesk.txt`.

## Copyright

© 2026 AlfBerht. All rights reserved.

The map, its texts and the AlfBerht's Stuff plugins belong to AlfBerht. The libraries and fonts above keep their own licenses.
