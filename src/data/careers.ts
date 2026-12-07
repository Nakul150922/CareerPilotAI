import type { CareerProfile, EvidenceTier, EvidenceTierMeta } from '../types/career.ts';

export const EVIDENCE_HIERARCHY: Record<EvidenceTier, EvidenceTierMeta> = {
  government_statistics: {
    id: 'government_statistics',
    rank: 1,
    label: 'Tier 1 · Government Labor Statistics',
    shortLabel: 'Govt Statistics',
    description:
      'National statistical agencies (e.g., U.S. BLS OEWS, UK ONS ASHE, India PLFS). High methodological rigor, though often lags fast-changing titles.',
  },
  verified_employer_disclosure: {
    id: 'verified_employer_disclosure',
    rank: 2,
    label: 'Tier 2 · Verified Employer Disclosures',
    shortLabel: 'Employer Disclosures',
    description:
      'Statutory pay transparency bands in job postings or audited public-sector pay schedules.',
  },
  licensed_dataset: {
    id: 'licensed_dataset',
    rank: 3,
    label: 'Tier 3 · Licensed Survey Datasets',
    shortLabel: 'Licensed Surveys',
    description:
      'HR-verified compensation surveys (e.g., Radford, Mercer, Willis Towers Watson) covering employer-reported payroll.',
  },
  voluntary_submission: {
    id: 'voluntary_submission',
    rank: 4,
    label: 'Tier 4 · Voluntary Self-Reported Data',
    shortLabel: 'Self-Reported',
    description:
      'Crowdsourced salary submissions. Useful for directional nuance on equity and tech hubs, but subject to self-selection bias.',
  },
  unverified_reference: {
    id: 'unverified_reference',
    rank: 5,
    label: 'Tier 5 · Illustrative Reference Benchmark',
    shortLabel: 'Illustrative Reference',
    description:
      'Compiled baseline table carried for structural estimation. Not a live market feed and carries no statistical confidence guarantee.',
  },
};

export const CAREER_DOMAINS = [
  'Software & Systems',
  'Data & Machine Learning',
  'Product & Design',
  'Finance & Risk',
  'Healthcare & Informatics',
  'Energy & Industrial',
  'Operations & Supply Chain',
  'Law & Policy',
  'Education & Research',
] as const;

