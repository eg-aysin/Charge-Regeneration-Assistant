import { Charge } from './types';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';

/**
 * Parse CSV content into Charge objects
 */
export function parseCSV(csvContent: string): Charge[] {
  return new Promise((resolve, reject) => {
    Papa.parse(csvContent, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const charges = results.data
            .filter((row: any) => row.ChargeId || row.chargeId)
            .map((row: any) => ({
              chargeId: row.ChargeId || row.chargeId,
              customerName: row.CustomerName || row.customerName,
              account: row.Account || row.account,
              building: row.Building || row.building,
              projectTask: row.ProjectTask || row.projectTask,
              amount: parseFloat(row.Amount || row.amount || 0),
              status: 'Pending' as const,
            }));
          resolve(charges);
        } catch (error) {
          reject(new Error(`Failed to parse CSV: ${error}`));
        }
      },
      error: (error) => {
        reject(new Error(`CSV parsing error: ${error.message}`));
      },
    });
  }).catch(err => {
    throw err;
  });
}

/**
 * Parse Excel file into Charge objects
 */
export function parseExcel(buffer: ArrayBuffer): Charge[] {
  try {
    const workbook = XLSX.read(buffer, { type: 'array' });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet);

    return data
      .filter((row: any) => row.ChargeId || row.chargeId)
      .map((row: any) => ({
        chargeId: row.ChargeId || row.chargeId,
        customerName: row.CustomerName || row.customerName,
        account: row.Account || row.account,
        building: row.Building || row.building,
        projectTask: row.ProjectTask || row.projectTask,
        amount: parseFloat(row.Amount || row.amount || 0),
        status: 'Pending' as const,
      }));
  } catch (error) {
    throw new Error(`Failed to parse Excel file: ${error}`);
  }
}

/**
 * Detect file type and parse accordingly
 */
export async function parseFile(file: File): Promise<Charge[]> {
  const fileName = file.name.toLowerCase();

  if (fileName.endsWith('.csv')) {
    const text = await file.text();
    return parseCSV(text);
  }

  if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
    const buffer = await file.arrayBuffer();
    return parseExcel(buffer);
  }

  throw new Error('Unsupported file format. Please use CSV or Excel.');
}

/**
 * Generate unique batch ID
 */
export function generateBatchId(): string {
  const date = new Date().toISOString().split('T')[0].replace(/-/g, '');
  const time = new Date().getHours().toString().padStart(2, '0');
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `BATCH-${date}-${time}${random}`;
}
