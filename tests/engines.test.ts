import test from 'node:test';
import assert from 'node:assert/strict';
import { CAREERS } from '../src/data/careers.ts';
import {
  analyzeSkillGap,
  calculateOfferFiveYear,
  compareOffers,
  estimateSalary,
  matchCareersToProfile,
} from '../src/lib/engines.ts';
import type { OfferInput, UserCareerProfile } from '../src/types/career.ts';

test('estimateSalary produces deterministic breakdown and warns on India city tiers', () => {
  const result = estimateSalary(
    {
      careerId: 'backend-systems-engineer',
      experienceYears: 4,
      currency: 'INR',
      locationTier: 'major_hub',
      companyStage: 'mid_market',
      education: 'masters',
    },
    CAREERS
  );

  assert.equal(result.estimatedMedian, 2300000);
  assert.equal(result.evidenceTier, 'unverified_reference');
  assert.ok(result.warnings.some((w) => w.includes('India uses a single national reference table')));
  assert.ok(result.educationNote.includes('not multiplied into salary'));
});

test('estimateSalary warns and clamps negative experience values', () => {
  const result = estimateSalary(
    {
      careerId: 'product-designer',
      experienceYears: -2,
      currency: 'USD',
      locationTier: 'remote_national',
      companyStage: 'mid_market',
      education: 'bachelors',
    },
    CAREERS
  );

  assert.ok(result.warnings.some((w) => w.includes('cannot be negative')));
  assert.ok(result.estimatedMedian > 0);
});

test('calculateOfferFiveYear separates guaranteed vs variable pay and vests 4-year cliff equity accurately', () => {
  const offer: OfferInput = {
    id: 'test-offer',
    label: 'Test Offer',
    currency: 'USD',
    baseSalary: 100000,
    annualBonusPct: 10,
    signOnBonus: 20000,
    equityGrantTotal: 80000,
    vestingYears: 4,
    cliffMonths: 12,
    vestingCadence: 'quarterly',
    annualBenefitsValue: 10000,
    retirementMatchPct: 5,
  };

  const analysis = calculateOfferFiveYear(offer);
  // Year 1: 100k base + 20k sign-on + 15k benefits/match + 10k bonus + 20k equity = 165k
  assert.equal(analysis.yearlyBreakdown[0].guaranteedCash, 135000);
  assert.equal(analysis.yearlyBreakdown[0].vestedEquity, 20000);
  assert.equal(analysis.yearOneTotal, 165000);

  // Total equity vested over 5 years must equal full 80,000 grant (Year 5 has 0 new vesting)
  const totalEquityVested = analysis.yearlyBreakdown.reduce((sum, y) => sum + y.vestedEquity, 0);
  assert.equal(totalEquityVested, 80000);
  assert.equal(analysis.yearlyBreakdown[4].vestedEquity, 0);
});

test('compareOffers flags mixed currencies cleanly', () => {
  const offers: OfferInput[] = [
    {
      id: 'a',
      label: 'US Offer',
      currency: 'USD',
      baseSalary: 130000,
      annualBonusPct: 10,
      signOnBonus: 0,
      equityGrantTotal: 40000,
      vestingYears: 4,
      cliffMonths: 12,
      vestingCadence: 'monthly',
      annualBenefitsValue: 12000,
      retirementMatchPct: 4,
    },
    {
      id: 'b',
      label: 'India Offer',
      currency: 'INR',
      baseSalary: 2800000,
      annualBonusPct: 10,
      signOnBonus: 200000,
      equityGrantTotal: 1000000,
      vestingYears: 4,
      cliffMonths: 12,
      vestingCadence: 'annual',
      annualBenefitsValue: 150000,
      retirementMatchPct: 5,
    },
  ];

  const comparison = compareOffers(offers);
  assert.equal(comparison.sameCurrency, false);
  assert.ok(comparison.notes[0].includes('mixed currencies'));
});

test('analyzeSkillGap identifies missing vs acquired competencies accurately', () => {
  const career = CAREERS[0];
  const firstTwoIds = career.technicalSkills.slice(0, 2).map((s) => s.id);
  const gap = analyzeSkillGap(career, firstTwoIds);

  assert.equal(gap.acquiredTechnical.length, 2);
  assert.equal(gap.missingTechnical.length, career.technicalSkills.length - 2);
  assert.ok(gap.priorityActions.length > 0);
});

test('matchCareersToProfile surfaces explicit trade-offs when remote preference conflicts', () => {
  const profile: UserCareerProfile = {
    displayName: 'Test User',
    currentRole: 'Analyst',
    yearsExperience: 3,
    preferredCurrency: 'USD',
    preferredDomains: [],
    workStyle: {
      analytical: 5,
      interpersonal: 3,
      autonomy: 4,
      structure: 3,
      handsOnBuilding: 4,
    },
    remotePreference: 'High',
    notes: '',
  };

  const recs = matchCareersToProfile(CAREERS, profile);
  const energyRec = recs.find((r) => r.career.id === 'renewable-energy-engineer');
  assert.ok(energyRec);
  assert.ok(
    energyRec.tradeOffNotes.some((n) => n.includes('Low remote feasibility conflicts'))
  );
});

test('CAREERS database has 16 complete profiles with USD/INR/EUR/GBP salary bands and metadata', () => {
  assert.equal(CAREERS.length, 16);
  const ids = new Set<string>();
  const requiredCurrencies = ['USD', 'INR', 'EUR', 'GBP'] as const;

  for (const career of CAREERS) {
    assert.ok(!ids.has(career.id), `Duplicate career ID: ${career.id}`);
    ids.add(career.id);
    assert.ok(career.summary.length > 30);
    assert.ok(career.technicalSkills.length >= 3);
    assert.ok(career.softSkills.length >= 2);
    assert.ok(career.requiredQualifications.formalPathways.length >= 1);

    for (const curr of requiredCurrencies) {
      const band = career.salaryBands.find((b) => b.currency === curr);
      assert.ok(band, `${career.id} missing ${curr} salary band`);
      assert.ok(band.entry[1] <= band.mid[1] && band.mid[1] <= band.senior[1]);
      assert.equal(band.sourceTier, 'unverified_reference');
      assert.ok(band.dataSource && band.dataSource.length > 0);
      assert.ok(band.collectionDate && band.collectionDate.length > 0);
    }
  }
});

test('estimateSalary exposes region, experience, evidence quality, data source, and non-ML limitations', () => {
  const result = estimateSalary(
    {
      careerId: 'devops-sre-engineer',
      experienceYears: 6,
      currency: 'EUR',
      locationTier: 'major_hub',
      companyStage: 'large_enterprise',
      education: 'bachelors',
    },
    CAREERS
  );

  assert.equal(result.currency, 'EUR');
  assert.ok(result.regionLabel.includes('Eurozone'));
  assert.ok(result.experienceLabel.includes('Mid-Level Band'));
  assert.ok(result.evidenceQualityLabel.includes('Tier 5'));
  assert.ok(result.dataSource.length > 0);
  assert.ok(result.collectionDate.length > 0);
  assert.ok(result.limitations.some((l) => l.includes('machine learning, Random Forest')));
});
