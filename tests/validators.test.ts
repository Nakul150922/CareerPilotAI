import test from 'node:test';
import assert from 'node:assert/strict';
import { CAREERS, CAREER_DOMAINS } from '../src/data/careers.ts';
import {
  computeQueryMatchSignals,
  hasValidAudioMagicBytes,
  hasValidDocumentMagicBytes,
  hasValidImageMagicBytes,
  parseJsonSafe,
  sanitizeFileName,
  sanitizePersistedWorkspace,
  validateAdvisorPayload,
  validateDocumentAnalysisPayload,
  validateOffersInput,
  validateSalaryEstimateInput,
  type PersistedWorkspaceShape,
} from '../src/lib/validators.ts';

test('hasValidDocumentMagicBytes accepts genuine PDF/ZIP signatures and rejects spoofed payloads', () => {
  const pdfHeader = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
  const zipHeader = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x00, 0x00]);
  const fakeText = new TextEncoder().encode('<html>not a pdf</html>');

  assert.equal(hasValidDocumentMagicBytes('application/pdf', pdfHeader), true);
  assert.equal(hasValidDocumentMagicBytes('application/pdf', fakeText), false);
  assert.equal(
    hasValidDocumentMagicBytes(
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      zipHeader
    ),
    true
  );
  assert.equal(
    hasValidDocumentMagicBytes(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      fakeText
    ),
    false
  );
});

test('hasValidImageMagicBytes and hasValidAudioMagicBytes validate binary media headers', () => {
  const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const jpegHeader = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
  const oggHeader = new Uint8Array([0x4f, 0x67, 0x67, 0x53, 0x00, 0x02]);
  const badBytes = new Uint8Array([0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07]);

  assert.equal(hasValidImageMagicBytes('image/png', pngHeader), true);
  assert.equal(hasValidImageMagicBytes('image/jpeg', jpegHeader), true);
  assert.equal(hasValidImageMagicBytes('image/png', badBytes), false);
  assert.equal(hasValidAudioMagicBytes('audio/ogg', oggHeader), true);
  assert.equal(hasValidAudioMagicBytes('audio/ogg', badBytes), false);
});

test('sanitizeFileName strips path traversal and control characters', () => {
  assert.equal(sanitizeFileName('../../etc/passwd\x00.pdf'), 'passwd.pdf');
  assert.equal(sanitizeFileName(''), 'uploaded-document');
});

test('validateAdvisorPayload validates structured fields and rejects incomplete responses', () => {
  const valid = validateAdvisorPayload({
    summary: 'Structured comparison of two tracks.',
    recommendedPaths: ['Data Analytics Engineer'],
    skillGapsAndRoadmap: ['Learn dbt testing'],
    interviewPrep: ['Walk through a schema migration'],
    negotiationSuggestions: ['Request sign-on to bridge unvested equity'],
    keyTradeOffs: ['Higher base vs lower liquidity'],
    practicalSteps: ['Confirm team reporting line'],
    questionsToResolve: ['What is the on-call rotation?'],
    uncertaintyDisclosures: ['Target company stage was not specified.'],
    evidenceCaveat: 'Qualitative advisory framing; verify pay ranges independently.',
  });
  assert.ok(valid);
  assert.equal(valid.recommendedPaths[0], 'Data Analytics Engineer');

  const invalid = validateAdvisorPayload({ summary: 'Only summary' });
  assert.equal(invalid, null);
});

test('validateDocumentAnalysisPayload rejects extractionSucceeded: false and empty summaries', () => {
  const failed = validateDocumentAnalysisPayload({
    extractionSucceeded: false,
    extractionNote: 'PDF is password-protected and cannot be read.',
    documentTitle: 'Encrypted',
    documentType: 'PDF',
    executiveSummary: '',
  });
  assert.equal(failed.ok, false);
  if (!failed.ok) {
    assert.ok(failed.error.includes('password-protected'));
  }

  const ok = validateDocumentAnalysisPayload(
    parseJsonSafe(
      '```json\n{"extractionSucceeded":true,"documentCategory":"Employment Offer","documentTitle":"Senior Offer","documentType":"Offer Letter","extractionNote":"All pages parsed","executiveSummary":"Summary text.","keyPoints":["Base $150k"],"structuredData":[],"risksAndCaveats":[],"recommendedNextActions":["Verify cliff"],"missingOrUnverifiedDetails":["401k match cap"]}\n```'
    )
  );
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.data.documentCategory, 'Employment Offer');
    assert.equal(ok.data.missingOrUnverifiedDetails[0], '401k match cap');
  }
});

