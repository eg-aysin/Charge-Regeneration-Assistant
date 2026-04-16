import { NextRequest, NextResponse } from 'next/server'
import { MappingRule } from '@/lib/types'
import { readMappingRules, writeMappingRules, initializeDefaultRules } from '@/lib/storage'

// GET: List all mapping rules
export async function GET() {
  try {
    const rules = readMappingRules()
    return NextResponse.json({ success: true, data: rules })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to read mapping rules' },
      { status: 500 }
    )
  }
}

// POST: Create new mapping rule
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { account, building, poNumber, projectCategory } = body

    if (!account || !building || !poNumber || !projectCategory) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const rules = readMappingRules()

    // Check for duplicate
    if (rules.some(r => r.account === account && r.building === building)) {
      return NextResponse.json(
        { success: false, error: 'Rule for this Account+Building already exists' },
        { status: 409 }
      )
    }

    const newRule: MappingRule = {
      id: `rule-${Date.now()}`,
      account,
      building,
      poNumber,
      projectCategory,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    rules.push(newRule)
    writeMappingRules(rules)

    return NextResponse.json({ success: true, data: newRule }, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to create mapping rule' },
      { status: 500 }
    )
  }
}

// PUT: Update mapping rule
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, account, building, poNumber, projectCategory, isActive } = body

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Rule ID is required' },
        { status: 400 }
      )
    }

    const rules = readMappingRules()
    const ruleIndex = rules.findIndex(r => r.id === id)

    if (ruleIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Rule not found' },
        { status: 404 }
      )
    }

    const updatedRule: MappingRule = {
      ...rules[ruleIndex],
      account: account || rules[ruleIndex].account,
      building: building || rules[ruleIndex].building,
      poNumber: poNumber || rules[ruleIndex].poNumber,
      projectCategory: projectCategory || rules[ruleIndex].projectCategory,
      isActive: isActive !== undefined ? isActive : rules[ruleIndex].isActive,
      updatedAt: new Date().toISOString(),
    }

    rules[ruleIndex] = updatedRule
    writeMappingRules(rules)

    return NextResponse.json({ success: true, data: updatedRule })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to update mapping rule' },
      { status: 500 }
    )
  }
}

// DELETE: Delete mapping rule
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Rule ID is required' },
        { status: 400 }
      )
    }

    let rules = readMappingRules()
    const initialLength = rules.length
    rules = rules.filter(r => r.id !== id)

    if (rules.length === initialLength) {
      return NextResponse.json(
        { success: false, error: 'Rule not found' },
        { status: 404 }
      )
    }

    writeMappingRules(rules)

    return NextResponse.json({ success: true, message: 'Rule deleted' })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to delete mapping rule' },
      { status: 500 }
    )
  }
}
