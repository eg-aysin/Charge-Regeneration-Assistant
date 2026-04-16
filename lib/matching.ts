import { Charge, MappingRule, MatchResult, MatchResultsBatch } from './types';

/**
 * Match charges to PO rules based on Account + Building
 *
 * Strategy:
 * 1. Exact match: Account + Building = 1.0 confidence
 * 2. Fuzzy match: Account only = 0.7 confidence + review flag
 * 3. No match: = 0 confidence + review flag
 */
export function matchCharges(charges: Charge[], rules: MappingRule[]): MatchResult[] {
  return charges.map(charge => {
    // Step 1: Try exact match on Account + Building
    const exactMatch = rules.find(r =>
      r.account.toLowerCase() === charge.account.toLowerCase() &&
      r.building.toLowerCase() === charge.building.toLowerCase() &&
      r.isActive
    );

    if (exactMatch) {
      return {
        chargeId: charge.chargeId,
        matchedPONumber: exactMatch.poNumber,
        matchedProjectCategory: exactMatch.projectCategory,
        matchConfidence: 1.0,
        requiresManualReview: false,
      };
    }

    // Step 2: Try fuzzy match on Account only
    const fuzzyMatch = rules.find(r =>
      r.account.toLowerCase() === charge.account.toLowerCase() &&
      r.isActive
    );

    if (fuzzyMatch) {
      return {
        chargeId: charge.chargeId,
        matchedPONumber: fuzzyMatch.poNumber,
        matchedProjectCategory: fuzzyMatch.projectCategory,
        matchConfidence: 0.7,
        requiresManualReview: true,
        reviewReason: `Building '${charge.building}' not exact match. Used account-only rule.`,
      };
    }

    // Step 3: No match found
    return {
      chargeId: charge.chargeId,
      matchedPONumber: null,
      matchedProjectCategory: null,
      matchConfidence: 0,
      requiresManualReview: true,
      reviewReason: `No mapping rule found for Account: ${charge.account}, Building: ${charge.building}`,
    };
  });
}

/**
 * Generate results batch with summary statistics
 */
export function generateResultsBatch(
  batchId: string,
  charges: Charge[],
  results: MatchResult[],
  startTime: number
): MatchResultsBatch {
  const matched = results.filter(r => !r.requiresManualReview).length;
  const requiresReview = results.filter(r => r.requiresManualReview).length;

  return {
    batchId,
    processedAt: new Date().toISOString(),
    summary: {
      total: charges.length,
      matched,
      requiresReview,
      processingTimeMs: Date.now() - startTime,
    },
    results,
  };
}

/**
 * Generate guided action checklist as markdown
 */
export function generateActionChecklist(batch: MatchResultsBatch): string {
  const lines: string[] = [];

  lines.push('═'.repeat(80));
  lines.push('  PO CHARGE MATCHING - GUIDED ACTION CHECKLIST');
  lines.push(`  Batch ID: ${batch.batchId}`);
  lines.push(`  Processed: ${batch.summary.total} charges | Matched: ${batch.summary.matched} | Manual Review: ${batch.summary.requiresReview} | Time: ${batch.summary.processingTimeMs}ms`);
  lines.push('═'.repeat(80));
  lines.push('');

  // Automated actions
  const automatedResults = batch.results.filter(r => !r.requiresManualReview);
  if (automatedResults.length > 0) {
    lines.push('✅ AUTOMATED ACTIONS (Ready to update in NS):');
    lines.push('');
    automatedResults.forEach((result, idx) => {
      lines.push(`${idx + 1}. ${result.chargeId}`);
      lines.push(`   → Update PO: ${result.matchedPONumber}`);
      lines.push(`   → Update Category: ${result.matchedProjectCategory}`);
      lines.push(`   [ ] Completed`);
      lines.push('');
    });
  }

  // Manual review
  const reviewResults = batch.results.filter(r => r.requiresManualReview);
  if (reviewResults.length > 0) {
    lines.push('');
    lines.push('⚠️  MANUAL REVIEW REQUIRED:');
    lines.push('');
    reviewResults.forEach((result, idx) => {
      lines.push(`${idx + 1}. ${result.chargeId}`);
      lines.push(`   Reason: ${result.reviewReason}`);
      lines.push(`   [ ] Reviewed`);
      lines.push('');
    });
  }

  lines.push('═'.repeat(80));
  lines.push('');

  return lines.join('\n');
}
