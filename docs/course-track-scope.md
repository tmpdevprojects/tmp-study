# TMP Study expanded course and track scope

**Status:** scope enumeration is complete. All 364 verified identities now have official HTTPS URLs matched by exact board/qualification/subject/course-code against the existing audit records. Sol and Luna have each produced a separate 21-item, seven-board pilot marked `pilot-not-published`. A resumable all-board generator has started a smoke run for one topic on each board; the full 1,722-topic target is not yet authored. Cambridge topic mappings remain provisional and excluded.

The authoring target is **50 flashcards and 54 questions per topic unit**. A topic unit is one unique mapped topic under a valid board, qualification, subject, course variant, and applicable track combination. The roster preserves exact course variants where the audit expanded them. Each entry carries a deterministic bank key so separate specifications and tracks cannot collapse into one subject-level bank.

## Totals

| Board | Base keys | Base topic units | Expanded topic units | Added units | Track/route packs | Status |
|---|---:|---:|---:|---:|---:|---|
| aqa | 55 | 275 | 330 | 55 | 20 | Audited |
| ccea | 49 | 223 | 263 | 40 | 16 | Audited |
| eduqas | 18 | 85 | 90 | 5 | 2 | Audited |
| ocr | 58 | 277 | 342 | 65 | 18 | Audited |
| pearson | 38 | 176 | 201 | 25 | 10 | Audited |
| scotland | 48 | 206 | 206 | 0 | 0 | No eligible track expansion found |
| wjec | 55 | 265 | 290 | 25 | 10 | Audited |
| cambridge | 50 | 250 | 255 | 5 | 5 | Provisional topic mapping |

**Seven audited boards:** 321 board–subject–qualification keys, 1,507 base topic units, 1,722 expanded topic units, and 76 verified course-track packs. At the target quantity, this means **86,100 flashcards + 92,988 questions = 179,088 planned items**.

**Including Cambridge International provisionally:** 371 keys, 1,757 base topic units, 1,977 expanded topic units, and 81 route/track packs (76 verified + 5 provisional). This means up to **98,850 flashcards + 106,758 questions = 205,608 planned items**. Cambridge adds 255 provisional topic units; its route set is sourced, but topic-to-syllabus alignment remains unverified.

Implementation note: the public v2 bank loader and course selectors now use the exact roster identity, including course variant and track/tier dimensions; progress, bookmarks, saved courses, reviews, quizzes, and lessons are scoped to that identity. The loader requires matching roster topics, HTTPS sources, valid content, and exactly 50 flashcards plus 54 questions per topic. The public bank manifest remains empty until a complete pack passes validation.
The 50-card/54-question counts are planned quantities, not yet complete authored content. Two non-published pilots each contain 21 items total across one exact identity per verified board (two cards and one question each); neither is a complete bank. The measured Luna pilot used 1,788 prompt and 1,329 completion tokens and cost an estimated $0.000843 at its live catalog rates; linear extrapolation to the 179,088-item target is about $7.19 and is only a planning estimate. Existing AQA GCSE Mathematics Algebra inventory (300 cards and 300 questions) remains legacy content and is not included as a validated new pack.

## Counting and identity rules

- Foundation and Higher are separate packs wherever the official course documents support them. Combined Science routes and separate Biology/Chemistry/Physics (Triple Science) routes are kept distinct; where both apply, they are separate dimensions represented by the exact course variant plus tier.
- A course variant is identified using the awarding board, qualification, subject, audited course/specification title, and track label. The topic-level CSV provides `bank_key` values in the form `board_id:qualification_slug:subject_id:course_variant_id:track_id`.
- Topics are limited to those in the reconciled baseline roster. No unsupported topic was added to create an expansion.
- Non-expanded rows remain one baseline course-topic unit with `Default / unexpanded route`; this does not imply that every possible course-code option is a distinct tier pack.
- Cambridge Core/Extended was not counted as a Foundation/Higher tier. Cambridge’s five science route packs are provisional because the topic mappings remain provisional.
- Tier names for some CCEA language courses apply to written/listening/reading components while speaking has different component structure; the course packs represent the mapped revision bank, not every possible component-entry permutation.

## Exact audited course-track packs

### aqa — verified_current_tracks

Base 275 → expanded 330 topic units; added 55.

The roster contains 55 AQA rows and 275 mapped roster-topic units. Base_topic_units deduplicates by (board_id, qualification, subject_id, topic), so a topic appearing on a row with multiple course codes is counted once at baseline. Expanded_topic_units counts one combination per bank-topic-default route for rows without an applicable tier, and one per eligible specification × roster topic × exact tier for tiered routes. Ten current GCSE specifications are tiered: Maths (1), Combined Science Trilogy and Synergy (2 distinct specifications), separate Biology/Chemistry/Physics (3 separate subject routes), and French, German, Spanish and Chinese (Mandarin) (4). This yields 20 independent packs × 5 mapped topics = 100 tracked combinations. The other 230 baseline topic units remain single-route, giving 330 expanded units and 55 added units. The separate-science specifications remain distinct from Combined Science; Combined Science Trilogy and Synergy are also kept distinct from each other. No unsupported topics were added.

- **GCSE Mathematics (8300) — Foundation tier** (`mathematics`; 5 topics).
  Topics: Algebra; Geometry & measures; Graphs & functions; Number & ratio; Probability & statistics.
  Confidence: High — the current AQA specification expressly states Foundation and Higher tiers and lists entry code 8300F..
  Official sources: [ 1 ]   [ 2 ].
- **GCSE Mathematics (8300) — Higher tier** (`mathematics`; 5 topics).
  Topics: Algebra; Geometry & measures; Graphs & functions; Number & ratio; Probability & statistics.
  Confidence: High — the current AQA specification expressly states Foundation and Higher tiers and lists entry code 8300H..
  Official sources: [ 1 ]   [ 2 ].
- **GCSE Combined Science: Trilogy (8464) — Foundation tier** (`combined-science`; 5 topics).
  Topics: Atomic structure; Cell biology; Ecology; Energy; Forces.
  Confidence: High — the AQA specification at a glance labels its papers Foundation and Higher; the current AQA entry-code document identifies the 8464F route..
  Official sources: [ 3 ]   [ 4 ].
- **GCSE Combined Science: Trilogy (8464) — Higher tier** (`combined-science`; 5 topics).
  Topics: Atomic structure; Cell biology; Ecology; Energy; Forces.
  Confidence: High — the AQA specification at a glance labels its papers Foundation and Higher; the current AQA entry-code document identifies the 8464H route..
  Official sources: [ 3 ]   [ 4 ].
- **GCSE Combined Science: Synergy (8465) — Foundation tier** (`combined-science`; 5 topics).
  Topics: Atomic structure; Cell biology; Ecology; Energy; Forces.
  Confidence: High — AQA's Synergy specification lists Foundation entry code 8465F; the official specification and 2025/26 entry codes confirm this is a separate Combined Science course..
  Official sources: [ 5 ]   [ 6 ]   [ 4 ].
- **GCSE Combined Science: Synergy (8465) — Higher tier** (`combined-science`; 5 topics).
  Topics: Atomic structure; Cell biology; Ecology; Energy; Forces.
  Confidence: High — AQA's Synergy specification lists Higher entry code 8465H; the official specification and 2025/26 entry codes confirm this is a separate Combined Science course..
  Official sources: [ 5 ]   [ 6 ]   [ 4 ].
- **GCSE Biology (8461; separate Triple subject route) — Foundation tier** (`biology`; 5 topics).
  Topics: Bioenergetics; Cell biology; Ecology; Infection & response; Organisation.
  Confidence: High — AQA's 2025/26 official entry-code document lists Biology 8461F and distinguishes Biology from both Combined Science routes..
  Official sources: [ 7 ]   [ 4 ].
- **GCSE Biology (8461; separate Triple subject route) — Higher tier** (`biology`; 5 topics).
  Topics: Bioenergetics; Cell biology; Ecology; Infection & response; Organisation.
  Confidence: High — AQA's 2025/26 official entry-code document lists Biology 8461H and distinguishes Biology from both Combined Science routes..
  Official sources: [ 7 ]   [ 4 ].
- **GCSE Chemistry (8462; separate Triple subject route) — Foundation tier** (`chemistry`; 5 topics).
  Topics: Atomic structure; Bonding; Organic chemistry; Quantitative chemistry; Rates & equilibrium.
  Confidence: High — AQA's GCSE Chemistry specification identifies Foundation and Higher papers; the official 2025/26 entry-code document confirms the separate 8462F route..
  Official sources: [ 8 ]   [ 4 ].
- **GCSE Chemistry (8462; separate Triple subject route) — Higher tier** (`chemistry`; 5 topics).
  Topics: Atomic structure; Bonding; Organic chemistry; Quantitative chemistry; Rates & equilibrium.
  Confidence: High — AQA's GCSE Chemistry specification identifies Foundation and Higher papers; the official 2025/26 entry-code document confirms the separate 8462H route..
  Official sources: [ 8 ]   [ 4 ].
- **GCSE Physics (8463; separate Triple subject route) — Foundation tier** (`physics`; 5 topics).
  Topics: Electricity; Energy; Forces & motion; Particle model; Waves.
  Confidence: High — AQA's GCSE Physics specification identifies Foundation and Higher papers; the official 2025/26 entry-code document confirms the separate 8463F route..
  Official sources: [ 9 ]   [ 4 ].
