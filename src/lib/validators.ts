import type {
  CareerProfile,
  CurrencyCode,
  OfferInput,
  RoadmapMilestone,
  SalaryEstimateInput,
  SavedComparison,
  UserCareerProfile,
} from '../types/career.ts';

type LocationTier = SalaryEstimateInput['locationTier'];
type CompanyStage = SalaryEstimateInput['companyStage'];
type EducationLevel = SalaryEstimateInput['education'];

export type DocumentCategory =
  | 'Resume'
  | 'Job Description'
  | 'Employment Offer'
  | 'Career Report'
  | 'Educational Document'
  | 'Other';

export interface AdvisorAdvicePayload {
  summary: string;
  recommendedPaths: string[];
  skillGapsAndRoadmap: string[];
  interviewPrep: string[];
  negotiationSuggestions: string[];
  keyTradeOffs: string[];
  practicalSteps: string[];
  questionsToResolve: string[];
  uncertaintyDisclosures: string[];
  evidenceCaveat: string;
}

export interface DocumentStructuredDatum {
  category: string;
  label: string;
  value: string;
  sourceNote: string;
}

export interface DocumentAnalysisPayloadData {
  extractionSucceeded: boolean;
  documentCategory: DocumentCategory;
  documentTitle: string;
  documentType: string;
  extractionNote: string;
  executiveSummary: string;
  keyPoints: string[];
  structuredData: DocumentStructuredDatum[];
  risksAndCaveats: string[];
  recommendedNextActions: string[];
  missingOrUnverifiedDetails: string[];
}

export interface PersistedWorkspaceShape {
  profile: UserCareerProfile;
  exploredCareerIds: string[];
  bookmarkedCareerIds: string[];
  acquiredSkillIds: string[];
  compareCareerIds: string[];
  savedComparisons: SavedComparison[];
  roadmapMilestones: RoadmapMilestone[];
  offers: OfferInput[];
}

const VALID_CURRENCIES = new Set<CurrencyCode>(['USD', 'INR', 'EUR', 'GBP']);
const VALID_LOCATION_TIERS = new Set<LocationTier>([
  'major_hub',
  'regional_city',
  'remote_national',
]);
const VALID_COMPANY_STAGES = new Set<CompanyStage>([
  'early_startup',
  'mid_market',
  'large_enterprise',
  'public_sector',
]);
const VALID_EDUCATION_LEVELS = new Set<EducationLevel>([
  'self_taught',
  'bachelors',
  'masters',
  'doctorate',
]);
const VALID_VESTING_CADENCES = new Set<OfferInput['vestingCadence']>([
  'monthly',
  'quarterly',
  'annual',
]);
const VALID_DOCUMENT_CATEGORIES = new Set<DocumentCategory>([
  'Resume',
  'Job Description',
  'Employment Offer',
  'Career Report',
  'Educational Document',
  'Other',
]);

export function sanitizeFileName(raw: unknown, fallback = 'uploaded-document'): string {
  if (typeof raw !== 'string') return fallback;
  const base = raw.split(/[\\/]/).pop() ?? '';
  const cleaned = base
    .replace(/[\x00-\x1F\x7F]/g, '')
    .replace(/\.{2,}/g, '.')
    .trim()
    .slice(0, 160);
  return cleaned || fallback;
}

function startsWithBytes(bytes: Uint8Array, prefix: number[], offset = 0): boolean {
  if (bytes.length < offset + prefix.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (bytes[offset + i] !== prefix[i]) return false;
  }
  return true;
}

export function hasValidDocumentMagicBytes(mimeType: string, bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  if (mimeType === 'application/pdf') {
    // %PDF-
    return startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d]);
  }
  if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ) {
    // ZIP container: PK\x03\x04, PK\x05\x06, or PK\x07\x08
    return (
      startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04]) ||
      startsWithBytes(bytes, [0x50, 0x4b, 0x05, 0x06]) ||
      startsWithBytes(bytes, [0x50, 0x4b, 0x07, 0x08])
    );
  }
  return false;
}

export function hasValidImageMagicBytes(mimeType: string, bytes: Uint8Array): boolean {
  if (bytes.length < 8) return false;
  if (mimeType === 'image/png') {
    return startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  }
  if (mimeType === 'image/jpeg') {
    return startsWithBytes(bytes, [0xff, 0xd8, 0xff]);
  }
  if (mimeType === 'image/webp') {
    return (
      bytes.length >= 12 &&
      startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46], 0) &&
      startsWithBytes(bytes, [0x57, 0x45, 0x42, 0x50], 8)
    );
  }
  return false;
}

