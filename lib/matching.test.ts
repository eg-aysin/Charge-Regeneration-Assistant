import { matchCharges, generateResultsBatch, generateActionChecklist } from './matching';
import { Charge, MappingRule } from './types';

describe('matchCharges', () => {
  const mockRules: MappingRule[] = [
    {
      id: 'rule-1',
      account: 'ACME',
      building: 'NY-Building-A',
      poNumber: 'PO-2024-001',
      projectCategory: 'Category A',
      isActive: true,
      createdAt: '2026-04-16T10:00:00Z',
      updatedAt: '2026-04-16T10:00:00Z',
    },
    {
      id: 'rule-2',
      account: 'ACME',
      building: 'NY-Building-B',
      poNumber: 'PO-2024-002',
      projectCategory: 'Category B',
      isActive: true,
      createdAt: '2026-04-16T10:00:00Z',
      updatedAt: '2026-04-16T10:00:00Z',
    },
  ];

  it('should return 1.0 confidence for exact Account+Building match', () => {
    const charges: Charge[] = [
      {
        chargeId: 'CHG-001',
        customerName: 'Acme Corp',
        account: 'ACME',
        building: 'NY-Building-A',
        projectTask: 'Project Alpha',
        amount: 5000,
      },
    ];

    const results = matchCharges(charges, mockRules);

    expect(results).toHaveLength(1);
    expect(results[0].matchConfidence).toBe(1.0);
    expect(results[0].matchedPONumber).toBe('PO-2024-001');
    expect(results[0].matchedProjectCategory).toBe('Category A');
    expect(results[0].requiresManualReview).toBe(false);
  });

  it('should return 0.7 confidence for Account-only match (fuzzy)', () => {
    const charges: Charge[] = [
      {
        chargeId: 'CHG-003',
        customerName: 'Acme Corp',
        account: 'ACME',
        building: 'Unknown-Building',
        projectTask: 'Project Gamma',
        amount: 2000,
      },
    ];

    const results = matchCharges(charges, mockRules);

    expect(results).toHaveLength(1);
    expect(results[0].matchConfidence).toBe(0.7);
    expect(results[0].matchedPONumber).toBe('PO-2024-001'); // First rule for ACME
    expect(results[0].requiresManualReview).toBe(true);
    expect(results[0].reviewReason).toContain('not exact match');
  });

  it('should return 0 confidence and flag review when no rule found', () => {
    const charges: Charge[] = [
      {
        chargeId: 'CHG-007',
        customerName: 'Unknown Corp',
        account: 'UNKNOWN',
        building: 'Mystery-Building',
        projectTask: 'Project Delta',
        amount: 6000,
      },
    ];

    const results = matchCharges(charges, []);

    expect(results).toHaveLength(1);
    expect(results[0].matchConfidence).toBe(0);
    expect(results[0].matchedPONumber).toBeNull();
    expect(results[0].matchedProjectCategory).toBeNull();
    expect(results[0].requiresManualReview).toBe(true);
    expect(results[0].reviewReason).toContain('No mapping rule found');
  });

  it('should handle case-insensitive matching', () => {
    const charges: Charge[] = [
      {
        chargeId: 'CHG-002',
        customerName: 'Acme Corp',
        account: 'acme',
        building: 'ny-building-a',
        projectTask: 'Project Beta',
        amount: 3200,
      },
    ];

    const results = matchCharges(charges, mockRules);

    expect(results[0].matchConfidence).toBe(1.0);
    expect(results[0].matchedPONumber).toBe('PO-2024-001');
  });

  it('should process multiple charges', () => {
    const charges: Charge[] = [
      {
        chargeId: 'CHG-001',
        customerName: 'Acme Corp',
        account: 'ACME',
        building: 'NY-Building-A',
        projectTask: 'Project Alpha',
        amount: 5000,
      },
      {
        chargeId: 'CHG-002',
        customerName: 'Acme Corp',
        account: 'ACME',
        building: 'NY-Building-B',
        projectTask: 'Project Beta',
        amount: 3200,
      },
      {
        chargeId: 'CHG-007',
        customerName: 'Unknown Corp',
        account: 'UNKNOWN',
        building: 'Mystery-Building',
        projectTask: 'Project Delta',
        amount: 6000,
      },
    ];

    const results = matchCharges(charges, mockRules);

    expect(results).toHaveLength(3);
    expect(results[0].matchConfidence).toBe(1.0);
    expect(results[1].matchConfidence).toBe(1.0);
    expect(results[2].matchConfidence).toBe(0);
  });
});

describe('generateResultsBatch', () => {
  it('should create a results batch with correct summary', () => {
    const batchId = 'BATCH-20260416-001';
    const charges: Charge[] = [
      { chargeId: 'CHG-001', customerName: 'Test', account: 'TEST', building: 'A', projectTask: 'P1', amount: 100 },
      { chargeId: 'CHG-002', customerName: 'Test', account: 'TEST', building: 'B', projectTask: 'P2', amount: 200 },
    ];
    const results = [
      { chargeId: 'CHG-001', matchedPONumber: 'PO-001', matchedProjectCategory: 'Cat A', matchConfidence: 1.0, requiresManualReview: false },
      { chargeId: 'CHG-002', matchedPONumber: null, matchedProjectCategory: null, matchConfidence: 0, requiresManualReview: true, reviewReason: 'No match' },
    ];
    const startTime = Date.now() - 500;

    const batch = generateResultsBatch(batchId, charges, results, startTime);

    expect(batch.batchId).toBe(batchId);
    expect(batch.summary.total).toBe(2);
    expect(batch.summary.matched).toBe(1);
    expect(batch.summary.requiresReview).toBe(1);
    expect(batch.summary.processingTimeMs).toBeGreaterThanOrEqual(500);
    expect(batch.results).toHaveLength(2);
  });
});

describe('generateActionChecklist', () => {
  it('should generate valid markdown checklist', () => {
    const batch = {
      batchId: 'BATCH-20260416-001',
      processedAt: '2026-04-16T10:30:30Z',
      summary: {
        total: 3,
        matched: 2,
        requiresReview: 1,
        processingTimeMs: 350,
      },
      results: [
        { chargeId: 'CHG-001', matchedPONumber: 'PO-001', matchedProjectCategory: 'Cat A', matchConfidence: 1.0, requiresManualReview: false },
        { chargeId: 'CHG-002', matchedPONumber: 'PO-002', matchedProjectCategory: 'Cat B', matchConfidence: 1.0, requiresManualReview: false },
        { chargeId: 'CHG-007', matchedPONumber: null, matchedProjectCategory: null, matchConfidence: 0, requiresManualReview: true, reviewReason: 'No rule found' },
      ],
    };

    const checklist = generateActionChecklist(batch);

    expect(checklist).toContain('AUTOMATED ACTIONS');
    expect(checklist).toContain('MANUAL REVIEW REQUIRED');
    expect(checklist).toContain('CHG-001');
    expect(checklist).toContain('CHG-007');
    expect(checklist).toContain('PO-001');
  });
});