- **GCSE Physics (8463; separate Triple subject route) — Higher tier** (`physics`; 5 topics).
  Topics: Electricity; Energy; Forces & motion; Particle model; Waves.
  Confidence: High — AQA's GCSE Physics specification identifies Foundation and Higher papers; the official 2025/26 entry-code document confirms the separate 8463H route..
  Official sources: [ 9 ]   [ 4 ].
- **GCSE French (8652) — Foundation tier** (`french`; 5 topics).
  Topics: Grammar; Identity & culture; Local area; School & work; Speaking & writing.
  Confidence: High — the current AQA French specification expressly sets Foundation and Higher tiers and requires all four papers at one tier; the course page lists current 8652 exams..
  Official sources: [ 1 0 ]   [ 1 1 ].
- **GCSE French (8652) — Higher tier** (`french`; 5 topics).
  Topics: Grammar; Identity & culture; Local area; School & work; Speaking & writing.
  Confidence: High — the current AQA French specification expressly sets Foundation and Higher tiers and requires all four papers at one tier; the course page lists current 8652 exams..
  Official sources: [ 1 0 ]   [ 1 1 ].
- **GCSE German (8662) — Foundation tier** (`german`; 5 topics).
  Topics: Grammar; Identity & culture; Local area; School & work; Speaking & writing.
  Confidence: High — AQA labels German 8662 Current, identifies Foundation and Higher tiers, and states all four papers must be taken at the same tier..
  Official sources: [ 1 2 ]   [ 1 3 ].
- **GCSE German (8662) — Higher tier** (`german`; 5 topics).
  Topics: Grammar; Identity & culture; Local area; School & work; Speaking & writing.
  Confidence: High — AQA labels German 8662 Current, identifies Foundation and Higher tiers, and states all four papers must be taken at the same tier..
  Official sources: [ 1 2 ]   [ 1 3 ].
- **GCSE Spanish (8692) — Foundation tier** (`spanish`; 5 topics).
  Topics: Grammar; Identity & culture; Local area; School & work; Speaking & writing.
  Confidence: High — AQA labels Spanish 8692 Current, identifies Foundation and Higher tiers, and states all four papers must be taken at the same tier..
  Official sources: [ 1 4 ]   [ 1 5 ].
- **GCSE Spanish (8692) — Higher tier** (`spanish`; 5 topics).
  Topics: Grammar; Identity & culture; Local area; School & work; Speaking & writing.
  Confidence: High — AQA labels Spanish 8692 Current, identifies Foundation and Higher tiers, and states all four papers must be taken at the same tier..
  Official sources: [ 1 4 ]   [ 1 5 ].
- **GCSE Chinese (Mandarin) (8673) — Foundation Tier** (`mandarin`; 5 topics).
  Topics: Characters & pinyin; Culture; Everyday communication; Grammar; Speaking & writing.
  Confidence: High — the official specification expressly identifies Foundation Tier; AQA's official key dates list 8673 examination papers in the June 2027 series..
  Official sources: [ 1 6 ]   [ 1 7 ].
- **GCSE Chinese (Mandarin) (8673) — Higher Tier** (`mandarin`; 5 topics).
  Topics: Characters & pinyin; Culture; Everyday communication; Grammar; Speaking & writing.
  Confidence: High — the official specification expressly identifies Higher Tier; AQA's official key dates list 8673 examination papers in the June 2027 series..
  Official sources: [ 1 6 ]   [ 1 7 ].

**Exclusions and unresolved notes**
- No additional current rostered qualification with Foundation/Higher was confirmed beyond the 10 GCSE course specifications enumerated in the packs. Other GCSE roster rows checked and not expanded because their current specification/course route does not offer an F/H tier: art-design (8201–8206), business (8132), citizenship (8100), computer-science (8525), design-technology (8552), drama (8261), economics (8136), english-language (8700), english-literature (8702), food-nutrition (8585), geography (8035), history (8145), media-studies (8572), music (8271), physical-education (8582), psychology (8182), religious-studies (8062/8063), sociology (8192).
- All 27 A-level roster rows were checked but excluded from tier expansion: AQA's mapped A-level qualifications are not Foundation/Higher-tier GCSE assessment routes. Their multiple course codes/options (e.g. art/design, English, Business, Design Technology) were not treated as tiers.
- Vocational business codes 1831 and 1832 were not expanded; they are distinct Applied General award sizes, not F/H tiers.
- The roster contains Combined Science codes 8464 and 8465 on one combined-science row. They are treated as two distinct current Combined Science specifications (Trilogy and Synergy), each with its own Foundation and Higher packs. They are not crossed with the separate Biology/Chemistry/Physics 8461/8462/8463 subject routes.
- No Intermediate tier was confirmed for the included current AQA courses. Legacy or historical tier schemes were not carried forward as current tracks.
- AQA offers other tiered courses outside the supplied roster (for example GCSE Bengali 8638); these were not added because the roster is authoritative. No Scottish National 5/Higher/Advanced Higher or Cambridge Core/Extended route is represented in the AQA row set, and none was counted as F/H.
- Topic labels and counts in every pack are copied only from the supplied roster mapping; they are catalogue topic starters, not claims of complete AQA specification coverage.

### ccea — verified-current-tier-expansion

Base 223 → expanded 263 topic units; added 40.

Processed all CCEA rows in the supplied roster. The base count is deduplicated by qualification × subject_id × mapped topic (course_codes grouped within a roster row do not create extra units): 223 topic units across 49 roster rows. Eight GCSE subject rows have confirmed F/H or science routes: Mathematics; Combined Science Double Award; Biology; Chemistry; Physics; French; Spanish; German. Each has five roster-mapped topics. Each confirmed row yields Foundation and Higher packs; biology/chemistry/physics are explicitly labeled as separate Triple Science subject routes. Thus 8 × 5 = 40 additional bank-topic-track combinations, giving 223 + 40 = 263 expanded topic units. Source checks reused the audit's official CCEA course/specification URLs; current CCEA subject pages and specifications were checked directly. Topic names are restricted to the roster. CCEA science specs identify Foundation/Higher written and practical assessment tiers; the learning-bank tier packs represent coverage, not multiplication into every possible unit-by-unit entry combination.

- **GCSE Mathematics — Foundation Tier** (`mathematics`; 5 topics).
  Topics: Algebra; Geometry & measures; Graphs & functions; Number & ratio; Probability & statistics.
  Confidence: high.
  Official sources: [ 1 8 ]   [ 1 9 ].
- **GCSE Mathematics — Higher Tier** (`mathematics`; 5 topics).
  Topics: Algebra; Geometry & measures; Graphs & functions; Number & ratio; Probability & statistics.
  Confidence: high.
  Official sources: [ 1 8 ]   [ 1 9 ].
- **GCSE Science Double Award — Combined Science — Foundation Tier** (`combined-science`; 5 topics).
  Topics: Atomic structure; Cell biology; Ecology; Energy; Forces.
  Confidence: high.
  Official sources: [ 2 0 ]   [ 2 1 ].
- **GCSE Science Double Award — Combined Science — Higher Tier** (`combined-science`; 5 topics).
  Topics: Atomic structure; Cell biology; Ecology; Energy; Forces.
  Confidence: high.
  Official sources: [ 2 0 ]   [ 2 1 ].
- **GCSE Biology — Triple Science — Biology — Foundation Tier** (`biology`; 5 topics).
  Topics: Bioenergetics; Cell biology; Ecology; Infection & response; Organisation.
  Confidence: high.
  Official sources: [ 2 2 ]   [ 2 3 ].
- **GCSE Biology — Triple Science — Biology — Higher Tier** (`biology`; 5 topics).
  Topics: Bioenergetics; Cell biology; Ecology; Infection & response; Organisation.
  Confidence: high.
  Official sources: [ 2 2 ]   [ 2 3 ].
- **GCSE Chemistry — Triple Science — Chemistry — Foundation Tier** (`chemistry`; 5 topics).
  Topics: Atomic structure; Bonding; Organic chemistry; Quantitative chemistry; Rates & equilibrium.
  Confidence: high.
  Official sources: [ 2 4 ]   [ 2 5 ].
- **GCSE Chemistry — Triple Science — Chemistry — Higher Tier** (`chemistry`; 5 topics).
  Topics: Atomic structure; Bonding; Organic chemistry; Quantitative chemistry; Rates & equilibrium.
  Confidence: high.
  Official sources: [ 2 4 ]   [ 2 5 ].
- **GCSE Physics — Triple Science — Physics — Foundation Tier** (`physics`; 5 topics).
  Topics: Electricity; Energy; Forces & motion; Particle model; Waves.
  Confidence: high.
  Official sources: [ 2 6 ]   [ 2 7 ].
- **GCSE Physics — Triple Science — Physics — Higher Tier** (`physics`; 5 topics).
  Topics: Electricity; Energy; Forces & motion; Particle model; Waves.
  Confidence: high.
  Official sources: [ 2 6 ]   [ 2 7 ].
- **GCSE French — Foundation Tier** (`french`; 5 topics).
  Topics: Grammar; Identity & culture; Local area; School & work; Speaking & writing.
  Confidence: high.
  Official sources: [ 2 8 ]   [ 2 9 ].
- **GCSE French — Higher Tier** (`french`; 5 topics).
  Topics: Grammar; Identity & culture; Local area; School & work; Speaking & writing.
  Confidence: high.
  Official sources: [ 2 8 ]   [ 2 9 ].