export function hasValidAudioMagicBytes(mimeType: string, bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  if (mimeType === 'audio/wav') {
    return (
      bytes.length >= 12 &&
      startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46], 0) &&
      startsWithBytes(bytes, [0x57, 0x41, 0x56, 0x45], 8)
    );
  }
  if (mimeType === 'audio/ogg') {
    return startsWithBytes(bytes, [0x4f, 0x67, 0x67, 0x53]);
  }
  if (mimeType === 'audio/webm') {
    return startsWithBytes(bytes, [0x1a, 0x45, 0xdf, 0xa3]);
  }
  if (mimeType === 'audio/mpeg' || mimeType === 'audio/mp3') {
    return (
      startsWithBytes(bytes, [0x49, 0x44, 0x33]) ||
      (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
    );
  }
  if (mimeType === 'audio/mp4') {
    return bytes.length >= 8 && startsWithBytes(bytes, [0x66, 0x74, 0x79, 0x70], 4);
  }
  return false;
}

function cleanStringArray(raw: unknown, maxItems = 10): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

export function parseJsonSafe(rawText: string): unknown | null {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();
  if (!cleaned) return null;
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

export function validateAdvisorPayload(raw: unknown): AdvisorAdvicePayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const rec = raw as Record<string, unknown>;
  const summary = typeof rec.summary === 'string' ? rec.summary.trim() : '';
  const evidenceCaveat =
    typeof rec.evidenceCaveat === 'string' ? rec.evidenceCaveat.trim() : '';

  if (!summary || !evidenceCaveat) return null;

  const recommendedPaths = cleanStringArray(rec.recommendedPaths, 6);
  const skillGapsAndRoadmap = cleanStringArray(rec.skillGapsAndRoadmap, 8);
  const interviewPrep = cleanStringArray(rec.interviewPrep, 6);
  const negotiationSuggestions = cleanStringArray(rec.negotiationSuggestions, 6);
  const keyTradeOffs = cleanStringArray(rec.keyTradeOffs, 8);
  const practicalSteps = cleanStringArray(rec.practicalSteps, 8);
  const questionsToResolve = cleanStringArray(rec.questionsToResolve, 6);
  const uncertaintyDisclosures = cleanStringArray(rec.uncertaintyDisclosures, 6);

  if (keyTradeOffs.length === 0 || practicalSteps.length === 0) {
    return null;
  }

  return {
    summary,
    recommendedPaths,
    skillGapsAndRoadmap,
    interviewPrep,
    negotiationSuggestions,
    keyTradeOffs,
    practicalSteps,
    questionsToResolve,
    uncertaintyDisclosures,
    evidenceCaveat,
  };
}

export function validateDocumentAnalysisPayload(
  raw: unknown
): { ok: true; data: DocumentAnalysisPayloadData } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return {
      ok: false,
      error: 'Document analyzer returned an unreadable or malformed response.',
    };
  }
  const rec = raw as Record<string, unknown>;
  const extractionSucceeded = rec.extractionSucceeded !== false;
  const extractionNote =
    typeof rec.extractionNote === 'string' ? rec.extractionNote.trim() : '';
  const documentTitle =
    typeof rec.documentTitle === 'string' ? rec.documentTitle.trim() : '';
  const documentType =
    typeof rec.documentType === 'string' ? rec.documentType.trim() : '';
  const executiveSummary =
    typeof rec.executiveSummary === 'string' ? rec.executiveSummary.trim() : '';
  const rawCategory =
    typeof rec.documentCategory === 'string' ? rec.documentCategory.trim() : 'Other';
  const documentCategory: DocumentCategory = VALID_DOCUMENT_CATEGORIES.has(
    rawCategory as DocumentCategory
  )
    ? (rawCategory as DocumentCategory)
    : 'Other';

  if (!extractionSucceeded) {
    return {
      ok: false,
      error:
        extractionNote ||
        'Document content could not be reliably extracted. Check that the file is not encrypted, empty, or corrupted.',
    };
  }

  if (!documentTitle || !executiveSummary) {
    return {
      ok: false,
      error:
        extractionNote ||
        'Insufficient readable content was extracted from this document to produce a verified summary.',
    };
  }

  const structuredData: DocumentStructuredDatum[] = Array.isArray(rec.structuredData)
    ? rec.structuredData
        .filter((row): row is Record<string, unknown> => Boolean(row && typeof row === 'object'))
        .map((row) => ({
          category: typeof row.category === 'string' ? row.category.trim() : 'Detail',
          label: typeof row.label === 'string' ? row.label.trim() : '',
          value: typeof row.value === 'string' ? row.value.trim() : '',
          sourceNote: typeof row.sourceNote === 'string' ? row.sourceNote.trim() : '',
        }))
        .filter((row) => row.label.length > 0 && row.value.length > 0)
        .slice(0, 40)
    : [];

  return {
    ok: true,
    data: {
      extractionSucceeded: true,
      documentCategory,
      documentTitle,
      documentType: documentType || documentCategory,
      extractionNote:
        extractionNote || 'Extracted from uploaded file bytes with model-verified grounding.',
      executiveSummary,
      keyPoints: cleanStringArray(rec.keyPoints, 10),
      structuredData,
      risksAndCaveats: cleanStringArray(rec.risksAndCaveats, 10),
      recommendedNextActions: cleanStringArray(rec.recommendedNextActions, 8),
      missingOrUnverifiedDetails: cleanStringArray(rec.missingOrUnverifiedDetails, 8),
    },
  };
}

