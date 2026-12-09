# MicrobeScope

**Farm microbes under the microscope.** A small offline web app that shows what 316 farm microbes and crop pathogens actually look like: the 83 beneficial bacteria and fungi in AMIS (*Bacillus*, *Trichoderma*, mycorrhizal fungi, rhizobia, *Streptomyces*, insect-killing fungi, yeasts and more), plus the crop pathogens and ferment spoilers that the AMIS and Soil Recovery apps warn about (*Phytophthora*, *Fusarium*, *Ganoderma*, *Ralstonia*, root-knot nematode, film yeast and more), and every pathogen in the Fieldwise tropical crop-health library: fungi, oomycetes, bacteria, nematodes, parasitic plants, phytoplasmas, viruses and viroids.

Live site (once GitHub Pages is on): https://stanleywoosweeleong.github.io/microbescope/

## What it does

- **Microscope**: pick a microbe from the slide tray and look through the eyepiece. The tray keeps **beneficial microbes** and **pathogens** (crop diseases and ferment spoilers) apart, with a switch at the top; search, or filter by kind and by farm job. The only places they meet are the "Against a pathogen" views and the Tank mix tab.
  - **Live** view for every organism: swimming bacteria, growing and streaming fungal threads, budding yeasts, zoospores, swimming nematodes, the living host cell of viruses and phytoplasmas, and time-lapse growth of the parasitic plants.
  - **Look at**: the cells, a petri dish, or the microbe at work: a root nodule, an infected insect, the inside of a root, nematode eggs.
  - **Stain**: Gram stain (purple and pink), Live wet mount (swimmers move), spore, flagella and capsule stains for bacteria; unstained and cotton blue for fungi; methylene blue live/dead for yeasts.
  - **Zoom** with a scale bar that stays true, and labels you can switch off.
  - Viruses, viroids and phytoplasmas are drawn as an **electron microscope** view, with the scale bar in nanometres.
  - Researched facts for each AMIS microbe, each with its sources: cell size and shape, jobs on the farm (labelled field trials, registered product, pot trials or lab only), growth ranges, how it is applied, crops, products and safety (risk group and advice).
  - **Against a pathogen**: for the biocontrol microbes, a dual-culture dish (Trichoderma growing over a pathogen, clear zones around antibiotic-making bacteria, a siderophore glowing under UV) and a close-up of the meeting point (coiling hyphae, swollen and bursting pathogen tips).
  - **Temperature** slider in the Live view: swimmers speed up toward their best temperature and stop when it is too cold or too hot (published growth ranges; the slider is hidden when the minimum, best and maximum are not all known).
  - **3D model** of each organism (bacteria with their flagella, spore stalks, mycorrhizal spores, nematodes, parasitic plants, protists, algae, virus particles): drag or use the arrow keys to turn it.
- **Tank mix**: pick two microbes and a farm input (copper, fungicides, chlorinated water, urea and more) to see a jar-test drop under the microscope, a dish test of the pair, and a verdict backed by published trials, extension guides and product compatibility charts (each with its source link), with steps to run the jar test yourself.
- **Size ruler**: every microbe on one log scale, next to clay, silt, sand, root hairs and human hair.
- **Quiz**: name the microbe from an unlabelled slide.
- Works offline and installs as an app (PWA).
- Light, dark or automatic theme: the button in the header (on phones, at the top of the microbe list and on the About page) cycles Auto → Light → Dark. Auto follows the phone setting; the choice is remembered on that device.
- **Share this app**: the share button (header on desktop, top of the microbe list and the About page on phones) opens a QR code that works offline, the app link, Share on WhatsApp, Copy link and, where the phone offers it, its own share menu. The footer and the share sheet link to more apps at woobrothers.my. Regenerate the QR code with `python3 tools/make_qr.py` (needs `pip install segno`) if the address changes.
- **Phone navigation**: a bottom tab bar (Microscope, Ruler, Tank mix, Quiz, About) is always visible. On the Microscope page a strip above it shows the current microbe with ‹ › buttons; tap the name to open the full list.

## Where it comes from

- The drawing style comes from the "Under the microscope" figure in the [Soil Recovery app](https://github.com/stanleywoosweeleong/soilimprovement) (`F_SCOPE`: AMF, PSB, *Bacillus*, *Rhizobium*, *Trichoderma*). Its five drawings were ported and the same style was extended to every microbe.
- Only the microbe names come from [AMIS](https://github.com/stanleywoosweeleong/AMIS) (`data/amis.js`). The facts were researched from published sources (`data/facts.js`, built by `tools/build_facts.js`). `docs/amis-audit.md` lists where the AMIS records disagree with those sources. All 83 microbes, including the 13 *Bacillus*/*Paenibacillus* records, are researched.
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
| `js/art4.js` | Dual-culture dishes, mycoparasite coiling, hyphal tips bursting |
| `js/attack.js` | Adds the "Against a pathogen" views to the biocontrol microbes |
| `js/live.js` | Live views for every organism that has no Live stain |
| `js/model3d.js` | 3D models and their canvas renderer |
| `js/app.js` | Slide tray, stage, labels and scale bar, size ruler, quiz, routing |
| `data/amis.js` | Microbe ids and names from AMIS |
| `data/facts.js` | Researched facts with sources for each AMIS microbe (built by `tools/build_facts.js`) |
| `data/compat.js` | Tank-mix evidence with sources (built by `tools/build_compat.js`); see `docs/compat-audit.md` for the AMIS entries it corrects |
| `data/fieldwise.js` | Disease facts extracted from the Fieldwise crop-health library |
| `sw.js`, `manifest.webmanifest`, `js/pwa.js`, `icons/` | Offline app |
| `tools/` | Scripts to rebuild data, icons and the service worker |

## Editing

No build step. After changing any file:

```bash
node tools/make_sw.js            # new service-worker version so installed copies update
```

To refresh the microbe names from AMIS and the Fieldwise pathogen facts:

```bash
node tools/extract_amis.js ../AMIS/index.html
node tools/extract_fieldwise.js ../agripathogenlibrary
```

To add or update researched facts (JSON arrays of fact records, one object per AMIS microbe). Entries already in `data/facts.js` are kept; a record with the same AMIS id replaces the old one:

```bash
node tools/build_facts.js research/new_records.json
```

To redraw icons: `python3 tools/make_icons.py` (needs Pillow).

Run locally: `python3 -m http.server` and open http://localhost:8000/.
