import type {
  CareerProfile,
  CareerRecommendation,
  CurrencyCode,
  OfferAnalysisResult,
  OfferInput,
  SalaryEstimateInput,
  SalaryEstimateResult,
  SalaryFactor,
  SkillGapResult,
  UserCareerProfile,
  YearlyCompBreakdown,
} from '../types/career.ts';

const CURRENCY_LOCALES: Record<CurrencyCode, { locale: string; symbol: string }> = {
  USD: { locale: 'en-US', symbol: '$' },
  INR: { locale: 'en-IN', symbol: '₹' },
  EUR: { locale: 'de-DE', symbol: '€' },
  GBP: { locale: 'en-GB', symbol: '£' },
};

const VALID_CURRENCIES = new Set<CurrencyCode>(['USD', 'INR', 'EUR', 'GBP']);

export function normalizeCurrency(raw: unknown, fallback: CurrencyCode = 'USD'): CurrencyCode {
  return typeof raw === 'string' && VALID_CURRENCIES.has(raw as CurrencyCode)
    ? (raw as CurrencyCode)
    : fallback;
}

// Base mid-level (3-5 yr) national reference medians per currency.
// Explicitly marked as unverified reference baselines carried for transparent heuristic calculation.
export const REFERENCE_MEDIANS: Record<string, Record<CurrencyCode, number>> = {
  'backend-systems-engineer': { USD: 148000, INR: 2300000, EUR: 86000, GBP: 82000 },
  'machine-learning-engineer': { USD: 172000, INR: 2800000, EUR: 96000, GBP: 92000 },
  'product-designer': { USD: 132000, INR: 1950000, EUR: 76000, GBP: 72000 },
  'quantitative-financial-analyst': { USD: 124000, INR: 1850000, EUR: 82000, GBP: 78000 },
  'clinical-informatics-specialist': { USD: 121000, INR: 1550000, EUR: 72000, GBP: 68000 },
  'renewable-energy-engineer': { USD: 112000, INR: 1450000, EUR: 74000, GBP: 66000 },
  'supply-chain-operations-manager': { USD: 108000, INR: 1750000, EUR: 75000, GBP: 69000 },
  'cybersecurity-architect': { USD: 146000, INR: 2200000, EUR: 88000, GBP: 84000 },
  'data-analytics-engineer': { USD: 122000, INR: 1800000, EUR: 75000, GBP: 70000 },
  'technical-policy-counsel': { USD: 128000, INR: 1850000, EUR: 84000, GBP: 78000 },
  'devops-sre-engineer': { USD: 145000, INR: 2250000, EUR: 85000, GBP: 80000 },
  'technical-product-manager': { USD: 152000, INR: 2500000, EUR: 90000, GBP: 86000 },
  'biomedical-research-scientist': { USD: 104000, INR: 1350000, EUR: 68000, GBP: 62000 },
  'civil-structural-engineer': { USD: 98000, INR: 1250000, EUR: 66000, GBP: 60000 },
  'certified-public-accountant-auditor': { USD: 96000, INR: 1450000, EUR: 68000, GBP: 64000 },
  'technical-curriculum-educator': { USD: 114000, INR: 1650000, EUR: 70000, GBP: 65000 },
};

const CURRENCY_REGION_LABELS: Record<CurrencyCode, string> = {
  USD: 'United States',
  INR: 'India',
  EUR: 'Eurozone Reference',
  GBP: 'United Kingdom',
};

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const safeCurrency = normalizeCurrency(currency);
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  const { locale } = CURRENCY_LOCALES[safeCurrency];
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: safeCurrency,
    maximumFractionDigits: 0,
  }).format(safeAmount);
}

