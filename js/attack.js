/* "Attacking a pathogen" views for the biocontrol microbes in AMIS:
   how each one holds back a crop pathogen, as seen in the two standard lab tests
   (a dual-culture dish, and a slide of the meeting point under the microscope). */
(function () {
'use strict';
const V = MSArt.V, S = window.MS_SPECIMENS;
const FUS = { fill: '#E8C9D0', edge: '#F5E6EA', kind: 'fungus' };        // Fusarium: pinkish white, fluffy
const RHIZ = { fill: '#A98A62', edge: '#C9AE86', kind: 'fungus' };       // Rhizoctonia: brown
const BOT = { fill: '#9C9C90', edge: '#C2C2B6', kind: 'fungus' };        // Botrytis: grey
const TRI = { fill: '#4E9F62', edge: '#B9D9A8', rings: '#2F7A45', kind: 'fungus', spot: '#2F7A45' };
const BAC = { fill: '#EFE8D6', edge: 'rgba(110,95,60,.5)', kind: 'bact' };
const ACT = { fill: '#CFCBC0', edge: 'rgba(90,85,70,.5)', kind: 'bact', w: 12 };
const add = (ids, ...views) => [].concat(ids).forEach(id => { if (S[id]) S[id].views = S[id].views.concat(views.map(v => Object.assign({}, v))); });

/* Trichoderma: grows over the pathogen, and coils around its threads */
[1, 2, 3, 4, 5, 79].forEach(id => add(id,
  { id: 'attack', label: 'Against a pathogen', draw: V.dual({ a: TRI, b: RHIZ, rel: 'over', names: ['Trichoderma', 'Rhizoctonia'] }), cap: 'A dual-culture dish: Trichoderma (left) and the root-rot fungus Rhizoctonia (right) were started on the same dish. Trichoderma grows faster, meets the pathogen, then grows right over it and covers it with green spores.' },
  { id: 'coil', label: 'Coiling (close up)', draw: V.coil({ spore: '#4E9F62', pathName: 'Rhizoctonia hypha (brown, thick)' }), cap: 'Where they meet, under the microscope: Trichoderma threads wrap around the pathogen\'s hyphae, press hooks against them and release enzymes (chitinases, glucanases) that dissolve the wall. The pathogen thread empties and collapses. This is called mycoparasitism: a fungus feeding on another fungus.' }));

/* Clonostachys: a mycoparasite of grey mould */
add(60,
  { id: 'attack', label: 'Against a pathogen', draw: V.dual({ a: { fill: '#F1EDDF', edge: '#FFFFFF', kind: 'fungus', spot: '#D9D3BE' }, b: BOT, rel: 'over', names: ['Clonostachys', 'Botrytis'] }), cap: 'A dual-culture dish: Clonostachys rosea (left, white) against grey mould, Botrytis (right). It grows over the grey mould and stops it making spores.' },
  { id: 'coil', label: 'Coiling (close up)', draw: V.coil({ name: 'Clonostachys', path: '#8E8E84', pathEdge: '#5E5E56', pathName: 'Botrytis hypha', spore: '#EDE7D2' }), cap: 'Under the microscope, Clonostachys threads coil around grey-mould hyphae and break into them. It also lives quietly inside dead leaves, where grey mould would otherwise make its spores.' });

/* Antibiotic-making bacteria: a clear zone on the dish; swollen, burst tips under the microscope */
const zone = (id, nm, extra) => { const g = window.AMIS.find(m => m.id === id).genus || nm; add(id,
  { id: 'attack', label: 'Against a pathogen', draw: V.dual({ a: BAC, b: FUS, rel: 'zone', prod: 'a', names: [nm, 'Fusarium'] }), cap: `A dual-culture dish: ${nm} was streaked on the left, and a plug of Fusarium, a wilt fungus, put on the right. The bacteria release antifungal compounds into the agar, so the fungus stops growing well before it reaches them, leaving a clear zone. The wider the zone, the stronger the effect.${extra ? ' ' + extra : ''}` },
  { id: 'lysis', label: 'At the meeting point', draw: V.lysis({ name: g, seed: id }), cap: `Under the microscope at the edge of the clear zone: Fusarium hyphae that grow toward the ${g} cells swell at the tip, and some burst and leak their contents. Their walls and membranes are being broken down.` }); };
zone(6, 'B. subtilis', 'B. subtilis makes surfactin and iturin, which punch holes in fungal membranes.');
zone(7, 'B. amyloliquefaciens', 'It makes iturin, fengycin and surfactin.');
zone(8, 'B. velezensis', 'B. velezensis makes more iturin than most Bacillus, so its zones are often the widest.');
zone(11, 'B. licheniformis', 'It makes antifungal peptides and enzymes that break down fungal walls.');
zone(9, 'B. pumilus');
zone(15, 'P. polymyxa', 'Paenibacillus polymyxa makes fusaricidins, named for their effect on Fusarium.');
zone(52, 'P. elgii');
zone(42, 'B. cepacia', 'Burkholderia makes pyrrolnitrin, an antifungal that inspired the fungicide fludioxonil.');
zone(78, 'L. enzymogenes', 'Lysobacter makes enzymes that dissolve fungal walls, and the antifungal HSAF.');

/* Streptomyces and Micromonospora: the same test with thread-forming bacteria */
[[31, 'S. griseus'], [32, 'S. lydicus'], [33, 'S. viridosporus'], [74, 'Micromonospora']].forEach(([id, nm]) => add(id,
  { id: 'attack', label: 'Against a pathogen', draw: V.dual({ a: ACT, b: FUS, rel: 'zone', prod: 'a', names: [nm, 'Fusarium'] }), cap: `A dual-culture dish: ${nm} (left) against Fusarium (right). Actinomycetes are the source of most of the world's antibiotics; the clear zone shows the antifungal compounds spreading through the agar.` },
  { id: 'lysis', label: 'At the meeting point', draw: V.lysis({ actino: true, name: nm.startsWith('S.') ? 'Streptomyces' : nm, seed: id }), cap: `Under the microscope: thin ${nm} threads, and pathogen hyphae with swollen, bursting tips where the antifungal compounds reach them. ${id === 32 ? 'S. lydicus also makes chitinase, which digests fungal walls.' : ''}`.trim() }));

/* Pseudomonas fluorescens: starves the pathogen of iron; the siderophore glows under UV */
add(23,
  { id: 'attack', label: 'Against a pathogen', draw: V.dual({ a: { fill: '#E8E4B4', edge: 'rgba(110,105,60,.5)', kind: 'bact' }, b: { fill: '#B8A6B8', edge: '#CFC2CF', kind: 'fungus' }, rel: 'zone', prod: 'a', uv: true, glow: '#C6F25A', names: ['P. fluorescens', 'Fusarium'] }), cap: 'A dual-culture dish under UV light: P. fluorescens releases pyoverdine, a siderophore that grabs iron and glows yellow-green. It takes the iron the fungus needs, and it also makes the antifungal DAPG, so the pathogen stops short.' },
  { id: 'lysis', label: 'At the meeting point', draw: V.lysis({ name: 'Pseudomonas', col: '#6A6E5A', seed: 23 }), cap: 'Under the microscope: short rods crowding near a Fusarium hypha, whose tips swell and burst where the antifungal DAPG reaches them.' });

/* Serratia and P. putida: chitinase and siderophores */
add(41, { id: 'attack', label: 'Against a pathogen', draw: V.dual({ a: { fill: '#C8443A', edge: 'rgba(120,40,30,.5)', kind: 'bact' }, b: FUS, rel: 'zone', prod: 'a', names: ['S. marcescens', 'Fusarium'] }), cap: 'A dual-culture dish: Serratia marcescens (red streak) against Fusarium. It makes chitinases that digest fungal walls, so the fungus stops short.' });
add(24, { id: 'attack', label: 'Against a pathogen', draw: V.dual({ a: { fill: '#E6E2BC', edge: 'rgba(110,105,60,.5)', kind: 'bact' }, b: FUS, rel: 'zone', prod: 'a', uv: true, glow: '#C6F25A', names: ['P. putida', 'Fusarium'] }), cap: 'A dual-culture dish under UV light: P. putida releases a glowing siderophore that takes up the iron around it, so a pathogen nearby grows poorly.' });
})();
