export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP';

export type EvidenceTier =
  | 'government_statistics'
  | 'verified_employer_disclosure'
  | 'licensed_dataset'
  | 'voluntary_submission'
  | 'unverified_reference';

export interface EvidenceTierMeta {
  id: EvidenceTier;
  rank: number;
  label: string;
  shortLabel: string;
  description: string;
}

export interface CareerSkill {
  id: string;
  name: string;
  priority: 'Core' | 'Important' | 'Specialized';
  description: string;
}

export interface CareerSoftSkill {
  id: string;
  name: string;
  context: string;
}

export interface SalaryBand {
  currency: CurrencyCode;
  region: string;
  entry: [number, number];
  mid: [number, number];
  senior: [number, number];
  sourceTier: EvidenceTier;
  dataSource?: string;
  collectionDate?: string;
  note: string;
}

export interface SourceReference {
  publisher: string;
  title: string;
  year: string;
  tier: EvidenceTier;
  coverageNote: string;
}

export interface CareerProfile {
  id: string;
  title: string;
  domain: string;
  summary: string;
  dayToDayReality: string;
  educationLevel: 'Bachelor Degree' | 'Master or Specialized' | 'Portfolio / Equivalent' | 'Professional Licensure';
  workConditions: {
    schedule: string;
    remoteFeasibility: 'High' | 'Moderate' | 'Low';
    travelDemand: string;
    stressFactors: string;
  };
  responsibilities: string[];
  requiredQualifications: {
    formalPathways: string[];
    alternativePathways: string[];
    licensureOrCerts: string[];
  };
  technicalSkills: CareerSkill[];
  softSkills: CareerSoftSkill[];
  advantages: string[];
  disadvantages: string[];
  salaryBands: SalaryBand[];
  employmentOutlook: {
    trajectory: 'Growing' | 'Steady' | 'Selective';
    drivers: string[];
    headwinds: string[];
    automationNote: string;
    sourceReference: string;
  };
  progression: {
    stage: string;
    typicalYears: string;
    scope: string;
  }[];
  sources: SourceReference[];
  suitabilityDimensions: {
    analytical: number;
    interpersonal: number;
    autonomy: number;
    structure: number;
    handsOnBuilding: number;
  };
}

export interface SalaryEstimateInput {
  careerId: string;
  experienceYears: number;
  currency: CurrencyCode;
  locationTier: 'major_hub' | 'regional_city' | 'remote_national';
  companyStage: 'early_startup' | 'mid_market' | 'large_enterprise' | 'public_sector';
  education: 'self_taught' | 'bachelors' | 'masters' | 'doctorate';
}

export interface SalaryFactor {
  label: string;
  multiplier: number;
  explanation: string;
}

export interface SalaryEstimateResult {
  careerTitle: string;
  currency: CurrencyCode;
  regionLabel: string;
  experienceLabel: string;
  baseReferenceMedian: number;
  estimatedMedian: number;
  heuristicLow: number;
  heuristicHigh: number;
  factors: SalaryFactor[];
  warnings: string[];
  educationNote: string;
  evidenceTier: EvidenceTier;
  evidenceQualityLabel: string;
  dataSource: string;
  collectionDate: string;
  limitations: string[];
}

export type VestingCadence = 'monthly' | 'quarterly' | 'annual';

export interface OfferInput {
  id: string;
  label: string;
  currency: CurrencyCode;
  baseSalary: number;
  annualBonusPct: number;
  signOnBonus: number;
  equityGrantTotal: number;
  vestingYears: number;
  cliffMonths: number;
  vestingCadence: VestingCadence;
  annualBenefitsValue: number;
  retirementMatchPct: number;
}

export interface YearlyCompBreakdown {
  year: number;
  baseSalary: number;
  expectedBonus: number;
  signOnBonus: number;
  vestedEquity: number;
  benefitsAndRetirement: number;
  guaranteedCash: number;
  variablePay: number;
  totalCompensation: number;
}

export interface OfferAnalysisResult {
  offerId: string;
  label: string;
  currency: CurrencyCode;
  yearOneTotal: number;
  fiveYearTotal: number;
  averageAnnualTotal: number;
  guaranteedFiveYearTotal: number;
  variableFiveYearTotal: number;
  guaranteedSharePct: number;
  yearlyBreakdown: YearlyCompBreakdown[];
  assumptions: string[];
}

export interface SkillGapResult {
  careerId: string;
  careerTitle: string;
  acquiredTechnical: CareerSkill[];
  missingTechnical: CareerSkill[];
  acquiredSoft: CareerSoftSkill[];
  missingSoft: CareerSoftSkill[];
  readinessSummary: string;
  estimatedTransitionRange: string;
  priorityActions: string[];
}

export interface UserCareerProfile {
  displayName: string;
  currentRole: string;
  yearsExperience: number;
  preferredCurrency: CurrencyCode;
  preferredDomains: string[];
  workStyle: {
    analytical: number;
    interpersonal: number;
    autonomy: number;
    structure: number;
    handsOnBuilding: number;
  };
  remotePreference: 'High' | 'Moderate' | 'Any';
  notes: string;
}

export interface SavedComparison {
  id: string;
  createdAt: string;
  title: string;
  careerIds: string[];
}

export interface RoadmapMilestone {
  id: string;
  careerId: string;
  phase: string;
  title: string;
  outcome: string;
  timeframe: string;
  completed: boolean;
}

export interface CareerRecommendation {
  career: CareerProfile;
  alignedDimensions: string[];
  tradeOffNotes: string[];
  domainMatched: boolean;
}
