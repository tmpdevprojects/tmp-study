export type QualificationId =
  | 'GCSE' | 'A-level' | 'Vocational' | 'V-level' | 'C-level' | 'T-level'
  | 'National 5' | 'Higher' | 'Advanced Higher' | 'Cambridge IGCSE' | 'Cambridge International A-level';

export type Board = {
  id: string;
  name: string;
  region: string;
  specUrl: string;
  papersUrl: string;
  note: string;
};

export type Subject = {
  id: string;
  title: string;
  group: string;
  glyph: string;
  qualifications: QualificationId[];
  topics: string[];
  intro: string;
  isScience?: boolean;
  tLevel?: boolean;
};

export const QUALIFICATIONS: { id: QualificationId; short: string; description: string; flag?: string; resource?: string }[] = [
  { id: 'GCSE', short: 'GCSE', description: 'UK general qualifications, with Foundation or Higher routes where offered.' },
  { id: 'A-level', short: 'A-level', description: 'AS and A-level courses with subject-specific content and exam resources.' },
  { id: 'Vocational', short: 'Vocational', description: 'Applied and career-focused study, including coursework and projects.' },
  { id: 'V-level', short: 'V-level', description: 'New post-16 pathway; check current rollout and subject availability.', flag: 'New from 2027', resource: 'https://www.gov.uk/government/news/first-v-levels-subjects-revealed-as-part-of-landmark-reforms' },
  { id: 'C-level', short: 'C-level', description: 'Custom course level. Add the qualification, board and topics that match your course.' },
  { id: 'T-level', short: 'T-level', description: 'Technical courses combining classroom study with industry placement.' , resource: 'https://www.tlevels.gov.uk/students/subjects' },
  { id: 'National 5', short: 'National 5', description: 'Scottish National 5 courses; not a GCSE qualification.' },
  { id: 'Higher', short: 'Higher', description: 'Scottish Higher courses; the closest local post-16 route, not an A-level.' },
  { id: 'Advanced Higher', short: 'Advanced Higher', description: 'Scottish Advanced Higher study.' },
  { id: 'Cambridge IGCSE', short: 'Cambridge IGCSE', description: 'Cambridge International school-leaving courses; not a domestic GCSE.' },
  { id: 'Cambridge International A-level', short: 'Cambridge International A-level', description: 'Cambridge International AS & A-level courses.' },
];

export const BOARDS: Board[] = [
  { id: 'aqa', name: 'AQA', region: 'England & Wales', specUrl: 'https://www.aqa.org.uk/qualifications', papersUrl: 'https://www.aqa.org.uk/past-papers-and-mark-schemes-finder', note: 'Official qualifications hub and past papers / mark schemes finder.' },
  { id: 'pearson', name: 'Pearson Edexcel', region: 'UK & International', specUrl: 'https://qualifications.pearson.com/en/qualifications.html', papersUrl: 'https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html', note: 'Use the course page to choose the exact specification; recent papers may be centre-restricted.' },
  { id: 'ocr', name: 'OCR', region: 'England', specUrl: 'https://www.ocr.org.uk/qualifications/', papersUrl: 'https://www.ocr.org.uk/qualifications/past-paper-finder/index.aspx', note: 'Open a subject qualification page for the current specification and assessment materials.' },
  { id: 'wjec', name: 'WJEC', region: 'Wales', specUrl: 'https://www.wjec.co.uk/qualifications/', papersUrl: 'https://www.wjec.co.uk/home/past-papers/', note: 'Choose the qualification and teaching cohort shown on the subject page.' },
  { id: 'eduqas', name: 'Eduqas', region: 'England', specUrl: 'https://www.eduqas.co.uk/qualifications/', papersUrl: 'https://www.eduqas.co.uk/home/past-papers-and-mark-schemes/', note: 'WJEC’s England-facing qualification catalogue; check the course and cohort.' },
  { id: 'ccea', name: 'CCEA', region: 'Northern Ireland', specUrl: 'https://ccea.org.uk/subjects', papersUrl: 'https://ccea.org.uk/past-papers-mark-schemes', note: 'Northern Ireland GCSE and GCE qualifications; some past papers may be restricted.' },
  { id: 'scotland', name: 'Qualifications Scotland / SQA', region: 'Scotland', specUrl: 'https://www.sqa.org.uk/sqa/45777.html', papersUrl: 'https://www.sqa.org.uk/pastpapers/findpastpaper.htm', note: 'Scotland uses National 5, Higher and Advanced Higher rather than GCSE and A-level.' },
  { id: 'cambridge', name: 'Cambridge International', region: 'International', specUrl: 'https://www.cambridgeinternational.org/programmes-and-qualifications/', papersUrl: 'https://www.cambridgeinternational.org/resource-centre/', note: 'IGCSE and International AS & A-level syllabus pages link to specifications and specimen/past papers.' },
];

