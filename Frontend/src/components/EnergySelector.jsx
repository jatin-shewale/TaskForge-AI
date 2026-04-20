import { FiBatteryCharging, FiSun, FiMoon } from 'react-icons/fi'

const levels = [
  {
    label: 'High',
    value: 'high',
    description: 'Deep work, tough decisions, long-focus blocks.',
    icon: FiSun,
    tone: 'from-amber-500/20 to-orange-500/10 border-amber-400/30 text-amber-100',
  },
  {
    label: 'Medium',
    value: 'medium',
    description: 'Balanced work with a steady pace.',
    icon: FiBatteryCharging,
    tone: 'from-sky-500/20 to-cyan-500/10 border-sky-400/30 text-sky-100',
  },
  {
    label: 'Low',
    value: 'low',
    description: 'Admin, light tasks, recovery-friendly scheduling.',
    icon: FiMoon,
    tone: 'from-emerald-500/20 to-teal-500/10 border-emerald-400/30 text-emerald-100',
  },
]

function EnergySelector({ value, onChange }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-200">Energy Mode</label>
        <span className="text-xs uppercase tracking-[0.24em] text-slate-500">{value}</span>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {levels.map((level) => {
          const Icon = level.icon
          const active = value === level.value

          return (
            <button
              key={level.value}
              type="button"
              onClick={() => onChange(level.value)}
              className={`rounded-[1.35rem] border bg-gradient-to-br p-4 text-left transition ${
                active
                  ? `${level.tone} shadow-glow scale-[1.01]`
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:bg-white/7'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/8">
                  <Icon className="text-lg" />
                </div>
                <div>
                  <p className="font-semibold">{level.label}</p>
                  <p className="text-xs uppercase tracking-[0.2em] text-inherit/60">
                    {level.value}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-300/90">{level.description}</p>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default EnergySelector
