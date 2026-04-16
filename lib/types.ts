// Charge from upload
export interface Charge {
  chargeId: string;
  customerName: string;
  account: string;
  building: string;
  projectTask: string;
  amount: number;
  status?: 'Pending' | 'Matched' | 'Unmatched' | 'Review';
}

// PO Mapping Rule
export interface MappingRule {
  id: string;
  account: string;
  building: string;
  poNumber: string;
  projectCategory: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Match Result
export interface MatchResult {
  chargeId: string;
  matchedPONumber: string | null;
  matchedProjectCategory: string | null;
  matchConfidence: number;
  requiresManualReview: boolean;
  reviewReason?: string;
}

// Batch of charges
export interface MatchBatch {
  batchId: string;
  uploadedAt: string;
  charges: Charge[];
}

// Match results with summary
export interface MatchResultsBatch {
  batchId: string;
  processedAt: string;
  summary: {
    total: number;
    matched: number;
    requiresReview: number;
    processingTimeMs: number;
  };
  results: MatchResult[];
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
