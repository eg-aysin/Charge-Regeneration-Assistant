import * as fs from 'fs';
import * as path from 'path';
import { MappingRule, MatchBatch, MatchResultsBatch } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');

/**
 * Ensure data directory exists
 */
export function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

/**
 * Read mapping rules from JSON file
 */
export function readMappingRules(): MappingRule[] {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, 'mapping-rules.json');

  if (!fs.existsSync(filePath)) {
    return [];
  }

  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(content);
    return data.rules || [];
  } catch (error) {
    console.error('Error reading mapping rules:', error);
    return [];
  }
}

/**
 * Write mapping rules to JSON file
 */
export function writeMappingRules(rules: MappingRule[]): void {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, 'mapping-rules.json');

  const data = { rules, lastUpdated: new Date().toISOString() };
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

/**
 * Read charges batch from JSON file
 */
export function readChargesBatch(batchId: string): MatchBatch | null {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, `charges-${batchId}.json`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error(`Error reading charges batch ${batchId}:`, error);
    return null;
  }
}

/**
 * Write charges batch to JSON file
 */
export function writeChargesBatch(batch: MatchBatch): void {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, `charges-${batch.batchId}.json`);
  fs.writeFileSync(filePath, JSON.stringify(batch, null, 2));
}

/**
 * Read match results from JSON file
 */
export function readMatchResults(batchId: string): MatchResultsBatch | null {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, `results-${batchId}.json`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error(`Error reading results batch ${batchId}:`, error);
    return null;
  }
}

/**
 * Write match results to JSON file
 */
export function writeMatchResults(batch: MatchResultsBatch): void {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, `results-${batch.batchId}.json`);
  fs.writeFileSync(filePath, JSON.stringify(batch, null, 2));
}

/**
 * Delete a batch (charges + results)
 */
export function deleteBatch(batchId: string): void {
  ensureDataDir();
  const chargesPath = path.join(DATA_DIR, `charges-${batchId}.json`);
  const resultsPath = path.join(DATA_DIR, `results-${batchId}.json`);

  if (fs.existsSync(chargesPath)) {
    fs.unlinkSync(chargesPath);
  }
  if (fs.existsSync(resultsPath)) {
    fs.unlinkSync(resultsPath);
  }
}

/**
 * List all batch IDs
 */
export function listBatches(): string[] {
  ensureDataDir();
  const files = fs.readdirSync(DATA_DIR);
  const batchIds = new Set<string>();

  files.forEach(file => {
    const match = file.match(/^(charges|results)-(.+)\.json$/);
    if (match) {
      batchIds.add(match[2]);
    }
  });

  return Array.from(batchIds);
}

/**
 * Export checklist as CSV
 */
export function generateChecklistCSV(batchId: string, checklist: string): string {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, `checklist-${batchId}.txt`);
  fs.writeFileSync(filePath, checklist);
  return filePath;
}

/**
 * Initialize default mapping rules if file doesn't exist
 */
export function initializeDefaultRules(): void {
  const filePath = path.join(DATA_DIR, 'mapping-rules.json');

  if (fs.existsSync(filePath)) {
    return;
  }

  ensureDataDir();

  const defaultRules: MappingRule[] = [
    {
      id: 'rule-1',
      account: 'ACME',
      building: 'NY-Building-A',
      poNumber: 'PO-2024-001',
      projectCategory: 'Category A',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'rule-2',
      account: 'ACME',
      building: 'NY-Building-B',
      poNumber: 'PO-2024-002',
      projectCategory: 'Category B',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'rule-3',
      account: 'TECH',
      building: 'CA-Office-1',
      poNumber: 'PO-2024-003',
      projectCategory: 'Infrastructure',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'rule-4',
      account: 'TECH',
      building: 'CA-Office-2',
      poNumber: 'PO-2024-004',
      projectCategory: 'Infrastructure',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'rule-5',
      account: 'GLOB',
      building: 'UK-London',
      poNumber: 'PO-2024-005',
      projectCategory: 'Marketing',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'rule-6',
      account: 'GLOB',
      building: 'UK-Manchester',
      poNumber: 'PO-2024-006',
      projectCategory: 'Marketing',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'rule-7',
      account: 'TEST',
      building: 'Building-XYZ',
      poNumber: 'PO-2024-099',
      projectCategory: 'Consulting',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  writeMappingRules(defaultRules);
}