export function estimateSalary(
  input: SalaryEstimateInput,
  careers: CareerProfile[]
): SalaryEstimateResult {
  const warnings: string[] = [];
  const matchedCareer = careers.find((c) => c.id === input.careerId);
  const career = matchedCareer ?? careers[0];
  if (!matchedCareer) {
    warnings.push(
      `Requested career "${String(input.careerId ?? '')}" was not found; defaulted to ${career.title}.`
    );
  }

  const currency = normalizeCurrency(input.currency, 'USD');
  if (input.currency !== currency) {
    warnings.push('Unsupported currency supplied; defaulted to USD.');
  }

  const baseMedian =
    REFERENCE_MEDIANS[career.id]?.[currency] ??
    REFERENCE_MEDIANS['backend-systems-engineer'][currency];

  const exp = Number.isFinite(Number(input.experienceYears))
    ? Number(input.experienceYears)
    : 0;

  if (!Number.isFinite(Number(input.experienceYears))) {
    warnings.push('Invalid experience input; defaulted to 0 years.');
  } else if (exp < 0) {
    warnings.push('Experience years cannot be negative; clamped to 0 for calculation.');
  } else if (exp > 40) {
    warnings.push(
      'Experience above 40 years sits outside standard reference curves; treat the estimate cautiously.'
    );
  }

  const validLocationTiers = new Set<SalaryEstimateInput['locationTier']>([
    'major_hub',
    'regional_city',
    'remote_national',
  ]);
  const locationTier: SalaryEstimateInput['locationTier'] = validLocationTiers.has(
    input.locationTier
  )
    ? input.locationTier
    : 'remote_national';
  if (input.locationTier !== locationTier) {
    warnings.push('Unknown location tier supplied; defaulted to national/remote baseline.');
  }

  const validStages = new Set<SalaryEstimateInput['companyStage']>([
    'early_startup',
    'mid_market',
    'large_enterprise',
    'public_sector',
  ]);
  const companyStage: SalaryEstimateInput['companyStage'] = validStages.has(input.companyStage)
    ? input.companyStage
    : 'mid_market';
  if (input.companyStage !== companyStage) {
    warnings.push('Unknown employer scale supplied; defaulted to mid-market baseline.');
  }

  if (currency === 'INR' && locationTier !== 'remote_national') {
    warnings.push(
      'India uses a single national reference table here; city-level adjustments (Bengaluru, Delhi NCR, Mumbai) are not modeled separately.'
    );
  }

  const clampedExp = Math.max(0, Math.min(45, exp));

  // Deterministic diminishing-returns experience multiplier anchored at 4 years = 1.00x
  let expMultiplier = 1.0;
  if (clampedExp < 4) {
    expMultiplier = 0.68 + (clampedExp / 4) * 0.32;
  } else if (clampedExp <= 12) {
    expMultiplier = 1.0 + ((clampedExp - 4) / 8) * 0.38;
  } else {
    expMultiplier = 1.38 + Math.min(clampedExp - 12, 15) * 0.012;
  }
  expMultiplier = Number(expMultiplier.toFixed(3));

  const locationMap: Record<SalaryEstimateInput['locationTier'], { mult: number; label: string }> = {
    major_hub: { mult: currency === 'INR' ? 1.0 : 1.15, label: 'Major metro / high-cost hub' },
    regional_city: { mult: currency === 'INR' ? 1.0 : 0.94, label: 'Regional city market' },
    remote_national: { mult: 1.0, label: 'National / remote baseline' },
  };

  const stageMap: Record<SalaryEstimateInput['companyStage'], { mult: number; label: string }> = {
    early_startup: { mult: 0.88, label: 'Early-stage startup (lower cash, higher equity variance)' },
    mid_market: { mult: 1.0, label: 'Mid-market / established private firm' },
    large_enterprise: { mult: 1.14, label: 'Large public enterprise / Tier-1 institution' },
    public_sector: { mult: 0.84, label: 'Public sector / nonprofit / academic' },
  };

  const loc = locationMap[locationTier];
  const stage = stageMap[companyStage];

  const factors: SalaryFactor[] = [
    {
      label: `Experience curve (${clampedExp} yrs vs. 4-yr midpoint)`,
      multiplier: expMultiplier,
      explanation:
        clampedExp < 4
          ? 'Early-career ramp from entry baseline toward independent mid-level output.'
          : 'Diminishing-returns seniority curve reflecting broader architectural or portfolio scope.',
    },
    {
      label: `Geography (${loc.label})`,
      multiplier: loc.mult,
      explanation:
        currency === 'INR'
          ? 'Held at 1.00x because the reference table does not fabricate city-level multipliers for India.'
          : 'Reflects illustrative regional cost-of-labor adjustments applied to the national baseline.',
    },
    {
      label: `Employer scale (${stage.label})`,
      multiplier: stage.mult,
      explanation: 'Adjusts base cash capacity across institutional budgets.',
    },
  ];

  const combinedMult = factors.reduce((acc, f) => acc * f.multiplier, 1);
  const estimatedMedian = Math.round(baseMedian * combinedMult);
  // Transparent ±16% heuristic dispersion band (explicitly labeled as heuristic, not a statistical confidence interval)
  const heuristicLow = Math.round(estimatedMedian * 0.84);
  const heuristicHigh = Math.round(estimatedMedian * 1.16);

  const experienceLabel =
    clampedExp < 2
      ? `${clampedExp} yrs (Entry / Early Career)`
      : clampedExp <= 6
        ? `${clampedExp} yrs (Mid-Level Band)`
        : `${clampedExp} yrs (Senior / Principal Band)`;

  const matchingBand = career.salaryBands.find((b) => b.currency === currency);
  const regionLabel =
    currency === 'INR'
      ? 'India (National Reference — non-localized)'
      : `${CURRENCY_REGION_LABELS[currency]} (${loc.label})`;

  return {
    careerTitle: career.title,
    currency,
    regionLabel,
    experienceLabel,
    baseReferenceMedian: baseMedian,
    estimatedMedian,
    heuristicLow,
    heuristicHigh,
    factors,
    warnings,
    educationNote:
      'Education level is recorded for career qualification alignment, not multiplied into salary. Our methodology avoids applying unverified degree premiums without empirical role-level evidence.',
    evidenceTier: 'unverified_reference',
    evidenceQualityLabel:
      'Illustrative Heuristic Estimate (Tier 5 Baseline × Deterministic Multipliers — Not Verified Market Statistics)',
    dataSource:
      matchingBand?.dataSource ??
      'CareerPilot Tier 5 Compiled Reference Table (oriented against public BLS/O*NET role taxonomy)',
    collectionDate: matchingBand?.collectionDate ?? '2025 Reference Vintage (Static Baseline)',
    limitations: [
      'Deterministic arithmetic calculation (reference median × documented multipliers); does NOT use machine learning, Random Forest, or live employer payroll feeds.',
      'Range (±16%) is an illustrative heuristic dispersion band, NOT a statistical confidence interval, sample size, or model accuracy score.',
      'Does not model income tax, purchasing-power parity, localized Indian city tiers, or illiquid equity risk.',
    ],
  };
}

