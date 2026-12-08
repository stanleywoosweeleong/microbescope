# Tank-mix data audit (December 2026)

MicrobeScope's **Tank mix** tab used to take its verdicts from the AMIS microbe database
(the 28-pair synergy table, each microbe's "avoid with" list and its pesticide rating) plus a few
rules of thumb written for this app. Every one of those claims was checked against published trials,
extension guides and product labels/compatibility charts. The app now uses only that evidence
(`data/compat.js`, 199 entries, each with its source links), and says **"no published test found, do
the jar test"** where nothing usable exists.

The headline corrections were re-checked directly against the original documents. These were the RootShield,
BotaniGard and CEASE compatibility charts, and the DiPel DF, Double Nickel 55, BlightBan A506 and MeloCon WG labels.

Ratings used: **good** (works better together), **ok** (compatible, no proven extra benefit),
**care** (mixed results or strain/rate dependent: test first or apply apart), **bad** (keep apart),
**unknown** (searched, nothing usable).

## 1. AMIS microbe-pair table

AMIS rated 28 pairs. Three are microbe + farm input; they are covered in section 2. Of the 25 that are microbe + microbe:

- 3 are confirmed.
- 11 are wrong or partly wrong.
- 6 are overstated: the pair is compatible, but there is no proof of the claimed synergy.
- 5 have no published test.
- The yield and dose figures AMIS quoted were not found in any source. These are "60–80 % better", "3–5× more nodules", "40–60 kg N/acre", "70–90 % vs 40–55 %" and "use half rates".

| AMIS pair | AMIS said | Evidence says | Source |
|---|---|---|---|
| Trichoderma harzianum + Bacillus subtilis | strong synergy | Use with care / apply apart (**wrong**) | [BioWorks RootShield (Trichoderma harzianum T-22 / T. virens G-41) Prod](https://cdn.shopify.com/s/files/1/0559/1256/2893/files/RootShield-Compatibility.pdf) |
| Trichoderma harzianum + Bacillus velezensis | strong synergy | Use with care / apply apart (**wrong**) | [BioWorks RootShield (Trichoderma harzianum T-22 / T. virens G-41) Prod](https://cdn.shopify.com/s/files/1/0559/1256/2893/files/RootShield-Compatibility.pdf) |
| Glomus intraradices (AMF) + Bacillus megaterium | strong synergy | Use with care / apply apart (**wrong**) | [In situ stable isotope probing of phosphate-solubilizing bacteria in t](https://pmc.ncbi.nlm.nih.gov/articles/PMC4783358) |
| Glomus intraradices (AMF) + Streptomyces lydicus | strong synergy | No published test found (**not confirmed**) | – |
| Azotobacter chroococcum + Bacillus megaterium | strong synergy | Compatible, no proven extra benefit (**overstated**) | [Effectiveness of Azotobacter chroococcum and Bacillus megatherium in c](https://agris.fao.org/search/en/records/64723a9853aa8c896302e8e9) |
| Azospirillum brasilense + Rhizobium leguminosarum | strong synergy | Good partners (agrees) | [Meta-analysis of A. brasilense + Bradyrhizobium co-inoculation in Braz](https://repositorio.unesp.br/handle/11449/205824) |
| Bacillus subtilis + Pseudomonas fluorescens | strong synergy | Use with care / apply apart (**wrong**) | [Lyng et al. 2024, Taxonomy of Pseudomonas spp. determines interactions](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11494997/) |
| Pochonia chlamydosporia + Purpureocillium lilacinum | strong synergy | Compatible, no proven extra benefit (**overstated**) | [Silva et al. 2017, Evaluation of Pochonia chlamydosporia and Purpureoc](https://pmc.ncbi.nlm.nih.gov/articles/PMC5411256/) |
| Beauveria bassiana + Metarhizium anisopliae | strong synergy | Compatible, no proven extra benefit (**overstated**) | [Within-host competition between two entomopathogenic fungi and a granu](https://pmc.ncbi.nlm.nih.gov/articles/PMC6023289/) |
| Rhodopseudomonas palustris + Lactobacillus plantarum | strong synergy | Compatible, no proven extra benefit (**overstated**) | [Mayer et al. 2010, How effective are 'Effective microorganisms (EM)'? ](https://orgprints.org/17863/) |
| Trichoderma asperellum + Bacillus amyloliquefaciens | strong synergy | Use with care / apply apart (**wrong**) | [Karuppiah et al. 2019, Simultaneous and sequential co-fermentations of](https://pmc.ncbi.nlm.nih.gov/articles/PMC6819339/) |
| Aspergillus niger + Bacillus megaterium | strong synergy | No published test found (**not confirmed**) | – |
| Anabaena / Nostoc (Cyanobacteria) + Azospirillum brasilense | strong synergy | No published test found (**not confirmed**) | – |
| Trichoderma harzianum + Glomus intraradices (AMF) | moderate synergy | Use with care / apply apart (**partly wrong**: AMF also suppresses Trichoderma; the "half-rate Trichoderma" rule has no source) | [Green et al. 1999, Suppression of Trichoderma harzianum by mycelium of](https://pmc.ncbi.nlm.nih.gov/articles/PMC91202/) |
| Bacillus pumilus + Azotobacter chroococcum | moderate synergy | No published test found (**not confirmed**) | – |
| Bacillus subtilis + Beauveria bassiana | moderate synergy | Use with care / apply apart (**wrong**) | [Sicuia et al. 2014, Pests and diseases management using compatible bio](https://biotechnologyjournal.usamv.ro/pdf/2014/Art11.pdf) |
| Piriformospora indica + Azospirillum brasilense | moderate synergy | Compatible, no proven extra benefit (**overstated**) | [Wheat response to Piriformospora indica and Azospirillum under salinit](https://ppt.basu.ac.ir/article_1154.html?lang=en) |
| Streptomyces griseus + Trichoderma harzianum | moderate synergy | Compatible, no proven extra benefit (**overstated**) | [BioWorks RootShield (Trichoderma harzianum T-22 / T. virens G-41) Prod](https://cdn.shopify.com/s/files/1/0559/1256/2893/files/RootShield-Compatibility.pdf) |
| Saccharomyces cerevisiae + Lactobacillus plantarum | moderate synergy | Use with care (**partly wrong**: yeast feeds the bacteria, but some L. plantarum strains cut yeast growth by ~80%) | [Yeast metabolites enable survival of lactic acid bacteria (2017)](https://pmc.ncbi.nlm.nih.gov/articles/PMC5660601) |
| Rhizobium leguminosarum + Bacillus subtilis | neutral | Good partners (**wrong**) | [Coinoculation of rhizobia and bacilli in grain legumes: meta-analysis ](https://pmc.ncbi.nlm.nih.gov/articles/PMC9679103) |
| Azotobacter chroococcum + Glomus intraradices (AMF) | neutral | Good partners (**wrong**) | [Azotobacter, Bacillus and Glomus co-inoculation of wheat (Turk J Agric](https://journals.tubitak.gov.tr/agriculture/vol31/iss6/1) |
| Bacillus thuringiensis + Beauveria bassiana | neutral | Compatible, no proven extra benefit (agrees) | [BioWorks BotaniGard (Beauveria bassiana GHA) Product Compatibility cha](https://www.domyown.com/msds/botanigard_22wp_compatibility_chart.pdf) |
| Pseudomonas fluorescens + Azospirillum brasilense | neutral | Compatible, no proven extra benefit (agrees) | [Bacterial consortium of A. brasilense and P. fluorescens on corn (Cien](https://www.scielo.br/j/cr/a/MxB7f5yqnP53rwQnxNZdvfr/?lang=en) |
| Pseudomonas fluorescens + Streptomyces griseus | avoid | Compatible, no proven extra benefit (**wrong**) | [Effect of streptomycin and S. griseus on Tn5-tagged P. fluorescens in ](https://link.springer.com/article/10.1007/BF00011368) |
| Beauveria bassiana + Lecanicillium lecanii | neutral | No published test found (**not confirmed**) | – |

Main points:

- **Trichoderma + Bacillus (subtilis, velezensis, amyloliquefaciens)**: AMIS said "strong, mix and drench together, no compatibility issues".
  - The RootShield (Trichoderma T-22) chart lists Serenade/CEASE/Rhapsody (B. subtilis QST 713), Triathlon BA/Double Nickel (D747) and Stargus (F727) as **not tank-compatible: apply 1 day apart**.
  - In dishes, B. subtilis inhibited Trichoderma by about 54–68 %.
  - Mixed at the same moment, Bacillus took over and Trichoderma barely grew. Applied one after the other, they worked well.
- **Bacillus subtilis + Pseudomonas fluorescens**: AMIS said "strong", giving DAPG as the reason they work well together.
  - DAPG is actually one of the main compounds that *inhibits* B. subtilis.
  - Only about 3 % of Pseudomonas–B. subtilis interactions tested were positive.
- **Pseudomonas fluorescens + Streptomyces griseus**: AMIS said "avoid". A soil and wheat-root study found S. griseus had **no effect** on P. fluorescens numbers.
- **Rhizobium + Bacillus subtilis**: AMIS said "neutral, do not mix on seed". A meta-analysis of 11 grain legumes found co-inoculation **improves** nodulation and yield.
- **Azotobacter + AMF**: AMIS said "neutral". Co-inoculation trials report better growth, and no harm to the fungus was found.
- **Bacillus subtilis + Beauveria**: AMIS said "tank-mix freely".
  - B. subtilis strongly inhibits Beauveria in dishes.
  - The BotaniGard chart allows CEASE at 4 qt/100 gal but **not at 8 qt**.

## 2. AMIS "keep away from" lists and pesticide ratings

These AMIS claims are **wrong** (the evidence says the combination is fine):

| Microbe | AMIS said avoid | Evidence | Source |
|---|---|---|---|
| Bacillus thuringiensis, Bti | broad-spectrum insecticides | The DiPel DF label: "may be tank mixed with other labeled insecticides to enhance control". Bti is sold pre-mixed with methoprene, and field mixes with chemical larvicides showed no antagonism. | [DiPel DF EPA label](https://www3.epa.gov/pesticides/chem_search/ppls/073049-00039-20250709.pdf), [VectoPrime](https://www.valentbiosciences.com/publichealth/wp-content/uploads/sites/4/2019/05/VectoPrime-Brochure.pdf), [J Vector Ecol 1999](https://pubmed.ncbi.nlm.nih.gov/10672551/) |
| Streptomyces griseus | streptomycin | It is the organism that makes streptomycin, and it carries its own resistance genes. | [PMC352817](https://pmc.ncbi.nlm.nih.gov/articles/PMC352817/) |
| Bacillus subtilis | copper fungicides | CEASE chart: copper hydroxide, copper sulfate and copper soaps are tank-compatible. NC State Extension says the same for Serenade. | [CEASE chart](https://cdn.shopify.com/s/files/1/0559/1256/2893/files/cease-compatibility-chart.pdf), [NC State](https://newcropsorganics.ces.ncsu.edu/2013/10/can-you-mix-serenade-with-copper-organic-farmers-want-to-know) |
| Bacillus velezensis / amyloliquefaciens | copper fungicides | The Double Nickel 55 and Stargus labels say to tank-mix with copper fungicides at label rates. | [Double Nickel 55 label](https://cdn.shopify.com/s/files/1/0559/1256/2893/files/DoubleNickel_55_label.pdf), [Stargus label](https://cdn.shopify.com/s/files/1/0559/1256/2893/files/Stargus_Label.pdf) |
| Pythium oligandrum | copper fungicides | The Polyversum maker lists copper hydroxide, copper oxychloride and Bordeaux mixture as compatible. | [Polyversum list](https://agrosimex.pl/attachment/l/i/lista-srodkow-kompatibilnych-z-polygreen.pdf) |
| Metarhizium | copper fungicides | Copper oxychloride was the one fungicide that did not harm M. brunneum spores. | [PMC study](https://pmc.ncbi.nlm.nih.gov/articles/PMC13462278/) |
| Streptomyces lydicus / viridosporus | broad-spectrum fungicides | The Actinovate label allows tank-mixing with chemical fungicides. | [Actinovate EPA label](https://www3.epa.gov/pesticides/chem_search/ppls/073314-00001-20100222.pdf) |
| Gluconacetobacter, Herbaspirillum | broad-spectrum fungicides | Both survived 24 h in label-rate azoxystrobin + cyproconazole and pyraclostrobin (Embrapa 2018). Mancozeb, captan and thiram were not tested. | [Embrapa 2018](https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1092979/1/2018BP04.pdf) |
| Paenibacillus polymyxa | broad-spectrum fungicides | Propiconazole, prochloraz and iprodione did not inhibit strain PKB1. | [US 6602500](https://patents.google.com/patent/US6602500B1/en) |
| Penicillium bilaiae | broad-spectrum fungicides | The JumpStart label allows most fungicide seed treatments, but the planting window gets shorter. | [JumpStart label](https://ag.fmc.com/ca/sites/default/files/2025-11/JumpStart%20Liq_Label_Eng_Oct2024.pdf) |
| Mortierella | high-rate nitrogen | M. elongata was *enriched* in high-N soils across four trials running more than 10 years. | [Zou et al.](https://doi.org/10.1111/1365-2664.70604) |

These AMIS claims are **too strong**. The truth depends on the product, so the app now says "use with care":

- **"Copper vs all biological agents: avoid, 7-day gap"** (AMIS pair table):
  - Copper is listed as compatible for B. subtilis QST 713, B. velezensis, Beauveria GHA (Kocide 3000, Badge, Phyton 27), Metarhizium and Pythium oligandrum.
  - Trichoderma needs only **1 day** apart from copper sulfate (RootShield chart).
  - Copper really is bad for *P. fluorescens* A506, whose label says "do not tank mix with copper", and for cyanobacteria (copper sulfate is an algae killer).
- **"Synthetic fungicides vs Trichoderma/AMF: avoid"** and Trichoderma's "avoid broad-spectrum fungicides":
  - Right for carbendazim/benomyl and triazoles (10–14 days apart).
  - But chlorothalonil, azoxystrobin, captan, thiophanate-methyl and mefenoxam are listed **tank-compatible** with RootShield. Mancozeb and iprodione need only 1 day apart.
  - For AMF, benomyl/carbendazim and some strobilurin/triazole sprays cut colonisation, but copper and fenhexamid sprays did not.
- **Pseudomonas fluorescens "avoid streptomycin"**: the BlightBan A506 label says it is **compatible with streptomycin**, and the mix improves fire-blight control. It may still hold for other strains.
- **Beauveria / Metarhizium / Lecanicillium "avoid copper"**: wrong for Beauveria GHA and Metarhizium (listed compatible). A UF/IFAS guide advises against copper with the emulsifiable BotaniGard ES, and other strains vary, so the app says "test first".
- **Nitrobacter "avoid nitrification inhibitors"**: DCD and DMPP barely affect Nitrobacter directly. The rule is right for Nitrosomonas.
- **Cyanobacteria "avoid herbicides"**: harm depends on the herbicide, the dose and the strain.
- **Purpureocillium / Pochonia "avoid nematicides"**: timing matters more. A fumigant applied first made Purpureocillium work *better*, and the MeloCon label says to apply after fumigation.
- **Piriformospora indica "avoid fungicides"**: some systemic fungicides (carbendazim, trifloxystrobin + tebuconazole) were compatible once roots were colonised.
- **Mortierella "avoid fumigants"**: fumigants kill it at first, but it recolonises fast and its share often rises.

These AMIS claims are **too weak**:

- **Purpureocillium lilacinum** was rated only "use with care" around pesticides. The MeloCon WG label says **do NOT mix with chlorothalonil, mancozeb, triazole or strobilurin fungicides**. Now "keep apart".
- **Aspergillus niger** had only copper on its avoid list. Thiram, carbendazim, mancozeb and propiconazole gave 100 % inhibition in vitro. Now "keep apart" from broad-spectrum fungicides.
- **Saccharomyces cerevisiae** was not flagged for fungicides, but captan and folpet inhibited yeast at every dose tested. Now "keep apart".
- **Bti with Beauveria or Trichoderma**: AMIS rated Bt + Beauveria "neutral, can be tank-mixed". That is true for DiPel (Btk), but the BotaniGard and RootShield charts list **Gnatrol (Bti) as not compatible** (apply 4 days and 1 day apart).

These AMIS claims are **confirmed**:

- Pythium oligandrum + metalaxyl: keep apart.
- Rhizobia + high-rate urea or N: fewer nodules.
- Nitrosomonas + nitrification inhibitors: blocked by design.
- P. fluorescens + copper: keep apart.
- Cyanobacteria + copper: keep apart.
- Beauveria and Metarhizium + most fungicides: 2–4 days apart.
- Fungicide seed treatments + rhizobia and Azospirillum: harmful on contact. Plant quickly.

## 3. Rules MicrobeScope itself got wrong

- **Chlorinated tap water "kills microbes, including every microbe"**: wrong for spore-formers. Killing 99 % of Bt spores took about 30 minutes at 2 mg/L free chlorine. For rhizobia and EM, labels do say to use non-chlorinated water ([NC State](https://peanut.ces.ncsu.edu/2022/05/chlorinated-water-and-inoculant-peanut-notes-no-66-2022), [PMC1214647](https://pmc.ncbi.nlm.nih.gov/articles/PMC1214647/)).
- **"Nothing in AMIS says these clash, so they should mix fine"** was shown for every unrecorded pair. That was not evidence. The app now says no published test was found and asks for a jar test.
- **The general rules for unrecorded pairs** were, for example, "Trichoderma attacks other fungi → care" and "antifungal bacteria vs fungi → care". Some held up: Trichoderma does attack many fungi. Others did not: Trichoderma + Beauveria, Isaria, Pochonia and Purpureocillium are all listed or tested as compatible. These rules are now used only to draw what to look for on the test dish, never as the verdict.
- **Urea + rhizobia was drawn as cells killed in the jar**. Urea does not kill rhizobia in the tank; high nitrogen stops the plant forming nodules. The drawing now shows healthy cells, and the verdict still says not to use them together.

## 4. Still unverified (no published test found)

- **Pairs:**
  - AMF + Streptomyces lydicus
  - Aspergillus niger + Bacillus megaterium
  - Cyanobacteria + Azospirillum
  - Bacillus pumilus + Azotobacter
  - Beauveria + Lecanicillium
  - Bt + Bacillus subtilis
  - Trichoderma + Metarhizium or Lecanicillium
  - Metarhizium + Bacillus, Bt, Pseudomonas or Purpureocillium
  - Bacillus + Streptomyces
  - Trichoderma + yeasts
- **Inputs:**
  - Copper with: Azotobacter, B. megaterium, B. licheniformis, B. pumilus, Paenibacillus, Serratia, Enterobacter, Burkholderia, purple bacteria, Lactobacillus/EM, Piriformospora, P. bilaiae, Mortierella, Candida.
  - Broad-spectrum fungicides with: B. megaterium, B. licheniformis, Lactobacillus/EM, purple bacteria, Frankia, Lysobacter, Micromonospora.
  - Synthetic fertiliser with EM.
- Most microbe pairs in the app (about 87 %) have never been tested together in any study found. For those, the app asks for a jar test and a dish test.

Some searches were blocked by the research tools' content filters, mostly on Bt and insect-killing fungi with other agents. Some of these gaps may be filled by a manual library search.

## 5. Fixed in AMIS too

The same corrections were made in the AMIS app itself, in English, Malay and Chinese (AMIS commit `2ec067c`). They cover:

- the synergy table, with source links on each card
- the "keep away from" lists and pesticide ratings
- the copper, chlorothalonil and strobilurin notes in the tank-mix catalogue and the FRAC list
- the "never mix with copper" rule
- the copper lines in the durian guides

MicrobeScope's copy of the AMIS data (`data/amis.js`) was refreshed from it.