- **GCSE Spanish — Foundation Tier** (`spanish`; 5 topics).
  Topics: Grammar; Identity & culture; Local area; School & work; Speaking & writing.
  Confidence: high.
  Official sources: [ 3 0 ]   [ 3 1 ].
- **GCSE Spanish — Higher Tier** (`spanish`; 5 topics).
  Topics: Grammar; Identity & culture; Local area; School & work; Speaking & writing.
  Confidence: high.
  Official sources: [ 3 0 ]   [ 3 1 ].
- **GCSE German — Foundation Tier** (`german`; 5 topics).
  Topics: Grammar; Identity & culture; Local area; School & work; Speaking & writing.
  Confidence: high.
  Official sources: [ 3 2 ]   [ 3 3 ].
- **GCSE German — Higher Tier** (`german`; 5 topics).
  Topics: Grammar; Identity & culture; Local area; School & work; Speaking & writing.
  Confidence: high.
  Official sources: [ 3 2 ]   [ 3 3 ].

**Exclusions and unresolved notes**
- GCSE Mathematics: verified as exactly two official tiers, Foundation and Higher; the current specification does not require or publish an Intermediate tier.
- CCEA GCSE Science Single Award was checked in the official science catalogue but excluded because there is no Single Award Science row in the supplied roster, so no unrostered route or topics were added.
- Combined Science and the three separate GCSE science subjects were expanded as distinct routes: one Double Award Combined route and Biology, Chemistry, and Physics as separate Triple Science subject routes. No Combined × Triple cross-product was created. The Double Award specification permits unit entries at different tiers; the two bank packs identify tier-specific revision coverage, not every possible mixed-tier unit-entry permutation.
- GCSE French, Spanish, and German have Foundation/Higher entry for the written listening, reading, and writing assessments; Speaking is a single-tier component. The packs use the official course tier names and do not imply a separately tiered speaking assessment.
- No additional Foundation/Higher pack was evidenced for other rostered CCEA GCSE/GCE entries. GCE AS and A2 are qualification stages, not Foundation/Higher tiers. The GCSE Further Mathematics, English, arts, humanities, and other remaining rows were not multiplied without official specification evidence of a relevant tier/route.
- Vocational Occupational Studies Level 1 and Level 2 are distinct qualification levels, not Foundation/Higher tiers, and were not expanded as F/H packs. No additional Intermediate tier was evidenced in the applicable specifications.

### eduqas — confirmed

Base 85 → expanded 90 topic units; added 5.

Used the supplied roster as the authoritative topic and row set. Counted each unique (board_id, qualification, subject_id, topic) once for the base: 85 Eduqas bank-topic units across 18 rows. Only the GCSE Mathematics row (5 roster topics; C300QS) has supported Foundation/Higher tracks. Expanded those five topics into Foundation and Higher, for 10 combinations, while leaving all other 80 base units single-route: 80 + 10 = 90 expanded units; added_units = 90 - 85 = 5. Track labels are the official tier names; tier-specific qualification entry codes are C300PF and C300PH. No unsupported science or language rows/topics were added. The prior audit establishes the roster’s course availability and current-cycle context; tier applicability was checked against the official Eduqas pages/specifications linked above.

- **GCSE Mathematics (roster course code C300QS) — Foundation** (`mathematics`; 5 topics).
  Topics: Algebra; Geometry & measures; Graphs & functions; Number & ratio; Probability & statistics.
  Confidence: high — Eduqas’s current GCSE Mathematics course page identifies C300PF as Foundation Tier; the official specification requires learners to take both components at either Foundation or Higher tier..
  Official sources: [ 3 4 ]   [ 3 5 ]   [ 3 6 ].
- **GCSE Mathematics (roster course code C300QS) — Higher** (`mathematics`; 5 topics).
  Topics: Algebra; Geometry & measures; Graphs & functions; Number & ratio; Probability & statistics.
  Confidence: high — Eduqas’s current GCSE Mathematics course page identifies C300PH as Higher Tier; the official specification requires learners to take both components at either Foundation or Higher tier. The course page lists only Foundation and Higher tier codes; no Intermediate tier is shown or specified..
  Official sources: [ 3 4 ]   [ 3 5 ]   [ 3 6 ].

**Exclusions and unresolved notes**
- GCSE English Language (C700QS): checked and excluded; the official specification expressly says the assessment is untiered. [37]
- GCSE English Literature (C720QS): checked and excluded; the official specification expressly says the assessment is untiered. [38]
- GCSE Business (C510QS), Design and Technology (C600QS), Drama (C690QS), Geography A (C111QS), Geography B (C112QS), and History (C100QS): checked against the official specifications listed below; none provides evidence of Foundation/Higher entry tracks or tier-specific entry codes, so each remains one baseline roster row rather than being expanded. This is a conservative conclusion from the audited specification structures, not an assertion that every document uses the literal word ‘untiered’. [39] ; [40] ; [41] ; [42] ; [43] ; [44]
- No Combined Science, GCSE Biology, GCSE Chemistry, GCSE Physics, or other science-route topic row appears in the supplied Eduqas roster; therefore no Combined/Triple route pack can be constructed from this roster. No science course is inferred from other boards or app topics.
- No GCSE language row appears in the Eduqas roster. French is present only as A-level French, so it does not create a GCSE Foundation/Higher language pack. The Eduqas A-level rows (Biology, Business, Economics, French, Geography, Law, Psychology, Sociology) are distinct A-level qualifications and were not treated as GCSE-style Foundation/Higher tracks.
- The Level 1/2 Vocational Award in Construction and the Built Environment (E819QA) and T Level Building Services Engineering for Construction (D913Q0) are separate qualification routes, not Foundation/Higher tiers; no supported tier expansion was identified for their mapped topics.
- No Intermediate mathematics tier was counted: the current Eduqas course page lists C300PF Foundation Tier and C300PH Higher Tier, and the specification describes those two tiers only.

### ocr — verified_conservative

Base 277 → expanded 342 topic units; added 65.

Filtered the supplied roster to OCR only (58 rows). base_topic_units=277 counts each distinct roster row-topic once, before tier or course-variant expansion. The applicable rows are GCSE Mathematics (5 topics), Combined Science (5), Biology (5), Chemistry (5), and Physics (5). Each roster row groups current course codes; expanded independently for the applicable code-level specifications: J560 (2 tiers), Combined J250/J260 (each 2 tiers), and separate science Biology/Chemistry/Physics A/B J247/J257/J248/J258/J249/J259 (each 2 tiers). This yields 18 independently deliverable packs × 5 mapped topics = 90 expanded units for applicable rows; the remaining 252 roster topic units stay single, totaling 342. Added units = 342 − 277 = 65. Course-code variants that share a roster row do not duplicate the base topic identity; they become distinct packs only where their own specification/course route supports a tier. Topic names are copied only from the matching roster row, without adding any unmapped specification content. OCR officially names the science courses as separate sciences; 'Triple route' here denotes taking separate Biology, Chemistry and Physics rather than Combined Science.

- **GCSE Mathematics (9–1), J560 — Foundation Tier** (`mathematics`; 5 topics).
  Topics: Algebra; Geometry & measures; Graphs & functions; Number & ratio; Probability & statistics.
  Confidence: High — OCR's current J560 assessment page explicitly assigns candidates to either Foundation Tier or Higher Tier..
  Official sources: [ 4 5 ]   [ 4 6 ]   [ 4 7 ].
- **GCSE Mathematics (9–1), J560 — Higher Tier** (`mathematics`; 5 topics).
  Topics: Algebra; Geometry & measures; Graphs & functions; Number & ratio; Probability & statistics.
  Confidence: High — OCR's current J560 assessment page explicitly assigns candidates to either Foundation Tier or Higher Tier..
  Official sources: [ 4 5 ]   [ 4 6 ]   [ 4 7 ].
- **GCSE Combined Science A (Gateway Science), J250 — Combined Science A — Foundation Tier** (`combined-science`; 5 topics).
  Topics: Atomic structure; Cell biology; Ecology; Energy; Forces.
  Confidence: High — official J250 specification explicitly provides Foundation and Higher tiers for Combined Science A..
  Official sources: [ 4 8 ]   [ 4 9 ].
- **GCSE Combined Science A (Gateway Science), J250 — Combined Science A — Higher Tier** (`combined-science`; 5 topics).
  Topics: Atomic structure; Cell biology; Ecology; Energy; Forces.
  Confidence: High — official J250 specification explicitly provides Foundation and Higher tiers for Combined Science A..
  Official sources: [ 4 8 ]   [ 4 9 ].
- **GCSE Combined Science B (Twenty First Century Science), J260 — Combined Science B — Foundation Tier** (`combined-science`; 5 topics).
  Topics: Atomic structure; Cell biology; Ecology; Energy; Forces.
  Confidence: High — official J260 specification explicitly assigns candidates to Foundation Tier or Higher Tier..
  Official sources: [ 5 0 ]   [ 5 1 ].
- **GCSE Combined Science B (Twenty First Century Science), J260 — Combined Science B — Higher Tier** (`combined-science`; 5 topics).
  Topics: Atomic structure; Cell biology; Ecology; Energy; Forces.
  Confidence: High — official J260 specification explicitly assigns candidates to Foundation Tier or Higher Tier..
  Official sources: [ 5 0 ]   [ 5 1 ].