function getVestingFractionForYear(
  yearIndex: number,
  vestingYears: number,
  cliffMonths: number,
  cadence: OfferInput['vestingCadence']
): number {
  if (vestingYears <= 0) return 0;
  const totalMonths = Math.round(vestingYears * 12);
  const yearStartMonth = (yearIndex - 1) * 12 + 1;
  const yearEndMonth = yearIndex * 12;

  if (yearStartMonth > totalMonths) return 0;

  let vestedMonthsInYear = 0;

  for (let m = yearStartMonth; m <= Math.min(yearEndMonth, totalMonths); m++) {
    if (m < cliffMonths) continue;

    if (m === cliffMonths && cliffMonths > 0) {
      // Cliff releases all accrued months up to cliffMonth at once
      if (cadence === 'annual') {
        if (m % 12 === 0 || m === totalMonths) {
          vestedMonthsInYear += cliffMonths;
        }
      } else {
        vestedMonthsInYear += cliffMonths;
      }
      continue;
    }

    if (cadence === 'monthly') {
      vestedMonthsInYear += 1;
    } else if (cadence === 'quarterly') {
      if ((m - cliffMonths) % 3 === 0 || m === totalMonths) {
        const prevQuarterMark = Math.max(cliffMonths, m - 3);
        vestedMonthsInYear += m - prevQuarterMark;
      }
    } else if (cadence === 'annual') {
      if (m % 12 === 0 || m === totalMonths) {
        const prevYearMark = Math.max(cliffMonths, m - 12);
        vestedMonthsInYear += m - prevYearMark;
      }
    }
  }

  return Math.min(1, vestedMonthsInYear / totalMonths);
}

function safeNonNegative(raw: unknown, fallback = 0): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return num;
}

