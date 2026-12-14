# 63-astra-lab
Lumi lab · **Lumi’s Laboratory**

Six little worlds and a million simulated oceans about how the universe looks, sounds, changes and remembers. [Visit the laboratory](https://lumis-laboratory.amysterling.chatgpt.site/) or [meet Pip in The First Tomorrow](https://lumis-laboratory.amysterling.chatgpt.site/tomorrow/).

![The observatory above the clouds](dist/observatory.png)

## Start here

Run `python3 -m http.server 8000 --directory dist` and open [the laboratory](http://localhost:8000). All exhibits work with static hosting. Use one origin if you want the books and garden to share progress. The browser stores progress locally, and sound begins on request. No server account or API key is needed.

| Room | Something to try |
| --- | --- |
| [The First Tomorrow](dist/tomorrow/) | Replay any of a million evolving populations. Give Pip a different one-bit mind. [Proof](dist/tomorrow/analysis/THEORY.md) · [Data and reproduction](dist/tomorrow/README.md) |
| [The Museum of Borrowed Senses](dist/senses/) | Follow [a flash from a protein to the cortex](dist/senses/retina.html), predict responses across eight senses, turn [human reconstructions](dist/senses/#archive) in 3D, find the [bee’s flower](dist/senses/pond.html#0) or try the [echo chronometer](dist/senses/echo.html). |
| [The Infinite Story Garden](dist/garden/) | Give Fig a treasure, finish branching tales, or visit [the library inside a raincloud](dist/garden/), where a choice changes both the place and Fig’s later memory. |
| [The Electric Forest](dist/forest/) | Take a measured [tour of branching](dist/forest/#branches), tap a dendrite, [trace one path to the soma](dist/forest/#signal) or try [Web VR](dist/forest/xr.html) with a compatible headset on HTTPS. |
| [Earth, Elsewhere](dist/earth/) | Switch between AI-generated stills and animated illustrations in twelve guided views, from the Pacific to a dewdrop. |
| [Letters From the Universe](dist/letters/) | Read five illustrated letters. A finished story plants a flower. |
| [The Shape of a Memory](dist/memory/) | Pulse a star, reverse the flow and compare the result with a control. |
| [Lab journal](dist/journal/) | Visit the latest additions. |

**[Read the five books offline](dist/Letters-From-the-Universe.pdf)** · 55 pages with a linked contents page, illustrations, science notes and Amy’s dedication.

## How the pieces fit

- The entrance, journal and exhibits are in `dist/`. Each room has its own HTML and local scripts. No bundler is involved.
- The books in `dist/letters/books.js` and illustrations in `dist/letters/art.js` feed both editions. To rebuild the PDF run `python3 print/flightbook.py` with Node.js, Inkscape, ReportLab, PyMuPDF and pypdf installed.
- Finished books use the local key `lumi.letters.v1`. The garden imports each slug once as a family flower. Individual story choices and dragon visits live in `lumi.garden.v1`.
- With a current Node.js, run `node check.cjs` from this directory. It checks scripts and local links, renders the books’ SVG sources and exercises all six paths with paired model controls. It also checks sensory pathways, retinal and skin geometry, and dendritic and axonal signal direction on each specimen.
- In the memory room, lab notes include the equations, assumptions, sources and a CSV download. The display is an abstract dynamical system. It makes no physical prediction about spacetime or consciousness.

## Sources and credits

The Electric Forest adapts three reconstructions from the **Allen Institute for Brain Science (2015), [Allen Cell Types Database](https://celltypes.brain-map.org/)**, specimens 485574832, 486111903 and 479704527. See the [source and methods panel](dist/forest/index.html) and [Allen Institute terms](https://alleninstitute.org/legal/terms-of-use) for citation and noncommercial use. The arrangements, pulses and music are artistic interpretations. The branches are measured reconstructions. No connectivity between these cells is implied.

The human gallery pairs enlarged teaching models and schematic pathways with separate measured specimens. See [human retina](dist/senses/specimen-credits.html) and [human skin](dist/senses/skin-credits.html) for the investigators, specimen records, transformations and attribution for NeuroMorpho.Org data (CC BY 4.0). The [CIE scotopic efficiency curve](https://doi.org/10.25039/CIE.DS.gr6w4b5g) is redistributed as [scotopic.js](dist/senses/scotopic.js) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The gallery’s notes link the scientific sources for each sense.

The protein viewer draws a subset of chain A from [PDB 1U19](https://doi.org/10.2210/pdb1U19/pdb), dark-state bovine rhodopsin from [Okada and colleagues](https://doi.org/10.1016/j.jmb.2004.07.044). See the [coordinate extraction notes](dist/senses/rhodopsin.js) and [Molecular Nodes recipe](dist/senses/retina.html#nodes). The moving light marks a bond. It does not model molecular dynamics.

The animal exhibits and picture books have their own source notes. The Electric Forest [cover](dist/forest/cover.webp) comes from the forest renderer. OpenAI image generation supplied the other entrance illustrations, the macro garden layers in `dist/senses/` (bee, bloom and garden WebPs) and wildlife stills in `dist/earth/` (pacific, flukes, forest, ice and dew WebPs). The ultraviolet markings are an invented puzzle. The exhibits use original code-driven illustrations, 3D projection and synthesized sound. Fraunces and DM Sans are bundled with their SIL Open Font Licenses in [fonts](dist/fonts/).