export function validateSalaryEstimateInput(
  raw: unknown,
  validCareerIds: Set<string>
): { ok: true; value: SalaryEstimateInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }
  const rec = raw as Record<string, unknown>;
  const careerId = typeof rec.careerId === 'string' ? rec.careerId.trim() : '';
  if (!careerId || !validCareerIds.has(careerId)) {
    return { ok: false, error: 'Unknown or missing careerId.' };
  }

  const experienceYears = Number(rec.experienceYears);
  if (!Number.isFinite(experienceYears)) {
    return { ok: false, error: 'experienceYears must be a finite number.' };
  }

  const currency = typeof rec.currency === 'string' ? (rec.currency as CurrencyCode) : null;
  if (!currency || !VALID_CURRENCIES.has(currency)) {
    return { ok: false, error: 'currency must be one of USD, INR, EUR, or GBP.' };
  }

  const locationTier =
    typeof rec.locationTier === 'string' ? (rec.locationTier as LocationTier) : null;
  if (!locationTier || !VALID_LOCATION_TIERS.has(locationTier)) {
    return { ok: false, error: 'Invalid locationTier.' };
  }

  const companyStage =
    typeof rec.companyStage === 'string' ? (rec.companyStage as CompanyStage) : null;
  if (!companyStage || !VALID_COMPANY_STAGES.has(companyStage)) {
    return { ok: false, error: 'Invalid companyStage.' };
  }

  const education =
    typeof rec.education === 'string' ? (rec.education as EducationLevel) : null;
  if (!education || !VALID_EDUCATION_LEVELS.has(education)) {
    return { ok: false, error: 'Invalid education level.' };
  }

  return {
    ok: true,
    value: {
      careerId,
      experienceYears,
      currency,
      locationTier,
      companyStage,
      education,
    },
  };
}

export function validateOffersInput(
  raw: unknown
): { ok: true; offers: OfferInput[] } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }
  const rec = raw as Record<string, unknown>;
  if (!Array.isArray(rec.offers) || rec.offers.length === 0 || rec.offers.length > 4) {
    return { ok: false, error: 'Provide between 1 and 4 offers to compare.' };
  }

  const sanitized: OfferInput[] = [];
  for (let i = 0; i < rec.offers.length; i++) {
    const item = rec.offers[i];
    if (!item || typeof item !== 'object') {
      return { ok: false, error: `Offer at index ${i} is invalid.` };
    }
    const o = item as Record<string, unknown>;
    const currency = typeof o.currency === 'string' ? (o.currency as CurrencyCode) : null;
    if (!currency || !VALID_CURRENCIES.has(currency)) {
      return { ok: false, error: `Offer ${i + 1} has an unsupported currency.` };
    }
    const vestingCadence =
      typeof o.vestingCadence === 'string'
        ? (o.vestingCadence as OfferInput['vestingCadence'])
        : 'quarterly';
    if (!VALID_VESTING_CADENCES.has(vestingCadence)) {
      return { ok: false, error: `Offer ${i + 1} has an invalid vestingCadence.` };
    }

    const nums = {
      baseSalary: Number(o.baseSalary),
      annualBonusPct: Number(o.annualBonusPct ?? 0),
      signOnBonus: Number(o.signOnBonus ?? 0),
      equityGrantTotal: Number(o.equityGrantTotal ?? 0),
      vestingYears: Number(o.vestingYears ?? 4),
      cliffMonths: Number(o.cliffMonths ?? 12),
      annualBenefitsValue: Number(o.annualBenefitsValue ?? 0),
      retirementMatchPct: Number(o.retirementMatchPct ?? 0),
    };

    for (const [field, val] of Object.entries(nums)) {
      if (!Number.isFinite(val) || val < 0) {
        return {
          ok: false,
          error: `Offer ${i + 1} field "${field}" must be a non-negative finite number.`,
        };
      }
    }

    if (nums.vestingYears < 1 || nums.vestingYears > 10) {
      return { ok: false, error: `Offer ${i + 1} vestingYears must be between 1 and 10.` };
    }
    if (nums.cliffMonths > nums.vestingYears * 12) {
      return {
        ok: false,
        error: `Offer ${i + 1} cliffMonths cannot exceed total vesting duration.`,
      };
    }

    sanitized.push({
      id: typeof o.id === 'string' && o.id.trim() ? o.id.trim().slice(0, 60) : `offer-${i + 1}`,
      label:
        typeof o.label === 'string' && o.label.trim()
          ? o.label.trim().slice(0, 120)
          : `Offer ${i + 1}`,
      currency,
      vestingCadence,
      ...nums,
    });
  }

  return { ok: true, offers: sanitized };
}

