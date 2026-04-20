import { FiCalendar, FiZap, FiAward } from 'react-icons/fi'

function StreakCard({ streak }) {
  const current = streak?.current ?? 0
  const longest = streak?.longest ?? 0
  const xp = streak?.xp ?? 0
  const level = streak?.level ?? 1
  const heatmap = streak?.heatmap ?? Array.from({ length: 28 }, (_, index) => (index % 3 === 0 ? 3 : index % 5 === 0 ? 2 : 1))

  return (
    <div className="glass-panel p-5 md:p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Momentum</p>
          <h3 className="mt-2 text-xl font-semibold text-white">Streak Engine</h3>
        </div>
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-orange-500/25 to-rose-500/25 text-2xl text-orange-300">
          <FiZap />
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <Metric icon={FiZap} label="Current" value={`${current} days`} tone="text-orange-300" />
        <Metric icon={FiAward} label="Longest" value={`${longest} days`} tone="text-sky-300" />
        <Metric icon={FiCalendar} label="XP" value={`${xp}`} tone="text-emerald-300" />
      </div>

      <div className="mt-5 rounded-[1.35rem] border border-white/10 bg-slate-950/60 p-4">
        <div className="mb-3 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-slate-500">
          <span>30-day heatmap</span>
          <span>Level {level}</span>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {heatmap.map((day, index) => (
            <div
              key={index}
              className={`aspect-square rounded-md border border-white/5 ${
                day >= 3
                  ? 'bg-emerald-400/90'
                  : day === 2
                    ? 'bg-sky-400/70'
                    : day === 1
                      ? 'bg-slate-600/70'
                      : 'bg-slate-900/80'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function Metric({ icon: Icon, label, value, tone }) {
  return (
    <div className="rounded-[1.2rem] border border-white/10 bg-white/5 p-4">
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-500">
        <Icon className={tone} />
        <span>{label}</span>
      </div>
      <p className={`mt-3 text-2xl font-semibold ${tone}`}>{value}</p>
    </div>
  )
}

export default StreakCard
