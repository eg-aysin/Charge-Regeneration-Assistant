import { NextRequest, NextResponse } from 'next/server'
import { parseFile, generateBatchId } from '@/lib/fileParser'
import { matchCharges, generateResultsBatch, generateActionChecklist } from '@/lib/matching'
import { readMappingRules, writeChargesBatch, writeMatchResults } from '@/lib/storage'
import { MatchBatch } from '@/lib/types'

// POST: Upload file and auto-match charges
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      )
    }

    // Parse file
    const charges = await parseFile(file)

    if (charges.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid charges found in file' },
        { status: 400 }
      )
    }

    // Generate batch ID
    const batchId = generateBatchId()

    // Save charges batch
    const chargeBatch: MatchBatch = {
      batchId,
      uploadedAt: new Date().toISOString(),
      charges,
    }
    writeChargesBatch(chargeBatch)

    // Get mapping rules
    const rules = readMappingRules()

    // Match charges
    const startTime = Date.now()
    const matchResults = matchCharges(charges, rules)
    const resultsBatch = generateResultsBatch(batchId, charges, matchResults, startTime)

    // Save results
    writeMatchResults(resultsBatch)

    // Generate action checklist
    const checklist = generateActionChecklist(resultsBatch)

    return NextResponse.json(
      {
        success: true,
        data: {
          batchId,
          charges: charges.length,
          summary: resultsBatch.summary,
          checklist,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to process file'
    return NextResponse.json(
      { success: false, error: message },
      { status: 400 }
    )
  }
}