export function calculateOfferFiveYear(offer: OfferInput): OfferAnalysisResult {
  const currency = normalizeCurrency(offer?.currency, 'USD');
  const vestingCadence: OfferInput['vestingCadence'] =
    offer?.vestingCadence === 'monthly' ||
    offer?.vestingCadence === 'quarterly' ||
    offer?.vestingCadence === 'annual'
      ? offer.vestingCadence
      : 'quarterly';

  const base = safeNonNegative(offer?.baseSalary, 0);
  const bonusPctRaw = safeNonNegative(offer?.annualBonusPct, 0);
  const bonusPct = Math.min(bonusPctRaw, 500) / 100;
  const signOn = safeNonNegative(offer?.signOnBonus, 0);
  const equityTotal = safeNonNegative(offer?.equityGrantTotal, 0);
  const vestingYears = Math.max(1, Math.min(6, Math.round(safeNonNegative(offer?.vestingYears, 4) || 4)));
  const cliffMonths = Math.max(0, Math.min(24, Math.round(safeNonNegative(offer?.cliffMonths, 0))));
  const benefits = safeNonNegative(offer?.annualBenefitsValue, 0);
  const retirementMatchPct = Math.min(safeNonNegative(offer?.retirementMatchPct, 0), 100);
  const retirementMatch = base * (retirementMatchPct / 100);

  const yearlyBreakdown: YearlyCompBreakdown[] = [];
  let cumulativeEquityShare = 0;

  for (let year = 1; year <= 5; year++) {
    const rawShare = getVestingFractionForYear(year, vestingYears, cliffMonths, vestingCadence);
    const boundedShare = Math.min(rawShare, Math.max(0, 1 - cumulativeEquityShare));
    cumulativeEquityShare += boundedShare;

    const vestedEquity = Math.round(equityTotal * boundedShare);
    const expectedBonus = Math.round(base * bonusPct);
    const signOnThisYear = year === 1 ? Math.round(signOn) : 0;
    const benefitsAndRetirement = Math.round(benefits + retirementMatch);

    // Guaranteed cash = Base + Year-1 Sign-on (if unconditional) + Employer Benefits/Retirement Match
    const guaranteedCash = Math.round(base + signOnThisYear + benefitsAndRetirement);
    const variablePay = Math.round(expectedBonus + vestedEquity);
    const totalCompensation = guaranteedCash + variablePay;

    yearlyBreakdown.push({
      year,
      baseSalary: Math.round(base),
      expectedBonus,
      signOnBonus: signOnThisYear,
      vestedEquity,
      benefitsAndRetirement,
      guaranteedCash,
      variablePay,
      totalCompensation,
    });
  }

  const fiveYearTotal = yearlyBreakdown.reduce((sum, y) => sum + y.totalCompensation, 0);
  const guaranteedFiveYearTotal = yearlyBreakdown.reduce((sum, y) => sum + y.guaranteedCash, 0);
  const variableFiveYearTotal = yearlyBreakdown.reduce((sum, y) => sum + y.variablePay, 0);
  const guaranteedSharePct =
    fiveYearTotal > 0 ? Math.round((guaranteedFiveYearTotal / fiveYearTotal) * 100) : 0;

  return {
    offerId: typeof offer?.id === 'string' && offer.id ? offer.id : 'offer-item',
    label: typeof offer?.label === 'string' && offer.label.trim() ? offer.label.trim() : 'Untitled Offer',
    currency,
    yearOneTotal: yearlyBreakdown[0]?.totalCompensation ?? 0,
    fiveYearTotal,
    averageAnnualTotal: Math.round(fiveYearTotal / 5),
    guaranteedFiveYearTotal,
    variableFiveYearTotal,
    guaranteedSharePct,
    yearlyBreakdown,
    assumptions: [
      `Base salary held flat across 5 years (no assumed annual merit raises).`,
      `Equity (${formatCurrency(equityTotal, currency)}) modeled at grant nominal value over ${vestingYears}y with ${cliffMonths}m cliff and ${vestingCadence} vesting.`,
      `Annual bonus (${bonusPctRaw}%) and equity are categorized as Variable / At-Risk pay; base, sign-on, benefits, and retirement match are categorized as Guaranteed.`,
    ],
  };
}

export function compareOffers(offers: OfferInput[]): {
  sameCurrency: boolean;
  currency: CurrencyCode;
  analyses: OfferAnalysisResult[];
  notes: string[];
} {
  const analyses = offers.map(calculateOfferFiveYear);
  const currencies = new Set(offers.map((o) => o.currency));
  const sameCurrency = currencies.size <= 1;
  const primaryCurrency = offers[0]?.currency ?? 'USD';
  const notes: string[] = [];

  if (!sameCurrency) {
    notes.push(
      'Offers use mixed currencies. CareerPilot does not perform unverified live FX conversions; normalize offers into a shared currency before ranking totals.'
    );
  } else if (analyses.length >= 2) {
    const highestTotal = [...analyses].sort((a, b) => b.fiveYearTotal - a.fiveYearTotal)[0];
    const highestGuaranteed = [...analyses].sort(
      (a, b) => b.guaranteedFiveYearTotal - a.guaranteedFiveYearTotal
    )[0];

    if (highestTotal.offerId !== highestGuaranteed.offerId) {
      notes.push(
        `${highestTotal.label} projects the highest 5-year total, while ${highestGuaranteed.label} delivers more guaranteed cash (${highestGuaranteed.guaranteedSharePct}% guaranteed). Evaluate your risk tolerance before choosing.`
      );
    } else {
      notes.push(
        `${highestTotal.label} leads on both projected 5-year total and guaranteed compensation.`
      );
    }
  }

  return {
    sameCurrency,
    currency: primaryCurrency,
    analyses,
    notes,
  };
}

