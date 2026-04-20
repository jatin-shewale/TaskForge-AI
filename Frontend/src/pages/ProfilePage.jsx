import { FiArrowLeft, FiCalendar, FiGlobe, FiLogOut, FiShield, FiZap } from 'react-icons/fi'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-6 text-slate-100 md:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200 transition hover:bg-white/10"
          >
            <FiArrowLeft />
            Back to dashboard
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100 transition hover:bg-rose-500/15"
          >
            <FiLogOut />
            Logout
          </button>
        </div>

        <section className="glass-panel-strong p-6 md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Account</p>
              <h1 className="mt-3 text-3xl font-semibold text-white">{user?.name || 'TaskForge Operator'}</h1>
              <p className="mt-2 max-w-2xl text-slate-400">
                Fine-tune your workflow preferences, calendar sync, and energy settings from one place.
              </p>
            </div>
            <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-500/15 text-sky-300">
                  <FiZap />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Signed in as</p>
                  <p className="font-semibold text-white">{user?.email || 'demo@taskforge.ai'}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="glass-panel p-6">
            <h2 className="text-xl font-semibold text-white">Productivity settings</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <ProfileTile
                icon={FiZap}
                title="Energy-based scheduling"
                description="High, medium, and low energy modes adapt your day automatically."
              />
              <ProfileTile
                icon={FiCalendar}
                title="Calendar integration"
                description="Connect Google Calendar to avoid conflicts and protect deep work."
              />
              <ProfileTile
                icon={FiShield}
                title="Burnout detection"
                description="The AI warns when your schedule is overloaded and suggests recovery blocks."
              />
              <ProfileTile
                icon={FiGlobe}
                title="Offline-first PWA"
                description="Continue planning even when the network is unstable."
              />
            </div>
          </section>

          <section className="glass-panel p-6">
            <h2 className="text-xl font-semibold text-white">Current goals</h2>
            <div className="mt-5 space-y-3">
              {[
                'Ship the core AI planning flow',
                'Improve streak consistency',
                'Sync calendar events without conflicts',
              ].map((goal) => (
                <div key={goal} className="rounded-[1.25rem] border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
                  {goal}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function ProfileTile({ icon: Icon, title, description }) {
  return (
    <div className="rounded-[1.35rem] border border-white/10 bg-slate-950/50 p-4">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/5 text-sky-300">
          <Icon />
        </div>
        <div>
          <h3 className="font-medium text-white">{title}</h3>
          <p className="mt-1 text-sm text-slate-400">{description}</p>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
