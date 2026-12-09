# Listing MicrobeScope on woobrothers.my

Images made to APP-STANDARDS section 6 (portrait phone screenshots, 780 px wide WebP; logo 240×240 WebP).
MicrobeScope is in English only, so there is one set of screenshots; the site falls back to it for every language.

| File | What it shows |
|---|---|
| `microbescope-1.webp` | The microscope: *Bacillus subtilis* cells, Gram stain, with labels |
| `microbescope-2.webp` | *Trichoderma harzianum* against a pathogen: dual-culture dish overgrowing *Rhizoctonia* |
| `microbescope-3.webp` | Size ruler: every microbe as a bar, tap one to see its name and size |
| `microbescope-logo.webp` | App icon, 240×240 |

Copy them to the site's `img/` folder, add the entry to `apps.json`, then run `python3 tools/make-small-images.py`.

Draft entry details (check before publishing):

- id: `microbescope`
- name: MicrobeScope
- url: https://stanleywoosweeleong.github.io/microbescope/
- languages: English only
- Tagline:
  - en: See what farm microbes and crop pathogens look like under the microscope.
  - zh: 看清农场有益微生物和作物病原菌在显微镜下的样子。
  - ms: Lihat rupa mikrob ladang dan patogen tanaman di bawah mikroskop.
