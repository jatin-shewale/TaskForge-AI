import { FiBarChart2, FiClock, FiCheckCircle } from 'react-icons/fi'

function AnalyticsChart({ data = {} }) {
  const tasksCompleted = data.tasks_completed ?? 0
  const productivityScore = data.productivity_score ?? 0
  const focusTime = data.focus_time ?? 0
  const weeklyTrend = data.weekly_trend ?? [45, 52, 58, 61, 73, 78, 84]
  const highest = Math.max(...weeklyTrend, 1)

  return (
    <div className="glass-panel p-5 md:p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Insights</p>
          <h3 className="mt-2 text-xl font-semibold text-white">Analytics Dashboard</h3>
        </div>
        <FiBarChart2 className="text-2xl text-sky-300" />
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <Metric
          icon={FiCheckCircle}
          label="Tasks completed"
          value={`${tasksCompleted}`}
          detail="This week"
        />
        <Metric
          icon={FiBarChart2}
          label="Productivity score"
          value={`${productivityScore}%`}
          detail="Focus + execution"
        />
        <Metric
          icon={FiClock}
          label="Focus time"
          value={`${Math.floor(focusTime / 60)}h ${focusTime % 60}m`}
          detail="Deep work logged"
        />
      </div>

      <div className="mt-5 rounded-[1.35rem] border border-white/10 bg-slate-950/60 p-4">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-medium text-slate-200">Weekly trend</p>
          <span className="text-xs uppercase tracking-[0.2em] text-slate-500">Last 7 days</span>
        </div>
        <div className="flex h-44 items-end gap-3">
          {weeklyTrend.map((value, index) => {
            const height = Math.max(12, (value / highest) * 100)
            return (
              <div key={index} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex h-full w-full items-end">
                  <div
                    className="w-full rounded-t-2xl bg-gradient-to-t from-sky-500 via-cyan-400 to-emerald-300 shadow-glow transition hover:scale-[1.02]"
                    style={{ height: `${height}%` }}
                  />
                </div>
                <span className="text-[11px] text-slate-500">{['M', 'T', 'W', 'T', 'F', 'S', 'S'][index]}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Metric({ icon: Icon, label, value, detail }) {
  return (
    <div className="rounded-[1.35rem] border border-white/10 bg-white/5 p-4">
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-500">
        <Icon className="text-sky-300" />
        <span>{label}</span>
      </div>
      <p className="mt-3 text-2xl font-semibold text-white">{value}</p>
      <p className="mt-1 text-sm text-slate-400">{detail}</p>
    </div>
  )
}

export default AnalyticsChart
