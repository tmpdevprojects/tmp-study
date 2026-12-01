# Official resource sources

Checked against the official hubs on 30 November 2026. A hub link is a starting point, not a claim that each specification, paper, subject, or teaching cohort has been individually audited. Some recent or secure assessment materials are restricted to registered centres. Check the exact qualification code, region, tier, and exam series.

## Awarding organisations

- [AQA qualifications](https://www.aqa.org.uk/qualifications) and [past papers and mark schemes finder](https://www.aqa.org.uk/past-papers-and-mark-schemes-finder)
- [Pearson qualifications](https://qualifications.pearson.com/en/qualifications.html) and [past papers](https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html)
- [OCR qualifications](https://www.ocr.org.uk/qualifications/) and [past-paper finder](https://www.ocr.org.uk/qualifications/past-paper-finder/index.aspx)
- [WJEC qualifications](https://www.wjec.co.uk/qualifications/) and [past papers](https://www.wjec.co.uk/home/past-papers/)
- [Eduqas qualifications](https://www.eduqas.co.uk/qualifications/) and [past papers and mark schemes](https://www.eduqas.co.uk/home/past-papers-and-mark-schemes/)
- [CCEA subjects](https://ccea.org.uk/subjects) and [past papers and mark schemes](https://ccea.org.uk/past-papers-mark-schemes)
- [Qualifications Scotland / SQA course specifications](https://www.sqa.org.uk/sqa/45777.html) and [past-paper finder](https://www.sqa.org.uk/pastpapers/findpastpaper.htm). Scotland uses its own National 5, Higher, and Advanced Higher qualifications; these should not be labelled GCSEs or A-levels.
- [Cambridge International programmes and qualifications](https://www.cambridgeinternational.org/programmes-and-qualifications/) and [resource centre](https://www.cambridgeinternational.org/resource-centre/). These international qualifications should not be mislabeled as domestic GCSEs or A-levels.

## Technical and emerging pathways

- [Official T Level subject directory](https://www.tlevels.gov.uk/students/subjects). T Level course availability and assessment depend on the subject and provider.
- [UK Government announcement on the first V Level subjects](https://www.gov.uk/government/news/first-v-levels-subjects-revealed-as-part-of-landmark-reforms). V Levels are represented as an upcoming route; check the latest government and awarding-body information before treating a specific course as available.

## Content boundaries

The TMP Study catalogue is a broad selection of common academic and vocational subjects, not an exhaustive verified list of every UK subject or specification. The links above take learners to official sources; most authored lesson, flashcard, and quiz sets are original general-revision starters, not comprehensive board-aligned courses. The separate AQA GCSE Mathematics Algebra pack is an original, narrowly scoped pilot, not an official AQA resource or complete course. AI-generated practice is non-official and must be checked against the relevant current specification.

## GitHub Pages deployment references

- [GitHub's custom workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) describes the `configure-pages`, `upload-pages-artifact`, and `deploy-pages` workflow.
- [The `actions/configure-pages` v5 inputs](https://raw.githubusercontent.com/actions/configure-pages/v5/action.yml) document that automated first-time Pages enablement requires a token other than the default `GITHUB_TOKEN`; otherwise, an owner with repository settings access must select **GitHub Actions** in **Settings → Pages**.

## Reviewed pilot sources: AQA GCSE Mathematics Algebra

- [AQA GCSE Mathematics 8300 subject content](https://www.aqa.org.uk/subjects/mathematics/gcse/mathematics-8300/specification/subject-content)
- [AQA GCSE Mathematics 8300 Algebra content, A1–A25](https://www.aqa.org.uk/subjects/mathematics/gcse/mathematics-8300/specification/subject-content/3.2-algebra)

The official subject-content page says the GCSE Mathematics subject content is common to all exam boards and explains the Foundation/Higher content distinction. The algebra page organizes content into notation and manipulation, graphs, equations and inequalities, and sequences. The pilot pack contains original practice aligned to these general areas; it is not an official AQA resource or a complete specification map. Checked 30 November 2026.


## Pilot content-bank status

The AQA GCSE Mathematics Algebra pack now contains 300 flashcards and 300 original multiple-choice questions: 200 Foundation-tagged and 100 Higher-tagged items of each type. Foundation selection displays 200; Higher selection is cumulative and displays all 300, including Foundation prerequisite review. The authored examples and deterministic numeric variants are scoped to the algebra areas listed in the official AQA reference above. This is a focused topic pack, not a complete audit of every AQA specification statement or an official AQA resource.


## In-app availability counts

The course map counts items in the built-in arrays for the selected qualification, board, topic and available tier. It does not count on-demand Puter output as preloaded bank content. Scoped AQA GCSE Mathematics Algebra subtopic totals are calculated from the item tags and question type; generic starter card labels such as “Definition” or “Method” are not treated as syllabus subtopics. Small counts describe the current bank, not the size of the syllabus. The current target is 50 flashcards and 54 questions per expanded course-topic unit. The verified seven-board roster implies 179,088 planned items; including provisional Cambridge topic mappings would imply up to 205,608. These are scope-based targets, not current coverage; see the expanded scope audit above.

## Expanded course-track scope audit

The official course pages and specifications used to check Foundation/Higher and science-route applicability are recorded per pack in [the scope report](docs/course-track-scope.md) and [the machine-readable audit](docs/course-track-scope.json). The [topic-level roster](docs/course-track-topic-roster.csv) carries each pack’s exact official source URLs alongside its course variant, track, and mapped topic. Seven boards have verified track applicability; Cambridge route applicability is sourced, but its topic mappings remain provisional. These counts define an authoring scope only and do not mean content has already been written or validated.

The supporting board-by-board mapping notes and Cambridge course-page evidence are preserved in [`docs/course-audit-sources/`](docs/course-audit-sources/): [AQA](docs/course-audit-sources/aqa.md), [CCEA](docs/course-audit-sources/ccea.md), [Eduqas](docs/course-audit-sources/eduqas.md), [OCR](docs/course-audit-sources/ocr.md), [Pearson](docs/course-audit-sources/pearson.md), [Scotland](docs/course-audit-sources/scotland.md), [WJEC](docs/course-audit-sources/wjec.md), and [Cambridge](docs/course-audit-sources/cambridge-course-pages.json).
