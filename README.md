# MicrobeScope

**Farm microbes under the microscope.** A small offline web app that shows what 313 farm microbes and crop pathogens actually look like: the 83 beneficial bacteria and fungi in AMIS (*Bacillus*, *Trichoderma*, mycorrhizal fungi, rhizobia, *Streptomyces*, insect-killing fungi, yeasts and more), plus the crop pathogens and ferment spoilers that the AMIS and Soil Recovery apps warn about (*Phytophthora*, *Fusarium*, *Ganoderma*, *Ralstonia*, root-knot nematode, film yeast and more), and every pathogen in the Fieldwise tropical crop-health library: fungi, oomycetes, bacteria, nematodes, parasitic plants, phytoplasmas, viruses and viroids.

Live site (once GitHub Pages is on): https://stanleywoosweeleong.github.io/microbescope/

## What it does

- **Microscope**: pick a microbe from the slide tray (search, or filter by kind and by farm job) and look through the eyepiece.
  - **Look at**: the cells, a petri dish, or the microbe at work: a root nodule, an infected insect, the inside of a root, nematode eggs.
  - **Stain**: Gram stain (purple and pink), Live wet mount (swimmers move), spore, flagella and capsule stains for bacteria; unstained and cotton blue for fungi; methylene blue live/dead for yeasts.
  - **Zoom** with a scale bar that stays true, and labels you can switch off.
  - Viruses, viroids and phytoplasmas are drawn as an **electron microscope** view, with the scale bar in nanometres.
  - Facts from AMIS for each microbe: jobs on the farm, temperature and pH ranges, how it is applied, crops, strains and safety warnings.
- **Size ruler**: every microbe on one log scale, next to clay, silt, sand, root hairs and human hair.
- **Quiz**: name the microbe from an unlabelled slide.
- Works offline and installs as an app (PWA).

## Where it comes from

- The drawing style comes from the "Under the microscope" figure in the [Soil Recovery app](https://github.com/stanleywoosweeleong/soilimprovement) (`F_SCOPE`: AMF, PSB, *Bacillus*, *Rhizobium*, *Trichoderma*). Its five drawings were ported and the same style was extended to every microbe.
- The microbe list and farm facts come from [AMIS](https://github.com/stanleywoosweeleong/AMIS) (`data/amis.js`).
- The crop diseases come from the Fieldwise crop-health library (`data/fieldwise.js`, built with `tools/extract_fieldwise.js`): crops, what you see on the plant, how it spreads, prevention.
- Shapes, sizes and stain reactions follow standard descriptions (Bergey's Manual, species descriptions). Drawings are simplified for teaching and are not a way to identify a microbe.

## Files

| Path | What it is |
|---|---|
| `index.html` | Page shell |
| `css/app.css` | Layout, and the stain colours (one drawing, many stains) |
| `js/art.js` | Drawing engine: bacteria fields, fungi, AMF, plates, nodules, insects |
| `js/specimens.js` | Per-microbe views, captions, sizes, renamed species, extra warnings |
| `js/art2.js` | Drawings for crop pathogens, ferment spoilers and extra mycorrhizal fungi |
| `js/extras.js` | Organisms mentioned in AMIS and Soil Recovery that are not in the AMIS list, with disease facts |
| `js/art3.js` | Type-based drawings for the Fieldwise pathogens: spore shapes, mildews, rusts, smuts, pycnidia, nematodes, electron-microscope virus views |
| `js/pathogens.js` | One entry per Fieldwise pathogen: which drawing, captions, sizes, merges with existing entries |
| `js/app.js` | Slide tray, stage, labels and scale bar, size ruler, quiz, routing |
| `data/amis.js` | Facts extracted from AMIS |
| `data/fieldwise.js` | Disease facts extracted from the Fieldwise crop-health library |
| `sw.js`, `manifest.webmanifest`, `js/pwa.js`, `icons/` | Offline app |
| `tools/` | Scripts to rebuild data, icons and the service worker |

## Editing

No build step. After changing any file:

```bash
node tools/make_sw.js            # new service-worker version so installed copies update
```

To refresh the facts after AMIS or Fieldwise changes:

```bash
node tools/extract_amis.js ../AMIS/index.html
node tools/extract_fieldwise.js ../agripathogenlibrary
```

To redraw icons: `python3 tools/make_icons.py` (needs Pillow).

Run locally: `python3 -m http.server` and open http://localhost:8000/.
