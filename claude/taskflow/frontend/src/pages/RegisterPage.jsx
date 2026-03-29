import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Eye, EyeOff, Zap, UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    username: '', email: '', password: '', fullName: ''
  })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [errors, setErrors]     = useState({})

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setErrors(er => ({ ...er, [e.target.name]: '' }))
  }

  const validate = () => {
    const errs = {}
    if (!form.username.trim() || form.username.length < 3) errs.username = 'Username must be at least 3 characters'
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))  errs.email    = 'Valid email is required'
    if (form.password.length < 6)                          errs.password = 'Password must be at least 6 characters'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      await register(form)
      toast.success('Account created! Welcome to TaskFlow 🎉')
      navigate('/dashboard')
    } catch (err) {
      const data = err.response?.data
      if (data?.data && typeof data.data === 'object') {
        setErrors(data.data)
      } else {
        toast.error(data?.message || 'Registration failed.')
      }
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { name: 'fullName',  label: 'Full Name',  placeholder: 'Jane Doe',         type: 'text',     optional: true },
    { name: 'username',  label: 'Username',   placeholder: 'jane_doe',          type: 'text'  },
    { name: 'email',     label: 'Email',      placeholder: 'jane@example.com',  type: 'email' },
  ]

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-surface-950">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-brand-500/10 blur-[120px]" />
      </div>

      <div className="w-full max-w-md page-fade">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-brand-500 rounded-2xl mb-4 shadow-lg shadow-brand-500/30">
            <Zap size={22} className="text-white" />
          </div>
          <h1 className="text-2xl font-semibold text-white">Create an account</h1>
          <p className="text-white/40 text-sm mt-1">Start managing your tasks today</p>
        </div>

        <div className="card p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map(({ name, label, placeholder, type, optional }) => (
              <div key={name}>
                <label className="block text-sm text-white/60 mb-1.5">
                  {label}
                  {optional && <span className="ml-1 text-white/25 text-xs">(optional)</span>}
                </label>
                <input
                  name={name}
                  type={type}
                  value={form[name]}
                  onChange={handleChange}
                  className={`input-field ${errors[name] ? 'border-red-500/60' : ''}`}
                  placeholder={placeholder}
                />
                {errors[name] && <p className="text-red-400 text-xs mt-1">{errors[name]}</p>}
              </div>
            ))}

            <div>
              <label className="block text-sm text-white/60 mb-1.5">Password</label>
              <div className="relative">
                <input
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  className={`input-field pr-11 ${errors.password ? 'border-red-500/60' : ''}`}
                  placeholder="Min. 6 characters"
                />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            </div>

            <button type="submit" className="btn-primary w-full mt-2" disabled={loading}>
              {loading
                ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating account…</>
                : <><UserPlus size={16} />Create Account</>
              }
            </button>
          </form>

          <p className="text-center text-sm text-white/40 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