- **GCSE Biology A (Gateway Science), separate science, J247 — Separate science (Triple route) — Foundation Tier** (`biology`; 5 topics).
  Topics: Bioenergetics; Cell biology; Ecology; Infection & response; Organisation.
  Confidence: High — J247 specification explicitly provides Foundation and Higher Tier entries; OCR separately lists Biology A as a standalone GCSE science course..
  Official sources: [ 5 2 ]   [ 5 3 ].
- **GCSE Biology A (Gateway Science), separate science, J247 — Separate science (Triple route) — Higher Tier** (`biology`; 5 topics).
  Topics: Bioenergetics; Cell biology; Ecology; Infection & response; Organisation.
  Confidence: High — J247 specification explicitly provides Foundation and Higher Tier entries; OCR separately lists Biology A as a standalone GCSE science course..
  Official sources: [ 5 2 ]   [ 5 3 ].
- **GCSE Biology B (Twenty First Century Science), separate science, J257 — Separate science (Triple route) — Foundation Tier** (`biology`; 5 topics).
  Topics: Bioenergetics; Cell biology; Ecology; Infection & response; Organisation.
  Confidence: High — J257 specification explicitly provides Foundation and Higher Tier entries; OCR separately lists Biology B as a standalone GCSE science course..
  Official sources: [ 5 4 ]   [ 5 5 ].
- **GCSE Biology B (Twenty First Century Science), separate science, J257 — Separate science (Triple route) — Higher Tier** (`biology`; 5 topics).
  Topics: Bioenergetics; Cell biology; Ecology; Infection & response; Organisation.
  Confidence: High — J257 specification explicitly provides Foundation and Higher Tier entries; OCR separately lists Biology B as a standalone GCSE science course..
  Official sources: [ 5 4 ]   [ 5 5 ].
- **GCSE Chemistry A (Gateway Science), separate science, J248 — Separate science (Triple route) — Foundation Tier** (`chemistry`; 5 topics).
  Topics: Atomic structure; Bonding; Organic chemistry; Quantitative chemistry; Rates & equilibrium.
  Confidence: High — J248 specification explicitly provides Foundation and Higher Tier entries; OCR separately lists Chemistry A as a standalone GCSE science course..
  Official sources: [ 5 6 ]   [ 5 7 ].
- **GCSE Chemistry A (Gateway Science), separate science, J248 — Separate science (Triple route) — Higher Tier** (`chemistry`; 5 topics).
  Topics: Atomic structure; Bonding; Organic chemistry; Quantitative chemistry; Rates & equilibrium.
  Confidence: High — J248 specification explicitly provides Foundation and Higher Tier entries; OCR separately lists Chemistry A as a standalone GCSE science course..
  Official sources: [ 5 6 ]   [ 5 7 ].
- **GCSE Chemistry B (Twenty First Century Science), separate science, J258 — Separate science (Triple route) — Foundation Tier** (`chemistry`; 5 topics).
  Topics: Atomic structure; Bonding; Organic chemistry; Quantitative chemistry; Rates & equilibrium.
  Confidence: High — J258 specification explicitly provides Foundation and Higher Tier entries; OCR separately lists Chemistry B as a standalone GCSE science course..
  Official sources: [ 5 8 ]   [ 5 9 ].
- **GCSE Chemistry B (Twenty First Century Science), separate science, J258 — Separate science (Triple route) — Higher Tier** (`chemistry`; 5 topics).
  Topics: Atomic structure; Bonding; Organic chemistry; Quantitative chemistry; Rates & equilibrium.
  Confidence: High — J258 specification explicitly provides Foundation and Higher Tier entries; OCR separately lists Chemistry B as a standalone GCSE science course..
  Official sources: [ 5 8 ]   [ 5 9 ].
- **GCSE Physics A (Gateway Science), separate science, J249 — Separate science (Triple route) — Foundation Tier** (`physics`; 5 topics).
  Topics: Electricity; Energy; Forces & motion; Particle model; Waves.
  Confidence: High — J249 specification explicitly provides Foundation and Higher Tier entries; OCR separately lists Physics A as a standalone GCSE science course..
  Official sources: [ 6 0 ]   [ 6 1 ].
- **GCSE Physics A (Gateway Science), separate science, J249 — Separate science (Triple route) — Higher Tier** (`physics`; 5 topics).
  Topics: Electricity; Energy; Forces & motion; Particle model; Waves.
  Confidence: High — J249 specification explicitly provides Foundation and Higher Tier entries; OCR separately lists Physics A as a standalone GCSE science course..
  Official sources: [ 6 0 ]   [ 6 1 ].
- **GCSE Physics B (Twenty First Century Science), separate science, J259 — Separate science (Triple route) — Foundation Tier** (`physics`; 5 topics).
  Topics: Electricity; Energy; Forces & motion; Particle model; Waves.
  Confidence: High — J259 specification explicitly provides Foundation and Higher Tier entries; OCR separately lists Physics B as a standalone GCSE science course..
  Official sources: [ 6 2 ]   [ 6 3 ].
- **GCSE Physics B (Twenty First Century Science), separate science, J259 — Separate science (Triple route) — Higher Tier** (`physics`; 5 topics).
  Topics: Electricity; Energy; Forces & motion; Particle model; Waves.
  Confidence: High — J259 specification explicitly provides Foundation and Higher Tier entries; OCR separately lists Physics B as a standalone GCSE science course..
  Official sources: [ 6 2 ]   [ 6 3 ].

**Exclusions and unresolved notes**
- GCSE Latin J282 was checked against the OCR specification (version 2.0, June 2026): it has one compulsory Language component and two other components selected from five options, but the specification contains no Foundation/Higher tiers; excluded from tier expansion.
- Other audited OCR GCSEs in the roster were checked as qualification/specification variants but no specification-backed Foundation/Higher or Intermediate tier was identified for them; no tier packs added. The roster's OCR GCSE language subject is Latin, not a tiered modern-language OCR course.
- The OCR GCSE directory distinguishes Combined Science A J250 and Combined Science B J260 from standalone Biology, Chemistry, and Physics A/B qualifications. Combined Science is counted only as Combined; standalone subjects are counted as the separate-science (Triple) route. No Combined × Triple cross-product was created.
- No Intermediate tier was found in the OCR GCSE course specifications verified for included paths. Foundation and Higher are the only supported tier labels here.
- OCR AS/A-level and vocational qualifications in the roster were not multiplied: the audited specifications do not establish Foundation/Higher tiers for these courses. AS vs A level and vocational qualification size/level designations are not F/H tiers.

### pearson — confirmed

Base 176 → expanded 201 topic units; added 25.

Authoritative roster contributes 176 base bank×topic units across all 38 Pearson rows. Expanded only the five roster rows confirmed to have independently tiered routes: Mathematics (1MA1), Combined Science (1SC0), and separate-science Biology (1BI0), Chemistry (1CH0), and Physics (1PH0). Each of these rows has five roster topics and two supported tiers, so the ten packs account for 50 expanded units. Untiered rows contribute 151 units once; 151 + 50 = 201 expanded units and 201 − 176 = 25 added units. Combined Science and separate/Triple subject routes are separate roster rows and were not cross-multiplied; each tier pack retains exactly the five topic names mapped in its roster row. Pearson sources call the separate qualifications Biology, Chemistry and Physics; 'Triple Science route' is used here to identify their distinct separate-science route. The supplied audit establishes the current domestic course identity and provides the official Pearson links; the direct Pearson specifications were checked for tier statements and current issue details. Confidence is high for all included packs.

- **Pearson Edexcel GCSE Mathematics (9–1) (1MA1) — Foundation** (`mathematics`; 5 topics).
  Topics: Algebra; Geometry & measures; Graphs & functions; Number & ratio; Probability & statistics.
  Confidence: High — current roster/audit identifies GCSE 1MA1; Pearson specification explicitly provides Foundation and Higher tiers..
  Official sources: [ 6 4 ]   [ 6 5 ].
- **Pearson Edexcel GCSE Mathematics (9–1) (1MA1) — Higher** (`mathematics`; 5 topics).
  Topics: Algebra; Geometry & measures; Graphs & functions; Number & ratio; Probability & statistics.
  Confidence: High — current roster/audit identifies GCSE 1MA1; Pearson specification explicitly provides Foundation and Higher tiers..
  Official sources: [ 6 4 ]   [ 6 5 ].
- **Pearson Edexcel GCSE Combined Science (9–1) (1SC0) — Combined Science — Foundation** (`combined-science`; 5 topics).
  Topics: Atomic structure; Cell biology; Ecology; Energy; Forces.
  Confidence: High — Pearson's current Issue 6 specification explicitly lists Combined Science (1SC0), Foundation/Higher papers, and same-tier entry..
  Official sources: [ 6 6 ]   [ 6 7 ].
- **Pearson Edexcel GCSE Combined Science (9–1) (1SC0) — Combined Science — Higher** (`combined-science`; 5 topics).
  Topics: Atomic structure; Cell biology; Ecology; Energy; Forces.
  Confidence: High — Pearson's current Issue 6 specification explicitly lists Combined Science (1SC0), Foundation/Higher papers, and same-tier entry..
  Official sources: [ 6 6 ]   [ 6 7 ].
- **Pearson Edexcel GCSE Biology (9–1) (1BI0) — Triple Science route — Biology — Foundation** (`biology`; 5 topics).
  Topics: Bioenergetics; Cell biology; Ecology; Infection & response; Organisation.
  Confidence: High — separate Biology qualification 1BI0 has its own Foundation/Higher papers in Pearson's current Issue 4 specification; counted as its own separate-science/Triple route, not as Combined Science..
  Official sources: [ 6 6 ]   [ 6 8 ].
