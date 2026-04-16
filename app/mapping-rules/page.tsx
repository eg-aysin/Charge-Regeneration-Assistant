'use client'

import { useState, useEffect } from 'react'
import { MappingRule } from '@/lib/types'
import { Loader } from 'lucide-react'

export default function MappingRulesPage() {
  const [rules, setRules] = useState<MappingRule[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    account: '',
    building: '',
    poNumber: '',
    projectCategory: '',
  })
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null)

  useEffect(() => { fetchRules() }, [])

  const fetchRules = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/mapping-rules')
      const data = await response.json()
      if (data.success) setRules(data.data || [])
    } catch {
      setMessage({ type: 'error', text: 'Failed to load rules' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddClick = () => {
    setEditingId(null)
    setFormData({ account: '', building: '', poNumber: '', projectCategory: '' })
    setIsAdding(true)
  }

  const handleEditClick = (rule: MappingRule) => {
    setEditingId(rule.id)
    setFormData({ account: rule.account, building: rule.building, poNumber: rule.poNumber, projectCategory: rule.projectCategory })
    setIsAdding(false)
  }

  const handleCancel = () => {
    setIsAdding(false)
    setEditingId(null)
    setFormData({ account: '', building: '', poNumber: '', projectCategory: '' })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.account || !formData.building || !formData.poNumber || !formData.projectCategory) {
      setMessage({ type: 'error', text: 'All fields are required' })
      return
    }

    try {
      const response = await fetch('/api/mapping-rules', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingId ? { id: editingId, ...formData } : formData),
      })
      const data = await response.json()
      if (data.success) {
        setMessage({ type: 'success', text: editingId ? 'Rule updated successfully' : 'Rule created successfully' })
        fetchRules()
        handleCancel()
        setTimeout(() => setMessage(null), 3000)
      } else {
        setMessage({ type: 'error', text: data.error || 'Operation failed' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to save rule' })
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this mapping rule?')) return
    try {
      const response = await fetch(`/api/mapping-rules?id=${id}`, { method: 'DELETE' })
      const data = await response.json()
      if (data.success) {
        setMessage({ type: 'success', text: 'Rule deleted' })
        fetchRules()
        setTimeout(() => setMessage(null), 3000)
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to delete rule' })
    }
  }

  return (
    <div>
      {/* Page Header - NS style with action buttons */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-[#333]">PO Mapping Rules</h1>
        <div className="flex items-center space-x-2">
          <button onClick={handleAddClick} className="ns-btn">
            New Rule
          </button>
          <button onClick={fetchRules} className="ns-btn-secondary">
            Refresh
          </button>
        </div>
      </div>

      {/* Message Banner */}
      {message && (
        <div className={`mb-4 px-4 py-2 text-xs rounded-sm border ${
          message.type === 'success'
            ? 'bg-green-50 text-green-800 border-green-300'
            : 'bg-red-50 text-red-800 border-red-300'
        }`}>
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Add/Edit Form Panel */}
        {(isAdding || editingId) && (
          <div className="ns-portlet">
            {/* Section Header */}
            <div className="ns-section-header">
              <span className="mr-2 text-[10px]">▼</span>
              {editingId ? 'Edit Mapping Rule' : 'New Mapping Rule'}
            </div>

            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              {/* Primary Information section */}
              <div>
                <div className="ns-section-header mb-3">
                  <span className="mr-2 text-[10px]">▼</span>
                  Primary Information
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="ns-label">Account *</label>
                    <input
                      type="text"
                      value={formData.account}
                      onChange={e => setFormData({ ...formData, account: e.target.value })}
                      placeholder="e.g., ACME"
                      className="ns-input"
                    />
                  </div>

                  <div>
                    <label className="ns-label">Building *</label>
                    <input
                      type="text"
                      value={formData.building}
                      onChange={e => setFormData({ ...formData, building: e.target.value })}
                      placeholder="e.g., NY-Building-A"
                      className="ns-input"
                    />
                  </div>

                  <div>
                    <label className="ns-label">PO Number *</label>
                    <input
                      type="text"
                      value={formData.poNumber}
                      onChange={e => setFormData({ ...formData, poNumber: e.target.value })}
                      placeholder="e.g., PO-2024-001"
                      className="ns-input"
                    />
                  </div>

                  <div>
                    <label className="ns-label">Project Category *</label>
                    <input
                      type="text"
                      value={formData.projectCategory}
                      onChange={e => setFormData({ ...formData, projectCategory: e.target.value })}
                      placeholder="e.g., Category A"
                      className="ns-input"
                    />
                  </div>
                </div>
              </div>

              {/* Action buttons - NS style */}
              <div className="flex items-center space-x-2 pt-2 border-t border-[#e8ecef]">
                <button type="submit" className="ns-btn">Save</button>
                <button type="button" onClick={handleCancel} className="ns-btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Rules Table */}
        <div className={isAdding || editingId ? 'lg:col-span-2' : 'lg:col-span-3'}>
          <div className="ns-portlet">
            {/* Table section header */}
            <div className="ns-section-header">
              <span className="mr-2 text-[10px]">▼</span>
              Mapping Rules List
              <span className="ml-auto text-[10px] font-normal text-[#aabbd0]">
                {rules.length} rule{rules.length !== 1 ? 's' : ''}
              </span>
            </div>

            {/* NS-style toolbar */}
            <div className="px-3 py-2 bg-[#f5f7fa] border-b border-[#c5ccda] flex items-center space-x-2">
              <span className="text-[10px] text-[#666]">View:</span>
              <span className="text-[10px] font-bold text-[#333] border border-[#c5ccda] px-2 py-0.5 bg-white rounded-sm">
                All Rules
              </span>
            </div>

            {isLoading ? (
              <div className="p-8 flex items-center justify-center">
                <Loader className="w-5 h-5 text-[#1a6faf] animate-spin mr-2" />
                <span className="text-xs text-[#555]">Loading...</span>
              </div>
            ) : rules.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-xs text-[#666] mb-3">No mapping rules configured.</p>
                <button onClick={handleAddClick} className="ns-btn">
                  Create First Rule
                </button>
              </div>
            ) : (
              <table className="ns-table">
                <thead>
                  <tr>
                    <th>Account</th>
                    <th>Building</th>
                    <th>PO Number</th>
                    <th>Project Category</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rules.map((rule) => (
                    <tr key={rule.id}>
                      <td className="font-bold">{rule.account}</td>
                      <td>{rule.building}</td>
                      <td className="font-mono">{rule.poNumber}</td>
                      <td>{rule.projectCategory}</td>
                      <td>
                        <span className={rule.isActive ? 'ns-badge-green' : 'ns-badge-gray'}>
                          {rule.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEditClick(rule)}
                            className="ns-link"
                          >
                            Edit
                          </button>
                          <span className="text-[#ccc]">|</span>
                          <button
                            onClick={() => handleDelete(rule.id)}
                            className="text-[10px] text-red-600 hover:text-red-800 hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