export function analyzeSkillGap(
  career: CareerProfile,
  acquiredSkillIds: string[]
): SkillGapResult {
  const acquiredSet = new Set(acquiredSkillIds);
  const acquiredTechnical = career.technicalSkills.filter((s) => acquiredSet.has(s.id));
  const missingTechnical = career.technicalSkills.filter((s) => !acquiredSet.has(s.id));
  const acquiredSoft = career.softSkills.filter((s) => acquiredSet.has(s.id));
  const missingSoft = career.softSkills.filter((s) => !acquiredSet.has(s.id));

  const missingCoreCount = missingTechnical.filter((s) => s.priority === 'Core').length;
  const totalCount = career.technicalSkills.length + career.softSkills.length;
  const acquiredCount = acquiredTechnical.length + acquiredSoft.length;

  let estimatedTransitionRange = '1–3 months of targeted portfolio alignment';
  if (missingCoreCount >= 3) {
    estimatedTransitionRange = '9–15 months of structured project & foundational study';
  } else if (missingCoreCount >= 1 || missingTechnical.length >= 2) {
    estimatedTransitionRange = '4–8 months of applied skill building and validation';
  }

  const readinessSummary =
    acquiredCount === totalCount
      ? `You have marked all ${totalCount} documented competencies for ${career.title}. Focus on role-specific evidence and interview preparation.`
      : `${acquiredCount} of ${totalCount} documented competencies marked acquired (${missingCoreCount} core technical ${
          missingCoreCount === 1 ? 'gap' : 'gaps'
        } remaining).`;

  const priorityActions = [
    ...missingTechnical
      .slice(0, 3)
      .map((s) => `Build verifiable evidence in ${s.name} (${s.priority}): ${s.description}`),
    ...missingSoft.slice(0, 2).map((s) => `Practice ${s.name}: ${s.context}`),
  ];

  if (priorityActions.length === 0) {
    priorityActions.push(
      `Compile 2–3 concrete work samples demonstrating your ${career.title} judgment under real constraints.`
    );
  }

  return {
    careerId: career.id,
    careerTitle: career.title,
    acquiredTechnical,
    missingTechnical,
    acquiredSoft,
    missingSoft,
    readinessSummary,
    estimatedTransitionRange,
    priorityActions,
  };
}

export function matchCareersToProfile(
  careers: CareerProfile[],
  profile: UserCareerProfile
): CareerRecommendation[] {
  return careers
    .map((career) => {
      const alignedDimensions: string[] = [];
      const tradeOffNotes: string[] = [];

      const dims: Array<{ key: keyof UserCareerProfile['workStyle']; label: string }> = [
        { key: 'analytical', label: 'Analytical depth' },
        { key: 'interpersonal', label: 'Stakeholder collaboration' },
        { key: 'autonomy', label: 'Self-directed autonomy' },
        { key: 'structure', label: 'Structured governance' },
        { key: 'handsOnBuilding', label: 'Hands-on building' },
      ];

      let distanceSum = 0;
      for (const d of dims) {
        const userVal = profile.workStyle[d.key];
        const roleVal = career.suitabilityDimensions[d.key];
        const diff = Math.abs(userVal - roleVal);
        distanceSum += diff;
        if (diff <= 1) {
          alignedDimensions.push(d.label);
        } else if (diff >= 2) {
          tradeOffNotes.push(
            `${d.label}: role demands ${roleVal}/5 vs. your preference ${userVal}/5`
          );
        }
      }

      if (
        profile.remotePreference === 'High' &&
        career.workConditions.remoteFeasibility === 'Low'
      ) {
        tradeOffNotes.push('Low remote feasibility conflicts with your remote preference');
      }

      const domainMatched =
        profile.preferredDomains.length === 0 ||
        profile.preferredDomains.includes(career.domain);

      return {
        career,
        alignedDimensions,
        tradeOffNotes,
        domainMatched,
        _sortPenalty: distanceSum - (domainMatched ? 2 : 0),
      };
    })
    .sort((a, b) => a._sortPenalty - b._sortPenalty)
    .map(({ _sortPenalty: _, ...rest }) => rest);
}