- **Pearson Edexcel GCSE Biology (9–1) (1BI0) — Triple Science route — Biology — Higher** (`biology`; 5 topics).
  Topics: Bioenergetics; Cell biology; Ecology; Infection & response; Organisation.
  Confidence: High — separate Biology qualification 1BI0 has its own Foundation/Higher papers in Pearson's current Issue 4 specification; counted as its own separate-science/Triple route, not as Combined Science..
  Official sources: [ 6 6 ]   [ 6 8 ].
- **Pearson Edexcel GCSE Chemistry (9–1) (1CH0) — Triple Science route — Chemistry — Foundation** (`chemistry`; 5 topics).
  Topics: Atomic structure; Bonding; Organic chemistry; Quantitative chemistry; Rates & equilibrium.
  Confidence: High — separate Chemistry qualification 1CH0 has its own Foundation/Higher papers in Pearson's current Issue 4 specification; counted as its own separate-science/Triple route, not as Combined Science..
  Official sources: [ 6 6 ]   [ 6 9 ].
- **Pearson Edexcel GCSE Chemistry (9–1) (1CH0) — Triple Science route — Chemistry — Higher** (`chemistry`; 5 topics).
  Topics: Atomic structure; Bonding; Organic chemistry; Quantitative chemistry; Rates & equilibrium.
  Confidence: High — separate Chemistry qualification 1CH0 has its own Foundation/Higher papers in Pearson's current Issue 4 specification; counted as its own separate-science/Triple route, not as Combined Science..
  Official sources: [ 6 6 ]   [ 6 9 ].
- **Pearson Edexcel GCSE Physics (9–1) (1PH0) — Triple Science route — Physics — Foundation** (`physics`; 5 topics).
  Topics: Electricity; Energy; Forces & motion; Particle model; Waves.
  Confidence: High — separate Physics qualification 1PH0 has its own Foundation/Higher papers in Pearson's current Issue 4 specification; counted as its own separate-science/Triple route, not as Combined Science..
  Official sources: [ 6 6 ]   [ 7 0 ].
- **Pearson Edexcel GCSE Physics (9–1) (1PH0) — Triple Science route — Physics — Higher** (`physics`; 5 topics).
  Topics: Electricity; Energy; Forces & motion; Particle model; Waves.
  Confidence: High — separate Physics qualification 1PH0 has its own Foundation/Higher papers in Pearson's current Issue 4 specification; counted as its own separate-science/Triple route, not as Combined Science..
  Official sources: [ 6 6 ]   [ 7 0 ].

**Exclusions and unresolved notes**
- No Intermediate tier was found: Pearson's Mathematics specification states there are two tiers, Foundation and Higher; the Combined Science and separate-science specifications likewise specify Foundation/Higher only.
- Pearson's official GCSE results guidance identifies French, German, Spanish, Mathematics and Sciences as tiered GCSE subject areas ([71]). No GCSE French, German or Spanish row is present in the supplied roster, so those language GCSE tier packs are excluded. The roster's French entry is A-level, not a tiered GCSE language course.
- Other roster GCSE subjects (Business, Computer Science, Drama, English Language, English Literature, Geography, History, Music and Religious Studies) are not identified as tiered in Pearson's official list of tiered GCSE subjects; no Foundation/Higher expansion was added for them. English Language 2.0 is additionally checked via its official course page/specification link, without evidence of a tiered route.
- No Foundation/Higher route was verified for the roster's A-level, Vocational or T-level courses; they were not multiplied into GCSE-style tiers.

### scotland — confirmed_no_eligible_track_expansion

Base 206 → expanded 206 topic units; added 0.

Counted the roster's 48 Scotland rows and deduplicated bank-topic units by qualification × subject_id × course-code row identity × mapped topic; this yields 206 distinct base units (206 topic entries). Since the current Scottish awards represented are distinct National 5, Higher and Advanced Higher qualifications rather than within-course F/H tiers, and the roster has no supported Combined/Triple science route, no topic has an independently deliverable track expansion: expanded_topic_units = 206 and added_units = 0. The official source pages and specifications support the distinction; only mapped roster topics were counted, and no absent subject or assumed GCSE-style route was added.

No eligible Foundation/Higher or science-route pack was supported by the checked current course evidence in this board roster.

**Exclusions and unresolved notes**
- Foundation/Higher tiers: excluded across the 48 roster rows. SQA's current National Qualifications overview describes National 5, Higher and Advanced Higher as distinct qualification levels/courses, not paired Foundation/Higher tiers: [72]. The roster's Maths, Biology and Modern Languages official pages likewise identify separate level-specific course pages/specifications (examples: [73]; [74]; [75]; Higher Modern Languages: [76]). In particular, the word 'Higher' in a Scottish qualification title is not evidence of a Foundation/Higher tier pair.
- Combined Science / Triple Science: excluded. Roster science subjects are Biology, Chemistry and Physics, each with separate SQA qualification codes by National 5, Higher and Advanced Higher, not a Combined-versus-Triple route within a course. Official subject/course sources: [77]; [74]; [78]; [79]. No science route was multiplied or inferred from GCSE practice.
- Language-course tiers: French, German and Spanish are Scottish National Qualifications in the roster, not GCSE-style Foundation/Higher exam tiers. SQA's National 5 and Higher Modern Languages pages provide distinct level-specific specifications; no additional Foundation/Higher route is evidenced: [75]; [76].
- Intermediate tier: none added. No Intermediate-tier route is required by a current specification for any mapped roster row; Scottish National 5, Higher and Advanced Higher remain separate qualification levels under the official framework: [72].
- Other science subjects visible in the SQA subject directory, including Science and Science in the Environment, were not added as bank routes because they are absent from the supplied roster: [77].
- Unresolved eligible tracks: none identified within the supplied Scotland roster. The supplied audit's current course/specification evidence was used for roster identities; the official framework and current representative subject/course pages above were checked for track applicability.

### wjec — confirmed

Base 265 → expanded 290 topic units; added 25.

Used the supplied CSV as the complete WJEC bank/topic key and retained only its mapped topics. Base_topic_units counts each roster row-topic once: 55 rows total and 265 row-topic units. The five tier-eligible rows (Maths, Combined Science, separate Biology, separate Chemistry, separate Physics) each have five roster topics and two official tiers, so their 25 base units expand to 50; the other 240 stay unchanged. Thus expanded_topic_units = 240 + 50 = 290 and added_units = 290 - 265 = 25. The new Maths specification supports Foundation and Higher only; no Intermediate tier is specified. The 2026 Combined Science specification supports Foundation and Higher, with tiered units. The separately rostered Biology, Chemistry, and Physics specifications amended for new Unit 3 teaching in 2026 each retain Foundation and Higher tiers; their Scientific Enquiry unit is untiered, which does not remove the overall subject tier routes. Combined and separate Triple subject routes are represented independently, not cross-multiplied. The exact qualification and subject identifiers in each pack identify its roster row and science route; track_label uses WJEC’s exact tier wording.

- **GCSE Mathematics and Numeracy (Double Award), course code 3320QD — Foundation Tier** (`mathematics`; 5 topics).
  Topics: Algebra; Geometry & measures; Graphs & functions; Number & ratio; Probability & statistics.
  Confidence: high.
  Official sources: [ 8 0 ]   [ 8 1 ].
- **GCSE Mathematics and Numeracy (Double Award), course code 3320QD — Higher Tier** (`mathematics`; 5 topics).
  Topics: Algebra; Geometry & measures; Graphs & functions; Number & ratio; Probability & statistics.
  Confidence: high.
  Official sources: [ 8 0 ]   [ 8 1 ].
- **GCSE The Sciences (Double Award), Combined Science route, course code 3455QD — Foundation Tier** (`combined-science`; 5 topics).
  Topics: Atomic structure; Cell biology; Ecology; Energy; Forces.
  Confidence: high.
  Official sources: [ 8 2 ]   [ 8 3 ].
- **GCSE The Sciences (Double Award), Combined Science route, course code 3455QD — Higher Tier** (`combined-science`; 5 topics).
  Topics: Atomic structure; Cell biology; Ecology; Energy; Forces.
  Confidence: high.
  Official sources: [ 8 2 ]   [ 8 3 ].
- **GCSE Biology, Triple Science/separate Biology route, course code 3400QS — Foundation Tier** (`biology`; 5 topics).
  Topics: Bioenergetics; Cell biology; Ecology; Infection & response; Organisation.
  Confidence: high.
  Official sources: [ 8 4 ]   [ 8 5 ].
- **GCSE Biology, Triple Science/separate Biology route, course code 3400QS — Higher Tier** (`biology`; 5 topics).
  Topics: Bioenergetics; Cell biology; Ecology; Infection & response; Organisation.
  Confidence: high.
  Official sources: [ 8 4 ]   [ 8 5 ].
- **GCSE Chemistry, Triple Science/separate Chemistry route, course code 3410QS — Foundation Tier** (`chemistry`; 5 topics).
  Topics: Atomic structure; Bonding; Organic chemistry; Quantitative chemistry; Rates & equilibrium.
  Confidence: high.
  Official sources: [ 8 6 ]   [ 8 7 ].
- **GCSE Chemistry, Triple Science/separate Chemistry route, course code 3410QS — Higher Tier** (`chemistry`; 5 topics).
  Topics: Atomic structure; Bonding; Organic chemistry; Quantitative chemistry; Rates & equilibrium.
  Confidence: high.
  Official sources: [ 8 6 ]   [ 8 7 ].
