import { NextRequest, NextResponse } from 'next/server'
import { listBatches, readChargesBatch, readMatchResults, deleteBatch } from '@/lib/storage'

// GET: List all charge batches with summary
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const batchId = searchParams.get('batchId')

    // Get specific batch
    if (batchId) {
      const charges = readChargesBatch(batchId)
      const results = readMatchResults(batchId)

      if (!charges || !results) {
        return NextResponse.json(
          { success: false, error: 'Batch not found' },
          { status: 404 }
        )
      }

      return NextResponse.json({
        success: true,
        data: {
          batch: charges,
          results,
        },
      })
    }

    // List all batches
    const batchIds = listBatches()
    const batches = batchIds.map(id => {
      const charges = readChargesBatch(id)
      const results = readMatchResults(id)
      return {
        batchId: id,
        chargesCount: charges?.charges.length || 0,
        uploadedAt: charges?.uploadedAt,
        processedAt: results?.processedAt,
        summary: results?.summary,
      }
    })

    return NextResponse.json({
      success: true,
      data: batches.sort((a, b) =>
        new Date(b.uploadedAt || '').getTime() - new Date(a.uploadedAt || '').getTime()
      ),
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to list batches' },
      { status: 500 }
    )
  }
}

// DELETE: Delete a batch
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const batchId = searchParams.get('batchId')

    if (!batchId) {
      return NextResponse.json(
        { success: false, error: 'Batch ID is required' },
        { status: 400 }
      )
    }

    const batch = readChargesBatch(batchId)
    if (!batch) {
      return NextResponse.json(
        { success: false, error: 'Batch not found' },
        { status: 404 }
      )
    }

    deleteBatch(batchId)

    return NextResponse.json({
      success: true,
      message: `Batch ${batchId} deleted`,
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to delete batch' },
      { status: 500 }
    )
  }
}
