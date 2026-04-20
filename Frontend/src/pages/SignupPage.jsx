import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiArrowRight, FiLock, FiMail, FiUserPlus } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

function SignupPage() {
  const [email, setEmail] = useState('founder@taskforge.ai')
  const [password, setPassword] = useState('password123')
  const [confirmPassword, setConfirmPassword] = useState('password123')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { login, user } = useAuth()

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true })
    }
  }, [navigate, user])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      setLoading(false)
      return
    }

    try {
      const response = await api.post('/auth/signup', { email, password })
      login(response.data.token)
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setError(error.message || 'Unable to create the account right now.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="flex items-center">
          <div className="glass-panel-strong w-full p-6 md:p-10">
            <div className="mb-8">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Get started</p>
              <h2 className="mt-3 text-3xl font-semibold text-white">Create your TaskForge workspace</h2>
              <p className="mt-2 text-sm text-slate-400">
                Build a productivity system that learns your habits and adapts your schedule automatically.
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <Field
                icon={FiMail}
                label="Work email"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="founder@taskforge.ai"
              />
              <Field
                icon={FiLock}
                label="Password"
                type="password"
                value={password}
                onChange={setPassword}
                placeholder="Create a secure password"
              />
              <Field
                icon={FiLock}
                label="Confirm password"
                type="password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="Repeat the password"
              />

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-400 px-4 py-3.5 text-sm font-semibold text-slate-950 shadow-glow transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? 'Creating account...' : 'Create account'}
                <FiUserPlus />
              </button>
            </form>

            {error ? (
              <div className="mt-4 rounded-[1.25rem] border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {error}
              </div>
            ) : null}

            <p className="mt-6 text-sm text-slate-400">
              Already have an account?{' '}
              <Link className="font-medium text-sky-300 transition hover:text-sky-200" to="/login">
                Sign in
              </Link>
            </p>
          </div>
        </section>

        <section className="glass-panel-strong relative overflow-hidden p-6 md:p-10">
          <div className="absolute inset-0 bg-taskforge-grid opacity-60" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.32em] text-sky-300/80">Startup-grade UX</p>
              <h1 className="mt-4 max-w-xl text-4xl font-semibold leading-tight text-white md:text-6xl">
                Notion clarity, Linear speed, AI intelligence.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-400 md:text-lg">
                Focus mode, calendar sync, streaks, analytics, reflections, and auto-replanning in one premium workspace.
              </p>
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-3">
              {[
                ['Multi-agent AI', 'Parse, prioritize, estimate, schedule'],
                ['Energy aware', 'High, medium, and low energy lanes'],
                ['Behavior engine', 'Learns your completion habits'],
              ].map(([title, desc]) => (
                <div key={title} className="rounded-[1.35rem] border border-white/10 bg-white/5 p-4">
                  <p className="font-medium text-white">{title}</p>
                  <p className="mt-1 text-sm text-slate-400">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function Field({ icon: Icon, label, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-300">{label}</span>
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 transition focus-within:border-sky-400/50 focus-within:ring-4 focus-within:ring-sky-500/10">
        <Icon className="text-slate-500" />
        <input
          {...props}
          className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
        />
      </div>
    </label>
  )
}

export default SignupPage