test('validateSalaryEstimateInput and validateOffersInput reject invalid inputs', () => {
  const validIds = new Set(CAREERS.map((c) => c.id));
  const badSalary = validateSalaryEstimateInput(
    {
      careerId: 'non-existent',
      experienceYears: 4,
      currency: 'USD',
      locationTier: 'major_hub',
      companyStage: 'mid_market',
      education: 'bachelors',
    },
    validIds
  );
  assert.equal(badSalary.ok, false);

  const badOffers = validateOffersInput({
    offers: [
      {
        label: 'Broken Offer',
        currency: 'USD',
        baseSalary: -5000,
        vestingYears: 4,
        cliffMonths: 12,
        vestingCadence: 'quarterly',
      },
    ],
  });
  assert.equal(badOffers.ok, false);
});

test('computeQueryMatchSignals extracts matching skill terms and qualification barrier', () => {
  const career = CAREERS.find((c) => c.id === 'civil-structural-engineer')!;
  const info = computeQueryMatchSignals('structural seismic load modeling and building codes', career);
  assert.ok(info.matchedSignals.length > 0);
  assert.ok(info.qualificationBarrier.includes('PE'));
});

test('sanitizePersistedWorkspace recovers partial data, clamps ranges, and drops unknown career IDs', () => {
  const validIds = new Set(CAREERS.map((c) => c.id));
  const validDomains = new Set<string>(CAREER_DOMAINS);
  const defaults: PersistedWorkspaceShape = {
    profile: {
      displayName: '',
      currentRole: '',
      yearsExperience: 2,
      preferredCurrency: 'USD',
      preferredDomains: [],
      workStyle: {
        analytical: 4,
        interpersonal: 3,
        autonomy: 4,
        structure: 3,
        handsOnBuilding: 4,
      },
      remotePreference: 'Any',
      notes: '',
    },
    exploredCareerIds: [],
    bookmarkedCareerIds: [],
    acquiredSkillIds: [],
    compareCareerIds: ['backend-systems-engineer'],
    savedComparisons: [],
    roadmapMilestones: [],
    offers: [
      {
        id: 'default-a',
        label: 'Default Offer',
        currency: 'USD',
        baseSalary: 100000,
        annualBonusPct: 10,
        signOnBonus: 0,
        equityGrantTotal: 0,
        vestingYears: 4,
        cliffMonths: 12,
        vestingCadence: 'quarterly',
        annualBenefitsValue: 10000,
        retirementMatchPct: 4,
      },
    ],
  };

  const { state, recoveredIssues } = sanitizePersistedWorkspace(
    {
      profile: {
        yearsExperience: 99,
        preferredCurrency: 'JPY',
        workStyle: { analytical: 99, interpersonal: -3 },
      },
      exploredCareerIds: ['backend-systems-engineer', 'deleted-career-id'],
      compareCareerIds: ['deleted-career-id'],
    },
    validIds,
    validDomains,
    defaults
  );

  assert.equal(state.profile.yearsExperience, 45);
  assert.equal(state.profile.preferredCurrency, 'USD');
  assert.equal(state.profile.workStyle.analytical, 5);
  assert.equal(state.profile.workStyle.interpersonal, 1);
  assert.deepEqual(state.exploredCareerIds, ['backend-systems-engineer']);
  assert.deepEqual(state.compareCareerIds, ['backend-systems-engineer']);
  assert.ok(recoveredIssues.length > 0);
});

test('extractUpstreamError unwraps raw Gemini JSON errors into clean messages', async () => {
  const { extractUpstreamError } = await import('../server/geminiServices.ts');
  const mapped503 = extractUpstreamError({
    status: 503,
    message: '{"error":{"code":503,"message":"This model is currently experiencing high demand.","status":"UNAVAILABLE"}}',
  });
  assert.equal(mapped503.status, 503);
  assert.ok(!mapped503.message.includes('{'));
  assert.ok(mapped503.message.includes('high demand'));

  const mapped429 = extractUpstreamError({
    status: 429,
    message: '{"error":{"code":429,"message":"Rate limit exceeded","status":"RESOURCE_EXHAUSTED"}}',
  });
  assert.equal(mapped429.status, 429);
  assert.ok(mapped429.message.includes('billing-enabled'));
});
