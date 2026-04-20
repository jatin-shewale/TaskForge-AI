import { FiCheckCircle, FiClock, FiSunrise, FiSunset } from 'react-icons/fi'

const blocks = [
  { label: 'Morning', start: 6, end: 10, icon: FiSunrise },
  { label: 'Focus', start: 10, end: 13, icon: FiClock },
  { label: 'Afternoon', start: 13, end: 17, icon: FiClock },
  { label: 'Evening', start: 17, end: 21, icon: FiSunset },
]

function toHour(timeString) {
  if (!timeString) return null
  const hour = Number.parseInt(String(timeString).slice(0, 2), 10)
  return Number.isNaN(hour) ? null : hour
}

function ScheduleTimeline({ schedule = [], onTaskComplete }) {
  const grouped = blocks.map((block) => ({
    ...block,
    tasks: schedule.filter((task) => {
      const hour = toHour(task.time || task.start_time)
      return hour !== null && hour >= block.start && hour < block.end
    }),
  }))

  return (
    <div className="space-y-4">
      {grouped.map((block) => {
        const Icon = block.icon
        return (
          <section key={block.label} className="rounded-[1.5rem] border border-white/10 bg-slate-950/55 p-4 md:p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/5 text-sky-300">
                  <Icon />
                </div>
                <div>
                  <h4 className="text-base font-semibold text-white">{block.label}</h4>
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                    {block.start.toString().padStart(2, '0')}:00 - {block.end.toString().padStart(2, '0')}:00
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                {block.tasks.length} tasks
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {block.tasks.length === 0 ? (
                <div className="rounded-[1.25rem] border border-dashed border-white/10 bg-white/3 px-4 py-6 text-center text-sm text-slate-500">
                  No tasks scheduled here yet.
                </div>
              ) : (
                block.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex flex-col gap-3 rounded-[1.35rem] border border-white/10 bg-white/5 p-4 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => onTaskComplete(task.id)}
                        className={`mt-0.5 grid h-9 w-9 place-items-center rounded-full border transition ${
                          task.completed
                            ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-300'
                            : 'border-white/10 bg-slate-950/40 text-slate-400 hover:border-sky-400/40 hover:text-sky-300'
                        }`}
                      >
                        <FiCheckCircle />
                      </button>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-white">{task.task}</p>
                          <PriorityBadge priority={task.priority} />
                        </div>
                        <p className="mt-1 text-sm text-slate-400">
                          {task.time || task.start_time || 'Flexible'} • {task.estimated_time ?? task.estimated_minutes ?? 30} min
                        </p>
                      </div>
                    </div>

                    <div className="text-sm text-slate-400">
                      <p className="font-medium text-slate-200">{task.block || block.label}</p>
                      <p>{task.completed ? 'Completed' : 'Ready to execute'}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function PriorityBadge({ priority }) {
  const palette = {
    P0: 'bg-rose-500/20 text-rose-200 border-rose-400/30',
    P1: 'bg-orange-500/20 text-orange-200 border-orange-400/30',
    P2: 'bg-amber-500/20 text-amber-100 border-amber-400/30',
    P3: 'bg-emerald-500/20 text-emerald-100 border-emerald-400/30',
  }

  return (
    <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${palette[priority] || palette.P2}`}>
      {priority || 'P2'}
    </span>
  )
}

export default ScheduleTimeline
