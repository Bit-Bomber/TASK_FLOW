import React, { useState, useEffect, useCallback } from 'react'
import { adminApi } from '../services/api'
import { Users, CheckSquare, ToggleLeft, ToggleRight, Trash2, ChevronLeft, ChevronRight, ShieldAlert } from 'lucide-react'
import toast from 'react-hot-toast'

function RoleBadge({ role }) {
  const isAdmin = role === 'ROLE_ADMIN'
  return (
    <span className={`badge text-xs ${isAdmin ? 'bg-brand-500/15 text-brand-400' : 'bg-white/5 text-white/40'}`}>
      {isAdmin ? 'Admin' : 'User'}
    </span>
  )
}

function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all
        ${active ? 'bg-brand-500/15 text-brand-400' : 'text-white/50 hover:text-white hover:bg-white/5'}`}
    >
      <Icon size={16} />
      {label}
    </button>
  )
}

function UsersTab() {
  const [users, setUsers]           = useState([])
  const [loading, setLoading]       = useState(true)
  const [pagination, setPagination] = useState({ page: 0, totalPages: 1 })

  const fetchUsers = useCallback(async (page = 0) => {
    setLoading(true)
    try {
      const { data } = await adminApi.getAllUsers({ page, size: 10 })
      setUsers(data.data.content)
      setPagination({ page: data.data.page, totalPages: data.data.totalPages })
    } catch { toast.error('Failed to load users') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchUsers(0) }, [fetchUsers])

  const handleToggle = async (id) => {
    try {
      await adminApi.toggleStatus(id)
      toast.success('User status updated')
      fetchUsers(pagination.page)
    } catch { toast.error('Failed to update status') }
  }

  const handleDelete = async (id, username) => {
    if (!confirm(`Delete user "${username}"? This is irreversible.`)) return
    try {
      await adminApi.deleteUser(id)
      toast.success('User deleted')
      fetchUsers(pagination.page)
    } catch { toast.error('Failed to delete user') }
  }

  if (loading) return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="card p-4 skeleton h-16" />
      ))}
    </div>
  )

  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.08] bg-white/[0.02]">
              {['ID', 'Username', 'Email', 'Full Name', 'Role', 'Status', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-white/40 font-medium text-xs uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-4 py-3 text-white/30 font-mono text-xs">{u.id}</td>
                <td className="px-4 py-3 font-medium text-white">{u.username}</td>
                <td className="px-4 py-3 text-white/50">{u.email}</td>
                <td className="px-4 py-3 text-white/50">{u.fullName || '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {u.roles.map(r => <RoleBadge key={r} role={r} />)}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`badge ${u.isActive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button onClick={() => handleToggle(u.id)}
                      className="p-1.5 rounded-lg hover:bg-amber-500/10 text-white/30 hover:text-amber-400 transition-colors" title="Toggle status">
                      {u.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                    </button>
                    <button onClick={() => handleDelete(u.id, u.username)}
                      className="p-1.5 rounded-lg hover:bg-red-500/10 text-white/30 hover:text-red-400 transition-colors" title="Delete user">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <button onClick={() => fetchUsers(pagination.page - 1)} disabled={pagination.page === 0} className="btn-ghost py-2 px-3 disabled:opacity-30">
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm text-white/50 font-mono">{pagination.page + 1} / {pagination.totalPages}</span>
          <button onClick={() => fetchUsers(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages - 1} className="btn-ghost py-2 px-3 disabled:opacity-30">
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  )
}

function TasksTab() {
  const [tasks, setTasks]           = useState([])
  const [loading, setLoading]       = useState(true)
  const [pagination, setPagination] = useState({ page: 0, totalPages: 1 })

  const fetchTasks = useCallback(async (page = 0) => {
    setLoading(true)
    try {
      const { data } = await adminApi.getAllTasks({ page, size: 10 })
      setTasks(data.data.content)
      setPagination({ page: data.data.page, totalPages: data.data.totalPages })
    } catch { toast.error('Failed to load tasks') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchTasks(0) }, [fetchTasks])

  const STATUS_COLORS = { TODO: 'bg-slate-500/15 text-slate-400', IN_PROGRESS: 'bg-amber-500/15 text-amber-400', DONE: 'bg-emerald-500/15 text-emerald-400' }
  const PRIORITY_COLORS = { LOW: 'bg-blue-500/15 text-blue-400', MEDIUM: 'bg-amber-500/15 text-amber-400', HIGH: 'bg-red-500/15 text-red-400' }

  if (loading) return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="card p-4 skeleton h-16" />
      ))}
    </div>
  )

  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.08] bg-white/[0.02]">
              {['ID', 'Title', 'Status', 'Priority', 'Owner', 'Created'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-white/40 font-medium text-xs uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {tasks.map(t => (
              <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-4 py-3 text-white/30 font-mono text-xs">{t.id}</td>
                <td className="px-4 py-3 font-medium text-white max-w-[200px] truncate">{t.title}</td>
                <td className="px-4 py-3"><span className={`badge ${STATUS_COLORS[t.status]}`}>{t.status.replace('_', ' ')}</span></td>
                <td className="px-4 py-3"><span className={`badge ${PRIORITY_COLORS[t.priority]}`}>{t.priority}</span></td>
                <td className="px-4 py-3 text-white/50">{t.username}</td>
                <td className="px-4 py-3 text-white/30 text-xs">{new Date(t.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <button onClick={() => fetchTasks(pagination.page - 1)} disabled={pagination.page === 0} className="btn-ghost py-2 px-3 disabled:opacity-30">
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm text-white/50 font-mono">{pagination.page + 1} / {pagination.totalPages}</span>
          <button onClick={() => fetchTasks(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages - 1} className="btn-ghost py-2 px-3 disabled:opacity-30">
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  )
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('users')

  return (
    <div className="page-fade">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 bg-brand-500/15 rounded-xl flex items-center justify-center">
          <ShieldAlert size={18} className="text-brand-400" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-white">Admin Panel</h1>
          <p className="text-white/40 text-sm mt-0.5">Manage all users and tasks</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 p-1 bg-white/[0.03] rounded-2xl w-fit border border-white/[0.06]">
        <TabButton active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon={Users} label="Users" />
        <TabButton active={activeTab === 'tasks'} onClick={() => setActiveTab('tasks')} icon={CheckSquare} label="All Tasks" />
      </div>

      {activeTab === 'users' ? <UsersTab /> : <TasksTab />}
    </div>
  )
}