export function computeQueryMatchSignals(
  queryText: string,
  career: CareerProfile
): { matchedSignals: string[]; qualificationBarrier: string } {
  const tokens = Array.from(
    new Set(
      queryText
        .toLowerCase()
        .split(/[^a-z0-9+#]+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 3)
    )
  );

  const matchedSignals: string[] = [];
  if (tokens.length > 0) {
    for (const skill of career.technicalSkills) {
      const hay = `${skill.name} ${skill.description}`.toLowerCase();
      if (tokens.some((tok) => hay.includes(tok))) {
        matchedSignals.push(skill.name);
      }
    }
    for (const soft of career.softSkills) {
      if (tokens.some((tok) => soft.name.toLowerCase().includes(tok))) {
        matchedSignals.push(soft.name);
      }
    }
  }

  const uniqueSignals = Array.from(new Set(matchedSignals)).slice(0, 4);
  const licenseNote = career.requiredQualifications.licensureOrCerts[0];
  const qualificationBarrier =
    licenseNote && !licenseNote.toLowerCase().startsWith('none')
      ? `${career.educationLevel} · ${licenseNote}`
      : career.educationLevel;

  return {
    matchedSignals: uniqueSignals,
    qualificationBarrier,
  };
}

function clampInt(raw: unknown, min: number, max: number, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function sanitizePersistedWorkspace(
  raw: unknown,
  validCareerIds: Set<string>,
  validDomains: Set<string>,
  defaults: PersistedWorkspaceShape
): { state: PersistedWorkspaceShape; recoveredIssues: string[] } {
  const issues: string[] = [];
  if (!raw || typeof raw !== 'object') {
    issues.push('Stored workspace payload was malformed and restored to defaults.');
    return { state: defaults, recoveredIssues: issues };
  }

  const parsed = raw as Record<string, unknown>;
  const rawProfile =
    parsed.profile && typeof parsed.profile === 'object'
      ? (parsed.profile as Record<string, unknown>)
      : {};
  const rawStyle =
    rawProfile.workStyle && typeof rawProfile.workStyle === 'object'
      ? (rawProfile.workStyle as Record<string, unknown>)
      : {};

  const currency =
    typeof rawProfile.preferredCurrency === 'string' &&
    VALID_CURRENCIES.has(rawProfile.preferredCurrency as CurrencyCode)
      ? (rawProfile.preferredCurrency as CurrencyCode)
      : defaults.profile.preferredCurrency;

  const remotePref =
    rawProfile.remotePreference === 'High' ||
    rawProfile.remotePreference === 'Moderate' ||
    rawProfile.remotePreference === 'Any'
      ? rawProfile.remotePreference
      : defaults.profile.remotePreference;

  const preferredDomains = Array.isArray(rawProfile.preferredDomains)
    ? rawProfile.preferredDomains.filter(
        (d): d is string => typeof d === 'string' && validDomains.has(d)
      )
    : [];

  const profile: UserCareerProfile = {
    displayName:
      typeof rawProfile.displayName === 'string' ? rawProfile.displayName.slice(0, 80) : '',
    currentRole:
      typeof rawProfile.currentRole === 'string' ? rawProfile.currentRole.slice(0, 100) : '',
    yearsExperience: clampInt(rawProfile.yearsExperience, 0, 45, defaults.profile.yearsExperience),
    preferredCurrency: currency,
    preferredDomains: Array.from(new Set(preferredDomains)),
    workStyle: {
      analytical: clampInt(rawStyle.analytical, 1, 5, defaults.profile.workStyle.analytical),
      interpersonal: clampInt(
        rawStyle.interpersonal,
        1,
        5,
        defaults.profile.workStyle.interpersonal
      ),
      autonomy: clampInt(rawStyle.autonomy, 1, 5, defaults.profile.workStyle.autonomy),
      structure: clampInt(rawStyle.structure, 1, 5, defaults.profile.workStyle.structure),
      handsOnBuilding: clampInt(
        rawStyle.handsOnBuilding,
        1,
        5,
        defaults.profile.workStyle.handsOnBuilding
      ),
    },
    remotePreference: remotePref,
    notes: typeof rawProfile.notes === 'string' ? rawProfile.notes.slice(0, 1500) : '',
  };

  const filterCareerList = (arr: unknown, label: string): string[] => {
    if (!Array.isArray(arr)) return [];
    const filtered: string[] = [];
    let dropped = 0;
    for (const item of arr) {
      if (typeof item === 'string' && validCareerIds.has(item)) {
        if (!filtered.includes(item)) filtered.push(item);
      } else {
        dropped++;
      }
    }
    if (dropped > 0) {
      issues.push(`Removed ${dropped} unrecognized career reference(s) from ${label}.`);
    }
    return filtered;
  };

  const exploredCareerIds = filterCareerList(parsed.exploredCareerIds, 'explored history').slice(
    0,
    24
  );
  const bookmarkedCareerIds = filterCareerList(parsed.bookmarkedCareerIds, 'bookmarks');
  const acquiredSkillIds = Array.isArray(parsed.acquiredSkillIds)
    ? Array.from(
        new Set(
          parsed.acquiredSkillIds.filter(
            (s): s is string => typeof s === 'string' && s.trim().length > 0 && s.length <= 80
          )
        )
      )
    : [];

  const parsedCompare = filterCareerList(parsed.compareCareerIds, 'comparison list').slice(0, 4);
  const compareCareerIds =
    parsedCompare.length > 0 ? parsedCompare : defaults.compareCareerIds;

  const savedComparisons: SavedComparison[] = Array.isArray(parsed.savedComparisons)
    ? parsed.savedComparisons
        .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
        .map((c, idx) => ({
          id: typeof c.id === 'string' && c.id ? c.id.slice(0, 60) : `cmp-restored-${idx}`,
          createdAt:
            typeof c.createdAt === 'string' && c.createdAt
              ? c.createdAt
              : new Date().toISOString(),
          title:
            typeof c.title === 'string' && c.title.trim()
              ? c.title.trim().slice(0, 120)
              : 'Saved Comparison',
          careerIds: Array.isArray(c.careerIds)
            ? c.careerIds.filter((id): id is string => typeof id === 'string' && validCareerIds.has(id))
            : [],
        }))
        .filter((c) => c.careerIds.length > 0)
    : [];

  const roadmapMilestones: RoadmapMilestone[] = Array.isArray(parsed.roadmapMilestones)
    ? parsed.roadmapMilestones
        .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
        .map((m, idx) => ({
          id: typeof m.id === 'string' && m.id ? m.id.slice(0, 80) : `rm-restored-${idx}`,
          careerId:
            typeof m.careerId === 'string' && validCareerIds.has(m.careerId)
              ? m.careerId
              : defaults.compareCareerIds[0],
          phase: typeof m.phase === 'string' ? m.phase.slice(0, 80) : 'Milestone',
          title: typeof m.title === 'string' ? m.title.slice(0, 140) : '',
          outcome: typeof m.outcome === 'string' ? m.outcome.slice(0, 300) : '',
          timeframe: typeof m.timeframe === 'string' ? m.timeframe.slice(0, 60) : 'Flexible',
          completed: Boolean(m.completed),
        }))
        .filter((m) => m.title.trim().length > 0)
    : [];

  const offersCheck = validateOffersInput({ offers: parsed.offers });
  const offers = offersCheck.ok ? offersCheck.offers : defaults.offers;
  if (!offersCheck.ok && Array.isArray(parsed.offers) && parsed.offers.length > 0) {
    issues.push('Invalid compensation offer entries were restored to defaults.');
  }

  return {
    state: {
      profile,
      exploredCareerIds,
      bookmarkedCareerIds,
      acquiredSkillIds,
      compareCareerIds,
      savedComparisons,
      roadmapMilestones,
      offers,
    },
    recoveredIssues: issues,
  };
}
