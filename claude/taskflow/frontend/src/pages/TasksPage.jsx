import React, { useState, useEffect, useCallback } from 'react'
import { taskApi } from '../services/api'
import TaskCard  from '../components/TaskCard'
import TaskModal from '../components/TaskModal'
import { Plus, Search, SlidersHorizontal, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUS_OPTS   = [{ value: '', label: 'All Status' }, { value: 'TODO', label: 'To Do' }, { value: 'IN_PROGRESS', label: 'In Progress' }, { value: 'DONE', label: 'Done' }]
const PRIORITY_OPTS = [{ value: '', label: 'All Priority' }, { value: 'LOW', label: 'Low' }, { value: 'MEDIUM', label: 'Medium' }, { value: 'HIGH', label: 'High' }]

function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative card p-6 max-w-sm w-full page-fade text-center">
        <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Trash2 size={20} className="text-red-400" />
        </div>
        <h3 className="font-semibold text-white mb-2">Delete Task</h3>
        <p className="text-sm text-white/50 mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel}  className="btn-ghost flex-1">Cancel</button>
          <button onClick={onConfirm} className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 font-medium px-4 py-2.5 rounded-xl transition-all active:scale-95">Delete</button>
        </div>
      </div>
    </div>
  )
}

export default function TasksPage() {
  const [tasks, setTasks]           = useState([])
  const [loading, setLoading]       = useState(true)
  const [pagination, setPagination] = useState({ page: 0, totalPages: 1, totalElements: 0 })
  const [filters, setFilters]       = useState({ search: '', status: '', priority: '' })
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [modal, setModal]           = useState(null)   // null | 'create' | task object
  const [deleteTarget, setDeleteTarget] = useState(null)

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(filters.search), 400)
    return () => clearTimeout(t)
  }, [filters.search])

  const fetchTasks = useCallback(async (page = 0) => {
    setLoading(true)
    try {
      const params = {
        page, size: 12, sortBy: 'createdAt', direction: 'desc',
        ...(filters.status   ? { status:   filters.status   } : {}),
        ...(filters.priority ? { priority: filters.priority } : {}),
        ...(debouncedSearch  ? { search:   debouncedSearch  } : {}),
      }
      const { data } = await taskApi.getAll(params)
      const paged = data.data
      setTasks(paged.content)
      setPagination({ page: paged.page, totalPages: paged.totalPages, totalElements: paged.totalElements })
    } catch {
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [filters.status, filters.priority, debouncedSearch])

  useEffect(() => { fetchTasks(0) }, [fetchTasks])

  const handleFilterChange = (key, value) => {
    setFilters(f => ({ ...f, [key]: value }))
  }

  const handleDelete = async () => {
    try {
      await taskApi.delete(deleteTarget.id)
      toast.success('Task deleted')
      setDeleteTarget(null)
      fetchTasks(pagination.page)
    } catch {
      toast.error('Failed to delete task')
    }
  }

  const handleSaved = () => {
    setModal(null)
    fetchTasks(pagination.page)
  }

  return (
    <div className="page-fade">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-white">My Tasks</h1>
          <p className="text-white/40 text-sm mt-0.5">{pagination.totalElements} task{pagination.totalElements !== 1 ? 's' : ''} total</p>
        </div>
        <button onClick={() => setModal('create')} className="btn-primary">
          <Plus size={16} />
          <span className="hidden sm:block">New Task</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            value={filters.search}
            onChange={e => handleFilterChange('search', e.target.value)}
            className="input-field pl-9"
            placeholder="Search tasks…"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={15} className="text-white/30" />
          {[['status', STATUS_OPTS], ['priority', PRIORITY_OPTS]].map(([key, opts]) => (
            <select
              key={key}
              value={filters[key]}
              onChange={e => handleFilterChange(key, e.target.value)}
              className="input-field w-auto text-sm py-2.5"
            >
              {opts.map(o => <option key={o.value} value={o.value} className="bg-surface-800">{o.label}</option>)}
            </select>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card p-4 space-y-3">
              <div className="skeleton h-5 w-1/2 rounded" />
              <div className="skeleton h-4 w-full rounded" />
              <div className="skeleton h-4 w-3/4 rounded" />
            </div>
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-24 card">
          <div className="text-4xl mb-3">📋</div>
          <p className="text-white/50 font-medium">No tasks found</p>
          <p className="text-white/30 text-sm mt-1">Try adjusting your filters or create a new task.</p>
          <button onClick={() => setModal('create')} className="btn-primary mx-auto mt-5">
            <Plus size={15} />Create Task
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={t => setModal(t)}
              onDelete={t => setDeleteTarget(t)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-8">
          <button
            onClick={() => fetchTasks(pagination.page - 1)}
            disabled={pagination.page === 0}
            className="btn-ghost py-2 px-3 disabled:opacity-30"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm text-white/50 font-mono">
            {pagination.page + 1} / {pagination.totalPages}
          </span>
          <button
            onClick={() => fetchTasks(pagination.page + 1)}
            disabled={pagination.page >= pagination.totalPages - 1}
            className="btn-ghost py-2 px-3 disabled:opacity-30"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Modals */}
      {modal && (
        <TaskModal
          task={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}
      {deleteTarget && (
        <ConfirmDialog
          message={`Are you sure you want to delete "${deleteTarget.title}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