const RAW_CAREERS: CareerProfile[] = [
  {
    id: 'backend-systems-engineer',
    title: 'Backend & Distributed Systems Engineer',
    domain: 'Software & Systems',
    summary:
      'Designs, builds, and maintains the server-side services, APIs, databases, and distributed infrastructure that keep software products reliable under load.',
    dayToDayReality:
      'Most days balance writing and reviewing production code, debugging latency or data consistency incidents, writing architecture proposals, and coordinating API contracts with frontend and product teams. On-call rotations are a recurring operational obligation.',
    educationLevel: 'Bachelor Degree',
    workConditions: {
      schedule: 'Standard 40–45 hr week, punctuated by periodic on-call rotations and incident response.',
      remoteFeasibility: 'High',
      travelDemand: 'Minimal (0–5% for occasional offsites or conferences)',
      stressFactors: 'Production outage accountability, ambiguous legacy dependencies, continuous tooling churn.',
    },
    responsibilities: [
      'Architect fault-tolerant APIs, data pipelines, and persistent storage schemas.',
      'Profile and resolve latency bottlenecks, race conditions, and memory leaks.',
      'Automate CI/CD testing, observability instrumentation, and deployment rollbacks.',
      'Conduct design reviews and mentor junior engineers on maintainability and security.',
    ],
    requiredQualifications: {
      formalPathways: [
        'B.S. in Computer Science, Software Engineering, or related quantitative discipline.',
      ],
      alternativePathways: [
        'Self-directed portfolio demonstrating production API design, database modeling, and open-source contributions.',
        'Transition from QA automation, DevOps, or technical support engineering.',
      ],
      licensureOrCerts: [
        'No statutory license required; cloud provider architecture certs (AWS/GCP) carry modest signal for enterprise infrastructure roles.',
      ],
    },
    technicalSkills: [
      { id: 'sys-design', name: 'Distributed Systems & API Design', priority: 'Core', description: 'REST/gRPC contracts, idempotency, caching, and fault isolation.' },
      { id: 'sql-db', name: 'Relational & NoSQL Data Modeling', priority: 'Core', description: 'Indexing, query optimization, transactions, and migration safety.' },
      { id: 'lang-backend', name: 'Typed Backend Language (Go / TypeScript / Python / Java)', priority: 'Core', description: 'Concurrency primitives, testing, and memory/runtime profiling.' },
      { id: 'observability', name: 'Observability & Incident Triage', priority: 'Important', description: 'Structured logging, distributed tracing, and SLO alerting.' },
      { id: 'cloud-sec', name: 'Cloud Infrastructure & Security Basics', priority: 'Specialized', description: 'Containers, IAM least privilege, secrets management, and network boundaries.' },
    ],
    softSkills: [
      { id: 'written-rfc', name: 'Technical Writing & RFC Clarity', context: 'Defending trade-offs in written architecture reviews.' },
      { id: 'calm-triage', name: 'Composure Under Operational Pressure', context: 'Leading root-cause triage during live incidents without blame.' },
      { id: 'cross-team-align', name: 'Cross-Functional Scoping', context: 'Translating ambiguous product requirements into realistic delivery phases.' },
    ],
    advantages: [
      'High geographic flexibility and widespread remote/hybrid adoption.',
      'Clear progression into senior individual contributor tracks without mandatory management.',
      'Transferable fundamentals across finance, healthcare, SaaS, and logistics.',
    ],
    disadvantages: [
      'On-call rotations can disrupt evenings and weekends in high-availability teams.',
      'Hiring loops frequently test algorithmic trivia disconnected from daily maintenance work.',
      'Rapid framework turnover requires ongoing uncompensated learning.',
    ],
    salaryBands: [
      {
        currency: 'USD',
        region: 'United States (National Baseline)',
        entry: [88000, 122000],
        mid: [125000, 175000],
        senior: [170000, 235000],
        sourceTier: 'unverified_reference',
        note: 'Base cash range; total compensation at public tech firms varies significantly with RSU grants.',
      },
      {
        currency: 'INR',
        region: 'India (National Reference)',
        entry: [700000, 1400000],
        mid: [1600000, 3200000],
        senior: [3200000, 5800000],
        sourceTier: 'unverified_reference',
        note: 'National reference table; wide dispersion between IT services firms and venture-backed product companies.',
      },
    ],
    employmentOutlook: {
      trajectory: 'Growing',
      drivers: [
        'Continued digitization of regulated industries (healthcare, banking, energy).',
        'Demand for reliable data plumbing and AI inference integration layers.',
      ],
      headwinds: [
        'Hiring bar has shifted away from entry-level generalists toward engineers fluent in production reliability.',
        'Coding assistants compress boilerplate tasks, raising expectations for architectural judgment.',
      ],
      automationNote:
        'AI code generation accelerates syntax output, but accountability for security, schema integrity, and production failure modes remains human-owned.',
      sourceReference: 'U.S. BLS Occupational Outlook Handbook (Software Developers) · O*NET 15-1252',
    },
    progression: [
      { stage: 'Junior / Associate Engineer', typicalYears: '0–2 yrs', scope: 'Scoped tickets, unit testing, supervised code reviews.' },
      { stage: 'Software Engineer II', typicalYears: '2–5 yrs', scope: 'End-to-end service ownership, on-call rotation, mentoring.' },
      { stage: 'Senior Engineer', typicalYears: '5–8 yrs', scope: 'Multi-service architecture, cross-team technical standards.' },
      { stage: 'Staff / Principal Engineer or EM', typicalYears: '8+ yrs', scope: 'Org-wide technical strategy or engineering people leadership.' },
    ],
    sources: [
      {
        publisher: 'U.S. Bureau of Labor Statistics',
        title: 'Occupational Outlook Handbook: Software Developers, QA Analysts, and Testers',
        year: '2025',
        tier: 'government_statistics',
        coverageNote: 'Structural employment projections and U.S. median wage benchmarks.',
      },
      {
        publisher: 'CareerPilot Reference Table',
        title: 'Compiled Multi-Region Cash Compensation Baselines',
        year: '2025',
        tier: 'unverified_reference',
        coverageNote: 'Illustrative baseline table used for deterministic estimator calculations.',
      },
    ],
    suitabilityDimensions: {
      analytical: 5,
      interpersonal: 3,
      autonomy: 4,
      structure: 3,
      handsOnBuilding: 5,
    },
  },
  {
    id: 'machine-learning-engineer',
    title: 'Applied Machine Learning Engineer',
    domain: 'Data & Machine Learning',
    summary:
      'Turns statistical models, retrieval pipelines, and foundation-model workflows into evaluated, cost-bounded production software.',
    dayToDayReality:
      'Less than 20% of the job is training models. The bulk involves cleaning messy data, designing offline evaluation benchmarks, diagnosing silent retrieval or drift failures, and monitoring inference latency and unit economics.',
    educationLevel: 'Master or Specialized',
    workConditions: {
      schedule: '40–48 hr week; heavier during model launches or evaluation audits.',
      remoteFeasibility: 'High',
      travelDemand: 'Low (0–10%)',
      stressFactors: 'Pressure to ship non-deterministic features reliably; stakeholder misunderstanding of model uncertainty.',
    },
    responsibilities: [
      'Build reproducible training, fine-tuning, and offline evaluation pipelines.',
      'Design guardrails, calibration checks, and human-in-the-loop review workflows.',
      'Optimize inference throughput, token/compute cost, and latency SLAs.',
      'Document model limitations, data lineage, and failure modes honestly.',
    ],
    requiredQualifications: {
      formalPathways: [
        'B.S. or M.S. in Computer Science, Statistics, Applied Mathematics, or Engineering.',
      ],
      alternativePathways: [
        'Strong backend/data engineering background paired with verifiable applied ML evaluation projects.',
      ],
      licensureOrCerts: [
        'No mandatory licensure; peer-reviewed evaluations or production deployments outweigh short certificates.',
      ],
    },
    technicalSkills: [
      { id: 'ml-eval', name: 'Statistical Evaluation & Experimentation', priority: 'Core', description: 'Held-out validation, error analysis, calibration, and A/B testing.' },
      { id: 'python-ml', name: 'Python Data & ML Stack', priority: 'Core', description: 'NumPy, pandas, scikit-learn, PyTorch, and vectorized numerical computing.' },
      { id: 'data-pipe', name: 'Data Quality & Feature Pipelines', priority: 'Core', description: 'Schema validation, leakage prevention, and reproducible datasets.' },
      { id: 'llm-systems', name: 'Retrieval & Structured Model Orchestration', priority: 'Important', description: 'Grounding, schema-constrained outputs, and latency/cost profiling.' },
      { id: 'mlops', name: 'Model Serving & Drift Monitoring', priority: 'Specialized', description: 'Containerized inference, shadow deployments, and regression alerts.' },
    ],
    softSkills: [
      { id: 'epistemic-honesty', name: 'Epistemic Honesty with Stakeholders', context: 'Explaining confidence limits rather than overselling accuracy.' },
      { id: 'problem-framing', name: 'Metric-to-Business Framing', context: 'Knowing when a simple heuristic beats a complex neural model.' },
    ],
    advantages: [
      'High intellectual depth combining software craft with empirical statistics.',
      'Strong demand in healthcare diagnostics, risk scoring, search, and industrial automation.',
    ],
    disadvantages: [
      'Many organizations lack clean data foundations, causing roles to stall in basic ETL.',
      'High hype leads to unrealistic executive timelines and shifting priorities.',
      'Requires continual reading of empirical literature to separate genuine advances from marketing.',
    ],
    salaryBands: [
      {
        currency: 'USD',
        region: 'United States (National Baseline)',
        entry: [105000, 145000],
        mid: [145000, 205000],
        senior: [195000, 275000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative cash baseline; top research labs pay substantial equity variance.',
      },
      {
        currency: 'INR',
        region: 'India (National Reference)',
        entry: [900000, 1800000],
        mid: [2000000, 3800000],
        senior: [3800000, 6800000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline table; actual pay clusters heavily around Bengaluru, Hyderabad, and NCR.',
      },
    ],
    employmentOutlook: {
      trajectory: 'Growing',
      drivers: [
        'Shift from experimental notebooks toward governed, auditable enterprise AI deployment.',
      ],
      headwinds: [
        'Consolidation of foundational model training into fewer labs pushes most demand toward applied evaluation and integration.',
      ],
      automationNote:
        'Routine hyperparameter tuning is increasingly automated; problem formulation, data governance, and evaluation design are growing in human importance.',
      sourceReference: 'U.S. BLS Data Scientists & Computer Research Scientists · O*NET 15-2051',
    },
    progression: [
      { stage: 'Junior ML / Data Engineer', typicalYears: '0–2 yrs', scope: 'Data cleaning, baseline models, evaluation scripts.' },
      { stage: 'Applied ML Engineer', typicalYears: '2–5 yrs', scope: 'End-to-end model lifecycle, serving reliability, cost optimization.' },
      { stage: 'Senior ML Engineer', typicalYears: '5–8 yrs', scope: 'Multi-model architecture, evaluation standards, business ROI ownership.' },
      { stage: 'Principal Scientist / Head of ML', typicalYears: '8+ yrs', scope: 'Technical governance, R&D roadmap, regulatory audit readiness.' },
    ],
    sources: [
      {
        publisher: 'U.S. Bureau of Labor Statistics',
        title: 'Occupational Outlook Handbook: Data Scientists',
        year: '2025',
        tier: 'government_statistics',
        coverageNote: 'Employment growth context for data and applied modeling roles.',
      },
      {
        publisher: 'CareerPilot Reference Table',
        title: 'Compiled Multi-Region Cash Compensation Baselines',
        year: '2025',
        tier: 'unverified_reference',
        coverageNote: 'Illustrative baseline table only.',
      },
    ],
    suitabilityDimensions: {
      analytical: 5,
      interpersonal: 3,
      autonomy: 4,
      structure: 2,
      handsOnBuilding: 4,
    },
  },
  {
    id: 'product-designer',
    title: 'Product & Systems Designer',
    domain: 'Product & Design',
    summary:
      'Shapes how people understand and interact with complex software tools through user research, information architecture, and interface systems.',
    dayToDayReality:
      'Alternates between interviewing users and analyzing friction points, mapping end-to-end workflows, prototyping interaction states, maintaining design token systems, and pairing directly with engineers on edge cases.',
    educationLevel: 'Portfolio / Equivalent',
    workConditions: {
      schedule: '40 hr week; collaborative calendar with frequent critique and stakeholder sessions.',
      remoteFeasibility: 'High',
      travelDemand: 'Low (5–10% for field research or workshops)',
      stressFactors: 'Subjective stakeholder feedback, defending accessibility/clarity under tight shipping deadlines.',
    },
    responsibilities: [
      'Conduct structured usability studies and synthesize behavioral evidence into workflow improvements.',
      'Design clear information hierarchies, multi-state flows, and accessible component specifications.',
      'Maintain consistent typography, spacing, and interaction patterns across teams.',
      'Partner with engineers to verify implementation fidelity across desktop and mobile.',
    ],
    requiredQualifications: {
      formalPathways: [
        'Degree in Human-Computer Interaction, Industrial Design, Cognitive Science, or Communication Design.',
      ],
      alternativePathways: [
        'Case-study portfolio demonstrating real problem framing, trade-offs, and shipped outcomes rather than visual Dribbble shots.',
      ],
      licensureOrCerts: [
        'No licensure required; IAAP accessibility credentials (CPACC) add weight in enterprise/public-sector teams.',
      ],
    },
    technicalSkills: [
      { id: 'info-arch', name: 'Information Architecture & Flow Mapping', priority: 'Core', description: 'Structuring complex multi-step workflows and state transitions.' },
      { id: 'ui-systems', name: 'Design Systems & Token Architecture', priority: 'Core', description: 'Reusable components, responsive grids, and WCAG AA contrast compliance.' },
      { id: 'user-research', name: 'Usability Testing & Synthesis', priority: 'Important', description: 'Moderated testing, task completion analysis, and non-leading interviews.' },
      { id: 'proto-html', name: 'Interactive Prototyping & CSS Literacy', priority: 'Important', description: 'Understanding DOM layout constraints, responsiveness, and motion budgets.' },
    ],
    softSkills: [
      { id: 'critique-facilitation', name: 'Structured Design Critique', context: 'Separating personal taste from user-evidence trade-offs.' },
      { id: 'stakeholder-alignment', name: 'Cross-Disciplinary Translation', context: 'Aligning product managers, engineers, and domain experts.' },
    ],
    advantages: [
      'Direct visibility into human impact and tangible product craft.',
      'Portfolio-driven hiring allows non-traditional entry with strong evidence of thinking.',
    ],
    disadvantages: [
      'High competition at junior levels; many teams expect senior autonomy immediately.',
      'In low-maturity organizations, design is treated as late-stage cosmetic styling.',
    ],
    salaryBands: [
      {
        currency: 'USD',
        region: 'United States (National Baseline)',
        entry: [75000, 105000],
        mid: [110000, 155000],
        senior: [150000, 205000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline cash range; complex B2B/enterprise tooling pays closer to engineering bands.',
      },
      {
        currency: 'INR',
        region: 'India (National Reference)',
        entry: [600000, 1100000],
        mid: [1400000, 2600000],
        senior: [2600000, 4500000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline table across SaaS and consumer product companies.',
      },
    ],
    employmentOutlook: {
      trajectory: 'Steady',
      drivers: [
        'Demand for clarity in data-heavy enterprise, fintech, and clinical workflows.',
      ],
      headwinds: [
        'AI UI generators reduce demand for static mockup assembly, raising the bar for systems thinking and research.',
      ],
      automationNote:
        'Automated layout generation handles simple screens quickly; understanding domain constraints, accessibility, and user trust remains deeply human.',
      sourceReference: 'U.S. BLS Web Developers and Digital Designers · O*NET 15-1255',
    },
    progression: [
      { stage: 'Associate Product Designer', typicalYears: '0–2 yrs', scope: 'Component execution, usability notes, scoped feature flows.' },
      { stage: 'Product Designer', typicalYears: '2–5 yrs', scope: 'Independent ownership of core product areas and research cycles.' },
      { stage: 'Senior / Staff Designer', typicalYears: '5–9 yrs', scope: 'Cross-product systems architecture and strategic discovery.' },
      { stage: 'Design Director / VP', typicalYears: '9+ yrs', scope: 'Design operations, hiring standards, executive product strategy.' },
    ],
    sources: [
      {
        publisher: 'U.S. Bureau of Labor Statistics',
        title: 'Web Developers and Digital Designers Occupational Profile',
        year: '2025',
        tier: 'government_statistics',
        coverageNote: 'Employment projections and U.S. median baseline.',
      },
      {
        publisher: 'CareerPilot Reference Table',
        title: 'Compiled Multi-Region Cash Compensation Baselines',
        year: '2025',
        tier: 'unverified_reference',
        coverageNote: 'Illustrative baseline table only.',
      },
    ],
    suitabilityDimensions: {
      analytical: 4,
      interpersonal: 5,
      autonomy: 4,
      structure: 3,
      handsOnBuilding: 4,
    },
  },
  {
    id: 'quantitative-financial-analyst',
    title: 'Financial & Risk Analyst',
    domain: 'Finance & Risk',
    summary:
      'Evaluates capital allocation, credit exposure, liquidity, and business unit performance using auditable financial models and regulatory frameworks.',
    dayToDayReality:
      'Structured around reporting cadences, variance analyses, scenario stress-testing in spreadsheets or SQL/Python, and writing investment or risk memos for leadership committees.',
    educationLevel: 'Bachelor Degree',
    workConditions: {
      schedule: '45–55 hr week; peaks during quarterly closes, earnings cycles, or transaction deadlines.',
      remoteFeasibility: 'Moderate',
      travelDemand: 'Low to Moderate (5–15%)',
      stressFactors: 'Zero-tolerance accuracy expectations on financial disclosures; tight regulatory deadlines.',
    },
    responsibilities: [
      'Build three-statement financial models, unit-economics analyses, and sensitivity scenarios.',
      'Monitor portfolio or enterprise credit, market, and liquidity risk exposures.',
      'Prepare board-ready analytical memos explaining variance drivers and capital trade-offs.',
      'Ensure auditability and version control across data feeds and model assumptions.',
    ],
    requiredQualifications: {
      formalPathways: [
        'B.S. in Finance, Economics, Accounting, Mathematics, or Statistics.',
      ],
      alternativePathways: [
        'Internal mobility from commercial banking, audit, or operations analytics with demonstrated modeling fluency.',
      ],
      licensureOrCerts: [
        'CFA (Chartered Financial Analyst) or FRM (Financial Risk Manager) carries strong institutional recognition.',
      ],
    },
    technicalSkills: [
      { id: 'fin-modeling', name: 'Financial & Scenario Modeling', priority: 'Core', description: 'DCF, sensitivity tables, working capital, and cohort unit economics.' },
      { id: 'accounting-gaap', name: 'Accounting & Statement Analysis', priority: 'Core', description: 'GAAP/IFRS reconciliation, cash-flow quality, and covenant tracking.' },
      { id: 'sql-py-fin', name: 'SQL & Python / R Data Analysis', priority: 'Important', description: 'Automating reconciliation and handling large transactional datasets.' },
      { id: 'risk-stats', name: 'Risk Metrics & Stress Testing', priority: 'Specialized', description: 'VaR, default probability modeling, and regulatory capital ratios.' },
    ],
    softSkills: [
      { id: 'memo-precision', name: 'Executive Memo Precision', context: 'Distilling noisy numbers into clear capital decisions.' },
      { id: 'skeptical-rigor', name: 'Assumption Skepticism', context: 'Challenging optimistic revenue forecasts with historical base rates.' },
    ],
    advantages: [
      'Clear credential ladders (CFA, CPA, FRM) and transparent corporate compensation tiers.',
      'Direct influence over strategic capital allocation and resilience.',
    ],
    disadvantages: [
      'Quarter-end and deal cycles create predictable but intense hour spikes.',
      'Conservative, hybrid-office mandates remain common in banking and asset management.',
    ],
    salaryBands: [
      {
        currency: 'USD',
        region: 'United States (National Baseline)',
        entry: [70000, 98000],
        mid: [100000, 148000],
        senior: [148000, 215000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative cash baseline; investment banking and hedge funds carry high variable bonus variance.',
      },
      {
        currency: 'INR',
        region: 'India (National Reference)',
        entry: [600000, 1200000],
        mid: [1300000, 2500000],
        senior: [2500000, 4800000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline table across corporate FP&A, risk, and institutional finance.',
      },
    ],
    employmentOutlook: {
      trajectory: 'Steady',
      drivers: [
        'Heightened regulatory scrutiny on liquidity, climate risk, and corporate unit economics.',
      ],
      headwinds: [
        'Entry-level spreadsheet assembly is automating rapidly; analysts must pair finance fundamentals with data engineering.',
      ],
      automationNote:
        'Automated data extraction speeds up reporting, shifting analyst time toward anomaly investigation and capital judgment.',
      sourceReference: 'U.S. BLS Financial Analysts · O*NET 13-2051',
    },
    progression: [
      { stage: 'Financial Analyst', typicalYears: '0–2 yrs', scope: 'Variance tracking, model maintenance, scheduled reporting.' },
      { stage: 'Senior Financial / Risk Analyst', typicalYears: '2–5 yrs', scope: 'Independent business-unit partnering and stress-test ownership.' },
      { stage: 'Finance Manager / VP Risk', typicalYears: '5–9 yrs', scope: 'Portfolio strategy, committee presentations, team supervision.' },
      { stage: 'Director of FP&A / Chief Risk Officer', typicalYears: '9+ yrs', scope: 'Enterprise capital allocation and board risk governance.' },
    ],
    sources: [
      {
        publisher: 'U.S. Bureau of Labor Statistics',
        title: 'Occupational Outlook Handbook: Financial Analysts',
        year: '2025',
        tier: 'government_statistics',
        coverageNote: 'National outlook and structural role classification.',
      },
      {
        publisher: 'CareerPilot Reference Table',
        title: 'Compiled Multi-Region Cash Compensation Baselines',
        year: '2025',
        tier: 'unverified_reference',
        coverageNote: 'Illustrative baseline table only.',
      },
    ],
    suitabilityDimensions: {
      analytical: 5,
      interpersonal: 3,
      autonomy: 3,
      structure: 5,
      handsOnBuilding: 2,
    },
  },
  {
    id: 'clinical-informatics-specialist',
    title: 'Clinical Informatics Specialist',
    domain: 'Healthcare & Informatics',
    summary:
      'Bridges clinical care delivery and health IT systems to make electronic health records, clinical decision support, and patient data safer and less burdensome.',
    dayToDayReality:
      'Shadowing clinicians to spot workflow bottlenecks, configuring EHR order sets and alerts to reduce alert fatigue, auditing patient-safety data, and translating regulatory interoperability rules (HL7/FHIR) for IT teams.',
    educationLevel: 'Master or Specialized',
    workConditions: {
      schedule: '40–45 hr week; occasional go-live support during hospital system rollouts.',
      remoteFeasibility: 'Moderate',
      travelDemand: 'Low to Moderate (10–20% across clinical sites)',
      stressFactors: 'Balancing clinician time pressure against strict patient-safety and HIPAA compliance.',
    },
    responsibilities: [
      'Evaluate clinical workflows and redesign EHR documentation to reduce clinician burnout.',
      'Build clinical quality dashboards and audit decision-support alert specificity.',
      'Lead multidisciplinary implementations involving physicians, nurses, pharmacists, and IT.',
      'Enforce health data privacy, governance, and interoperability standards (FHIR/HL7).',
    ],
    requiredQualifications: {
      formalPathways: [
        'Clinical background (RN, PharmD, MD, or Allied Health) plus Health Informatics degree/training, OR Health Information Management degree.',
      ],
      alternativePathways: [
        'Hospital EHR analyst progression combined with clinical workflow certification.',
      ],
      licensureOrCerts: [
        'AMIA Health Informatics Certification (AHIC), ANCC Nursing Informatics, or Epic/Cerner module certifications.',
      ],
    },
    technicalSkills: [
      { id: 'ehr-workflows', name: 'EHR Configuration & Clinical Workflows', priority: 'Core', description: 'Order sets, clinical decision support, and safety handoffs.' },
      { id: 'fhir-hl7', name: 'Health Data Standards (HL7 / FHIR / ICD)', priority: 'Core', description: 'Interoperability schemas and structured clinical terminology.' },
      { id: 'sql-quality', name: 'Healthcare Quality Analytics & SQL', priority: 'Important', description: 'Readmission metrics, alert override rates, and outcomes auditing.' },
      { id: 'hipaa-safety', name: 'Patient Safety & Regulatory Compliance', priority: 'Core', description: 'Privacy controls, audit trails, and clinical governance.' },
    ],
    softSkills: [
      { id: 'clinician-empathy', name: 'Clinical Empathy & Active Shadowing', context: 'Earning trust from time-constrained physicians and nurses.' },
      { id: 'change-mgmt', name: 'Clinical Change Management', context: 'Rolling out workflow updates safely without disrupting bedside care.' },
    ],
    advantages: [
      'Tangible societal value improving patient safety and reducing clinician burnout.',
      'Strong institutional stability within hospital networks and health systems.',
    ],
    disadvantages: [
      'Slow consensus-driven governance and rigid legacy software vendors.',
      'Career ceiling often favors candidates holding prior clinical licensure.',
    ],
    salaryBands: [
      {
        currency: 'USD',
        region: 'United States (National Baseline)',
        entry: [76000, 102000],
        mid: [104000, 140000],
        senior: [138000, 185000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline; physician informaticists (CMIO track) earn substantially more.',
      },
      {
        currency: 'INR',
        region: 'India (National Reference)',
        entry: [550000, 1000000],
        mid: [1100000, 2100000],
        senior: [2200000, 3800000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline across hospital groups and digital health platforms.',
      },
    ],
    employmentOutlook: {
      trajectory: 'Growing',
      drivers: [
        'Mandatory interoperability standards, value-based care reporting, and clinical AI safety auditing.',
      ],
      headwinds: [
        'Hospital margin pressures can slow non-clinical IT headcount expansion.',
      ],
      automationNote:
        'Ambient scribing tools are entering clinics rapidly, increasing demand for informaticists who audit clinical accuracy and safety.',
      sourceReference: 'U.S. BLS Health Information Technologists & Medical Registrars · O*NET 29-9021',
    },
    progression: [
      { stage: 'EHR / Clinical Systems Analyst', typicalYears: '0–2 yrs', scope: 'Ticket resolution, build updates, clinician floor support.' },
      { stage: 'Clinical Informatics Specialist', typicalYears: '2–5 yrs', scope: 'Department-wide workflow redesign and decision-support governance.' },
      { stage: 'Lead Informaticist / Manager', typicalYears: '5–9 yrs', scope: 'Multi-hospital interoperability and safety analytics.' },
      { stage: 'Director of Clinical Informatics / CNIO', typicalYears: '9+ yrs', scope: 'Enterprise health IT strategy and clinical governance.' },
    ],
    sources: [
      {
        publisher: 'U.S. Bureau of Labor Statistics',
        title: 'Health Information Technologists and Medical Registrars',
        year: '2025',
        tier: 'government_statistics',
        coverageNote: 'Labor outlook and qualification framework.',
      },
      {
        publisher: 'CareerPilot Reference Table',
        title: 'Compiled Multi-Region Cash Compensation Baselines',
        year: '2025',
        tier: 'unverified_reference',
        coverageNote: 'Illustrative baseline table only.',
      },
    ],
    suitabilityDimensions: {
      analytical: 4,
      interpersonal: 5,
      autonomy: 3,
      structure: 5,
      handsOnBuilding: 3,
    },
  },
  {
    id: 'renewable-energy-engineer',
    title: 'Renewable Energy Systems Engineer',
    domain: 'Energy & Industrial',
    summary:
      'Designs, models, and commissions solar, wind, battery storage, and grid-interconnection systems balancing physical constraints and project economics.',
    dayToDayReality:
      'Splits time between site resource modeling (PVsyst, grid load flow studies), reviewing electrical single-line diagrams, coordinating permitting with utilities, and occasional field commissioning visits.',
    educationLevel: 'Professional Licensure',
    workConditions: {
      schedule: '40–45 hr week; site visits during commissioning can involve early starts.',
      remoteFeasibility: 'Low',
      travelDemand: 'Moderate (15–30% to project sites and substations)',
      stressFactors: 'Multi-year utility interconnection queues, supply-chain equipment delays, high physical safety stakes.',
    },
    responsibilities: [
      'Run energy yield simulations, battery dispatch sizing, and grid interconnection studies.',
      'Produce electrical/mechanical design packages compliant with NEC, IEEE, and local utility codes.',
      'Support procurement evaluation of inverters, transformers, and storage hardware.',
      'Verify commissioning tests and diagnose performance shortfalls against modeled baselines.',
    ],
    requiredQualifications: {
      formalPathways: [
        'B.S. in Electrical, Mechanical, or Energy Systems Engineering.',
      ],
      alternativePathways: [
        'Transition from conventional power utilities, MEP building engineering, or industrial controls.',
      ],
      licensureOrCerts: [
        'FE / PE (Professional Engineer) licensure is critical in North America for stamping interconnection drawings; NABCEP for solar.',
      ],
    },
    technicalSkills: [
      { id: 'power-systems', name: 'Power Systems & Grid Interconnection', priority: 'Core', description: 'Load flow, short-circuit analysis, protection relays, and IEEE 1547.' },
      { id: 'energy-modeling', name: 'Yield & Storage Modeling (PVsyst / HOMER)', priority: 'Core', description: 'Irradiance variance, degradation curves, and BESS sizing.' },
      { id: 'cad-sld', name: 'Electrical CAD & Single-Line Diagrams', priority: 'Important', description: 'AutoCAD Electrical, medium-voltage layouts, and grounding.' },
      { id: 'field-safety', name: 'Commissioning & High-Voltage Safety', priority: 'Specialized', description: 'NFPA 70E arc-flash compliance and SCADA verification.' },
    ],
    softSkills: [
      { id: 'utility-coord', name: 'Utility & Permitting Negotiation', context: 'Navigating multi-party municipal and grid operator reviews.' },
      { id: 'cross-trade', name: 'Field-to-Office Communication', context: 'Translating engineering specs clearly for electrical contractors.' },
    ],
    advantages: [
      'Direct physical contribution to grid decarbonization and energy resilience.',
      'High job durability anchored by physical infrastructure and engineering licensure.',
    ],
    disadvantages: [
      'Lower starting cash ceiling than coastal software roles.',
      'Requires site presence and tolerating slow regulatory permitting timelines.',
    ],
    salaryBands: [
      {
        currency: 'USD',
        region: 'United States (National Baseline)',
        entry: [72000, 92000],
        mid: [95000, 132000],
        senior: [130000, 178000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline; PE-licensed grid interconnection leads command top-of-band pay.',
      },
      {
        currency: 'INR',
        region: 'India (National Reference)',
        entry: [500000, 900000],
        mid: [1000000, 1900000],
        senior: [2000000, 3600000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline across utility-scale IPPs and EPC engineering firms.',
      },
    ],
    employmentOutlook: {
      trajectory: 'Growing',
      drivers: [
        'Grid modernization, industrial electrification, and utility-scale storage buildouts.',
      ],
      headwinds: [
        'Interconnection backlogs and interest-rate sensitivity on capital-intensive infrastructure.',
      ],
      automationNote:
        'Simulation software automates repetitive sizing sweeps, while stamped engineering liability and field commissioning remain strictly human.',
      sourceReference: 'U.S. BLS Electrical & Electronics Engineers · O*NET 17-2071',
    },
    progression: [
      { stage: 'Junior Project / Design Engineer', typicalYears: '0–2 yrs', scope: 'Site layouts, yield runs, RFI tracking under PE supervision.' },
      { stage: 'Systems / Interconnection Engineer', typicalYears: '2–5 yrs', scope: 'Independent utility studies, substation interface, commissioning.' },
      { stage: 'Principal Engineer / PE Lead', typicalYears: '5–9 yrs', scope: 'Stamping designs, multi-project technical review, EPC standards.' },
      { stage: 'Director of Engineering', typicalYears: '9+ yrs', scope: 'Portfolio engineering governance and technology qualification.' },
    ],
    sources: [
      {
        publisher: 'U.S. Bureau of Labor Statistics',
        title: 'Occupational Outlook Handbook: Electrical and Electronics Engineers',
        year: '2025',
        tier: 'government_statistics',
        coverageNote: 'Structural engineering workforce baseline.',
      },
      {
        publisher: 'CareerPilot Reference Table',
        title: 'Compiled Multi-Region Cash Compensation Baselines',
        year: '2025',
        tier: 'unverified_reference',
        coverageNote: 'Illustrative baseline table only.',
      },
    ],
    suitabilityDimensions: {
      analytical: 5,
      interpersonal: 3,
      autonomy: 3,
      structure: 4,
      handsOnBuilding: 4,
    },
  },
  {
    id: 'supply-chain-operations-manager',
    title: 'Supply Chain & Operations Manager',
    domain: 'Operations & Supply Chain',
    summary:
      'Coordinates inventory, supplier reliability, demand forecasting, and logistics execution so physical goods arrive on time at sustainable unit cost.',
    dayToDayReality:
      'Highly reactive and cross-functional: resolving carrier delays or supplier quality holds in the morning, reviewing inventory turns and S&OP forecasts midday, and negotiating contract SLAs.',
    educationLevel: 'Bachelor Degree',
    workConditions: {
      schedule: '45–50 hr week; peak seasonal volume and supplier time-zone calls.',
      remoteFeasibility: 'Low',
      travelDemand: 'Moderate (15–25% to warehouses and suppliers)',
      stressFactors: 'Disruptions beyond direct control (customs, weather, vendor shortages) with immediate revenue impact.',
    },
    responsibilities: [
      'Manage Sales & Operations Planning (S&OP) cycles balancing stockouts against carrying costs.',
      'Audit supplier lead times, defect rates, and dual-sourcing contingency plans.',
      'Optimize freight routing, warehouse throughput, and landed unit economics.',
      'Coordinate commercial, finance, and manufacturing teams during product transitions.',
    ],
    requiredQualifications: {
      formalPathways: [
        'B.S. in Supply Chain Management, Industrial Engineering, Operations, or Business.',
      ],
      alternativePathways: [
        'Progression from procurement analyst, logistics coordinator, or manufacturing supervision.',
      ],
      licensureOrCerts: [
        'ASCM/APICS CSCP or CPIM certifications are widely respected.',
      ],
    },
    technicalSkills: [
      { id: 'sop-forecasting', name: 'Inventory & S&OP Planning', priority: 'Core', description: 'Safety stock math, EOQ, lead-time variability, and demand planning.' },
      { id: 'erp-sql', name: 'ERP Systems & Operations Analytics', priority: 'Core', description: 'NetSuite/SAP workflows, SQL querying, and supplier scorecards.' },
      { id: 'procurement-neg', name: 'Strategic Sourcing & Contract SLAs', priority: 'Important', description: 'Should-cost modeling, Incoterms, and risk clauses.' },
      { id: 'lean-six', name: 'Process Improvement (Lean / Six Sigma)', priority: 'Specialized', description: 'Bottleneck diagnostics and root-cause corrective actions.' },
    ],
    softSkills: [
      { id: 'vendor-neg', name: 'Firm Vendor Negotiation', context: 'Securing priority allocation during supply shortages while preserving partnerships.' },
      { id: 'crisis-decisiveness', name: 'Operational Decisiveness', context: 'Making fast cost-vs-service trade-offs with incomplete information.' },
    ],
    advantages: [
      'Direct, measurable bottom-line impact and strong executive visibility.',
      'Broad industry mobility across consumer goods, hardware, pharma, and retail.',
    ],
    disadvantages: [
      'Constant operational firefighting during peak seasons or geopolitical disruptions.',
      'Frequently requires on-site presence at plants or distribution centers.',
    ],
    salaryBands: [
      {
        currency: 'USD',
        region: 'United States (National Baseline)',
        entry: [64000, 88000],
        mid: [90000, 128000],
        senior: [128000, 180000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline cash range across mid-to-large manufacturing and retail firms.',
      },
      {
        currency: 'INR',
        region: 'India (National Reference)',
        entry: [550000, 1050000],
        mid: [1200000, 2400000],
        senior: [2400000, 4400000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline table across FMCG, e-commerce, and industrial supply chains.',
      },
    ],
    employmentOutlook: {
      trajectory: 'Steady',
      drivers: [
        'Regionalization of manufacturing and heightened focus on supply-chain resilience.',
      ],
      headwinds: [
        'Margin compression forces leaner operations teams using automated planning tools.',
      ],
      automationNote:
        'Forecasting software automates routine replenishment orders; supplier negotiation and disruption triage remain human-led.',
      sourceReference: 'U.S. BLS Logisticians & Industrial Production Managers · O*NET 11-3071',
    },
    progression: [
      { stage: 'Supply Chain / Procurement Analyst', typicalYears: '0–2 yrs', scope: 'PO tracking, KPI reporting, carrier coordination.' },
      { stage: 'Supply Planner / Sourcing Lead', typicalYears: '2–5 yrs', scope: 'Category ownership, S&OP cycles, vendor audits.' },
      { stage: 'Operations / Supply Chain Manager', typicalYears: '5–9 yrs', scope: 'Regional network performance, team management, cost targets.' },
      { stage: 'VP Operations / COO', typicalYears: '9+ yrs', scope: 'Global supply network strategy and capital investments.' },
    ],
    sources: [
      {
        publisher: 'U.S. Bureau of Labor Statistics',
        title: 'Transportation, Storage, and Distribution Managers / Logisticians',
        year: '2025',
        tier: 'government_statistics',
        coverageNote: 'Employment projections and operational scope.',
      },
      {
        publisher: 'CareerPilot Reference Table',
        title: 'Compiled Multi-Region Cash Compensation Baselines',
        year: '2025',
        tier: 'unverified_reference',
        coverageNote: 'Illustrative baseline table only.',
      },
    ],
    suitabilityDimensions: {
      analytical: 4,
      interpersonal: 5,
      autonomy: 3,
      structure: 4,
      handsOnBuilding: 2,
    },
  },
  {
    id: 'cybersecurity-architect',
    title: 'Security & Infrastructure Engineer',
    domain: 'Software & Systems',
    summary:
      'Protects cloud infrastructure, identity systems, and application codebases through threat modeling, automated guardrails, and incident readiness.',
    dayToDayReality:
      'Mixes threat-modeling upcoming architectures, tightening IAM and network policies in code, triaging vulnerability alerts to separate genuine risk from scanner noise, and running incident tabletop exercises.',
    educationLevel: 'Bachelor Degree',
    workConditions: {
      schedule: '40–45 hr week; high urgency spikes during active security advisories or incidents.',
      remoteFeasibility: 'High',
      travelDemand: 'Minimal (0–5%)',
      stressFactors: 'Asymmetric defender burden—one overlooked misconfiguration can create major exposure; alert fatigue.',
    },
    responsibilities: [
      'Conduct threat modeling and design reviews for new products and cloud accounts.',
      'Build automated security guardrails (policy-as-code, secret scanning, least-privilege IAM).',
      'Lead vulnerability triage, penetration-test remediation, and incident response playbooks.',
      'Support SOC2/ISO 27001/regulatory evidence collection without slowing engineering velocity.',
    ],
    requiredQualifications: {
      formalPathways: [
        'B.S. in Computer Science, Cybersecurity, or Information Systems.',
      ],
      alternativePathways: [
        'Systems administration, DevOps, or backend engineering experience paired with documented security engineering projects.',
      ],
      licensureOrCerts: [
        'CISSP (for governance/seniority), OSCP (for offensive testing), or cloud security specialties.',
      ],
    },
    technicalSkills: [
      { id: 'iam-cloud', name: 'Cloud IAM & Network Architecture', priority: 'Core', description: 'Zero-trust boundaries, KMS encryption, VPC isolation, and identity federation.' },
      { id: 'appsec', name: 'Application Security & Threat Modeling', priority: 'Core', description: 'OWASP classes, auth flows, SSRF/XSS/injection defenses, and code review.' },
      { id: 'sec-auto', name: 'Policy-as-Code & Detection Engineering', priority: 'Important', description: 'Terraform/OPA guardrails, SIEM queries, and telemetry correlation.' },
      { id: 'ir-forensics', name: 'Incident Response & Triage', priority: 'Specialized', description: 'Containment, log preservation, and blameless post-incident remediation.' },
    ],
    softSkills: [
      { id: 'pragmatic-risk', name: 'Pragmatic Risk Prioritization', context: 'Helping product teams fix real exploits instead of blocking every minor warning.' },
      { id: 'executive-briefing', name: 'Clear Risk Communication', context: 'Explaining technical exposure to legal and executive teams without fearmongering.' },
    ],
    advantages: [
      'Durable structural demand driven by regulation, enterprise procurement, and threat complexity.',
      'High leverage—building paved-road security defaults protects entire organizations.',
    ],
    disadvantages: [
      'Security teams can become perceived as bottlenecks if not embedded collaboratively.',
      'Zero-day disclosures create unpredictable emergency patching.',
    ],
    salaryBands: [
      {
        currency: 'USD',
        region: 'United States (National Baseline)',
        entry: [85000, 118000],
        mid: [122000, 170000],
        senior: [168000, 232000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline table across SaaS, finance, and enterprise infrastructure.',
      },
      {
        currency: 'INR',
        region: 'India (National Reference)',
        entry: [650000, 1300000],
        mid: [1500000, 3000000],
        senior: [3000000, 5500000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline table; product security engineers out-earn pure compliance audit roles.',
      },
    ],
    employmentOutlook: {
      trajectory: 'Growing',
      drivers: [
        'Expansion of cloud surface area, identity-based attacks, and stricter data-breach disclosure rules.',
      ],
      headwinds: [
        'Shortage is concentrated at mid-to-senior engineering levels; pure entry-level SOC queues face automation pressure.',
      ],
      automationNote:
        'AI accelerates log correlation and static scanning, while contextual threat modeling and architectural trade-offs remain human work.',
      sourceReference: 'U.S. BLS Information Security Analysts · O*NET 15-1212',
    },
    progression: [
      { stage: 'Security Analyst / Junior Engineer', typicalYears: '0–2 yrs', scope: 'Alert triage, vulnerability verification, access audits.' },
      { stage: 'Security Engineer', typicalYears: '2–5 yrs', scope: 'AppSec reviews, detection rules, infrastructure hardening.' },
      { stage: 'Senior / Staff Security Architect', typicalYears: '5–9 yrs', scope: 'Org-wide threat architecture, paved-road auth/crypto platforms.' },
      { stage: 'Head of Security / CISO', typicalYears: '9+ yrs', scope: 'Board risk governance, regulatory accountability, security org leadership.' },
    ],
    sources: [
      {
        publisher: 'U.S. Bureau of Labor Statistics',
        title: 'Occupational Outlook Handbook: Information Security Analysts',
        year: '2025',
        tier: 'government_statistics',
        coverageNote: 'National employment outlook and qualification overview.',
      },
      {
        publisher: 'CareerPilot Reference Table',
        title: 'Compiled Multi-Region Cash Compensation Baselines',
        year: '2025',
        tier: 'unverified_reference',
        coverageNote: 'Illustrative baseline table only.',
      },
    ],
    suitabilityDimensions: {
      analytical: 5,
      interpersonal: 3,
      autonomy: 4,
      structure: 4,
      handsOnBuilding: 4,
    },
  },
  {
    id: 'data-analytics-engineer',
    title: 'Analytics & Decision Scientist',
    domain: 'Data & Machine Learning',
    summary:
      'Transforms raw operational event logs into clean warehouse models, causal experiments, and trustworthy metrics that guide product and executive choices.',
    dayToDayReality:
      'Writes modular SQL transformations (dbt), investigates sudden shifts in retention or conversion funnels, designs A/B test power calculations, and pushes back when stakeholders ask for vanity metrics.',
    educationLevel: 'Bachelor Degree',
    workConditions: {
      schedule: '40 hr week; generally predictable without heavy 24/7 on-call duties.',
      remoteFeasibility: 'High',
      travelDemand: 'Minimal (0–5%)',
      stressFactors: 'Dirty upstream logging, conflicting metric definitions across departments, ad-hoc request overload.',
    },
    responsibilities: [
      'Model clean, tested warehouse tables serving finance, product, and operations.',
      'Design and interpret controlled experiments, cohort analyses, and causal inference studies.',
      'Define canonical metric definitions with explicit caveats and denominator discipline.',
      'Translate ambiguous business questions into measurable hypotheses.',
    ],
    requiredQualifications: {
      formalPathways: [
        'B.S. in Statistics, Economics, Quantitative Social Science, Computer Science, or Industrial Engineering.',
      ],
      alternativePathways: [
        'Transition from business operations, finance, or marketing analytics via strong SQL + statistical testing mastery.',
      ],
      licensureOrCerts: [
        'No formal licensure; portfolio of clean metric modeling and statistical reasoning carries weight.',
      ],
    },
    technicalSkills: [
      { id: 'sql-dbt', name: 'Advanced SQL & Warehouse Modeling (dbt)', priority: 'Core', description: 'Window functions, dimensional modeling, and data quality tests.' },
      { id: 'ab-stats', name: 'Experimentation & Causal Inference', priority: 'Core', description: 'Hypothesis testing, sample-size power, novelty bias, and quasi-experiments.' },
      { id: 'py-r-viz', name: 'Python / R & Clear Visualization', priority: 'Important', description: 'Exploratory analysis, clear charts without distortion, and reproducible notebooks.' },
      { id: 'event-tracking', name: 'Instrumentation & Telemetry Governance', priority: 'Specialized', description: 'Event schemas, identity stitching, and funnel integrity.' },
    ],
    softSkills: [
      { id: 'question-framing', name: 'Reframing Stakeholder Questions', context: 'Asking what decision a chart will actually change before building it.' },
      { id: 'narrative-clarity', name: 'Evidence-First Storytelling', context: 'Presenting base rates and uncertainty honestly.' },
    ],
    advantages: [
      'Lower operational/on-call burden than backend infrastructure engineering.',
      'Broad exposure to strategy, product, finance, and customer behavior.',
    ],
    disadvantages: [
      'Easy to become trapped in a reactive "dashboard ticket queue" if boundaries are weak.',
      'Lower compensation ceiling than specialized ML or systems roles at some firms.',
    ],
    salaryBands: [
      {
        currency: 'USD',
        region: 'United States (National Baseline)',
        entry: [72000, 98000],
        mid: [102000, 142000],
        senior: [140000, 190000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline cash range.',
      },
      {
        currency: 'INR',
        region: 'India (National Reference)',
        entry: [600000, 1150000],
        mid: [1300000, 2400000],
        senior: [2400000, 4200000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline table.',
      },
    ],
    employmentOutlook: {
      trajectory: 'Growing',
      drivers: [
        'Shift from vanity growth toward disciplined retention, pricing, and unit-economics decisions.',
      ],
      headwinds: [
        'Basic SQL query generation is increasingly automated; high value shifts to metric governance and experimental rigor.',
      ],
      automationNote:
        'Natural-language-to-SQL lowers the barrier for simple lookups, making data modeling hygiene and causal interpretation even more critical.',
      sourceReference: 'U.S. BLS Operations Research Analysts & Data Scientists · O*NET 15-2031',
    },
    progression: [
      { stage: 'Data / Business Analyst', typicalYears: '0–2 yrs', scope: 'Reporting hygiene, exploratory queries, dashboard maintenance.' },
      { stage: 'Analytics Engineer / Decision Scientist', typicalYears: '2–5 yrs', scope: 'Warehouse modeling, experiment design, strategic deep dives.' },
      { stage: 'Staff Decision Scientist', typicalYears: '5–8 yrs', scope: 'Company-wide metric architecture, causal pricing/retention research.' },
      { stage: 'Head of Data & Analytics', typicalYears: '8+ yrs', scope: 'Org data strategy, governance, cross-executive advisory.' },
    ],
    sources: [
      {
        publisher: 'U.S. Bureau of Labor Statistics',
        title: 'Operations Research Analysts & Data Scientists',
        year: '2025',
        tier: 'government_statistics',
        coverageNote: 'Labor outlook and analytical occupation profile.',
      },
      {
        publisher: 'CareerPilot Reference Table',
        title: 'Compiled Multi-Region Cash Compensation Baselines',
        year: '2025',
        tier: 'unverified_reference',
        coverageNote: 'Illustrative baseline table only.',
      },
    ],
    suitabilityDimensions: {
      analytical: 5,
      interpersonal: 4,
      autonomy: 4,
      structure: 4,
      handsOnBuilding: 3,
    },
  },
  {
    id: 'technical-policy-counsel',
    title: 'Technology & Regulatory Policy Analyst',
    domain: 'Law & Policy',
    summary:
      'Translates emerging regulations on AI governance, data privacy, and competition into practical compliance frameworks and public policy positions.',
    dayToDayReality:
      'Reads dense statutory drafts (e.g., EU AI Act, GDPR, sector guidelines), drafts clear internal risk memos, briefs engineering and legal leadership on required product controls, and engages with standards bodies.',
    educationLevel: 'Master or Specialized',
    workConditions: {
      schedule: '40–48 hr week; bursts around legislative hearings or regulatory enforcement deadlines.',
      remoteFeasibility: 'Moderate',
      travelDemand: 'Moderate (10–25% to capitals, regulators, or industry working groups)',
      stressFactors: 'Ambiguous statutory language before case law settles; mediating between commercial speed and legal caution.',
    },
    responsibilities: [
      'Map regulatory obligations (privacy, algorithmic transparency, safety testing) onto product roadmaps.',
      'Write concise policy briefs, public consultation responses, and risk-assessment templates.',
      'Coordinate privacy, security, and legal teams during regulatory audits or product launches.',
      'Track global legislative developments and distinguish binding law from non-binding guidance.',
    ],
    requiredQualifications: {
      formalPathways: [
        'Degree in Law (JD/LLB), Public Policy, Economics, or Science & Technology Studies.',
      ],
      alternativePathways: [
        'Technical engineering or trust-and-safety background transitioning into standards and AI governance.',
      ],
      licensureOrCerts: [
        'Bar admission for formal legal counsel tracks; IAPP CIPP/E or AIGP useful for privacy/AI governance roles.',
      ],
    },
    technicalSkills: [
      { id: 'reg-mapping', name: 'Regulatory & Statutory Analysis', priority: 'Core', description: 'GDPR, EU AI Act, sector compliance, and enforcement precedent.' },
      { id: 'privacy-gov', name: 'Data Governance & Impact Assessments', priority: 'Core', description: 'DPIAs, model risk documentation, and audit evidence structures.' },
      { id: 'tech-literacy', name: 'Technical Architecture Literacy', priority: 'Important', description: 'Understanding APIs, training data lineage, encryption, and telemetry limits.' },
      { id: 'standards-draft', name: 'Standards & Assurance Frameworks', priority: 'Specialized', description: 'NIST AI RMF, ISO 42001, and third-party audit protocols.' },
    ],
    softSkills: [
      { id: 'persuasive-prose', name: 'Structured Argumentative Writing', context: 'Drafting unambiguous policy memos for engineers and regulators alike.' },
      { id: 'diplomatic-mediation', name: 'Cross-Stakeholder Mediation', context: 'Bridging product builders, legal counsel, and external institutions.' },
    ],
    advantages: [
      'Growing strategic influence as software faces deeper statutory oversight.',
      'Ideal intersection for analytical writers who want technical proximity without full-time coding.',
    ],
    disadvantages: [
      'Roles are geographically concentrated around policy hubs, corporate HQs, or major tech employers.',
      'Progress can feel abstract when external legislative cycles stall.',
    ],
    salaryBands: [
      {
        currency: 'USD',
        region: 'United States (National Baseline)',
        entry: [70000, 98000],
        mid: [105000, 152000],
        senior: [155000, 225000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline; public sector/NGO roles sit below corporate legal-tech bands.',
      },
      {
        currency: 'INR',
        region: 'India (National Reference)',
        entry: [600000, 1100000],
        mid: [1300000, 2500000],
        senior: [2600000, 4800000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline across corporate public policy and privacy advisory.',
      },
    ],
    employmentOutlook: {
      trajectory: 'Selective',
      drivers: [
        'Enforcement of global data privacy, AI transparency, and critical-infrastructure resilience laws.',
      ],
      headwinds: [
        'Selective hiring favors candidates with genuine technical fluency or specialized legal credentials over generalist commentary.',
      ],
      automationNote:
        'Document summarization speeds up legislative monitoring, while institutional judgment, stakeholder negotiation, and legal accountability remain human.',
      sourceReference: 'U.S. BLS Lawyers & Compliance Officers · O*NET 13-1041',
    },
    progression: [
      { stage: 'Policy / Privacy Associate', typicalYears: '0–2 yrs', scope: 'Legislative monitoring, compliance checklists, research briefs.' },
      { stage: 'Tech Policy / Governance Specialist', typicalYears: '2–5 yrs', scope: 'Product launch reviews, consultation submissions, audit frameworks.' },
      { stage: 'Senior Policy Lead / Regulatory Counsel', typicalYears: '5–9 yrs', scope: 'Cross-border strategy, regulator engagement, risk governance.' },
      { stage: 'VP Public Policy / Chief Trust Officer', typicalYears: '9+ yrs', scope: 'Executive institutional strategy and public accountability.' },
    ],
    sources: [
      {
        publisher: 'U.S. Bureau of Labor Statistics',
        title: 'Compliance Officers & Legal Occupations Overview',
        year: '2025',
        tier: 'government_statistics',
        coverageNote: 'Structural regulatory occupation context.',
      },
      {
        publisher: 'CareerPilot Reference Table',
        title: 'Compiled Multi-Region Cash Compensation Baselines',
        year: '2025',
        tier: 'unverified_reference',
        coverageNote: 'Illustrative baseline table only.',
      },
    ],
    suitabilityDimensions: {
      analytical: 5,
      interpersonal: 4,
      autonomy: 4,
      structure: 4,
      handsOnBuilding: 1,
    },
  },
  {
    id: 'devops-sre-engineer',
    title: 'Site Reliability & Cloud Infrastructure Engineer',
    domain: 'Software & Systems',
    summary:
      'Automates cloud provisioning, reliability guardrails, CI/CD pipelines, and observability telemetry so software systems stay available, cost-controlled, and recoverable.',
    dayToDayReality:
      'Alternates between writing Infrastructure-as-Code (Terraform/OpenTofu), hardening Kubernetes clusters, tuning alerting thresholds to cut false pages, investigating production incidents, and writing blameless postmortems.',
    educationLevel: 'Bachelor Degree',
    workConditions: {
      schedule: '40–45 hr week plus scheduled 24/7 primary or secondary on-call rotations.',
      remoteFeasibility: 'High',
      travelDemand: 'Minimal (0–5%)',
      stressFactors: 'High-stakes production outages, cascading cloud billing surprises, alert fatigue when teams push unverified deploys.',
    },
    responsibilities: [
      'Define Service Level Objectives (SLOs), error budgets, and automated deployment gates.',
      'Maintain reproducible Infrastructure-as-Code, container orchestration, and disaster-recovery runbooks.',
      'Diagnose networking, DNS, storage, and kernel bottlenecks under live traffic loads.',
      'Partner with application teams to right-size cloud capacity and eliminate manual operational toil.',
    ],
    requiredQualifications: {
      formalPathways: [
        'B.S. in Computer Science, Information Technology, or Systems Engineering.',
      ],
      alternativePathways: [
        'Progression from Linux systems administration, build-and-release engineering, or backend software engineering.',
      ],
      licensureOrCerts: [
        'No statutory license; CKA (Kubernetes), AWS Solutions Architect, or HashiCorp Terraform credentials signal hands-on fluency.',
      ],
    },
    technicalSkills: [
      { id: 'iac-terraform', name: 'Infrastructure as Code (Terraform / Pulumi)', priority: 'Core', description: 'Idempotent cloud provisioning, state locking, and drift detection.' },
      { id: 'linux-net', name: 'Linux Internals & Cloud Networking', priority: 'Core', description: 'TCP/DNS debugging, TLS termination, VPC routing, and container isolation.' },
      { id: 'k8s-cicd', name: 'Container Orchestration & CI/CD Automation', priority: 'Core', description: 'Progressive rollouts, canary verification, and rollback automation.' },
      { id: 'slo-observability', name: 'Telemetry, SLOs & Incident Response', priority: 'Important', description: 'Prometheus/OpenTelemetry instrumentation and blameless RCA.' },
    ],
    softSkills: [
      { id: 'incident-command', name: 'Incident Command Composure', context: 'Coordinating mitigation cleanly under executive visibility during outages.' },
      { id: 'toil-diplomacy', name: 'Error-Budget Diplomacy', context: 'Enforcing release freezes or reliability investments with product teams.' },
    ],
    advantages: [
      'Strong remote flexibility and high demand across every cloud-native sector.',
      'Deep systems mastery builds durable intuition beyond passing web frameworks.',
    ],
    disadvantages: [
      'Unpredictable off-hours pages when upstream teams ship fragile changes.',
      'SRE titles are frequently overloaded with manual IT support tickets in low-maturity firms.',
    ],
    salaryBands: [
      {
        currency: 'USD',
        region: 'United States (National Baseline)',
        entry: [88000, 120000],
        mid: [125000, 172000],
        senior: [168000, 230000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative cash baseline; fintech and hyperscale infrastructure teams pay higher variable equity.',
      },
      {
        currency: 'INR',
        region: 'India (National Reference)',
        entry: [700000, 1350000],
        mid: [1600000, 3100000],
        senior: [3100000, 5600000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline across SaaS and cloud infrastructure hubs.',
      },
    ],
    employmentOutlook: {
      trajectory: 'Growing',
      drivers: [
        'Enterprise cloud governance, multi-region resilience rules, and AI workload infrastructure demand.',
      ],
      headwinds: [
        'Managed PaaS tooling reduces simple setup work, shifting demand toward complex architecture and cost optimization.',
      ],
      automationNote:
        'Automated remediation scripts resolve known runbook failures, while root-cause architectural resilience remains human-owned.',
      sourceReference: 'U.S. BLS Network & Computer Systems Administrators / Software Developers · O*NET 15-1244',
    },
    progression: [
      { stage: 'Junior Cloud / DevOps Engineer', typicalYears: '0–2 yrs', scope: 'CI pipelines, staging environments, ticketed infra changes.' },
      { stage: 'Site Reliability Engineer', typicalYears: '2–5 yrs', scope: 'Production SLOs, Terraform modules, on-call ownership.' },
      { stage: 'Senior / Staff SRE', typicalYears: '5–9 yrs', scope: 'Multi-region resilience, FinOps governance, platform design.' },
      { stage: 'Principal Infrastructure Architect / VP Infra', typicalYears: '9+ yrs', scope: 'Enterprise reliability standards and platform engineering org.' },
    ],
    sources: [
      {
        publisher: 'U.S. Bureau of Labor Statistics',
        title: 'Network and Computer Systems Administrators & Software Developers',
        year: '2025',
        tier: 'government_statistics',
        coverageNote: 'Structural infrastructure employment outlook.',
      },
      {
        publisher: 'CareerPilot Reference Table',
        title: 'Compiled Multi-Region Cash Compensation Baselines',
        year: '2025',
        tier: 'unverified_reference',
        coverageNote: 'Illustrative baseline table only.',
      },
    ],
    suitabilityDimensions: {
      analytical: 5,
      interpersonal: 3,
      autonomy: 4,
      structure: 4,
      handsOnBuilding: 5,
    },
  },
  {
    id: 'technical-product-manager',
    title: 'Technical Product Manager',
    domain: 'Product & Design',
    summary:
      'Defines product strategy, prioritization trade-offs, and customer discovery for engineering-heavy platforms, APIs, and B2B software tools.',
    dayToDayReality:
      'Reviews customer support patterns and usage telemetry, writes crisp problem specifications, negotiates roadmap scope with engineering and legal/sales stakeholders, and says "no" to low-impact feature requests.',
    educationLevel: 'Bachelor Degree',
    workConditions: {
      schedule: '45–50 hr week dominated by cross-functional alignment, discovery calls, and launch coordination.',
      remoteFeasibility: 'High',
      travelDemand: 'Low to Moderate (5–15% for customer visits or leadership offsites)',
      stressFactors: 'High accountability for business outcomes with zero direct managerial authority over engineering teams.',
    },
    responsibilities: [
      'Identify high-leverage customer workflows through structured interviews, cohort metrics, and pricing analysis.',
      'Write unambiguous PRDs balancing user utility, engineering complexity, and security/compliance obligations.',
      'Align engineering, design, support, and commercial launch readiness around clear success criteria.',
      'Kill underperforming features cleanly instead of accumulating permanent maintenance debt.',
    ],
    requiredQualifications: {
      formalPathways: [
        'B.S. or M.S. in Computer Science, Engineering, Business, or Economics.',
      ],
      alternativePathways: [
        'Internal transfer from software engineering, product design, solutions engineering, or quantitative analytics.',
      ],
      licensureOrCerts: [
        'No mandatory licensure; shipped product track record outweighs generic PM bootcamps.',
      ],
    },
    technicalSkills: [
      { id: 'pm-discovery', name: 'Customer Discovery & Problem Framing', priority: 'Core', description: 'Separating stated feature requests from underlying workflow constraints.' },
      { id: 'pm-metrics', name: 'Product Telemetry, SQL & Unit Economics', priority: 'Core', description: 'Retention cohorts, funnel diagnostics, pricing sensitivity, and margin literacy.' },
      { id: 'pm-arch-fluency', name: 'API, Data & System Trade-off Literacy', priority: 'Important', description: 'Evaluating latency, migration cost, and technical debt realistically.' },
      { id: 'pm-gtm', name: 'B2B Packaging & Launch Readiness', priority: 'Important', description: 'Enablement docs, tiering logic, and phased customer rollouts.' },
    ],
    softSkills: [
      { id: 'influence-no-auth', name: 'Influence Without Direct Authority', context: 'Earning engineering and executive trust via clear evidence rather than hierarchy.' },
      { id: 'scope-ruthlessness', name: 'Prioritization & Saying No Calmly', context: 'Protecting engineering focus from competing stakeholder demands.' },
    ],
    advantages: [
      'High strategic ownership across technology, design, and commercial economics.',
      'Strong mobility toward general management, executive leadership, or founding roles.',
    ],
    disadvantages: [
      'Calendar fragmentation leaves minimal uninterrupted focus blocks.',
      'Blamed when launches slip or metrics miss even when execution bottlenecks sit outside direct control.',
    ],
    salaryBands: [
      {
        currency: 'USD',
        region: 'United States (National Baseline)',
        entry: [95000, 128000],
        mid: [132000, 178000],
        senior: [175000, 240000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative cash baseline; senior PMs at public tech firms receive large RSU equity components.',
      },
      {
        currency: 'INR',
        region: 'India (National Reference)',
        entry: [900000, 1600000],
        mid: [1900000, 3400000],
        senior: [3400000, 6200000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline across SaaS, fintech, and consumer platforms.',
      },
    ],
    employmentOutlook: {
      trajectory: 'Selective',
      drivers: [
        'Complexity of enterprise AI workflows, API ecosystems, and regulated SaaS products.',
      ],
      headwinds: [
        'Flatter tech organizations demand technical depth and hands-on analytical competence rather than slide-deck coordination.',
      ],
      automationNote:
        'AI drafts routine specs and summarizes feedback logs quickly, raising the bar for strategic judgment and customer trust.',
      sourceReference: 'U.S. BLS Computer & Information Systems Managers / Market Research Analysts · O*NET 11-3021',
    },
    progression: [
      { stage: 'Associate / Junior PM', typicalYears: '0–2 yrs', scope: 'Scoped feature launches, QA coordination, user feedback synthesis.' },
      { stage: 'Product Manager', typicalYears: '2–5 yrs', scope: 'Owned product surface area, quarterly roadmap, experiment cadence.' },
      { stage: 'Senior / Principal PM', typicalYears: '5–9 yrs', scope: 'Multi-team platform strategy, monetization architecture.' },
      { stage: 'Director / VP of Product', typicalYears: '9+ yrs', scope: 'Portfolio strategy, PM hiring/calibration, executive board alignment.' },
    ],
    sources: [
      {
        publisher: 'U.S. Bureau of Labor Statistics',
        title: 'Computer and Information Systems Managers Profile',
        year: '2025',
        tier: 'government_statistics',
        coverageNote: 'Structural technical management classification.',
      },
      {
        publisher: 'CareerPilot Reference Table',
        title: 'Compiled Multi-Region Cash Compensation Baselines',
        year: '2025',
        tier: 'unverified_reference',
        coverageNote: 'Illustrative baseline table only.',
      },
    ],
    suitabilityDimensions: {
      analytical: 4,
      interpersonal: 5,
      autonomy: 4,
      structure: 3,
      handsOnBuilding: 2,
    },
  },
  {
    id: 'biomedical-research-scientist',
    title: 'Biomedical & Clinical Trials Scientist',
    domain: 'Healthcare & Informatics',
    summary:
      'Designs preclinical experiments, translational biomarker assays, and Phase I–III clinical study protocols under strict ethical and regulatory oversight.',
    dayToDayReality:
      'Alternates between statistical assay planning, writing Institutional Review Board (IRB) or FDA/EMA submission documentation, reviewing adverse-event logs with clinical monitors, and mentoring lab or data associates.',
    educationLevel: 'Master or Specialized',
    workConditions: {
      schedule: '42–50 hr week; tied to assay timelines, trial enrollment milestones, and grant or IND filings.',
      remoteFeasibility: 'Low',
      travelDemand: 'Low to Moderate (5–15% for clinical investigator meetings and symposia)',
      stressFactors: 'Multi-year trial failures after heavy capital investment; rigorous regulatory audit scrutiny; cyclical biotech funding.',
    },
    responsibilities: [
      'Design statistically powered study protocols with explicit primary/secondary endpoints.',
      'Ensure Good Clinical Practice (GCP) / Good Laboratory Practice (GLP) audit traceability.',
      'Analyze longitudinal safety, efficacy, and biomarker datasets alongside biostatisticians.',
      'Draft peer-reviewed manuscripts, regulatory briefing packages, and grant renewals.',
    ],
    requiredQualifications: {
      formalPathways: [
        'Ph.D., M.D., Pharm.D., or specialized M.S. in Biomedical Sciences, Pharmacology, Epidemiology, or Biostatistics.',
      ],
      alternativePathways: [
        'Progression from Clinical Research Associate (CRA) or wet-lab research specialist with M.S. into translational study design.',
      ],
      licensureOrCerts: [
        'No universal licensure for industry scientists; ACRP/SOCRA clinical research credentials and GCP certification carry weight.',
      ],
    },
    technicalSkills: [
      { id: 'trial-design', name: 'Clinical Study & Assay Design (GCP/GLP)', priority: 'Core', description: 'Randomization, blinding, endpoint definition, and bias control.' },
      { id: 'biostats', name: 'Biostatistics & Survival Modeling (R / SAS)', priority: 'Core', description: 'Power calculations, longitudinal mixed models, and subgroup sensitivity.' },
      { id: 'reg-submissions', name: 'FDA / EMA Regulatory & IRB Writing', priority: 'Important', description: 'IND/CTA modules, informed consent ethics, and safety reporting.' },
      { id: 'biomarker-omics', name: 'Translational Biomarker & Assay Validation', priority: 'Specialized', description: 'Sensitivity/specificity benchmarking and lab reproducibility.' },
    ],
    softSkills: [
      { id: 'scientific-rigor', name: 'Falsification-First Integrity', context: 'Reporting negative or ambiguous trial data without selective p-hacking.' },
      { id: 'cross-clinical-coord', name: 'Multidisciplinary Site Alignment', context: 'Coordinating clinicians, regulatory leads, and statisticians across sites.' },
    ],
    advantages: [
      'Direct contribution to evidence-based therapies and patient survival outcomes.',
      'Clear distinction between industry biotech pay vs. academic research flexibility.',
    ],
    disadvantages: [
      'Long doctoral/postdoc training pipeline delays peak earning years.',
      'Small biotech startups carry high binary trial-readout layoff risk.',
    ],
    salaryBands: [
      {
        currency: 'USD',
        region: 'United States (National Baseline)',
        entry: [68000, 94000],
        mid: [92000, 128000],
        senior: [130000, 185000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline; academic postdocs earn significantly less than commercial pharma/biotech roles.',
      },
      {
        currency: 'INR',
        region: 'India (National Reference)',
        entry: [500000, 900000],
        mid: [1000000, 1900000],
        senior: [2000000, 3800000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline across CROs, pharmaceutical R&D, and clinical genomics.',
      },
    ],
    employmentOutlook: {
      trajectory: 'Growing',
      drivers: [
        'Precision biologics, aging demographics, and stricter post-market safety surveillance.',
      ],
      headwinds: [
        'High interest rates tighten venture funding for early-stage therapeutic startups.',
      ],
      automationNote:
        'Automated assay robots and literature mining speed screening, while ethical oversight, regulatory accountability, and study design remain human.',
      sourceReference: 'U.S. BLS Medical Scientists · O*NET 19-1042',
    },
    progression: [
      { stage: 'Postdoctoral Fellow / Research Associate', typicalYears: '0–3 yrs', scope: 'Assay validation, protocol execution, manuscript drafting.' },
      { stage: 'Scientist / Clinical Trial Lead', typicalYears: '3–6 yrs', scope: 'Independent study design, CRO oversight, biomarker readouts.' },
      { stage: 'Principal Scientist / Associate Director', typicalYears: '6–10 yrs', scope: 'Program therapeutic strategy, regulatory agency briefings.' },
      { stage: 'VP Translational Medicine / R&D', typicalYears: '10+ yrs', scope: 'Portfolio pipeline decisions and Phase III approvals.' },
    ],
    sources: [
      {
        publisher: 'U.S. Bureau of Labor Statistics',
        title: 'Occupational Outlook Handbook: Medical Scientists',
        year: '2025',
        tier: 'government_statistics',
        coverageNote: 'Education barriers and structural scientific outlook.',
      },
      {
        publisher: 'CareerPilot Reference Table',
        title: 'Compiled Multi-Region Cash Compensation Baselines',
        year: '2025',
        tier: 'unverified_reference',
        coverageNote: 'Illustrative baseline table only.',
      },
    ],
    suitabilityDimensions: {
      analytical: 5,
      interpersonal: 3,
      autonomy: 4,
      structure: 5,
      handsOnBuilding: 3,
    },
  },
  {
    id: 'civil-structural-engineer',
    title: 'Civil & Structural Infrastructure Engineer',
    domain: 'Energy & Industrial',
    summary:
      'Designs, inspects, and stamps bridges, water systems, foundations, and resilient public structures under statutory safety codes.',
    dayToDayReality:
      'Runs finite-element structural load analyses, checks reinforcement detailing against ASCE/Eurocode standards, responds to contractor field RFIs, and conducts physical site safety inspections.',
    educationLevel: 'Professional Licensure',
    workConditions: {
      schedule: '40–46 hr week; occasional early-morning concrete pours or structural inspections.',
      remoteFeasibility: 'Low',
      travelDemand: 'Moderate (15–30% to construction sites and municipal agencies)',
      stressFactors: 'Personal legal liability on stamped structural drawings; tight municipal bid budgets; weather delays.',
    },
    responsibilities: [
      'Model gravity, wind, seismic, and soil-structure interactions under governing building codes.',
      'Produce signed construction drawings, structural calculations, and material specifications.',
      'Inspect existing infrastructure for corrosion, fatigue, and retrofit capacity.',
      'Coordinate geotechnical, architectural, and municipal permitting reviews cleanly.',
    ],
    requiredQualifications: {
      formalPathways: [
        'ABET-accredited B.S. (or M.S. for complex seismic/bridge work) in Civil or Structural Engineering.',
      ],
      alternativePathways: [
        'Very narrow non-degree entry due to statutory engineering licensure laws; CAD/BIM technician tracks bridge partway.',
      ],
      licensureOrCerts: [
        'FE / PE (Professional Engineer) or SE (Structural Engineer) licensure is mandatory in North America to stamp plans; CEng in UK/Commonwealth.',
      ],
    },
    technicalSkills: [
      { id: 'structural-fea', name: 'Structural Load Modeling & FEA (ETABS / SAP2000)', priority: 'Core', description: 'Lateral seismic/wind analysis, steel/concrete limit states, and deflection checks.' },
      { id: 'codes-standards', name: 'Building Codes & Statutory Standards', priority: 'Core', description: 'ACI, AISC, ASCE 7, Eurocode, or IS structural safety margins.' },
      { id: 'bim-cad', name: 'Revit BIM & Detailing Coordination', priority: 'Important', description: 'Constructible rebar, connection schedules, and clash resolution.' },
      { id: 'field-inspection', name: 'Construction QA & Field Inspection', priority: 'Specialized', description: 'Submittal verification, RFI resolution, and structural retrofit audits.' },
    ],
    softSkills: [
      { id: 'code-integrity', name: 'Uncompromising Safety Integrity', context: 'Refusing unsafe value-engineering cuts despite developer schedule pressure.' },
      { id: 'field-mediation', name: 'Contractor & Municipal Clarity', context: 'Resolving field constructability errors pragmatically on site.' },
    ],
    advantages: [
      'Protected by statutory licensure with durable demand tied to public infrastructure.',
      'Tangible, long-lived physical structures with clear community utility.',
    ],
    disadvantages: [
      'Significantly lower starting compensation relative to engineering liability vs. tech roles.',
      'Requires site presence and tolerating slow municipal permitting timelines.',
    ],
    salaryBands: [
      {
        currency: 'USD',
        region: 'United States (National Baseline)',
        entry: [66000, 84000],
        mid: [86000, 118000],
        senior: [118000, 162000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline; PE/SE licensed principals in major infrastructure hubs earn top-of-band pay.',
      },
      {
        currency: 'INR',
        region: 'India (National Reference)',
        entry: [400000, 750000],
        mid: [850000, 1650000],
        senior: [1700000, 3200000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline across EPC consultancies and public-works contractors.',
      },
    ],
    employmentOutlook: {
      trajectory: 'Steady',
      drivers: [
        'Aging bridge/transit replacement, climate flood-resilience upgrades, and industrial facility expansion.',
      ],
      headwinds: [
        'Public infrastructure budgets fluctuate with municipal tax revenue and bond rates.',
      ],
      automationNote:
        'Parametric CAD and FEA tools speed drafting sweeps, while legal stamp accountability and field judgment stay human.',
      sourceReference: 'U.S. BLS Civil Engineers · O*NET 17-2051',
    },
    progression: [
      { stage: 'Engineer-in-Training (EIT)', typicalYears: '0–4 yrs', scope: 'Load calculations, CAD detailing, construction submittals under PE mentorship.' },
      { stage: 'Licensed Project Engineer (PE)', typicalYears: '4–8 yrs', scope: 'Independent structural packages, client coordination, site visits.' },
      { stage: 'Senior Structural Lead / SE', typicalYears: '8–12 yrs', scope: 'Seismic/long-span sign-off, quality assurance across teams.' },
      { stage: 'Principal / Partner', typicalYears: '12+ yrs', scope: 'Firm-wide engineering liability, public bid strategy, practice leadership.' },
    ],
    sources: [
      {
        publisher: 'U.S. Bureau of Labor Statistics',
        title: 'Occupational Outlook Handbook: Civil Engineers',
        year: '2025',
        tier: 'government_statistics',
        coverageNote: 'Statutory licensure and structural outlook.',
      },
      {
        publisher: 'CareerPilot Reference Table',
        title: 'Compiled Multi-Region Cash Compensation Baselines',
        year: '2025',
        tier: 'unverified_reference',
        coverageNote: 'Illustrative baseline table only.',
      },
    ],
    suitabilityDimensions: {
      analytical: 5,
      interpersonal: 3,
      autonomy: 3,
      structure: 5,
      handsOnBuilding: 4,
    },
  },
  {
    id: 'certified-public-accountant-auditor',
    title: 'Corporate Controller & Assurance Auditor',
    domain: 'Finance & Risk',
    summary:
      'Oversees statutory financial reporting, internal controls, tax compliance, and external audit readiness across GAAP/IFRS standards.',
    dayToDayReality:
      'Leads month-end and quarter-end ledger closes, investigates revenue-recognition edge cases (ASC 606/IFRS 15), tests SOX internal controls, and manages external audit requests.',
    educationLevel: 'Professional Licensure',
    workConditions: {
      schedule: '40–45 hr standard weeks spiking to 55–65 hr during quarterly closes and Q1 annual audit season.',
      remoteFeasibility: 'Moderate',
      travelDemand: 'Low to Moderate (5–15% for inventory observations or audit sites)',
      stressFactors: 'Immovable statutory filing deadlines; zero tolerance for material misstatement or control lapses.',
    },
    responsibilities: [
      'Ensure general-ledger accuracy, reconciliations, and compliant revenue/lease accounting.',
      'Design and test internal controls over financial reporting (SOX 404 / audit readiness).',
      'Coordinate external auditors, tax counsel, and treasury cash-flow controls.',
      'Produce transparent financial statements and technical accounting memos for audit committees.',
    ],
    requiredQualifications: {
      formalPathways: [
        'B.S. or M.Acc. in Accounting fulfilling statutory 150-credit-hour / chartered exam eligibility.',
      ],
      alternativePathways: [
        'Bookkeeping and AP/AR operations roles can advance into staff accounting, though senior controller seats strongly favor licensed CPAs/CAs.',
      ],
      licensureOrCerts: [
        'CPA (US), CA (India/Commonwealth), or ACCA/ACA (UK/Europe) licensure is pivotal for assurance sign-off and controllership.',
      ],
    },
    technicalSkills: [
      { id: 'gaap-ifrs', name: 'GAAP / IFRS & Revenue Recognition', priority: 'Core', description: 'ASC 606, ASC 842 leases, consolidations, and technical accounting memos.' },
      { id: 'sox-controls', name: 'Internal Controls & Audit Readiness (SOX)', priority: 'Core', description: 'Segregation of duties, audit sampling, and remediation tracking.' },
      { id: 'erp-close', name: 'ERP Ledgers & Close Automation (NetSuite / SAP)', priority: 'Important', description: 'Intercompany eliminations, multi-currency close, and SQL reconciliation.' },
      { id: 'tax-compliance', name: 'Corporate Tax & Statutory Filing Coordination', priority: 'Specialized', description: 'Deferred tax provisions, transfer pricing awareness, and filing calendars.' },
    ],
    softSkills: [
      { id: 'audit-rigor', name: 'Professional Skepticism & Documentation', context: 'Challenging unsupported estimates with verifiable audit trails.' },
      { id: 'stakeholder-calm', name: 'Deadline & Audit Committee Composure', context: 'Delivering clear answers to external auditors under quarter-end pressure.' },
    ],
    advantages: [
      'Exceptional recession resilience—statutory reporting and audits remain legally mandatory.',
      'Clear progression path from public assurance toward Corporate Controller or CFO.',
    ],
    disadvantages: [
      'Predictable burnout during annual public audit season and public-company quarter closes.',
      'Strict compliance routines feel rigid for people seeking open-ended creative work.',
    ],
    salaryBands: [
      {
        currency: 'USD',
        region: 'United States (National Baseline)',
        entry: [64000, 84000],
        mid: [86000, 122000],
        senior: [125000, 185000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline; public-company controllers with equity exceed baseline cash bands.',
      },
      {
        currency: 'INR',
        region: 'India (National Reference)',
        entry: [600000, 1050000],
        mid: [1150000, 2200000],
        senior: [2200000, 4400000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline for qualified Chartered Accountants across assurance and corporate controllership.',
      },
    ],
    employmentOutlook: {
      trajectory: 'Steady',
      drivers: [
        'Expanding cross-border tax rules, ESG audit assurance mandates, and retirements among licensed CPAs.',
      ],
      headwinds: [
        'Automated invoice reconciliation eliminates manual bookkeeping clerks, concentrating demand on licensed judgment.',
      ],
      automationNote:
        'AI reconciliation flags ledger anomalies fast, while legal certification, control accountability, and complex GAAP judgment require licensed accountants.',
      sourceReference: 'U.S. BLS Accountants and Auditors · O*NET 13-2011',
    },
    progression: [
      { stage: 'Staff Auditor / Accountant', typicalYears: '0–2 yrs', scope: 'Workpapers, account reconciliations, substantive testing.' },
      { stage: 'Senior Accountant / Audit Senior', typicalYears: '2–5 yrs', scope: 'Close ownership, complex memos, junior work review.' },
      { stage: 'Accounting Manager / Assistant Controller', typicalYears: '5–9 yrs', scope: 'External audit management, SOX controls, multi-entity close.' },
      { stage: 'Corporate Controller / Audit Partner / CFO', typicalYears: '9+ yrs', scope: 'Statutory financial sign-off and enterprise capital governance.' },
    ],
    sources: [
      {
        publisher: 'U.S. Bureau of Labor Statistics',
        title: 'Occupational Outlook Handbook: Accountants and Auditors',
        year: '2025',
        tier: 'government_statistics',
        coverageNote: 'Licensure structure and long-term employment outlook.',
      },
      {
        publisher: 'CareerPilot Reference Table',
        title: 'Compiled Multi-Region Cash Compensation Baselines',
        year: '2025',
        tier: 'unverified_reference',
        coverageNote: 'Illustrative baseline table only.',
      },
    ],
    suitabilityDimensions: {
      analytical: 5,
      interpersonal: 3,
      autonomy: 3,
      structure: 5,
      handsOnBuilding: 2,
    },
  },
  {
    id: 'technical-curriculum-educator',
    title: 'Technical Curriculum & Developer Educator',
    domain: 'Education & Research',
    summary:
      'Designs structured hands-on curricula, reference documentation, interactive labs, and empirical learning assessments for complex engineering and quantitative domains.',
    dayToDayReality:
      'Builds minimal reproducible code examples, diagnoses common learner mental-model gaps from support forums, tests interactive workshops with cohorts, and updates guides whenever APIs break.',
    educationLevel: 'Portfolio / Equivalent',
    workConditions: {
      schedule: '40 hr week; periodic spikes ahead of major product launches or live workshops.',
      remoteFeasibility: 'High',
      travelDemand: 'Low to Moderate (5–20% for workshops or conferences)',
      stressFactors: 'Constant documentation rot when product APIs change fast; proving business ROI during budget tightening.',
    },
    responsibilities: [
      'Audit learner friction and turn opaque technical specs into progressive, verifiable tutorials.',
      'Author tested sample repositories, interactive sandboxes, and competency assessments.',
      'Run technical workshops and collect structured comprehension telemetry.',
      'Partner with product engineering to expose API ergonomics flaws revealed while teaching.',
    ],
    requiredQualifications: {
      formalPathways: [
        'B.S. in Computer Science, Instructional Design, Education Technology, or Technical Communication.',
      ],
      alternativePathways: [
        'Software engineers, data scientists, or university instructors with strong public writing and teaching portfolios.',
      ],
      licensureOrCerts: [
        'No statutory licensure for corporate developer education; portfolio of clear guides and working labs dominates hiring.',
      ],
    },
    technicalSkills: [
      { id: 'instructional-design', name: 'Curriculum Architecture & Scaffolding', priority: 'Core', description: 'Backward design, prerequisite mapping, and formative competency checks.' },
      { id: 'docs-engineering', name: 'Docs-as-Code & Reproducible Sandboxes', priority: 'Core', description: 'CI-tested code snippets, OpenAPI specs, and clear minimal examples.' },
      { id: 'domain-coding', name: 'Hands-On Engineering Fluency', priority: 'Important', description: 'Debugging real applications so tutorials avoid toy anti-patterns.' },
      { id: 'learning-eval', name: 'Completion & Comprehension Analytics', priority: 'Specialized', description: 'Diagnosing drop-off points without confusing clicks for mastery.' },
    ],
    softSkills: [
      { id: 'curse-of-knowledge', name: 'Overcoming the Curse of Knowledge', context: 'Anticipating exact conceptual leaps beginners struggle to bridge.' },
      { id: 'workshop-presence', name: 'Calm Live Facilitation', context: 'Debugging unfamiliar student issues live without losing room momentum.' },
    ],
    advantages: [
      'Deep creative autonomy combining technical craft with clear pedagogy.',
      'High remote adaptability and strong community impact.',
    ],
    disadvantages: [
      'Frequently exposed to corporate layoffs when companies cut developer-relations budgets.',
      'Requires continuous maintenance of examples across breaking SDK releases.',
    ],
    salaryBands: [
      {
        currency: 'USD',
        region: 'United States (National Baseline)',
        entry: [68000, 96000],
        mid: [98000, 134000],
        senior: [134000, 180000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline across enterprise SaaS education and technical documentation teams.',
      },
      {
        currency: 'INR',
        region: 'India (National Reference)',
        entry: [550000, 1000000],
        mid: [1150000, 2200000],
        senior: [2200000, 3900000],
        sourceTier: 'unverified_reference',
        note: 'Illustrative baseline across developer platforms and technical edtech.',
      },
    ],
    employmentOutlook: {
      trajectory: 'Selective',
      drivers: [
        'Complex enterprise cloud/AI SDKs requiring reliable developer onboarding and certification programs.',
      ],
      headwinds: [
        'Generic introductory tutorials are saturated by AI Q&A; value shifts strictly to verified hands-on labs and architecture depth.',
      ],
      automationNote:
        'LLMs generate boilerplate summaries cheaply, raising demand for educators who validate working environments and catch subtle mental-model errors.',
      sourceReference: 'U.S. BLS Technical Writers & Instructional Coordinators · O*NET 27-3042',
    },
    progression: [
      { stage: 'Technical Writer / Curriculum Associate', typicalYears: '0–2 yrs', scope: 'Reference docs, tested snippets, tutorial edits.' },
      { stage: 'Curriculum Engineer / Developer Educator', typicalYears: '2–5 yrs', scope: 'Course architecture, workshops, assessment labs.' },
      { stage: 'Staff Education Architect', typicalYears: '5–9 yrs', scope: 'Certification programs, multi-product learning pathways.' },
      { stage: 'Director of Technical Education', typicalYears: '9+ yrs', scope: 'Enterprise enablement strategy and team leadership.' },
    ],
    sources: [
      {
        publisher: 'U.S. Bureau of Labor Statistics',
        title: 'Technical Writers & Instructional Coordinators Profile',
        year: '2025',
        tier: 'government_statistics',
        coverageNote: 'Structural employment context for technical education and documentation.',
      },
      {
        publisher: 'CareerPilot Reference Table',
        title: 'Compiled Multi-Region Cash Compensation Baselines',
        year: '2025',
        tier: 'unverified_reference',
        coverageNote: 'Illustrative baseline table only.',
      },
    ],
    suitabilityDimensions: {
      analytical: 4,
      interpersonal: 5,
      autonomy: 4,
      structure: 4,
      handsOnBuilding: 4,
    },
  },
];

const EUROPEAN_UK_BANDS: Record<
  string,
  { eur: { entry: [number, number]; mid: [number, number]; senior: [number, number] }; gbp: { entry: [number, number]; mid: [number, number]; senior: [number, number] } }
> = {
  'backend-systems-engineer': { eur: { entry: [55000, 74000], mid: [74000, 98000], senior: [98000, 135000] }, gbp: { entry: [50000, 68000], mid: [68000, 96000], senior: [96000, 135000] } },
  'machine-learning-engineer': { eur: { entry: [60000, 82000], mid: [82000, 112000], senior: [112000, 152000] }, gbp: { entry: [56000, 76000], mid: [76000, 108000], senior: [108000, 150000] } },
  'product-designer': { eur: { entry: [48000, 65000], mid: [65000, 88000], senior: [88000, 118000] }, gbp: { entry: [44000, 60000], mid: [60000, 84000], senior: [84000, 115000] } },
  'quantitative-financial-analyst': { eur: { entry: [52000, 72000], mid: [72000, 96000], senior: [96000, 135000] }, gbp: { entry: [48000, 66000], mid: [66000, 94000], senior: [94000, 138000] } },
  'clinical-informatics-specialist': { eur: { entry: [46000, 62000], mid: [62000, 84000], senior: [84000, 110000] }, gbp: { entry: [42000, 56000], mid: [56000, 78000], senior: [78000, 104000] } },
  'renewable-energy-engineer': { eur: { entry: [48000, 64000], mid: [64000, 86000], senior: [86000, 114000] }, gbp: { entry: [42000, 56000], mid: [56000, 76000], senior: [76000, 102000] } },
  'supply-chain-operations-manager': { eur: { entry: [46000, 64000], mid: [64000, 88000], senior: [88000, 120000] }, gbp: { entry: [42000, 58000], mid: [58000, 82000], senior: [82000, 115000] } },
  'cybersecurity-architect': { eur: { entry: [56000, 75000], mid: [75000, 102000], senior: [102000, 140000] }, gbp: { entry: [52000, 70000], mid: [70000, 98000], senior: [98000, 138000] } },
  'data-analytics-engineer': { eur: { entry: [48000, 64000], mid: [64000, 86000], senior: [86000, 116000] }, gbp: { entry: [44000, 60000], mid: [60000, 82000], senior: [82000, 112000] } },
  'technical-policy-counsel': { eur: { entry: [52000, 70000], mid: [70000, 98000], senior: [98000, 135000] }, gbp: { entry: [48000, 65000], mid: [65000, 92000], senior: [92000, 130000] } },
  'devops-sre-engineer': { eur: { entry: [54000, 72000], mid: [72000, 98000], senior: [98000, 134000] }, gbp: { entry: [48000, 66000], mid: [66000, 94000], senior: [94000, 132000] } },
  'technical-product-manager': { eur: { entry: [56000, 76000], mid: [76000, 106000], senior: [106000, 142000] }, gbp: { entry: [52000, 72000], mid: [72000, 102000], senior: [102000, 140000] } },
  'biomedical-research-scientist': { eur: { entry: [44000, 58000], mid: [58000, 78000], senior: [78000, 108000] }, gbp: { entry: [38000, 52000], mid: [52000, 74000], senior: [74000, 102000] } },
  'civil-structural-engineer': { eur: { entry: [42000, 56000], mid: [56000, 76000], senior: [76000, 104000] }, gbp: { entry: [36000, 50000], mid: [50000, 70000], senior: [70000, 96000] } },
  'certified-public-accountant-auditor': { eur: { entry: [44000, 58000], mid: [58000, 80000], senior: [80000, 114000] }, gbp: { entry: [40000, 54000], mid: [54000, 76000], senior: [76000, 110000] } },
  'technical-curriculum-educator': { eur: { entry: [44000, 60000], mid: [60000, 82000], senior: [82000, 110000] }, gbp: { entry: [40000, 54000], mid: [54000, 76000], senior: [76000, 104000] } },
};

const REFERENCE_DATA_SOURCE =
  'CareerPilot Tier 5 Compiled Reference Baselines (oriented against BLS OOH / O*NET taxonomy)';
const REFERENCE_COLLECTION_DATE = '2025 Reference Vintage (Static Baseline)';

export const CAREERS: CareerProfile[] = RAW_CAREERS.map((career) => {
  const existing = career.salaryBands.map((band) => ({
    ...band,
    dataSource: band.dataSource ?? REFERENCE_DATA_SOURCE,
    collectionDate: band.collectionDate ?? REFERENCE_COLLECTION_DATE,
  }));
  const ext = EUROPEAN_UK_BANDS[career.id];
  if (ext) {
    if (!existing.some((b) => b.currency === 'EUR')) {
      existing.push({
        currency: 'EUR',
        region: 'Eurozone (Illustrative Reference)',
        entry: ext.eur.entry,
        mid: ext.eur.mid,
        senior: ext.eur.senior,
        sourceTier: 'unverified_reference',
        dataSource: REFERENCE_DATA_SOURCE,
        collectionDate: REFERENCE_COLLECTION_DATE,
        note: 'Illustrative Eurozone baseline; national tax, collective bargaining, and cost-of-living vary widely across EU states.',
      });
    }
    if (!existing.some((b) => b.currency === 'GBP')) {
      existing.push({
        currency: 'GBP',
        region: 'United Kingdom (Illustrative Reference)',
        entry: ext.gbp.entry,
        mid: ext.gbp.mid,
        senior: ext.gbp.senior,
        sourceTier: 'unverified_reference',
        dataSource: REFERENCE_DATA_SOURCE,
        collectionDate: REFERENCE_COLLECTION_DATE,
        note: 'Illustrative UK baseline; London financial/tech markets sit near top-of-band relative to regional UK hubs.',
      });
    }
  }
  return {
    ...career,
    salaryBands: existing,
  };
});
