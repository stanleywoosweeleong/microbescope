# Fact check, December 2026

Every statement in `data/facts.js` (83 microbes) was checked against the sources cited next to it.
A statement counts as supported only if a source that was actually opened says it. Each correction
was backed by a verbatim quote from the source, matched by script against the fetched text.

- Statements checked: about 2252 (agents' tallies; approximate); supported as written: about 1703
- Corrections applied: 387 proposed by the checkers, plus reviewer fixes (see git log)
- Wrong-paper citations found and fixed: 15+ (see commit messages)

## Not verifiable from an automated check

These statements were left as they are because their only source blocks automated access
(403, bot-check pages, dropped connections) or is not open access. Open the source in a normal
browser to confirm them. Sites involved: baua.de (TRBA 460 risk groups), canada.ca and
science.gc.ca, ANSES, EFSA, EUR-Lex, GBIF, JGI, Lallemand labels, scielo, redalyc, tandfonline,
informahealthcare, connectsci, doaj, okstate.edu, Google Patents, and abstract-only papers.

| id | microbe | field | why |
|---|---|---|---|
| 1 | Trichoderma harzianum | `.safety.risk_group` | TRBA 460 page (baua.de) returns HTTP 403 |
| 1 | Trichoderma harzianum | `.products[3]` | EFSA Journal DOI 10.2903/j.efsa.2013.3055 returns HTTP 403; Crossref confirms the title (conclusion on T-22 and ITEM-908) but no text could be read |
| 1 | Trichoderma harzianum | `.safety.regulatory` | EPA part (CAUTION, registered) verified on the T-22 label; 'approved in the EU together with ITEM 908' rests only on the EFSA 2013 conclusion (403) - not checke |
| 2 | Trichoderma viride | `.safety.risk_group` | TRBA 460 page (baua.de) returns HTTP 403 (risk group 1 and flag 'A' not checked) |
| 2 | Trichoderma viride | `.safety.human_health` | 'can be allergenic' rests only on TRBA 460 (403); no opened source (EPA 2007 summary, Richter 1999 abstract) mentions allergy |
| 3 | Trichoderma asperellum | `.cell` | Only source (Samuels et al. 1999, zobodat.at PDF) serves an Anubis bot-check page. Jaklitsch et al. 2006 key (opened) supports 'conidia subglobose or ovoidal, f |
| 3 | Trichoderma asperellum | `.safety.risk_group` | TRBA 460 page (baua.de) returns HTTP 403 |
| 3 | Trichoderma asperellum | `.safety.sources[1]` | ANSES PDF serves a CrowdSec bot-check page |
| 4 | Trichoderma atroviride | `.growth.note` | Strain P1 '10 °C' claim cited to JGI MycoCosm, which returns HTTP 403 (both JGI pages) |
| 4 | Trichoderma atroviride | `.roles[0].sources[0]` | ANSES Esquive WP PDF serves a CrowdSec bot-check page (role itself is supported by the J. Fungi 2024 paper) |
| 4 | Trichoderma atroviride | `.safety.risk_group` | TRBA 460 page (baua.de) returns HTTP 403 |
| 4 | Trichoderma atroviride | `.habitat` | No source in the record covers habitat; not obviously wrong, left as is |
| 5 | Trichoderma longibrachiatum | `.growth.temp.max` | 42 °C rests on Richter et al. 1999; efetch returns abstract only (no temperatures) and journals.asm.org returns HTTP 403. Antal 2005 only confirms growth at 40  |
| 5 | Trichoderma longibrachiatum | `.growth.note` | 'Richter et al. 1999: clinical isolate grew well at 35 and 42 °C' - same reason as above |
| 5 | Trichoderma longibrachiatum | `.safety.risk_group` | TRBA 460 page (baua.de) returns HTTP 403 |
| 5 | Trichoderma longibrachiatum | `.nameNote` | Species-complex (AK) listing is from TRBA 460 (403) |
| 5 | Trichoderma longibrachiatum | `.cell` | cell.sources is empty and no opened source describes T. longibrachiatum morphology |
| 6 | Bacillus subtilis | `.safety.regulatory` | EFSA QPS qualifications: Zenodo record page opens but the xlsx list returns 403 ('unusual traffic'); qualification text for B. subtilis not checked |
| 6 | Bacillus subtilis | `.nameNote` | QST 713 and GB03 = B. velezensis confirmed (Fan et al. 2018); 'EU calls MBI 600 B. amyloliquefaciens' and the 2021 genome paper have no source in the record - n |
| 6 | Bacillus subtilis | `.products[0].note` | Reg. 264-1151 not opened |
| 10 | Priestia megaterium | `.cell.size` | The 1.2-1.5 × 2-5 µm part comes from the Canada.ca screening assessment, which drops the connection (RemoteDisconnected / empty reply) for this client; the Bied |
| 10 | Priestia megaterium | `.growth.temp.min` | Value 3 °C only from Canada.ca assessment (unreachable). |
| 10 | Priestia megaterium | `.growth.temp.opt` | Value 37 °C only from Canada.ca assessment (unreachable). |
| 10 | Priestia megaterium | `.growth.note` | Canada part (3-10 °C min, 37 °C opt, 40-45 °C max, no growth at 50 °C) unverifiable (canada.ca unreachable); BacDive part verified. |
| 10 | Priestia megaterium | `.roles[2].text` | Only source is the Canada.ca assessment (unreachable). |
| 10 | Priestia megaterium | `.safety.regulatory` | 'Canada (CEPA) found low risk' (canada.ca unreachable) and 'No US EPA pesticide registration found' (no source) unverifiable; QPS part verified. |
| 10 | Priestia megaterium | `.safety.human_health` | 'very rare, mostly in weak patients' and 'no known toxin genes' come from Canada.ca (unreachable). |
| 11 | Bacillus licheniformis | `.growth.note` | Canada part (15-55 °C, opt 30-40 °C) from canada.ca, unreachable (connection dropped); VetBact and BacDive parts verified. |
| 11 | Bacillus licheniformis | `.roles[1].text` | Only source is the Canada.ca assessment (unreachable). |
| 11 | Bacillus licheniformis | `.safety.human_health` | Lichenysin 'strongly haemolytic', rare infections in people with weak immunity, and abortion in sheep/'others' only from Canada.ca (unreachable). Food poisoning |
| 11 | Bacillus licheniformis | `.safety.regulatory` | 'Canada (CEPA 2015): low risk' unverifiable (canada.ca unreachable); EPA/QPS parts verified. |
| 12 | Bacillus thuringiensis Berliner 1915 | `.cell.size` | 'type strain over 1.0 µm wide (Miller 2016)': Miller et al. 2016 full text not reachable (PMC efetch returns front matter only; Europe PMC full text 500; microb |
| 12 | Bacillus thuringiensis Berliner 1915 | `.growth.temp.min` | 10 °C from Miller 2016 Table 2 (not reachable). |
| 12 | Bacillus thuringiensis Berliner 1915 | `.growth.temp.max` | 45 °C from Miller 2016 Table 2 (not reachable). |
| 12 | Bacillus thuringiensis Berliner 1915 | `.growth.note` | Miller 2016 part unverifiable; DSMZ (30 °C), BacDive (30-37 °C) and EFSA (28-30 °C, pH 6.8-7.2 for subsp. kurstaki) parts verified. |
| 13 | Bacillus cereus Frankland and Frankland 1887 | `.cell.size` | Only plausible cited source is the PHAC pathogen safety data sheet on canada.ca, which closes the connection to automated requests (RemoteDisconnected / HTTP2 I |
| 13 | Bacillus cereus Frankland and Frankland 1887 | `.safety.regulatory` | The 'no active B. cereus pesticide registration found' part is a negative search claim; only the two BP01 PPLS records could be opened (no EPA search-by-ingredi |
| 14 | Heyndrickxia coagulans | `.products[0]` | Only source (fooddive.com) returns HTTP 403; the Kerry acquisition (2017) and the product name could not be checked. 'GRAS notice GRN 000660' for GBI-30, 6086 i |
| 15 | Paenibacillus polymyxa | `.cell.size` | Cited Canada screening assessment (canada.ca) closes the connection to automated requests; BacDive DSM 36 gives no size. (BPDB AC-1, not a cell source, gives ~0 |
| 15 | Paenibacillus polymyxa | `.cell.spores` | Ellipsoidal/swollen-sporangium detail is only in the canada.ca assessment, which is unreachable (connection closed). |
| 15 | Paenibacillus polymyxa | `.cell.motility` | Peritrichous flagella are only in the canada.ca assessment (unreachable). BacDive only has a machine-learning motility prediction. |
| 15 | Paenibacillus polymyxa | `.growth.temp.opt` | Optimum 30 °C is from the canada.ca assessment (unreachable). BacDive's 30 °C is the culture temperature, not a measured optimum. |
| 15 | Paenibacillus polymyxa | `.growth.ph` | pH 5.6 (min) and 7 (opt) are from the canada.ca assessment (unreachable). BacDive only records growth at pH 6. |
| 15 | Paenibacillus polymyxa | `.safety.risk_group` | German TRBA RG1 is confirmed (DSMZ, BacDive). The PHAC/Canada RG1 part relies on canada.ca, which is unreachable. |
| 15 | Paenibacillus polymyxa | `.safety.human_health` | The two human blood-infection cases come from the canada.ca assessment (unreachable). 'Makes polymyxin antibiotics' is confirmed (E681 genome paper title, BPDB  |
| 15 | Paenibacillus polymyxa | `.safety.regulatory` | The Canada 2015 low-risk finding relies on canada.ca (unreachable). The EU/GB 'not approved' part is confirmed by BPDB. |
| 18 | Azospirillum brasilense Tarrand et al. 1979 | `.roles[0].text` | Az39 part (297 Argentine sites, ~8%): the repositoriosdigitales.mincyt.gob.ar record resets the connection, and Crossref has no abstract for DOI 10.1016/j.ejsob |
| 18 | Azospirillum brasilense Tarrand et al. 1979 | `.roles[1].text` | Only source (scielo.br review) returns HTTP 403. Note: the Hungria 2010 abstract attributes the effects to better uptake of several nutrients, not specifically  |
| 18 | Azospirillum brasilense Tarrand et al. 1979 | `.roles[2].text` | scielo.br returns 403 and the mincyt repository resets the connection. 'Since 2009' and 'over 10 million doses' could not be checked (Hungria 2010 only says the |
| 18 | Azospirillum brasilense Tarrand et al. 1979 | `.products[0]` | Only source (scielo.br) returns HTTP 403. |
| 18 | Azospirillum brasilense Tarrand et al. 1979 | `.products[1]` | Only source (mincyt repository) resets the connection. |
| 18 | Azospirillum brasilense Tarrand et al. 1979 | `.safety.regulatory` | 'Registered inoculants ... Argentina' rests on unreachable sources. The Brazil and India parts are supported once Hungria 2010 and the FCO are added (see change |
| 20 | Herbaspirillum seropedicae Baldani et al. 1986 | `.cell.shape` | The only morphology source (redalyc.org PDF) returns HTTP 403, and Pedrosa 2011 does not describe cell shape. |
| 20 | Herbaspirillum seropedicae Baldani et al. 1986 | `.cell.motility` | redalyc.org returns 403. Pedrosa 2011 mentions only type IV pili (twitching), not flagellar motility. |
| 20 | Herbaspirillum seropedicae Baldani et al. 1986 | `.cell.spores` | redalyc.org returns 403; not covered by Pedrosa 2011. |
| 20 | Herbaspirillum seropedicae Baldani et al. 1986 | `.cell.gram` | redalyc.org returns 403. Gram-negative is stated in the safety sources (PMC11144301, PMC7053444) but not in the cell sources. |
| 21 | Rhizobium leguminosarum | `.products[0]` | Cell-Tech Pea/Lentil has no source; '1×10^8 cfu/g, peat carrier' and strain not checked |
| 21 | Rhizobium leguminosarum | `.products[1]` | Lallemand label (lallemandplantcare.com) returns a placeholder page to scripts |
| 22 | Bradyrhizobium japonicum | `.products[0]` | Cell-Tech Soybean has no source |
| 23 | Pseudomonas fluorescens | `.roles[1].text` | AGRIS record gives only title and keywords (rice sheath blight, seed treatment, yields); 'Indian field trials', 'talc', and seed/root/soil/leaf application coul |
| 23 | Pseudomonas fluorescens | `.applied.text` | Second half (talc powder, seed/root dip/soil/foliar) rests on the same AGRIS record; publisher page 403 |
| 23 | Pseudomonas fluorescens | `.safety.regulatory` | EPA registration is supported by the label (EPA Reg. No. 228-710); '(registration review completed 2009)' depends on the Federal Register page, which returns 40 |
| 23 | Pseudomonas fluorescens | `.roles[1].evidence` | 'field' cannot be confirmed from AGRIS keywords alone |
| 26 | Rhizophagus irregularis | `.products[2]` | Aegis micro-granulé has no source |
| 26 | Rhizophagus irregularis | `.cell.colony` | 'grown on host roots or root-organ cultures' not stated in INVAM or Wikipedia (true for AMF in general) |
| 26 | Rhizophagus irregularis | `.safety.human_health` | 'no human or animal infections are reported' is a negative claim no cited source addresses; label part is supported |
| 27 | Funneliformis mosseae | `.roles[0].sources[1]` | Lidoy et al. 2023 DOI redirects to Elsevier linkinghub; full text not opened. Al-Karaki 2000 alone supports the statement |
| 27 | Funneliformis mosseae | `.products[1]` | Aegis micro-granulé has no source |
| 28 | Gigaspora margarita | `.roles[0].text` | 'strain BEG34' and the cell.spores note 'in some isolates' are not in the PMC3246228 abstract; NCBI efetch returns abstract only |
| 31 | Streptomyces griseus | `.cell.arrangement` | Spore chains on aerial hyphae and non-motility are genus traits; BacDive gives only predictions |
| 31 | Streptomyces griseus | `.safety.human_health` | 'spore dust may irritate airways' not in BacDive |
| 37 | Cereibacter sphaeroides | `.roles[0].sources[0]` | wikiwand.com returns HTTP 403; replaced by the original Wikipedia article (see change) |
| 38 | Beauveria bassiana | `.growth.temp` | Cited AGRIS record is a different paper; the correct Fargues et al. 1997 Mycologia paper (Crossref DOI 10.1080/00275514.1997.12026797) is behind Taylor & Franci |
| 38 | Beauveria bassiana | `.safety.risk_group` | baua.de (TRBA 460) returns HTTP 403. Only 'risk group 1' is confirmed (Adelaide page: 'RG-1 organism'); the A and n marks and the GMO-list 1G note could not be  |
| 39 | Metarhizium anisopliae | `.safety.risk_group` | baua.de (TRBA 460) returns HTTP 403 |
| 40 | Cordyceps fumosorosea | `.safety.risk_group` | baua.de (TRBA 460) returns HTTP 403 |
| 40 | Cordyceps fumosorosea | `.safety.human_health` | The 'German list' part relies on TRBA 460 (baua.de 403). The label allergy warning is confirmed, and Wikipedia says it 'is not thought to be pathogenic to human |
| 43 | Enterobacter cloacae | `.roles[0].text` | The only source (Davin-Regli et al. 2019, Clin Microbiol Rev, PMC6750132) is not open access: NCBI returns only the abstract, which is about clinical aspects an |
| 43 | Enterobacter cloacae | `.applied.text` | Same source; the 'seed or soil inoculant' part cannot be checked (abstract only, publisher 403). |
| 43 | Enterobacter cloacae | `.safety.human_health` | The infection types (bloodstream, lung, urinary, wound) would come from the PHAC Enterobacter data sheet; canada.ca closed the connection. The ESKAPE and multid |
| 44 | Klebsiella variicola | `.safety.sources[2]` | scielosp.org returns 403, so the SciELO misclassification paper could not be opened. |
| 45 | Frankia alni | `.cell.gram` | Only Normand et al. 2007 (PMC1716269) is cited. It is not open access: NCBI gives only the abstract, and genome.cshlp.org returns 403. The abstract says 'Actino |
| 45 | Frankia alni | `.cell.shape` | Filaments, vesicles and the hopanoid envelope are not in the Normand abstract; the full text is blocked (403). |
| 45 | Frankia alni | `.habitat` | 'Betulaceae and Myricaceae' is not in the Normand abstract (full text 403). The type-strain origin (Alnus viridis ssp. crispa, Tadoussac, Canada) is supported b |
| 45 | Frankia alni | `.roles[0].text` | 'Adding nitrogen to poor soils' is not in the Normand abstract (full text 403). Nodules, nitrogen fixation and the facultative symbiont that also lives in soil  |
| 47 | Nitrosomonas europaea | `.growth.temp` | GBIF returns 403 and the JGI genome portal returns 503; ATCC gives only 26 C. The 20-30 C range cannot be checked. |
| 47 | Nitrosomonas europaea | `.growth.ph` | pH 6-9 comes from GBIF/JGI, which could not be opened (403/503). |
| 47 | Nitrosomonas europaea | `.growth.note` | '~20-30 °C, pH 6.0-9.0, slightly basic optimum' could not be checked (GBIF 403, JGI 503). 'Cultured at 26 °C by ATCC' is supported, and the Chain et al. abstrac |
| 51 | Bacillus thuringiensis Berliner 1915 | `.growth.note` | 'For the species B. thuringiensis as a whole (type strain), growth is 10-45 °C (Miller et al. 2016, Table 2)': Miller et al. (PMC5381181) is not open access. NC |
| 53 | Paenibacillus glucanolyticus | `.cell.motility` | The 'clinical isolate' part relies on Ferrand et al. 2013 (PMC3811670). It is not open access, and the NCBI abstract does not mention motility. BacDive's summar |
| 54 | Saccharomyces cerevisiae | `.growth.temp.min` | Salvadó et al. 2011 (PMC3067424) is not open access, and the NCBI abstract gives Tmin only for the genus (1.3-4.3 C), not 2.8 C for S. cerevisiae. The abstract  |
| 54 | Saccharomyces cerevisiae | `.growth.note` | 'means of 10 S. cerevisiae strains' could not be checked (abstract only). |
| 57 | Aspergillus niger | `.growth (temp min/opt/max, note)` | Sole source canada.ca closes the connection to scripts (RemoteDisconnected / HTTP2 INTERNAL_ERROR) |
| 57 | Aspergillus niger | `.safety.regulatory` | canada.ca blocked |
| 57 | Aspergillus niger | `.safety.human_health (eye infection, spore allergy/asthma)` | Not in Frisvad or Pathogens 2021; would rely on canada.ca, which is blocked |
| 57 | Aspergillus niger | `.roles[2].text ('generally a weak pathogen')` | Only possible source okstate.edu returns HTTP 403; Bugwood does not say it |
| 58 | Aspergillus niger | `.cell (all fields)` | Sole source canada.ca closes the connection to scripts |
| 58 | Aspergillus niger | `.growth` | canada.ca blocked |
| 58 | Aspergillus niger | `.roles[0], .roles[1], .applied.text` | canada.ca blocked (sole source) |
| 58 | Aspergillus niger | `.products[0]` | canada.ca blocked |
| 58 | Aspergillus niger | `.safety.regulatory and ATCC 22342 toxin statements` | canada.ca blocked |
| 58 | Aspergillus niger | `.nameNote ('Canada's 2018 assessment treats ATCC 22342 as A. niger')` | canada.ca blocked |
| 59 | Penicillium bilaiae Chalab. | `.cell.shape/.arrangement/.spores` | Cited Wikipedia stub has no morphology; not contradicted (generic Penicillium features) but unsupported by cited source |
| 60 | Clonostachys rosea | `.roles[3]` | Sole source patents.google.com returns HTTP 503 |
| 60 | Clonostachys rosea | `.products[0].company ('formerly Verdera, Finland') and .note ('EU registered')` | Not on EPA label; Lallemand technical sheet is a placeholder page to scripts |
| 60 | Clonostachys rosea | `.safety.risk_group` | baua.de returns HTTP 403 |
| 62 | Mesorhizobium ciceri | `.roles[1]` | Sole source doaj.org returns HTTP 403 |
| 62 | Mesorhizobium ciceri | `.products[0] and LALFIX label claims in .roles[0]/.applied` | lallemandplantcare.com returns a placeholder page to scripts |
| 63 | Cellulomonas fimi | `.safety.risk_group (clause on C. denverensis and C. hominis being rare opportunists)` | Cited Canada screening assessment is on canada.ca, which closes the connection to scripts |
| 65 | Pochonia chlamydosporia | `.safety.risk_group` | baua.de returns HTTP 403 |
| 66 | Purpureocillium lilacinum | `.safety.risk_group` | baua.de returns HTTP 403 (TRBA 460) |
| 67 | Hirsutella rhossiliensis | `.safety.risk_group` | baua.de returns HTTP 403 |
| 76 | Serendipita indica | `.safety.risk_group` | TRBA 460 page (baua.de) returns HTTP 403; ATCC BSL 1 part is supported |
| 77 | Pythium oligandrum | `.safety.risk_group` | TRBA 460 page (baua.de) returns HTTP 403 |
| 79 | Trichoderma virens | `.roles[1].evidence` | Howell et al. 1993 abstract (AGRIS) describes seed-treatment tests but does not say they were field trials; full text not opened |
| 79 | Trichoderma virens | `.safety.risk_group` | TRBA 460 page (baua.de) returns HTTP 403, so 'not listed' cannot be checked |
| 80 | EM-1 / 'Effective Microorganisms' | `.safety.risk_group` | No cited source covers TRBA/QPS status of the members; TRBA 460/466 (baua.de) returns HTTP 403 |
| 81 | Mortierella alpina | `.safety.risk_group` | TRBA 460 page (baua.de) returns HTTP 403 |
| 82 | Mortierella elongata | `.safety.risk_group` | TRBA 460 page (baua.de) returns HTTP 403, so 'not listed' cannot be checked |
| 83 | Akanthomyces lecanii | `.safety.risk_group` | TRBA 460 page (baua.de) returns HTTP 403 |
| 83 | Akanthomyces lecanii | `.safety.human_health` | Relies on TRBA 460, which returns HTTP 403 |
| 83 | Akanthomyces lecanii | `.nameNote` | Kepler et al. 2017 and the 2024 revival of Lecanicillium are not covered by any source opened |

## Currency check (December 2026)
After the fact check, names, classification, product registrations and company names were checked against current sources (LPSN, Species Fungorum / Catalogue of Life, the US EPA product database, the Bio-Pesticides DataBase, company pages). 25 changes:

- **Name:** *Mortierella elongata* (id 82) is now shown as *Linnemannia elongata*, with the old name as a synonym.
- **Classification (LPSN):** family Bartonellaceae for *Mesorhizobium*; order Rhodospirillales for *Gluconobacter*; order Spirillales for *Nitrosomonas*; family Nodulariaceae for *Trichormus*.
- **Registrations:** Binab T WP (EPA Reg. 61463-2) was cancelled in 2022 (ids 2 and 4). Actinovate is now EPA Reg. 73314-20 held by Novozymes BioAg (Novonesis), with a 24-month shelf life (id 32). *P. fluorescens*: EPA opened a new registration review in 2021 (id 23).
- **EU approvals added:** *T. atroviride* SC1 (Vintec, Certis Belchim, approved to 2031) and *Pythium oligandrum* M1 (Polyversum WP).
- **Companies:** Novozymes is now Novonesis, sold in Canada by FMC (rhizobia ids 21, 22, 61, 62; *P. bilaiae*); Valent BioSciences is now Sumitomo Biorational (MycoApply, ids 26, 27).

Not verified (sites block scripts or gave no answer): EU status of the *Bacillus* strains, Canadian registrations, Lallemand products, Polyversum's US registration, and the current owner of Prophyta. Novonesis has announced that Rovensa Next will sell Cell-Tech, TagTeam and Optimize in the US from the 2027 season; not reflected yet.