- **GCSE Physics, Triple Science/separate Physics route, course code 3420QS — Foundation Tier** (`physics`; 5 topics).
  Topics: Electricity; Energy; Forces & motion; Particle model; Waves.
  Confidence: high.
  Official sources: [ 8 8 ]   [ 8 9 ].
- **GCSE Physics, Triple Science/separate Physics route, course code 3420QS — Higher Tier** (`physics`; 5 topics).
  Topics: Electricity; Energy; Forces & motion; Particle model; Waves.
  Confidence: high.
  Official sources: [ 8 8 ]   [ 8 9 ].

**Exclusions and unresolved notes**
- GCSE French (3830QS), German (3850QS), and Spanish (3840QS) were checked and excluded: their current 2025-teaching specifications explicitly state the qualifications are not tiered. Official specifications: [90] ; [91] ; [92]
- GCSE English Language and Literature (3755QD and 3755QS) was checked and excluded: the current specification explicitly calls it a unitised, untiered qualification. [93]
- Other checked current GCSE specifications including Business (3160QS), Computer Science (3460QS), Geography (3140QS), Religious Studies (3150QS), Art and Design (3610QS–3615QS), and Drama (3620QS) state that they are untiered; they therefore do not produce F/H packs. Sources: [94] ; [95] ; [96] ; [97] ; [98] ; [99]
- A-level rows were not counted as Foundation/Higher tracks: the rostered AS/A-level qualifications do not specify such tier routes. Vocational qualification levels, award sizes, pathways, units, and subject options were not treated as F/H tiers.
- No unresolved Foundation/Higher or science-route applicability remained among the WJEC rows checked. The roster’s other non-science GCSE routes did not add a verified Foundation/Higher track; track options or unit pathways alone were not treated as tiers.

### cambridge — provisional — Cambridge route applicability is verified from official sources, but all 50 Cambridge roster rows are marked provisional-topic-mapping; topic-to-syllabus alignment and unit counts therefore remain provisional.

Base 250 → expanded 255 topic units; added 5.

The Cambridge roster has 50 rows with five mapped topics each: base_topic_units = 250 after counting each qualification × subject × topic once. For the expanded total, the 230 units outside the four IGCSE science rows remain unchanged. The combined-science row’s five baseline units are replaced by two independently deliverable route packs (0653 single award; 0654/0973 Co-ordinated double award), or 10 route-topic combinations. Biology, Chemistry and Physics each contribute one separate subject-route pack of five topics; their standard and 9–1 syllabus codes are grouped as grading variants, not multiplied into extra science-route tracks. Thus expanded_topic_units = 230 + 10 + 15 = 255 and added_units = 255 − 250 = 5. This count remains provisional because the roster marks every Cambridge mapping provisional. No topics outside the roster were used.

- **Cambridge IGCSE — Combined Science — single award (0653)** (`combined-science`; 5 topics).
  Topics: Atomic structure; Cell biology; Ecology; Energy; Forces.
  Confidence: High that this is a current, distinct single-award science route; topic mapping is provisional and copied only from the roster..
  Official sources: [ 1 0 0 ]   [ 1 0 1 ]   [ 1 0 2 ].
- **Cambridge IGCSE — Co-ordinated Sciences — double award (0654; 9–1 0973)** (`combined-science`; 5 topics).
  Topics: Atomic structure; Cell biology; Ecology; Energy; Forces.
  Confidence: High that these are current Co-ordinated Sciences double-award variants (the official FAQ identifies both as double awards); grouped as one double-award route, not multiplied by grading presentation. Topic mapping is provisional and roster-only..
  Official sources: [ 1 0 3 ]   [ 1 0 4 ]   [ 1 0 5 ]   [ 1 0 6 ]   [ 1 0 2 ].
- **Cambridge IGCSE — Triple subject route — Biology (separate single-subject IGCSE; 0610 / 9–1 0970)** (`biology`; 5 topics).
  Topics: Bioenergetics; Cell biology; Ecology; Infection & response; Organisation.
  Confidence: High that Biology is offered as a separate current IGCSE subject (both rostered grading variants); ‘Triple subject route’ is descriptive grouping, not an assertion that Cambridge names a qualification Triple Science. Topic mapping is provisional and roster-only..
  Official sources: [ 1 0 7 ]   [ 1 0 8 ]   [ 1 0 9 ]   [ 1 1 0 ].
- **Cambridge IGCSE — Triple subject route — Chemistry (separate single-subject IGCSE; 0620 / 9–1 0971)** (`chemistry`; 5 topics).
  Topics: Atomic structure; Bonding; Organic chemistry; Quantitative chemistry; Rates & equilibrium.
  Confidence: High that Chemistry is offered as a separate current IGCSE subject (both rostered grading variants); ‘Triple subject route’ is descriptive grouping, not an assertion that Cambridge names a qualification Triple Science. Topic mapping is provisional and roster-only..
  Official sources: [ 1 1 1 ]   [ 1 1 2 ]   [ 1 1 3 ]   [ 1 1 4 ].
- **Cambridge IGCSE — Triple subject route — Physics (separate single-subject IGCSE; 0625 / 9–1 0972)** (`physics`; 5 topics).
  Topics: Electricity; Energy; Forces & motion; Particle model; Waves.
  Confidence: High that Physics is offered as a separate current IGCSE subject (both rostered grading variants); ‘Triple subject route’ is descriptive grouping, not an assertion that Cambridge names a qualification Triple Science. Topic mapping is provisional and roster-only..
  Official sources: [ 1 1 5 ]   [ 1 1 6 ]   [ 1 1 7 ]   [ 1 1 8 ].

**Exclusions and unresolved notes**
- No Foundation, Higher, or Intermediate tier packs were confirmed among the Cambridge roster courses. A batch review of the latest official syllabus PDFs represented for all 84 rostered course codes found no assessment track explicitly named Foundation, Higher, or Intermediate. Cambridge’s use of those words in ordinary descriptions does not establish a tier.
- Cambridge Core/Extended structures were not relabelled Foundation/Higher. For example, the current 0580/0980 Mathematics syllabus describes Core and Extended subject content and assessment: [119]. This naming is kept distinct from Foundation/Higher.
- Language courses were checked, including the rostered English, French, German, Mandarin and Spanish courses. The official French (9–1) 7156 page says it is graded 9 to 1 and otherwise the same as French 0520; this is not evidence of Foundation/Higher tiers: [120]. No rostered language syllabus was confirmed as Foundation/Higher/Intermediate.
- The Cambridge IGCSE FAQ distinguishes Combined Science 0653 as a single-award qualification from Co-ordinated Sciences 0654 and 9–1 0973 as double-award qualifications. These are represented distinctly. The individual Biology, Chemistry and Physics rows are separate subject courses; the collective ‘Triple subject route’ labels here are descriptive, not Cambridge’s official qualification title.
- Cambridge International A-level Biology, Chemistry and Physics were checked but not treated as Combined/Triple routes: the rostered courses are standalone A-level subjects, with no combined-versus-triple science route in the provided course evidence. Other A-level roster rows likewise have no confirmed Foundation/Higher/Intermediate route.
- All Cambridge roster rows have scope_status provisional-topic-mapping. The five-topic lists in each pack are therefore exactly the supplied roster mappings, not verified Cambridge syllabus unit mappings; no extra or unsupported starter topics were added.

## Files

- `course-track-topic-roster.csv` is the complete expanded topic-by-topic roster with course/track identity, mapping status, confidence, and official source URLs.
- `course-track-scope.json` contains the full board audit records, methods, exclusions, exact packs, source URLs, and all expanded topic rows.

## References

