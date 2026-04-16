import { NextRequest, NextResponse } from 'next/server'
import { readMatchResults, readChargesBatch } from '@/lib/storage'
import { generateActionChecklist } from '@/lib/matching'

// GET: Get results and optionally export
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const batchId = searchParams.get('batchId')
    const format = searchParams.get('format') || 'json' // json or csv

    if (!batchId) {
      return NextResponse.json(
        { success: false, error: 'Batch ID is required' },
        { status: 400 }
      )
    }

    const results = readMatchResults(batchId)
    const chargesBatch = readChargesBatch(batchId)

    if (!results || !chargesBatch) {
      return NextResponse.json(
        { success: false, error: 'Batch not found' },
        { status: 404 }
      )
    }

    // Return JSON format
    if (format === 'json') {
      return NextResponse.json({
        success: true,
        data: results,
      })
    }

    // Return CSV format (action checklist as text)
    if (format === 'csv' || format === 'checklist') {
      const checklist = generateActionChecklist(results)

      return new NextResponse(checklist, {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Content-Disposition': `attachment; filename="checklist-${batchId}.txt"`,
        },
      })
    }

    return NextResponse.json({
      success: true,
      data: results,
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to get results' },
      { status: 500 }
    )
  }
}
