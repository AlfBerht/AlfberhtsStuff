# AlfBerht's Stuff — dependency map

An interactive map of the AlfBerht's Stuff plugins for Unreal Engine: Core, Save System, Travel System, Menu System and Demo.

The map describes version 1.0 of the plugins.

**Open the map:** [English](https://alfberht.github.io/AlfberhtsStuff/en/index.html) · [Russian](https://alfberht.github.io/AlfberhtsStuff/index.html)

**Read the documentation:** [English](https://alfberht.github.io/AlfberhtsStuff/docs/) · [Russian](https://alfberht.github.io/AlfberhtsStuff/docs/ru/)

## What you can do

- See how the systems depend on each other. An arrow goes from the one that uses to the one that is used.
- Go inside: system → areas → classes and blueprints. Double-click a box or press Open.
- Click a box to read what it does, what it uses and what uses it.
- Search by name: a system, a class, a blueprint.

This is an overview of what the plugins do and how they are built. It is not code documentation: internal classes and functions are not shown.

## Files

- `index.html`: the map in Russian.
- `en/index.html`: the map in English.
- `docs/`: the documentation in English, `docs/ru/` in Russian. Styles, scripts and fonts are in `docs/assets/`.

Each page is one file. The map data, the graph libraries and the fonts are all inside it. Nothing is loaded from other sites.

You can also open a page with a double-click. No server needed.

## Update the map

Replace `index.html` or `en/index.html` with a new version and commit. GitHub Pages rebuilds the site in a minute or two.

## Libraries and fonts inside the pages

- [Cytoscape.js](https://js.cytoscape.org) 3.30.2: MIT license, © The Cytoscape Consortium.
- [ELK.js](https://github.com/kieler/elkjs) 0.9.3: [Eclipse Public License 2.0](https://www.eclipse.org/legal/epl-2.0/), © Kiel University and others. Source code: https://github.com/kieler/elkjs/tree/0.9.3
- [Inter](https://rsms.me/inter/): SIL Open Font License 1.1, © The Inter Project Authors.
- [Space Grotesk](https://github.com/floriankarsten/space-grotesk): SIL Open Font License 1.1, © The Space Grotesk Project Authors.

## Copyright

© 2026 AlfBerht. All rights reserved.

The map, its texts and the AlfBerht's Stuff plugins belong to AlfBerht. The libraries and fonts above keep their own licenses.