[1]: https://www.aqa.org.uk/subjects/mathematics/gcse/mathematics-8300/specification/specification-at-a-glance "Specification At A Glance — official source"
[2]: https://www.aqa.org.uk/subjects/mathematics/gcse/mathematics-8300/specification/general-administration "General Administration — official source"
[3]: https://www.aqa.org.uk/subjects/science/gcse/science-8464/specification/specification-at-a-glance "Specification At A Glance — official source"
[4]: https://www.aqa.org.uk/files/207edf95-ff1f-4bbe-8860-d6dac2b27293/c1b08755d4d809ee7d0a0358c013e977b78ed042.pdf "C1B08755D4D809Ee7D0A0358C013E977B78Ed042 Pdf — official source"
[5]: https://www.aqa.org.uk/subjects/science/gcse/science-8465/specification/general-administration "General Administration — official source"
[6]: https://www.aqa.org.uk/subjects/science/gcse/science-8465/specification/specification-at-a-glance "Specification At A Glance — official source"
[7]: https://www.aqa.org.uk/subjects/biology/gcse/biology-8461/specification/specification-at-a-glance "Specification At A Glance — official source"
[8]: https://www.aqa.org.uk/subjects/chemistry/gcse/chemistry-8462/specification/specification-at-a-glance "Specification At A Glance — official source"
[9]: https://www.aqa.org.uk/subjects/physics/gcse/physics-8463/specification/specification-at-a-glance "Specification At A Glance — official source"
[10]: https://www.aqa.org.uk/subjects/french/gcse/french-8652/specification/specification-at-a-glance "Specification At A Glance — official source"
[11]: https://www.aqa.org.uk/subjects/french/gcse/french-8652 "French 8652 — official source"
[12]: https://www.aqa.org.uk/subjects/german/gcse/german-8662/specification/specification-at-a-glance "Specification At A Glance — official source"
[13]: https://www.aqa.org.uk/subjects/german/gcse/german-8662 "German 8662 — official source"
[14]: https://www.aqa.org.uk/subjects/spanish/gcse/spanish-8692/specification/specification-at-a-glance "Specification At A Glance — official source"
[15]: https://www.aqa.org.uk/subjects/spanish/gcse/spanish-8692 "Spanish 8692 — official source"
[16]: https://www.aqa.org.uk/subjects/chinese-mandarin/gcse/chinese-mandarin-8673/specification/specification-at-a-glance "Specification At A Glance — official source"
[17]: https://www.aqa.org.uk/subjects/chinese-mandarin/gcse/chinese-mandarin-8673/key-dates "Key Dates — official source"
[18]: https://ccea.org.uk/key-stage-4/gcse/subjects/gcse-mathematics-2017 "Gcse Mathematics 2017 — official source"
[19]: https://ccea.org.uk/downloads/docs/Specifications/GCSE/GCSE%20Mathematics%20%282017%29/GCSE%20Mathematics%20%282017%29-specification-Standard_0.pdf "Gcse Mathematics %282017%29 Specification Standard 0 Pdf — official source"
[20]: https://ccea.org.uk/key-stage-4/gcse/subjects/gcse-science-double-award-2017 "Gcse Science Double Award 2017 — official source"
[21]: https://ccea.org.uk/downloads/docs/Specifications/GCSE/GCSE%20Science%20Double%20Award%20%282017%29/GCSE%20Science%20Double%20Award%20%282017%29-specification-Standard_0.pdf "Gcse Science Double Award %282017%29 Specification Standard 0 Pdf — official source"
[22]: https://ccea.org.uk/key-stage-4/gcse/subjects/gcse-biology-2017 "Gcse Biology 2017 — official source"
[23]: https://ccea.org.uk/downloads/docs/Specifications/GCSE/GCSE%20Biology%20%282017%29/GCSE%20Biology%20%282017%29-specification-Standard_0.pdf "Gcse Biology %282017%29 Specification Standard 0 Pdf — official source"
[24]: https://ccea.org.uk/key-stage-4/gcse/subjects/gcse-chemistry-2017 "Gcse Chemistry 2017 — official source"
[25]: https://ccea.org.uk/downloads/docs/Specifications/GCSE/GCSE%20Chemistry%20%282017%29/GCSE%20Chemistry%20%282017%29-specification-Standard_0.pdf "Gcse Chemistry %282017%29 Specification Standard 0 Pdf — official source"
[26]: https://ccea.org.uk/key-stage-4/gcse/subjects/gcse-physics-2017 "Gcse Physics 2017 — official source"
[27]: https://ccea.org.uk/downloads/docs/Specifications/GCSE/GCSE%20Physics%20%282017%29/GCSE%20Physics%20%282017%29-specification-Standard_0.pdf "Gcse Physics %282017%29 Specification Standard 0 Pdf — official source"
[28]: https://ccea.org.uk/key-stage-4/gcse/subjects/gcse-french-2017 "Gcse French 2017 — official source"
[29]: https://ccea.org.uk/downloads/docs/Specifications/GCSE/GCSE%20French%20%282017%29/GCSE%20French%20%282017%29-specification-Standard_0.pdf "Gcse French %282017%29 Specification Standard 0 Pdf — official source"
[30]: https://ccea.org.uk/key-stage-4/gcse/subjects/gcse-spanish-2017 "Gcse Spanish 2017 — official source"
[31]: https://ccea.org.uk/downloads/docs/Specifications/GCSE/GCSE%20Spanish%20%282017%29/GCSE%20Spanish%20%282017%29-specification-Standard_0.pdf "Gcse Spanish %282017%29 Specification Standard 0 Pdf — official source"
[32]: https://ccea.org.uk/key-stage-4/gcse/subjects/gcse-german-2017 "Gcse German 2017 — official source"
[33]: https://ccea.org.uk/downloads/docs/Specifications/GCSE/GCSE%20German%20%282017%29/GCSE%20German%20%282017%29-specification-Standard_0.pdf "Gcse German %282017%29 Specification Standard 0 Pdf — official source"
[34]: https://www.eduqas.co.uk/qualifications/mathematics-gcse/ "Mathematics Gcse — official source"
[35]: https://www.eduqas.co.uk/media/cosjcbs1/eduqas-gcse-maths-spec-from-2015-e.pdf "Eduqas Gcse Maths Spec From 2015 E Pdf — official source"
[36]: https://www.eduqas.co.uk/media/egglngwn/entry-procedures-and-coding-information-november-25-august-26.pdf "Entry Procedures And Coding Information November 25 August 26 Pdf — official source"
[37]: https://www.eduqas.co.uk/media/10ea1en0/eduqas-gcse-english-language-from-2015-e.pdf "Eduqas Gcse English Language From 2015 E Pdf — official source"
[38]: https://www.eduqas.co.uk/media/x2zpzwgt/eduqas-gcse-english-lit-spec-from-2015-e.pdf "Eduqas Gcse English Lit Spec From 2015 E Pdf — official source"
[39]: https://www.eduqas.co.uk/media/wwoft35c/gcse-business-spec.pdf "Gcse Business Spec Pdf — official source"
[40]: https://www.eduqas.co.uk/media/25tlhhbw/gcse-design-and-technology-specification.pdf "Gcse Design And Technology Specification Pdf — official source"
[41]: https://www.eduqas.co.uk/media/hydhvd02/eduqas-gcse-drama-spec-from-2016-e-270826.pdf "Eduqas Gcse Drama Spec From 2016 E 270826 Pdf — official source"
[42]: https://www.eduqas.co.uk/media/j0zo4wbh/eduqas-gcse-geography-a-spec-from-2016-e-24-01-20.pdf "Eduqas Gcse Geography A Spec From 2016 E 24 01 20 Pdf — official source"
[43]: https://www.eduqas.co.uk/media/g5vgbjw1/gcse-geography-b-specification.pdf "Gcse Geography B Specification Pdf — official source"
[44]: https://www.eduqas.co.uk/media/qhsb4fdj/eduqas-gcse-history-spec-from-2016-e-160725.pdf "Eduqas Gcse History Spec From 2016 E 160725 Pdf — official source"
[45]: https://www.ocr.org.uk/qualifications/gcse/mathematics-j560-from-2015/ "Mathematics J560 From 2015 — official source"
[46]: https://www.ocr.org.uk/qualifications/gcse/mathematics-j560-from-2015/specification-at-a-glance/ "Specification At A Glance — official source"
[47]: https://www.ocr.org.uk/Images/168982-specification-gcse-mathematics.pdf "168982 Specification Gcse Mathematics Pdf — official source"
[48]: https://www.ocr.org.uk/qualifications/gcse/gateway-science-suite-combined-science-a-j250-from-2016/ "Gateway Science Suite Combined Science A J250 From 2016 — official source"
[49]: https://www.ocr.org.uk/Images/234596-specification-accredited-gcse-gateway-science-suite-combined-science-a-j250.pdf "234596 Specification Accredited Gcse Gateway Science Suite Combined Science A J250 Pdf — official source"
[50]: https://www.ocr.org.uk/qualifications/gcse/twenty-first-century-science-suite-combined-science-b-j260-from-2016/ "Twenty First Century Science Suite Combined Science B J260 From 2016 — official source"
[51]: https://www.ocr.org.uk/Images/234597-specification-accredited-gcse-twenty-first-century-science-suite-combined-science-b-j260.pdf "234597 Specification Accredited Gcse Twenty First Century Science Suite Combined Science B J260 Pdf — official source"
[52]: https://www.ocr.org.uk/qualifications/gcse/gateway-science-suite-biology-a-j247-from-2016/ "Gateway Science Suite Biology A J247 From 2016 — official source"
[53]: https://www.ocr.org.uk/Images/234594-specification-accredited-gcse-gateway-science-suite-biology-a-j247.pdf "234594 Specification Accredited Gcse Gateway Science Suite Biology A J247 Pdf — official source"
[54]: https://www.ocr.org.uk/qualifications/gcse/twenty-first-century-science-suite-biology-b-j257-from-2016/ "Twenty First Century Science Suite Biology B J257 From 2016 — official source"
[55]: https://www.ocr.org.uk/Images/234595-specification-accredited-gcse-twenty-first-century-science-suite-biology-b-j257.pdf "234595 Specification Accredited Gcse Twenty First Century Science Suite Biology B J257 Pdf — official source"
[56]: https://www.ocr.org.uk/qualifications/gcse/gateway-science-suite-chemistry-a-j248-from-2016/ "Gateway Science Suite Chemistry A J248 From 2016 — official source"
[57]: https://www.ocr.org.uk/Images/234598-specification-accredited-gcse-gateway-science-suite-chemistry-a-j248.pdf "234598 Specification Accredited Gcse Gateway Science Suite Chemistry A J248 Pdf — official source"
[58]: https://www.ocr.org.uk/qualifications/gcse/twenty-first-century-science-suite-chemistry-b-j258-from-2016/ "Twenty First Century Science Suite Chemistry B J258 From 2016 — official source"
[59]: https://www.ocr.org.uk/Images/234599-specification-accredited-gcse-twenty-first-century-science-suite-chemistry-b-j258.pdf "234599 Specification Accredited Gcse Twenty First Century Science Suite Chemistry B J258 Pdf — official source"
[60]: https://www.ocr.org.uk/qualifications/gcse/gateway-science-suite-physics-a-j249-from-2016/ "Gateway Science Suite Physics A J249 From 2016 — official source"
[61]: https://www.ocr.org.uk/Images/234600-specification-accredited-gcse-gateway-science-suite-physics-a-j249.pdf "234600 Specification Accredited Gcse Gateway Science Suite Physics A J249 Pdf — official source"
[62]: https://www.ocr.org.uk/qualifications/gcse/twenty-first-century-science-suite-physics-b-j259-from-2016/ "Twenty First Century Science Suite Physics B J259 From 2016 — official source"
[63]: https://www.ocr.org.uk/Images/234601-specification-accredited-gcse-twenty-first-century-science-suite-physics-b-j259.pdf "234601 Specification Accredited Gcse Twenty First Century Science Suite Physics B J259 Pdf — official source"
[64]: https://qualifications.pearson.com/en/qualifications/edexcel-gcses/mathematics-2015.html "Mathematics 2015.Html — official source"
[65]: https://qualifications.pearson.com/content/dam/pdf/GCSE/mathematics/2015/specification-and-sample-assesment/gcse-maths-2015-specification.pdf "Gcse Maths 2015 Specification Pdf — official source"
[66]: https://qualifications.pearson.com/en/qualifications/edexcel-gcses/sciences-2016.html "Sciences 2016.Html — official source"
[67]: https://qualifications.pearson.com/content/dam/pdf/GCSE/Science/2016/Specification/gcse-combinedscience-spec.pdf "Gcse Combinedscience Spec Pdf — official source"
[68]: https://qualifications.pearson.com/content/dam/pdf/GCSE/Science/2016/Specification/gcse-biology-spec.pdf "Gcse Biology Spec Pdf — official source"
[69]: https://qualifications.pearson.com/content/dam/pdf/GCSE/Science/2016/Specification/gcse-chemistry-spec.pdf "Gcse Chemistry Spec Pdf — official source"
[70]: https://qualifications.pearson.com/content/dam/pdf/GCSE/Science/2016/Specification/gcse-physics-spec.pdf "Gcse Physics Spec Pdf — official source"
[71]: https://qualifications.pearson.com/en/support/support-topics/results-certification/understanding-marks-and-grades/understanding-your-results-information-for-students/edexcel-gcse-results-explained.html "Edexcel Gcse Results Explained.Html — official source"
[72]: https://www.sqa.org.uk/sqa/97077.html "97077.Html — official source"
[73]: https://www.sqa.org.uk/sqa/47419.html "47419.Html — official source"
[74]: https://www.sqa.org.uk/sqa/47427.html "47427.Html — official source"
[75]: https://www.sqa.org.uk/sqa/47415.html "47415.Html — official source"
[76]: https://www.sqa.org.uk/sqa/47909.html "47909.Html — official source"
[77]: https://www.sqa.org.uk/sqa/45777.html "45777.Html — official source"
[78]: https://www.sqa.org.uk/sqa/47428.html "47428.Html — official source"
[79]: https://www.sqa.org.uk/sqa/47430.html "47430.Html — official source"
[80]: https://www.wjec.co.uk/qualifications/gcse-mathematics-and-numeracy-double-award-teaching-from-2025/ "Gcse Mathematics And Numeracy Double Award Teaching From 2025 — official source"
[81]: https://www.wjec.co.uk/media/ojhfscmj/wjec-gcse-mathematics-and-numeracy-specification.pdf "Wjec Gcse Mathematics And Numeracy Specification Pdf — official source"
[82]: https://www.wjec.co.uk/qualifications/gcse-the-sciences-double-award-teaching-from-2026/ "Gcse The Sciences Double Award Teaching From 2026 — official source"
[83]: https://www.wjec.co.uk/media/1iyjmnoo/wjec-gcse-the-sciences-double-award-specification.pdf "Wjec Gcse The Sciences Double Award Specification Pdf — official source"
[84]: https://www.wjec.co.uk/qualifications/biology-gcse/ "Biology Gcse — official source"
[85]: https://www.wjec.co.uk/media/m1lm4qb5/wjec-gcse-biology-from-2016-spec.pdf "Wjec Gcse Biology From 2016 Spec Pdf — official source"
[86]: https://www.wjec.co.uk/qualifications/chemistry-gcse/ "Chemistry Gcse — official source"
[87]: https://www.wjec.co.uk/media/akxk1j4u/wjec-gcse-chemistry-spec-from-2016.pdf "Wjec Gcse Chemistry Spec From 2016 Pdf — official source"
[88]: https://www.wjec.co.uk/qualifications/physics-gcse/ "Physics Gcse — official source"
[89]: https://www.wjec.co.uk/media/5hxbdcwn/wjec-gcse-physics-spec-from-2016.pdf "Wjec Gcse Physics Spec From 2016 Pdf — official source"
[90]: https://www.wjec.co.uk/media/widdqmnc/wjec-gcse-french-specification-v3.pdf "Wjec Gcse French Specification V3 Pdf — official source"
[91]: https://www.wjec.co.uk/media/p42po4bh/wjec-gcse-german-specification.pdf "Wjec Gcse German Specification Pdf — official source"
[92]: https://www.wjec.co.uk/media/2hdl23fd/wjec-gcse-spanish-specification-30726.pdf "Wjec Gcse Spanish Specification 30726 Pdf — official source"
[93]: https://www.wjec.co.uk/media/b2alnwvz/wjec-english-lit-and-lang-year-10-onwards-gcse-261126.pdf "Wjec English Lit And Lang Year 10 Onwards Gcse 261126 Pdf — official source"
[94]: https://www.wjec.co.uk/media/2sffavyl/wjec-gcse-business-specification.pdf "Wjec Gcse Business Specification Pdf — official source"
[95]: https://www.wjec.co.uk/media/13im5was/wjec-gcse-computer-science-specification-e.pdf "Wjec Gcse Computer Science Specification E Pdf — official source"
[96]: https://www.wjec.co.uk/media/1xvjoe4v/wjec-gcse-geography-specification.pdf "Wjec Gcse Geography Specification Pdf — official source"
[97]: https://www.wjec.co.uk/media/iiobkkix/wjec-gcse-religious-studies-specification.pdf "Wjec Gcse Religious Studies Specification Pdf — official source"
[98]: https://www.wjec.co.uk/media/enppshe1/wjec-gcse-art-and-design-specification-e-160.pdf "Wjec Gcse Art And Design Specification E 160 Pdf — official source"
[99]: https://www.wjec.co.uk/media/owslmy2o/wjec-gcse-drama-specification-e-161126.pdf "Wjec Gcse Drama Specification E 161126 Pdf — official source"
[100]: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-science-combined-0653/ "Cambridge Igcse Science Combined 0653 — official source"
[101]: https://www.cambridgeinternational.org/Images/745687-2028-2029-syllabus.pdf "745687 2028 2029 Syllabus Pdf — official source"
[102]: https://help.cambridgeinternational.org/hc/en-gb/articles/23170528478866-What-is-the-difference-between-the-IGCSEs-in-Combined-Science-and-Coordinated-Science "23170528478866 What Is The Difference Between The Igcses In Combined Science And Coordinated Science — official source"
[103]: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-sciences-co-ordinated-double-0654/ "Cambridge Igcse Sciences Co Ordinated Double 0654 — official source"
[104]: https://www.cambridgeinternational.org/Images/745689-2028-2029-syllabus.pdf "745689 2028 2029 Syllabus Pdf — official source"
[105]: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-sciences-9-1-only-0973/ "Cambridge Igcse Sciences 9 1 Only 0973 — official source"
[106]: https://www.cambridgeinternational.org/Images/744836-2028-2029-syllabus.pdf "744836 2028 2029 Syllabus Pdf — official source"
[107]: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-biology-0610/ "Cambridge Igcse Biology 0610 — official source"
[108]: https://www.cambridgeinternational.org/Images/764324-2029-syllabus.pdf "764324 2029 Syllabus Pdf — official source"
[109]: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-biology-9-1-0970/ "Cambridge Igcse Biology 9 1 0970 — official source"
[110]: https://www.cambridgeinternational.org/Images/764352-2029-syllabus.pdf "764352 2029 Syllabus Pdf — official source"
[111]: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-chemistry-0620/ "Cambridge Igcse Chemistry 0620 — official source"
[112]: https://www.cambridgeinternational.org/Images/764330-2029-syllabus.pdf "764330 2029 Syllabus Pdf — official source"
[113]: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-chemistry-9-1-0971/ "Cambridge Igcse Chemistry 9 1 0971 — official source"
[114]: https://www.cambridgeinternational.org/Images/764365-2029-syllabus.pdf "764365 2029 Syllabus Pdf — official source"
[115]: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-physics-0625/ "Cambridge Igcse Physics 0625 — official source"
[116]: https://www.cambridgeinternational.org/Images/764332-2029-syllabus.pdf "764332 2029 Syllabus Pdf — official source"
[117]: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-physics-9-1-0972/ "Cambridge Igcse Physics 9 1 0972 — official source"
[118]: https://www.cambridgeinternational.org/Images/764368-2029-syllabus.pdf "764368 2029 Syllabus Pdf — official source"
[119]: https://www.cambridgeinternational.org/Images/745681-2028-2030-syllabus.pdf "745681 2028 2030 Syllabus Pdf — official source"
[120]: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-french-9-1-7156/ "Cambridge Igcse French 9 1 7156 — official source"
