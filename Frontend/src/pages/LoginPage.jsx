import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiArrowRight, FiLock, FiMail } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

function LoginPage() {
  const [email, setEmail] = useState('demo@taskforge.ai')
  const [password, setPassword] = useState('password123')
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

    try {
      const response = await api.post('/auth/login', { email, password })
      login(response.data.token)
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setError(error.message || 'Unable to sign in right now.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="glass-panel-strong relative overflow-hidden p-6 md:p-10">
          <div className="absolute inset-0 bg-taskforge-grid opacity-60" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.32em] text-sky-300/80">TaskForge AI</p>
              <h1 className="mt-4 max-w-xl text-4xl font-semibold leading-tight text-white md:text-6xl">
                Plan your day like a startup team, not a todo list.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-400 md:text-lg">
                Turn messy input into a prioritized, time-blocked, energy-aware schedule with streaks,
                analytics, and reflection.
              </p>
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-3">
              {[
                ['AI planner', 'Parser to scheduler'],
                ['Streak engine', 'Gamified consistency'],
                ['Focus mode', 'Distraction-free execution'],
              ].map(([title, desc]) => (
                <div key={title} className="rounded-[1.35rem] border border-white/10 bg-white/5 p-4">
                  <p className="font-medium text-white">{title}</p>
                  <p className="mt-1 text-sm text-slate-400">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="flex items-center">
          <div className="glass-panel-strong w-full p-6 md:p-10">
            <div className="mb-8">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Welcome back</p>
              <h2 className="mt-3 text-3xl font-semibold text-white">Sign in to TaskForge</h2>
              <p className="mt-2 text-sm text-slate-400">
                Use the demo credentials or connect your API-backed auth flow.
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <Field
                icon={FiMail}
                label="Email"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="demo@taskforge.ai"
              />
              <Field
                icon={FiLock}
                label="Password"
                type="password"
                value={password}
                onChange={setPassword}
                placeholder="password123"
              />

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-400 px-4 py-3.5 text-sm font-semibold text-slate-950 shadow-glow transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? 'Signing in...' : 'Enter TaskForge'}
                <FiArrowRight />
              </button>
            </form>

            {error ? (
              <div className="mt-4 rounded-[1.25rem] border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {error}
              </div>
            ) : null}

            <p className="mt-6 text-sm text-slate-400">
              New here?{' '}
              <Link className="font-medium text-sky-300 transition hover:text-sky-200" to="/signup">
                Create an account
              </Link>
            </p>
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

export default LoginPage
