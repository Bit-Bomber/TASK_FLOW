import React from 'react'
import { Pencil, Trash2, Calendar, Flag } from 'lucide-react'

const STATUS_CONFIG = {
  TODO:        { label: 'To Do',       classes: 'bg-slate-500/15 text-slate-400'   },
  IN_PROGRESS: { label: 'In Progress', classes: 'bg-amber-500/15 text-amber-400'   },
  DONE:        { label: 'Done',        classes: 'bg-emerald-500/15 text-emerald-400' },
}

const PRIORITY_CONFIG = {
  LOW:    { label: 'Low',    classes: 'bg-blue-500/15 text-blue-400'   },
  MEDIUM: { label: 'Medium', classes: 'bg-amber-500/15 text-amber-400' },
  HIGH:   { label: 'High',   classes: 'bg-red-500/15 text-red-400'    },
}

function formatDate(iso) {
  if (!iso) return null
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function TaskCard({ task, onEdit, onDelete }) {
  const status   = STATUS_CONFIG[task.status]   || STATUS_CONFIG.TODO
  const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.MEDIUM
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE'

  return (
    <div className="card p-4 hover:border-white/[0.13] transition-all duration-200 group">
      {/* Badges row */}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className={`badge ${status.classes}`}>{status.label}</span>
        <span className={`badge ${priority.classes}`}>
          <Flag size={10} />
          {priority.label}
        </span>
        {isOverdue && (
          <span className="badge bg-red-500/15 text-red-400">Overdue</span>
        )}
      </div>

      {/* Title */}
      <h3 className={`font-medium text-sm leading-snug mb-1 ${task.status === 'DONE' ? 'line-through text-white/30' : 'text-white'}`}>
        {task.title}
      </h3>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-white/40 leading-relaxed mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/[0.06]">
        <div className="flex items-center gap-1.5 text-xs text-white/30">
          {task.dueDate && (
            <>
              <Calendar size={11} />
              <span className={isOverdue ? 'text-red-400' : ''}>{formatDate(task.dueDate)}</span>
            </>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg hover:bg-brand-500/15 text-white/30 hover:text-brand-400 transition-colors"
            title="Edit"
          >
            <Pencil size={13} />
          </button>
          <button
            onClick={() => onDelete(task)}
            className="p-1.5 rounded-lg hover:bg-red-500/15 text-white/30 hover:text-red-400 transition-colors"
            title="Delete"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  )
}
