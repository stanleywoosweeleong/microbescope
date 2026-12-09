# Translation rules — MicrobeScope

Context: MicrobeScope is a free teaching web app for farmers in Malaysia. It shows what farm microbes (beneficial
bacteria, fungi, mycorrhiza, biofertiliser and biocontrol products) and crop pathogens (fungal, bacterial and viral
crop diseases, nematodes) look like under a microscope, with sourced facts: size, Gram stain, where they grow, what
they do on the farm, safety, and whether they can be mixed in a spray tank with copper, fungicides, fertiliser and
so on. Audience: practical farmers and extension officers, not scientists. Write plainly and naturally, like a good
agricultural extension leaflet. Do not translate word for word; keep the meaning exact.

**Safety text must stay exactly as strong as the English.** Warnings ("Do not…", "can infect people", "not for farm
use", "keep away from…", risk groups) must not be softened, shortened or dropped. Numbers, limits and "not tested"
statements must keep their meaning.

Input: a JSON object {id: English string}. Output: a JSON object {id: translated string} with EXACTLY the same ids,
one translation for every id, nothing extra.

Hard rules (a script checks these; failures are sent back):
1. Placeholders {0}, {1}, … stand for numbers or scientific names (e.g. "<i>{0}</i> is killed" → {0} is a microbe
   name such as Bacillus subtilis). Every placeholder in the source must appear exactly once in the translation.
   You may move them to fit the grammar. Never write numbers or names in their place, never add new placeholders.
2. Keep every HTML tag exactly as written (same tag names and attributes): <b>, <i>, <br>, <small>, <sub>, <sup>,
   <span class="…">, <a href="…">. Translate only the text between tags. Keep entities (&amp; &lt; &gt; &quot;) as
   entities. Keep the same number of each tag.
3. Keep in English (do not translate): scientific names in italics or in Latin (Bacillus, Trichoderma harzianum,
   Fusarium oxysporum f. sp. cubense, "var. kurstaki"), strain codes (QST 713, GB03, T-22), product and brand names
   (Serenade, RootShield, BotaniGard, Mycotal, Trianum, EM-1, Agri-Mycin…), company and organisation names and
   abbreviations (EPA, DSMZ, TRBA, BacDive, CABI, EPPO, AMIS, MARDI, DOA, FAO, WHO, Koppert, Bayer, Valent…), titles
   of papers or websites, "MicrobeScope", "Soil Recovery", "Woo Brothers", "woobrothers.my". Chemical active
   ingredient names may be translated if a standard name exists (铜 / kuprum; 链霉素 / streptomisin), otherwise keep.
4. Units and symbols stay: µm, nm, mm, cm, °C, pH, %, ×, CFU/cfu, L, mL, g, kg, ha. Abbreviations stay: AMF, PSB,
   PGPR, N, P, K, DNA, RNA, 3D, EC. In Chinese use 公顷 for ha, Malay "ha"/"hektar".
5. If a string is just a label or a button ("Size", "Shape", "Look at", "Next", "All", "Clear halo = slime capsule"),
   translate it as a short UI label. Microscope picture labels must stay short (they sit in small boxes).
6. Text with "→" or "·" or "/" separators: keep the symbols in place.
7. Chinese: use full-width Chinese punctuation (，。：；（）“”) in Chinese sentences, but no space between Chinese and a
   placeholder is needed; keep a space between a placeholder and following Latin text or a unit when English has one.
   Write Simplified Chinese (简体). Traditional is generated from it automatically, so do not mix scripts.
8. Malay: standard Bahasa Malaysia (not Indonesian: "kulat" not "jamur", "racun" not "pestisida" in plain text is
   fine, "baja" not "pupuk", "ujian" not "uji coba", "makmal" not "laboratorium").
9. Output must be valid JSON (escape double quotes inside strings as \", no trailing commas). Write it with the Write
   tool to the output path given. You may write it in parts and merge, but the final file must be one JSON object.

Terminology (use consistently):
| English | 简体中文 | Bahasa Melayu |
|---|---|---|
| Microscope / Size ruler / Tank mix / Quiz / About (app sections) | 显微镜 / 大小标尺 / 桶混检查 / 测验 / 关于 | Mikroskop / Pembaris Saiz / Campuran Tangki / Kuiz / Perihal |
| beneficial microbes / farm helpers | 有益微生物 / 农场好帮手 | mikrob berfaedah / pembantu ladang |
| pathogen / crop pathogen / crop disease | 病原菌 / 作物病原菌 / 作物病害 | patogen / patogen tanaman / penyakit tanaman |
| ferment spoiler | 发酵污染菌 | perosak fermentasi |
| bacterium, bacteria | 细菌 | bakteria |
| fungus, fungi | 真菌 | kulat |
| actinomycete (thread-forming bacterium) | 放线菌（形成菌丝的细菌） | aktinomiset (bakteria berbenang) |
| yeast | 酵母菌 | yis |
| water mould (oomycete) | 水霉（卵菌） | kulat air (oomiset) |
| virus / viroid / phytoplasma | 病毒 / 类病毒 / 植原体 | virus / viroid / fitoplasma |
| nematode (tiny worm) | 线虫 | nematod |
| mycorrhizal fungi (AMF) | 菌根菌 (AMF) | kulat mikoriza (AMF) |
| phosphate-solubilising bacteria (PSB) | 溶磷菌 (PSB) | bakteria pelarut fosfat (PSB) |
| nitrogen-fixing / fixes nitrogen / root nodule | 固氮 / 固定氮素 / 根瘤 | pengikat nitrogen / mengikat nitrogen / nodul akar |
| biofertiliser / biocontrol / biopesticide | 生物肥料 / 生物防治 / 生物农药 | baja bio / kawalan biologi / racun perosak bio |
| plant growth promoter (PGPR) | 植物促生菌 (PGPR) | penggalak pertumbuhan tanaman (PGPR) |
| Gram stain / Gram-positive (purple) / Gram-negative (pink) | 革兰氏染色 / 革兰氏阳性（紫色）/ 革兰氏阴性（粉红色） | pewarnaan Gram / Gram-positif (ungu) / Gram-negatif (merah jambu) |
| spore / endospore / resting spore / zoospore | 孢子 / 芽孢 / 休眠孢子 / 游动孢子 | spora / endospora / spora rehat / zoospora |
| hypha, hyphae / threads | 菌丝 | hifa / benang kulat |
| flagella / capsule / slime | 鞭毛 / 荚膜 / 黏液 | flagela / kapsul / lendir |
| colony / petri dish / dish test / dual-culture dish | 菌落 / 培养皿 / 平板对峙试验 / 对峙培养皿 | koloni / piring petri / ujian piring / piring kultur dwi |
| eyepiece / magnification / zoom | 目镜 / 放大倍数 / 缩放 | kanta mata / pembesaran / zum |
| stain / live (unstained) | 染色 / 活体（未染色） | pewarna / hidup (tanpa pewarna) |
| spray tank / tank mix / jar test | 喷雾桶 / 桶混 / 小瓶试混 | tangki semburan / campuran tangki / ujian balang |
| copper fungicide / fungicide / insecticide / herbicide / nematicide / antibiotic | 铜制杀菌剂 / 杀菌剂 / 杀虫剂 / 除草剂 / 杀线虫剂 / 抗生素 | racun kulat kuprum / racun kulat / racun serangga / racun rumpai / racun nematod / antibiotik |
| urea / nitrogen fertiliser / chlorinated water | 尿素 / 氮肥 / 含氯自来水 | urea / baja nitrogen / air berklorin |
| registered product | 已登记产品 | produk berdaftar |
| Field trials / Registered product / Pot or greenhouse trials / Lab tests only (evidence labels) | 田间试验 / 已登记产品 / 盆栽或温室试验 / 仅实验室测试 | Ujian ladang / Produk berdaftar / Ujian pasu atau rumah hijau / Ujian makmal sahaja |
| risk group (biosafety) | 风险等级 | kumpulan risiko |
| Sources / Evidence / Advice / Safety | 资料来源 / 证据 / 建议 / 安全 | Sumber / Bukti / Nasihat / Keselamatan |
| wilt / rot / root rot / blight / mildew / powdery mildew / downy mildew | 枯萎病 / 腐烂病 / 根腐病 / 疫病 / 霉病 / 白粉病 / 霜霉病 | layu / reput / reput akar / hawar / cendawan / cendawan tepung / cendawan berbulu |
| damping-off / leaf spot / anthracnose / canker / mosaic / leaf curl / scab / smut / rust | 猝倒病 / 叶斑病 / 炭疽病 / 溃疡病 / 花叶病 / 卷叶病 / 疮痂病 / 黑粉病 / 锈病 | rebah anak benih / bintik daun / antraknos / kanker / mozek / keriting daun / kudis / penyakit smut / karat |
| crops: chilli, tomato, cucumber, eggplant, okra (bhendi), durian, oil palm, rubber, banana, pineapple, papaya, rice, maize, citrus | 辣椒、番茄、黄瓜、茄子、秋葵、榴莲、油棕、橡胶、香蕉、菠萝、木瓜、水稻、玉米、柑橘 | cili, tomato, timun, terung, bendi, durian, kelapa sawit, getah, pisang, nanas, betik, padi, jagung, sitrus |

Virus and disease names: Chinese — use the standard Chinese name (e.g. Cucumber mosaic virus → 黄瓜花叶病毒;
Fusarium wilt of banana → 香蕉枯萎病). Malay — use the Malay name used by Malaysian agencies when you know it
(e.g. "Virus mozek timun"); otherwise translate descriptively. If you are unsure of a virus's official name, a
clear descriptive translation is fine; keep any abbreviation like (CMV).
