import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { taskApi } from '../services/api'
import { CheckSquare, Clock, ListTodo, Trophy, Plus, ArrowRight } from 'lucide-react'

function StatCard({ icon: Icon, label, value, color, loading }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        {loading
          ? <div className="skeleton h-7 w-12 rounded-lg mb-1" />
          : <p className="text-2xl font-semibold text-white leading-none">{value ?? 0}</p>
        }
        <p className="text-sm text-white/40 mt-1">{label}</p>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user, isAdmin } = useAuth()
  const [stats, setStats]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    taskApi.getStats()
      .then(res => setStats(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const statCards = [
    { icon: ListTodo,    label: 'Total Tasks',   value: stats?.total,      color: 'bg-brand-500' },
    { icon: Clock,       label: 'In Progress',   value: stats?.inProgress, color: 'bg-amber-500' },
    { icon: CheckSquare, label: 'Completed',     value: stats?.done,       color: 'bg-emerald-500' },
    { icon: Trophy,      label: 'To Do',         value: stats?.todo,       color: 'bg-violet-500' },
  ]

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="page-fade max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white">
          {greeting}, {user?.fullName || user?.username} 👋
        </h1>
        <p className="text-white/40 text-sm mt-1">
          Here's an overview of your tasks today.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(card => (
          <StatCard key={card.label} {...card} loading={loading} />
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-6">
          <h2 className="font-medium text-white mb-1">Quick Start</h2>
          <p className="text-sm text-white/40 mb-5">Create a task and stay on track.</p>
          <Link to="/tasks" className="btn-primary inline-flex">
            <Plus size={16} />
            New Task
          </Link>
        </div>

        <div className="card p-6">
          <h2 className="font-medium text-white mb-1">View All Tasks</h2>
          <p className="text-sm text-white/40 mb-5">Browse, filter, and manage everything.</p>
          <Link to="/tasks" className="btn-ghost inline-flex">
            Go to Tasks
            <ArrowRight size={16} />
          </Link>
        </div>

        {isAdmin && (
          <div className="card p-6 border-brand-500/20 md:col-span-2">
            <h2 className="font-medium text-white mb-1">Admin Panel</h2>
            <p className="text-sm text-white/40 mb-5">Manage all users and tasks across the platform.</p>
            <Link to="/admin" className="btn-ghost inline-flex">
              Open Admin Panel
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
