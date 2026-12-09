/* Organisms the Soil Recovery and AMIS apps mention that are not in the AMIS microbe list:
   crop pathogens, ferment spoilers, two more AMF genera and one actinomycete.
   Each has the same shape as a specimen (js/specimens.js) plus its own facts,
   since there is no AMIS record behind it. */
(function (global) {
'use strict';
const V = MSArt.V, S = global.MS_SPECIMENS;
const cells = (o, labels, cap) => ({ id: 'cells', label: 'Cells', draw: V.bacteria(o, labels), cap });
const plate = (o, cap, label) => ({ id: 'plate', label: label || 'On a plate', draw: V.plate(o), cap });
const view = (id, label, draw, cap) => ({ id, label, draw, cap });

/* Mortierella elongata strain AG-77 carries bacteria inside its threads. */
S[82].views = S[82].views.concat([view('endo', 'Bacteria inside', V.mycoavidus(), 'Some strains, including AG-77, carry bacteria (Mycoavidus cysteinexigens) inside their threads. The bacteria pass from one fungal generation to the next and cannot live on their own.')]);

const X = [
/* ---------------- Crop diseases ---------------- */
{ id: 'x-phytophthora-palmivora', name: 'Phytophthora palmivora', group: 'oomycete', look: 'Lemon-shaped sporangia with a cap', size: 'Sporangia 35–60 × 20–35 µm',
  views: [view('cells', 'Sporangia', V.phytophthora(), 'A water mould, not a true fungus. Lemon-shaped sporangia with a clear cap (papilla) at the tip. In water they release zoospores that swim to roots and fruit; thick-walled chlamydospores survive in soil.')],
  functions: ['pathogen'], facts: { Disease: 'Durian patch canker and root rot; cocoa black pod; papaya fruit rot', Spreads: 'Swimming zoospores in water-logged soil and rain splash', 'Signs': 'Wet, dark bark lesions oozing red-brown gum; rotting fruit', Control: 'Good drainage, Trichoderma, phosphonate trunk injection, remove infected fruit' } },
{ id: 'x-pythium-damping-off', name: 'Pythium aphanidermatum', group: 'oomycete', look: 'Swollen, lobed sporangia and smooth oogonia', size: 'Hyphae 3–7 µm; oogonia 20–25 µm',
  views: [view('cells', 'Sporangia', V.pythiumPath(), 'The damping-off kind of Pythium: swollen, lobed sporangia that blow out a bubble (vesicle) where zoospores form, and smooth-walled oogonia. Compare it with the beneficial P. oligandrum, whose oogonia are covered in spines.')],
  functions: ['pathogen'], facts: { Disease: 'Damping-off of seedlings; root and stem rot', Spreads: 'Wet, warm, poorly drained soil; contaminated seedling trays', Signs: 'Seedlings collapse at the soil line, water-soaked stem base', Control: 'Clean trays, drainage, avoid overwatering; Trichoderma or P. oligandrum seed treatment' } },
{ id: 'x-fusarium-oxysporum', name: 'Fusarium oxysporum', group: 'fungus', look: 'Canoe-shaped spores and small oval spores', size: 'Macroconidia 20–45 × 3–5 µm; microconidia 5–12 µm',
  views: [view('cells', 'Spores', V.fusarium(), 'Three kinds of spore: canoe-shaped macroconidia with 3–5 cross-walls, small oval microconidia held in wet heads on short stalks, and thick-walled chlamydospores that survive in soil for years.'),
          plate({ n: 3, r: [22, 30], fill: '#E9D3E4', edge: '#F7F0F5', kind: 'fuzzy', seed: 31, labels: [['', 'Cottony white to violet colony']] }, 'Colonies are cottony, white at first, often turning violet or purple underneath.')],
  functions: ['pathogen'], facts: { Disease: 'Fusarium wilt (banana Panama disease, tomato, melon, chilli)', Spreads: 'Soil, infected planting material, water and tools', Signs: 'Yellowing and wilting from older leaves; brown streaks inside the stem', Control: 'Resistant varieties, clean planting material, raise soil pH, Trichoderma and Bacillus' } },
{ id: 'x-ganoderma-boninense', name: 'Ganoderma boninense', group: 'fungus', look: 'Brown spores with a cut-off end; bracket on the trunk', size: 'Spores 9–12 × 5–7 µm; brackets 5–30 cm',
  views: [view('cells', 'Spores', V.ganodermaSpores(), 'Basidiospores are brown, egg-shaped and cut off at one end, with a double wall joined by tiny pillars.'), view('field', 'On the palm', V.ganodermaBracket(), 'The fruiting body is a shiny red-brown bracket with a white growing edge, at the base of the trunk. By the time it shows, the palm is badly rotted inside.')],
  functions: ['pathogen'], facts: { Disease: 'Basal stem rot of oil palm', Spreads: 'Root contact with infected stumps and debris; spores', Signs: 'Several unopened spear leaves, skirt of dead fronds, bracket at stem base', Control: 'Remove infected stumps at replanting, mounding, Trichoderma, sanitation' } },
{ id: 'x-rhizoctonia-solani', name: 'Rhizoctonia solani', group: 'fungus', look: 'Thick threads branching at right angles', size: 'Hyphae 8–12 µm wide',
  views: [view('cells', 'Threads', V.rhizoctonia(), 'Rhizoctonia makes no spores. It is known by its wide brown threads that branch at right angles, with a pinch at the base of each branch and a cross-wall just after it, and by chains of barrel-shaped cells.')],
  functions: ['pathogen'], facts: { Disease: 'Damping-off, root rot, rice sheath blight', Spreads: 'Soil, sclerotia, crop debris, irrigation water', Signs: 'Reddish-brown sunken lesions on stems near the soil; oval lesions on rice sheaths', Control: 'Trichoderma, crop rotation, avoid dense planting and excess nitrogen' } },
{ id: 'x-lasiodiplodia-theobromae', name: 'Lasiodiplodia theobromae', group: 'fungus', look: 'Dark two-celled striped spores', size: 'Conidia 20–30 × 10–15 µm',
  views: [view('cells', 'Spores', V.lasiodiplodia(), 'Young spores are clear and one-celled. As they age they turn dark brown, get a cross-wall and fine stripes along their length.')],
  functions: ['pathogen'], facts: { Disease: 'Dieback, stem-end rot of mango and papaya, durian and cocoa dieback', Spreads: 'Wounds, pruning cuts, stressed trees', Signs: 'Branches dying back from the tip; dark rot at the stem end of fruit', Control: 'Prune below infected wood, seal cuts, avoid water stress' } },
{ id: 'x-sclerotinia-sclerotiorum', name: 'Sclerotinia sclerotiorum', group: 'fungus', look: 'White cottony growth with black sclerotia', size: 'Sclerotia 2–20 mm; ascospores 9–13 µm',
  views: [view('plate', 'On a plate', V.sclerotiniaPlate(), 'Fast white cottony growth that forms hard black lumps (sclerotia) at the edge.'), view('field', 'In the field', V.sclerotiniaField(), 'A sclerotium in moist soil grows small tan cups (apothecia) that shoot spores into the air.')],
  functions: ['pathogen'], facts: { Disease: 'White mould / stem rot of vegetables, beans and lettuce', Spreads: 'Sclerotia in soil; airborne ascospores', Signs: 'White fluffy mould on stems with black sclerotia', Control: 'Rotation with grasses, deep ploughing, Coniothyrium or Trichoderma' } },
{ id: 'x-erythricium-salmonicolor', name: 'Erythricium salmonicolor', group: 'fungus', look: 'Pink crust on branches', size: 'Basidiospores 9–12 × 6–7 µm',
  views: [view('field', 'On the branch', V.pinkBranch(), 'Pink disease: a pink crust on the bark, white cobweb threads at the edge, and orange pustules on the dry side.'), view('cells', 'Spore cells', V.basidia(), 'Scraped from the crust: club-shaped basidia, each with four spores.')],
  renamed: 'Formerly Corticium salmonicolor.',
  functions: ['pathogen'], facts: { Disease: 'Pink disease of rubber, durian, citrus, cocoa', Spreads: 'Wind and rain-splashed spores in wet weather', Signs: 'Pink crust on branches, then dieback above it', Control: 'Prune infected branches, open the canopy, copper fungicide' } },
{ id: 'x-ralstonia-solanacearum', name: 'Ralstonia solanacearum', group: 'bacterium', look: 'Pink rods; milky threads from a cut stem', size: '0.5–0.7 × 1.5–2.5 µm',
  views: [cells({ L: [1.5, 2.5], W: 0.6, arr: 'single', flag: 'polar', motile: true, gram: 'neg', n: 20, seed: 71 }, [['cell', 'Gram-negative rod']], 'A Gram-negative rod with a polar flagellum. It lives in the water-carrying tubes of the plant and blocks them.'),
          view('field', 'Streaming test', V.streaming(), 'A quick field test: hang a cut piece of the wilted stem in clear water. Within minutes milky threads of bacteria stream out.'),
          plate({ n: 5, r: [12, 18], fill: '#FBF8F2', center: '#D8566E', kind: 'slimy', seed: 72, magText: 'TZC plate', labels: [['', 'Fluid white colony with a pink centre']] }, 'On TZC agar the disease-causing form grows as fluid white colonies with pink centres.', 'TZC plate')],
  functions: ['pathogen'], facts: { Disease: 'Bacterial wilt of tomato, chilli, eggplant, banana, ginger', Spreads: 'Soil, water, tools, infected seedlings', Signs: 'Sudden wilt with green leaves; brown vascular tissue', Control: 'Rotation, resistant rootstocks, clean water and tools, raise soil organic matter' } },
{ id: 'x-colletotrichum', name: 'Colletotrichum gloeosporioides', group: 'fungus', look: 'Spore beds with dark bristles', size: 'Conidia 12–17 × 3.5–6 µm',
  views: [view('cells', 'Spore bed', V.colletotrichum(), 'Anthracnose: spore beds (acervuli) burst through the skin, often with dark bristles (setae), and ooze masses of rod-shaped spores in wet weather.')],
  functions: ['pathogen'], facts: { Disease: 'Anthracnose of mango, chilli, papaya, durian leaves', Spreads: 'Rain splash; spreads fast in wet weather', Signs: 'Sunken dark spots on fruit and leaves with pink-orange spore ooze', Control: 'Prune for air flow, remove infected fruit, hot-water treatment of fruit' } },
{ id: 'x-botrytis-cinerea', name: 'Botrytis cinerea', group: 'fungus', look: 'Grey spores in grape-like bunches', size: 'Conidia 8–14 × 6–9 µm',
  views: [view('cells', 'Spores', V.botrytis(), 'Grey mould: a tall dark stalk branches at the top, each branch tip carrying a bunch of grey spores like grapes.')],
  functions: ['pathogen'], facts: { Disease: 'Grey mould of strawberry, tomato, flowers, grapes', Spreads: 'Airborne spores; cool humid weather', Signs: 'Fuzzy grey mould on soft tissue', Control: 'Ventilation, remove dead tissue, Bacillus and Trichoderma' } },
{ id: 'x-rigidoporus-microporus', name: 'Rigidoporus microporus', group: 'fungus', look: 'White threads on roots; orange bracket', size: 'Rhizomorphs 1–2 mm; spores 3.5–5 µm',
  views: [view('field', 'On the root', V.rigidoporusRoot(), 'White root disease: white root-like strands (rhizomorphs) grip the root surface. Orange brackets with a yellow edge grow at the collar.')],
  renamed: 'Also called Rigidoporus lignosus.',
  functions: ['pathogen'], facts: { Disease: 'White root disease of rubber and other trees', Spreads: 'Root contact with infected stumps and debris', Signs: 'Yellowing crown, white strands on roots, orange brackets at the base', Control: 'Remove stumps, collar protectants, Trichoderma, legume cover crops' } },
{ id: 'x-monosporascus-cannonballus', name: 'Monosporascus cannonballus', group: 'fungus', look: 'Black dots on roots; one huge black spore per sac', size: 'Ascospores 30–50 µm',
  views: [view('field', 'On the root', V.monosporascusRoot(), 'Root rot and vine decline of melons: rotting roots dotted with tiny black fruiting bodies.'), view('cells', 'Spore sac', V.monosporascusAscus(), 'Each spore sac (ascus) holds a single large, round, black spore, the "cannonball".')],
  functions: ['pathogen'], facts: { Disease: 'Root rot and vine decline of melon and watermelon', Spreads: 'Soil; favoured by hot weather and saline, alkaline soils', Signs: 'Vines collapse just before harvest; roots brown with black dots', Control: 'Grafting onto resistant rootstock, rotation, soil solarisation' } },
{ id: 'x-meloidogyne-incognita', name: 'Meloidogyne incognita', group: 'animal', look: 'Tiny worms causing knots on roots', size: 'J2 worms 350–450 µm long; females 0.5–0.8 mm',
  views: [view('cells', 'Young worms', V.nematodeJ2(), 'A root-knot nematode is a tiny worm, not a microbe. The young worm (J2) uses a spear (stylet) to pierce root cells, then settles inside.'),
          view('field', 'Root galls', V.galls(), 'Inside the root the female swells into a pear shape and lays eggs in a jelly mass. The root swells into knots (galls).'),
          view('attack', 'Trapped by fungus', V.nematode(), 'Beneficial fungi (Purpureocillium, Pochonia) attack its eggs and females. See those entries.')],
  functions: ['pathogen'], facts: { Disease: 'Root-knot of vegetables, banana, pepper, tobacco', Spreads: 'Soil, infected seedlings, water and tools', Signs: 'Stunting, wilting at midday, knotty swollen roots', Control: 'Rotation, organic matter, Purpureocillium, Pochonia, resistant varieties' } },

/* ---------------- Ferment spoilers ---------------- */
{ id: 'x-acetobacter', name: 'Acetobacter aceti', group: 'bacterium', look: 'Pink rods; slippery film on top', size: '0.6–0.8 × 1–4 µm',
  views: [cells({ L: [1.2, 3], W: 0.7, arr: r => r() < 0.4 ? 'pairs' : 'single', flag: 'peri', motile: true, gram: 'neg', n: 20, seed: 81 }, [['cell', 'Gram-negative rod'], ['pair', 'Pair of rods']], 'Gram-negative rods, single or in pairs. They need air and turn alcohol into vinegar.'),
          view('field', 'In the jar', V.pellicle(), 'In a ferment left open to the air, Acetobacter forms a slippery film (pellicle) on top and makes the brew sour.')],
  functions: ['spoiler'], facts: { Problem: 'Turns alcohol to vinegar; sour ferments', Signs: 'Sharp vinegar smell; slippery film on top', Prevent: 'Keep jars full and closed, an airlock, little air contact' } },
{ id: 'x-leuconostoc-mesenteroides', name: 'Leuconostoc mesenteroides', group: 'bacterium', look: 'Lens-shaped cocci in pairs and chains', size: '0.5–0.7 × 0.7–1.2 µm',
  views: [cells({ shape: 'oval', L: [0.8, 1.1], W: 0.65, arr: r => r() < 0.5 ? 'chains' : 'pairs', chain: [3, 8], motile: false, gram: 'pos', capsule: true, n: 20, seed: 82 }, [['chain', 'Chain of lens-shaped cocci'], ['pair', 'Pair']], 'Gram-positive, lens-shaped cocci in pairs and short chains. On sugar they make a slime (dextran).'),
          view('field', 'In the bucket', V.ropy(), 'Too much sugar and it makes the brew slimy and ropy.')],
  functions: ['spoiler'], facts: { Problem: 'Ropy, slimy ferments (also useful at the start of sauerkraut and kimchi)', Signs: 'Brew pulls into strings', Prevent: 'Right sugar ratio, a good starter culture' } },
{ id: 'x-rhizopus-stolonifer', name: 'Rhizopus stolonifer', group: 'fungus', look: 'Black spore sacs on stalks with root-like threads', size: 'Sporangia 100–350 µm',
  views: [view('cells', 'Spore sacs', V.rhizopus(), 'Bread mould: runners (stolons) arch over the surface and anchor with root-like rhizoids. Tall stalks carry black spore sacs; a burst sac leaves a dome (columella).')],
  functions: ['spoiler'], facts: { Problem: 'Black mould on ferments, bread and soft fruit', Signs: 'Fast grey-white fluff turning black', Prevent: 'Keep surfaces under liquid, enough acidity, clean jars' } },
{ id: 'x-mucor', name: 'Mucor', group: 'fungus', look: 'Grey spore sacs on branched stalks', size: 'Sporangia 50–100 µm',
  views: [view('cells', 'Spore sacs', V.rhizopus({ mucor: true }), 'Like Rhizopus but with no root-like rhizoids or runners. The stalks branch and carry grey spore sacs.')],
  functions: ['spoiler'], facts: { Problem: 'Grey fluffy mould on ferments and stored produce', Signs: 'Tall grey fluff (pin mould)', Prevent: 'Keep surfaces under liquid, enough acidity, clean jars' } },
{ id: 'x-clostridium', name: 'Clostridium', group: 'bacterium', look: 'Rods swollen by a spore at one end', size: '0.5–1.5 × 3–8 µm',
  views: [cells({ L: [3, 6], W: 0.8, arr: 'single', spore: 'terminal', swell: true, sporeRate: 0.6, flag: 'peri', motile: true, gram: 'pos', n: 14, seed: 83 }, [['spore', 'Spore swells the end: drumstick'], ['cell', 'Rod-shaped cell']], 'Gram-positive rods that live without oxygen. The spore swells the end of the cell into a drumstick or tennis-racket shape.')],
  functions: ['spoiler'], facts: { Problem: 'Putrid, rotten ferments in airless, low-acid batches', Signs: 'Smell of rotten eggs or rancid butter; gas', Prevent: 'Acidify fast (lactic acid bacteria, molasses), do not use the batch' }, extraWarn: 'Some species make dangerous toxins. Throw away any batch that smells putrid.' },
{ id: 'x-pichia', name: 'Pichia', group: 'yeast', look: 'Budding cells that form a dry film', size: '2–5 × 3–8 µm',
  views: [{ id: 'cells', label: 'Cells', draw: V.yeast({ L: [3.5, 6.5], round: 0.55, n: 10, pseudo: true, box: [40, 30, 300, 180] }), cap: 'Film yeast: oval to long budding cells, often in chains (pseudohyphae).' },
          view('field', 'In the jar', V.filmJar(), 'On top of a ferment it forms a white, dry, wrinkled film and eats the acid that protects the brew.')],
  functions: ['spoiler'], facts: { Problem: 'Kahm / film yeast on ferments; makes them less acidic', Signs: 'White wrinkled film; flat, solvent smell', Prevent: 'Limit air contact; skim off early' } },
{ id: 'x-escherichia-coli', name: 'Escherichia coli', group: 'bacterium', look: 'Pink rods with many flagella', size: '0.5 × 2 µm',
  views: [cells({ L: [1.6, 2.6], W: 0.6, arr: 'single', flag: 'peri', motile: true, gram: 'neg', n: 20, seed: 84 }, [['cell', 'Gram-negative rod']], 'Gram-negative rods with flagella all round. Enteric bacteria such as E. coli and Salmonella come from manure and dirty water.')],
  functions: ['spoiler'], facts: { Problem: 'Food-safety hazard in manure-based ferments and teas', Signs: 'None you can see or smell', Prevent: 'Compost manure fully, clean water, do not spray on crops near harvest' }, extraWarn: 'Some strains cause serious illness. Wash hands and do not apply raw manure brews to food crops.' },

/* ---------------- Beneficial: named in Soil Recovery, not in AMIS ---------------- */
{ id: 'x-lysinibacillus-sphaericus', name: 'Lysinibacillus sphaericus', group: 'bacterium', look: 'Rods with a round spore that swells one end', size: '0.5–0.65 × 1.9–3.1 µm',
  renamed: 'Formerly Bacillus sphaericus.',
  views: [view('cells', 'Cells', V.bacteria({ L: [2, 3.1], W: 0.6, arr: r => r() < 0.35 ? 'chains' : 'single', chain: [2, 3], spore: 'terminal', swell: true, roundSpore: true, sporeRate: 0.65, flag: 'peri', motile: true, gram: 'pos', n: 12, seed: 92 },
    [['spore', 'Round spore swelling the end of the cell'], ['chain', 'Short chain of rods'], ['cell', 'Rod-shaped cell']]),
    'A slim Gram-positive rod. When it makes a spore, the spore is round (that is where "sphaericus" comes from) and sits at one end, swelling the cell like a drumstick. Cells stain purple while growing but can stain unevenly once they start making spores. Some strains swim; others do not.')],
  functions: ['insect_control', 'nitrogen_fixation'],
  F: (() => {
    const BAC = { title: 'BacDive 1532: Lysinibacillus sphaericus DSM 28 (type strain)', url: 'https://bacdive.dsmz.de/strain/1532' };
    const LPSN = { title: 'LPSN: Lysinibacillus sphaericus', url: 'https://lpsn.dsmz.de/species/lysinibacillus-sphaericus' };
    const DSMZ = { title: 'DSMZ catalogue: Lysinibacillus sphaericus DSM 28', url: 'https://www.dsmz.de/catalogues/details/culture/DSM-28.html' };
    const OT4 = { title: 'Genome sequence and description of the heavy metal tolerant bacterium Lysinibacillus sphaericus strain OT4b.31. Stand Genomic Sci 2013, 9:42-56', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3910547/' };
    const CBAM = { title: 'Genome sequence and description of the mosquitocidal and heavy metal tolerant strain Lysinibacillus sphaericus CBAM5. Stand Genomic Sci 10:2', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4317669/' };
    const UPM = { title: 'Zakry et al. 2012. Inoculation of Bacillus sphaericus UPMB-10 to young oil palm and measurement of its uptake of fixed nitrogen using the 15N isotope dilution technique. Microbes Environ 27:257-262', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4036051/' };
    const EPAFS = { title: 'US EPA fact sheet: Larvicides for mosquito control (copy hosted by the City of Albuquerque)', url: 'https://www.cabq.gov/environmentalhealth/documents/epa_larvicides.pdf/@@download/file/EPA%20Larvicides.pdf' };
    const VLX = { title: 'US EPA label: VectoLex FG Biological Larvicide Fine Granule, Reg. 73049-20 (2015)', url: 'https://www3.epa.gov/pesticides/chem_search/ppls/073049-00020-20150225.pdf' };
    return {
      name: 'Lysinibacillus sphaericus', amisName: 'Bacillus sphaericus', synonyms: ['Bacillus sphaericus'],
      nameNote: 'Moved from Bacillus to the new genus Lysinibacillus in 2007 (Ahmed et al.); LPSN lists Lysinibacillus sphaericus as the correct name. Product labels, the oil palm study and the Soil Recovery app still say Bacillus sphaericus.',
      taxonomy: { kingdom: 'Bacteria (LPSN kingdom: Bacillati)', phylum: 'Bacillota', class: 'Bacilli', order: 'Caryophanales (LPSN; older sources: Bacillales)', family: 'Caryophanaceae' },
      group: 'bacterium',
      cell: { gram: 'pos', shape: 'rod', arrangement: null,
        size: '0.52–0.65 × 1.9–3.1 µm, measured by electron microscope in two strains (OT4b.31 and CBAM5)',
        spores: 'Yes: round spores at the end of the cell, inside a swollen sporangium (strain CBAM5). Vegetative cells are Gram-positive; sporulating cells can stain Gram-variable.',
        motility: 'Varies: strain CBAM5 is motile, strain OT4b.31 is not', colony: null, sources: [CBAM, OT4, BAC] },
      oxygen: 'aerobic (BacDive: type strain DSM 28 is an aerobe)',
      habitat: 'Soil and other environments; the oil palm strain UPMB-10 came from oil palm roots in Malaysia.',
      growth: { temp: { min: 15, opt: 30, max: 45 }, ph: { min: 6, opt: null, max: 9 },
        note: 'Type strain (BacDive): grows at 22–45 °C, not at 10 or 55 °C; grows at pH 6 and 0–4% salt. Strain CBAM5: 15–40 °C, best at 30 °C, pH 6–9. Strain OT4b.31: pH 6–9, best at 30 °C.',
        sources: [BAC, CBAM, OT4] },
      roles: [
        { role: 'mosquito larvicide', evidence: 'product', text: 'First registered by the US EPA in 1991 against mosquito larvae. The larvae eat the bacteria, and the toxin damages their gut by binding to receptors found in insects but not in mammals. Sold as VectoLex (strain 2362, ABTS 1743); a treatment lasts about one to four weeks.', sources: [EPAFS, VLX] },
        { role: 'nitrogen fixation for young oil palm', evidence: 'field', text: 'In a field trial in Johor, Malaysia, strain UPMB-10 raked into the soil around young oil palms supplied about 63% of the nitrogen the palms took up over 8 months (15N method). With 67% of the normal nitrogen fertiliser, inoculated palms had more nitrogen and dry matter in their leaflets and rachis than uninoculated palms. Fruit yield was not measured.', sources: [UPM] },
        { role: 'heavy-metal tolerance (bioremediation research)', evidence: 'lab', text: 'Strains OT4b.31 and CBAM5 from Colombia tolerate heavy metals and are studied for cleaning polluted sites. Not a farm use yet.', sources: [OT4, CBAM] }
      ],
      applied: { text: 'Oil palm trial: a solid carrier inoculum (at least 10⁹ cells per gram) was raked into the top 5 cm of soil over 1 m² around each palm, then applied again four months later. Mosquito control: larvicides are applied to the water where mosquitoes breed.', sources: [UPM, EPAFS] },
      crops: { list: ['oil palm (young palms, field trial)'], sources: [UPM] },
      products: [
        { product: 'VectoLex FG Biological Larvicide', strain: '2362, serotype H5a5b, strain ABTS 1743', company: 'Valent BioSciences', note: 'US EPA Reg. 73049-20. A mosquito larvicide, not a soil inoculant.', source: VLX },
        { product: 'UPMB-10', strain: 'UPMB-10', company: 'Universiti Putra Malaysia (research strain)', note: 'Isolated from oil palm roots in Malaysia; tested as a nitrogen biofertiliser. We found no product on sale.', source: UPM }
      ],
      safety: { risk_group: '1 (German TRBA, DSMZ DSM 28)',
        human_health: 'Low risk. BacDive notes human infection only in single cases, and LPSN cites a 2022 list that counts it among established human pathogens, so people with weak immunity should take care. The US EPA calls its mosquito larvicides essentially nontoxic to humans when used by the label.',
        regulatory: 'US EPA registered as a mosquito larvicide since 1991.',
        advice: 'The VectoLex label (signal word CAUTION) says it causes moderate eye irritation: wear protective eyewear, avoid breathing the dust, and wash with soap and water after handling. Store in a cool, dry place.',
        level: 'low', sources: [DSMZ, BAC, LPSN, EPAFS, VLX] }
    };
  })() },

/* ---------------- Others ---------------- */
{ id: 'x-saccharopolyspora-spinosa', name: 'Saccharopolyspora spinosa', group: 'actino', look: 'Chains of spores in a spiny sheath', size: 'Hyphae 0.5–1 µm; spores 1 × 1.5 µm',
  views: [view('cells', 'Threads', V.saccharopolyspora(), 'An actinomycete: thin branching threads that end in chains of spores wrapped in a spiny sheath.')],
  functions: ['insect_control'], facts: { Use: 'Source of spinosad, an insecticide', Note: 'Products contain the fermentation product, not the live microbe' } },
{ id: 'x-acaulospora', name: 'Acaulospora', group: 'fungus', look: 'Spore on the side of a bladder\'s neck', size: 'Spores 50–400 µm',
  views: [view('cells', 'Spore', V.acaulospora(), 'A mycorrhizal fungus. A bladder (sporiferous saccule) forms first; the spore buds from the side of its neck, and the bladder empties into it.')],
  functions: ['mycorrhizal'], facts: { Note: 'Common in acid soils', Use: 'Arbuscular mycorrhizal fungus, like Glomus' } },
{ id: 'x-entrophospora', name: 'Entrophospora', group: 'fungus', look: 'Spore inside a bladder\'s neck', size: 'Spores 50–200 µm',
  views: [view('cells', 'Spore', V.acaulospora({ inside: true }), 'Like Acaulospora, but the spore forms inside the neck of the bladder.')],
  renamed: 'Its classification was revised recently; some species moved to other genera.',
  functions: ['mycorrhizal'], facts: { Note: 'Found in acid soils', Use: 'Arbuscular mycorrhizal fungus' } }
];

global.MS_EXTRAS = X;
})(window);