const common = ['GCSE', 'A-level', 'National 5', 'Higher', 'Advanced Higher', 'Cambridge IGCSE', 'Cambridge International A-level'] as QualificationId[];
const secondary = ['GCSE', 'National 5', 'Cambridge IGCSE'] as QualificationId[];
const post16 = ['A-level', 'Higher', 'Advanced Higher', 'Cambridge International A-level'] as QualificationId[];
const both = ['GCSE', 'A-level', 'National 5', 'Higher', 'Cambridge IGCSE', 'Cambridge International A-level'] as QualificationId[];

export const SUBJECTS: Subject[] = [
  { id: 'mathematics', title: 'Mathematics', group: 'Core', glyph: '∑', qualifications: common, topics: ['Number & ratio', 'Algebra', 'Graphs & functions', 'Geometry & measures', 'Probability & statistics'], intro: 'Build fluency, explain your method, and check answers against the question.', isScience: false },
  { id: 'further-maths', title: 'Further Mathematics', group: 'Core', glyph: 'ƒ', qualifications: ['GCSE', 'A-level', 'Higher', 'Advanced Higher', 'Cambridge International A-level'], topics: ['Proof & algebra', 'Calculus', 'Vectors & matrices', 'Mechanics', 'Further statistics'], intro: 'Extend mathematical reasoning through proof, modelling and advanced methods.' },
  { id: 'english-language', title: 'English Language', group: 'English', glyph: 'Aa', qualifications: common, topics: ['Reading fiction', 'Reading non-fiction', 'Language methods', 'Transactional writing', 'Creative writing'], intro: 'Analyse how writers shape meaning and craft purposeful, controlled writing.' },
  { id: 'english-literature', title: 'English Literature', group: 'English', glyph: '¶', qualifications: common, topics: ['Poetry', 'Shakespeare', 'Modern prose', '19th-century texts', 'Context & comparison'], intro: 'Develop a clear interpretation, support it with evidence, and analyse effects.' },
  { id: 'combined-science', title: 'Combined Science', group: 'Science', glyph: '✳', qualifications: secondary, topics: ['Cell biology', 'Atomic structure', 'Energy', 'Forces', 'Ecology'], intro: 'Connect biology, chemistry and physics concepts across a combined course.', isScience: true },
  { id: 'biology', title: 'Biology', group: 'Science', glyph: '◉', qualifications: common, topics: ['Cell biology', 'Organisation', 'Infection & response', 'Bioenergetics', 'Ecology'], intro: 'Explore living systems from cells and organisms to ecosystems.', isScience: true },
  { id: 'chemistry', title: 'Chemistry', group: 'Science', glyph: '⬡', qualifications: common, topics: ['Atomic structure', 'Bonding', 'Quantitative chemistry', 'Rates & equilibrium', 'Organic chemistry'], intro: 'Explain how particle models, reactions and quantitative relationships fit together.', isScience: true },
  { id: 'physics', title: 'Physics', group: 'Science', glyph: '↗', qualifications: common, topics: ['Energy', 'Electricity', 'Particle model', 'Forces & motion', 'Waves'], intro: 'Use models and equations to describe energy, matter, fields and motion.', isScience: true },
  { id: 'computer-science', title: 'Computer Science', group: 'Digital', glyph: '</>', qualifications: common, topics: ['Algorithms', 'Programming', 'Data representation', 'Computer systems', 'Networks & security'], intro: 'Combine computational thinking, programming and knowledge of real systems.' },
  { id: 'digital-systems', title: 'Digital Systems & Data', group: 'Digital', glyph: '01', qualifications: ['Vocational', 'C-level', 'T-level', 'V-level'], topics: ['Data & information', 'Software development', 'Digital support', 'Cyber security', 'Project delivery'], intro: 'Applied digital topics; select the qualification and awarding organisation used by your course.' },
  { id: 'history', title: 'History', group: 'Humanities', glyph: '↻', qualifications: common, topics: ['Source analysis', 'Interpretations', 'Causation & change', 'Conflict', 'Depth study'], intro: 'Build precise explanations from evidence and evaluate historical interpretations.' },
  { id: 'geography', title: 'Geography', group: 'Humanities', glyph: '⌖', qualifications: common, topics: ['Physical landscapes', 'Urban issues', 'Resource management', 'Fieldwork', 'Global development'], intro: 'Connect physical processes, human systems, fieldwork and place-specific evidence.' },
  { id: 'religious-studies', title: 'Religious Studies', group: 'Humanities', glyph: '✧', qualifications: common, topics: ['Beliefs & teachings', 'Practices', 'Ethics', 'Philosophy', 'Evaluation'], intro: 'Explain beliefs clearly and evaluate arguments with supported conclusions.' },
  { id: 'sociology', title: 'Sociology', group: 'Humanities', glyph: '◌', qualifications: ['GCSE', 'A-level', 'Higher', 'Cambridge International A-level'], topics: ['Education', 'Families', 'Research methods', 'Social stratification', 'Crime & deviance'], intro: 'Use concepts and evidence to explain how societies and institutions work.' },
  { id: 'psychology', title: 'Psychology', group: 'Humanities', glyph: 'Ψ', qualifications: ['GCSE', 'A-level', 'Higher', 'Cambridge International A-level'], topics: ['Research methods', 'Memory', 'Development', 'Social influence', 'Mental health'], intro: 'Evaluate explanations of behaviour using evidence, methods and ethical reasoning.' },
  { id: 'economics', title: 'Economics', group: 'Business', glyph: '↗', qualifications: ['GCSE', 'A-level', 'Higher', 'Cambridge International A-level'], topics: ['Supply & demand', 'Market failure', 'Macroeconomic objectives', 'Global trade', 'Evaluation'], intro: 'Use economic models carefully, then explain assumptions and real-world limits.' },
  { id: 'business', title: 'Business', group: 'Business', glyph: '▣', qualifications: ['GCSE', 'A-level', 'Vocational', 'Higher', 'Cambridge International A-level'], topics: ['Enterprise', 'Marketing', 'Operations', 'Finance', 'People & growth'], intro: 'Apply business concepts to a case and justify decisions using its context.' },
  { id: 'politics', title: 'Politics', group: 'Humanities', glyph: '◎', qualifications: ['A-level', 'Higher', 'Cambridge International A-level'], topics: ['Democracy', 'Constitutions', 'Political parties', 'Elections', 'Political ideologies'], intro: 'Compare institutions, ideas and evidence without flattening competing arguments.' },
  { id: 'citizenship', title: 'Citizenship', group: 'Humanities', glyph: '◇', qualifications: ['GCSE'], topics: ['Rights & responsibilities', 'Democracy', 'Government', 'Law', 'Active citizenship'], intro: 'Understand institutions and rights, then apply them to civic questions.' },
  { id: 'law', title: 'Law', group: 'Humanities', glyph: '§', qualifications: ['A-level', 'Vocational', 'C-level'], topics: ['Legal systems', 'Criminal law', 'Tort', 'Contract', 'Case analysis'], intro: 'Read the relevant course materials and distinguish legal rules, facts and application.' },
  { id: 'french', title: 'French', group: 'Languages', glyph: 'FR', qualifications: both, topics: ['Identity & culture', 'Local area', 'School & work', 'Grammar', 'Speaking & writing'], intro: 'Build accurate vocabulary and grammar, then communicate with purpose.' },
  { id: 'spanish', title: 'Spanish', group: 'Languages', glyph: 'ES', qualifications: both, topics: ['Identity & culture', 'Local area', 'School & work', 'Grammar', 'Speaking & writing'], intro: 'Practise useful language chunks, verb patterns and confident communication.' },
  { id: 'german', title: 'German', group: 'Languages', glyph: 'DE', qualifications: both, topics: ['Identity & culture', 'Local area', 'School & work', 'Grammar', 'Speaking & writing'], intro: 'Strengthen cases, word order and vocabulary through active retrieval.' },
  { id: 'mandarin', title: 'Mandarin Chinese', group: 'Languages', glyph: '中', qualifications: ['GCSE', 'A-level', 'Cambridge IGCSE', 'Cambridge International A-level'], topics: ['Everyday communication', 'Characters & pinyin', 'Grammar', 'Culture', 'Speaking & writing'], intro: 'Practise pronunciation, character recognition and communication in context.' },
  { id: 'latin', title: 'Latin', group: 'Languages', glyph: 'LA', qualifications: ['GCSE', 'A-level', 'Cambridge IGCSE', 'Cambridge International A-level'], topics: ['Language & syntax', 'Translation', 'Literature', 'Roman culture', 'Unseen texts'], intro: 'Work from the exact set texts and prescribed vocabulary for your specification.' },
  { id: 'art-design', title: 'Art & Design', group: 'Creative', glyph: '◒', qualifications: ['GCSE', 'A-level', 'Vocational', 'C-level'], topics: ['Research & intention', 'Experimentation', 'Materials', 'Developing ideas', 'Portfolio & evaluation'], intro: 'Plan a portfolio process; assessment objectives differ by board and course.' },
  { id: 'drama', title: 'Drama', group: 'Creative', glyph: '◖', qualifications: ['GCSE', 'A-level', 'Vocational'], topics: ['Performance skills', 'Text interpretation', 'Design roles', 'Rehearsal process', 'Evaluation'], intro: 'Connect rehearsal decisions to intention, audience and performance evidence.' },
  { id: 'music', title: 'Music', group: 'Creative', glyph: '♫', qualifications: common, topics: ['Listening', 'Elements of music', 'Composition', 'Performance', 'Set works'], intro: 'Listen actively, identify musical features and relate them to effect.' },
  { id: 'media-studies', title: 'Media Studies', group: 'Creative', glyph: '▤', qualifications: ['GCSE', 'A-level', 'Vocational'], topics: ['Media language', 'Representation', 'Audience', 'Industry', 'Set products'], intro: 'Analyse media products using the relevant board’s framework and set texts.' },
  { id: 'design-technology', title: 'Design & Technology', group: 'Creative', glyph: '⌁', qualifications: ['GCSE', 'A-level', 'Vocational'], topics: ['Materials', 'Design process', 'Systems', 'Manufacturing', 'NEA project'], intro: 'Move from user need to justified design decisions, testing and evaluation.' },
  { id: 'food-nutrition', title: 'Food Preparation & Nutrition', group: 'Creative', glyph: '◍', qualifications: ['GCSE', 'Vocational'], topics: ['Nutrition', 'Food science', 'Food safety', 'Skills', 'Practical investigation'], intro: 'Connect food science and nutrition to safe, purposeful practical work.' },
  { id: 'physical-education', title: 'Physical Education', group: 'Sport', glyph: '↗', qualifications: ['GCSE', 'A-level', 'Vocational', 'Higher'], topics: ['Applied anatomy', 'Movement analysis', 'Training', 'Sport psychology', 'Evaluation'], intro: 'Apply sports-science concepts to a specific performer or activity.' },
  { id: 'environmental-science', title: 'Environmental Science', group: 'Science', glyph: '♧', qualifications: ['A-level', 'Vocational', 'Higher'], topics: ['Earth systems', 'Energy resources', 'Pollution', 'Biodiversity', 'Sustainability'], intro: 'Evaluate environmental systems using evidence, scale and uncertainty.', isScience: true },
  { id: 'statistics', title: 'Statistics', group: 'Maths & Science', glyph: 'σ', qualifications: ['A-level', 'Higher', 'Advanced Higher'], topics: ['Data collection', 'Probability', 'Distributions', 'Inference', 'Modelling'], intro: 'Choose statistical methods to suit the question and interpret limitations.' },
  { id: 'computer-aided-design', title: 'Digital Production', group: 'Vocational', glyph: '▧', qualifications: ['Vocational', 'T-level', 'V-level', 'C-level'], topics: ['Digital design', 'Development', 'Testing', 'Data handling', 'Industry project'], intro: 'Applied digital study; specifications and assessment vary by qualification.' },
  { id: 'construction', title: 'Construction & the Built Environment', group: 'Vocational', glyph: '⌂', qualifications: ['Vocational', 'T-level', 'C-level'], topics: ['Construction design', 'Building services', 'Materials', 'Site practice', 'Project planning'], intro: 'Explore technical knowledge alongside practical and workplace contexts.' },
  { id: 'engineering', title: 'Engineering & Manufacturing', group: 'Vocational', glyph: '⚙', qualifications: ['Vocational', 'T-level', 'C-level'], topics: ['Engineering principles', 'Materials', 'Design & development', 'Manufacturing', 'Maintenance'], intro: 'Relate engineering principles to design choices, systems and production.' },
  { id: 'health', title: 'Health & Healthcare Science', group: 'Vocational', glyph: '✚', qualifications: ['Vocational', 'T-level', 'C-level'], topics: ['Human development', 'Health practice', 'Safety', 'Laboratory science', 'Professional communication'], intro: 'Study practice-focused topics; follow the precise course and placement requirements.' },
  { id: 'education-early-years', title: 'Education & Early Years', group: 'Vocational', glyph: '⌂', qualifications: ['Vocational', 'T-level', 'V-level', 'C-level'], topics: ['Child development', 'Safeguarding', 'Learning environments', 'Professional practice', 'Communication'], intro: 'Explore knowledge and workplace practice; placement rules are course-specific.' },
  { id: 'business-admin', title: 'Management & Administration', group: 'Vocational', glyph: '▦', qualifications: ['Vocational', 'T-level', 'C-level'], topics: ['Business operations', 'Project management', 'Communication', 'Data', 'Professional practice'], intro: 'Build applied knowledge and workplace-ready communication skills.' },
  { id: 'finance-accounting', title: 'Finance & Accounting', group: 'Vocational', glyph: '£', qualifications: ['Vocational', 'T-level', 'V-level', 'C-level'], topics: ['Financial records', 'Accounting principles', 'Business finance', 'Data', 'Professional practice'], intro: 'The new V Level pathway is planned from 2027; verify current course and assessment details.' },
  { id: 'legal-services', title: 'Legal Services', group: 'Vocational', glyph: '§', qualifications: ['Vocational', 'T-level', 'C-level'], topics: ['Legal systems', 'Client communication', 'Case preparation', 'Ethics', 'Professional practice'], intro: 'Link applied legal knowledge to professional standards and the exact course specification.' },
  { id: 'animal-care', title: 'Animal Care & Management', group: 'Vocational', glyph: '♧', qualifications: ['Vocational', 'T-level', 'C-level'], topics: ['Animal welfare', 'Behaviour', 'Health', 'Husbandry', 'Workplace practice'], intro: 'A practical route; always follow course-specific welfare and placement requirements.' },
  { id: 'agriculture', title: 'Agriculture & Land Management', group: 'Vocational', glyph: '♧', qualifications: ['Vocational', 'T-level', 'C-level'], topics: ['Land management', 'Crop systems', 'Livestock', 'Sustainability', 'Workplace practice'], intro: 'Connect environmental context, practical systems and workplace standards.' },
  { id: 'marketing', title: 'Marketing', group: 'Vocational', glyph: '◎', qualifications: ['Vocational', 'T-level', 'C-level'], topics: ['Market research', 'Planning', 'Digital channels', 'Campaign evaluation', 'Professional practice'], intro: 'Plan campaigns around audience, evidence, channel and measurable objectives.' },
  { id: 'accounting', title: 'Accounting', group: 'Business', glyph: 'Σ', qualifications: ['A-level', 'Vocational', 'T-level', 'C-level'], topics: ['Double entry', 'Financial statements', 'Costing', 'Budgets', 'Analysis'], intro: 'Record transactions carefully and explain what financial information can tell you.' },
  { id: 'classical-civilisation', title: 'Classical Civilisation', group: 'Humanities', glyph: 'Ω', qualifications: ['GCSE', 'A-level'], topics: ['Ancient literature', 'Myth', 'Society', 'Visual sources', 'Interpretations'], intro: 'Use ancient sources and modern interpretations with clear contextual awareness.' },
  { id: 'ancient-history', title: 'Ancient History', group: 'Humanities', glyph: '⌛', qualifications: ['A-level'], topics: ['Ancient sources', 'Political change', 'Conflict', 'Society', 'Historiography'], intro: 'Evaluate the nature and limits of ancient evidence.' },
  { id: 'archaeology', title: 'Archaeology', group: 'Humanities', glyph: '⌖', qualifications: ['A-level', 'Vocational'], topics: ['Material evidence', 'Field methods', 'Dating', 'Interpretation', 'Heritage'], intro: 'Interpret material evidence carefully and make uncertainty visible.' },
  { id: 'classical-greek', title: 'Classical Greek', group: 'Languages', glyph: 'Α', qualifications: ['A-level', 'Cambridge International A-level'], topics: ['Language', 'Translation', 'Literature', 'Unseen texts', 'Culture'], intro: 'Use the course’s exact vocabulary list and prescribed texts.' },
  { id: 'sustainability', title: 'Sustainability & Climate', group: 'Science', glyph: '♧', qualifications: ['Vocational', 'T-level', 'C-level'], topics: ['Climate systems', 'Energy transition', 'Resource use', 'Biodiversity', 'Impact evaluation'], intro: 'Explore systems and evidence; verify every course objective against its official source.', isScience: true },
  { id: 'hospitality-catering', title: 'Hospitality & Catering', group: 'Vocational', glyph: '◍', qualifications: ['Vocational', 'C-level'], topics: ['Food safety', 'Service', 'Operations', 'Nutrition', 'Customer experience'], intro: 'Applied study shaped by practical standards and course-specific assessment.' },
  { id: 'sports-fitness', title: 'Sport, Fitness & Exercise Science', group: 'Sport', glyph: '↗', qualifications: ['Vocational', 'T-level', 'C-level'], topics: ['Anatomy', 'Training', 'Movement', 'Performance', 'Health & safety'], intro: 'Check the current route and launch year before selecting an exam specification.' },
  { id: 'custom-course', title: 'My custom course', group: 'Custom', glyph: '+', qualifications: ['C-level'], topics: ['Add a course', 'Add an awarding organisation', 'Add topic objectives', 'Build a deck', 'Track progress'], intro: 'Set up the course name and exam-board context that “C-level” means for you.' },
];

export const T_LEVEL_SUBJECTS = [
  'Agriculture, Land Management and Production', 'Animal Care and Management', 'Management and Administration',
  'Building Services Engineering for Construction', 'Design, Surveying and Planning for Construction',
  'Craft and Design', 'Media, Broadcast and Production', 'Digital Data Analytics', 'Digital Software Development',
  'Digital Support and Security', 'Education and Early Years', 'Design and Development for Engineering and Manufacturing',
  'Maintenance, Installation and Repair for Engineering and Manufacturing', 'Engineering, Manufacturing, Processing and Control',
  'Health', 'Science', 'Accounting', 'Finance (last enrolments September 2026)', 'Legal Services', 'Marketing',
];

export const V_LEVEL_NOTE = 'The first V Levels are planned from 2027 in Education, Finance and Digital. Treat this route as upcoming and check current government guidance before relying on course or assessment details.';
