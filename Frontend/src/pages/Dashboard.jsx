import { useEffect, useState } from 'react'
import {
  FiActivity,
  FiArrowRight,
  FiBell,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiHome,
  FiLogOut,
  FiMenu,
  FiMessageSquare,
  FiMoon,
  FiPlay,
  FiRefreshCw,
  FiSettings,
  FiUser,
  FiZap,
} from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import TaskInput from '../components/TaskInput'
import EnergySelector from '../components/EnergySelector'
import GoalInput from '../components/GoalInput'
import StreakCard from '../components/StreakCard'
import ScheduleTimeline from '../components/ScheduleTimeline'
import AnalyticsChart from '../components/AnalyticsChart'
import FocusModeButton from '../components/FocusModeButton'

const storage = {
  tasks: 'taskforge.tasks',
  schedule: 'taskforge.schedule',
  streak: 'taskforge.streak',
  analytics: 'taskforge.analytics',
  goals: 'taskforge.goals',
  reflection: 'taskforge.reflection',
}

const demoTasks = [
  { id: 1, task: 'Ship onboarding flow', priority: 'P1', estimated_time: 90, completed: false, time: '09:00 - 10:30', block: 'Deep Work' },
  { id: 2, task: 'Reply to priority messages', priority: 'P2', estimated_time: 30, completed: false, time: '10:45 - 11:15', block: 'Operations' },
  { id: 3, task: 'Review weekly goals', priority: 'P2', estimated_time: 45, completed: true, time: '13:00 - 13:45', block: 'Planning' },
  { id: 4, task: 'Design system cleanup', priority: 'P3', estimated_time: 60, completed: false, time: '15:00 - 16:00', block: 'Build' },
]

const demoAnalytics = {
  tasks_completed: 18,
  productivity_score: 84,
  focus_time: 315,
  weekly_trend: [45, 52, 58, 64, 73, 78, 84],
}

const demoStreak = {
  current: 12,
  longest: 28,
  xp: 780,
  level: 5,
  heatmap: Array.from({ length: 28 }, (_, index) => (index % 7 === 0 ? 3 : index % 4 === 0 ? 2 : 1)),
}

const demoReflection = {
  summary:
    'You protected deep work well today. The strongest improvement opportunity is reducing task switching after lunch.',
  suggestions: [
    'Keep the first hour for your hardest task.',
    'Push low-value admin into a single batch window.',
  ],
}

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function persistJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

function computeAnalytics(tasks) {
  const completed = tasks.filter((task) => task.completed).length
  const productivity = Math.min(100, Math.round(68 + completed * 3 + tasks.length * 2))
  const focusTime = tasks.reduce((total, task) => total + (task.completed ? Number(task.estimated_time || 30) : 20), 0)
  const trend = [48, 54, 60, 66, 72, 78, 82].map((value, index) => Math.min(100, value + index * 2 + completed))

  return {
    tasks_completed: completed,
    productivity_score: productivity,
    focus_time: focusTime,
    weekly_trend: trend,
  }
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [taskInput, setTaskInput] = useState('')
  const [energyLevel, setEnergyLevel] = useState('medium')
  const [weeklyGoals, setWeeklyGoals] = useState(() => localStorage.getItem(storage.goals) || 'Ship the AI planning loop, polish dashboard, sync calendar')
  const [tasks, setTasks] = useState(() => readJSON(storage.tasks, demoTasks))
  const [schedule, setSchedule] = useState(() => readJSON(storage.schedule, demoTasks))
  const [streak, setStreak] = useState(() => readJSON(storage.streak, demoStreak))
  const [analytics, setAnalytics] = useState(() => readJSON(storage.analytics, demoAnalytics))
  const [reflection, setReflection] = useState(() => readJSON(storage.reflection, demoReflection))
  const [isGenerating, setIsGenerating] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [focusOpen, setFocusOpen] = useState(false)
  const [focusRunning, setFocusRunning] = useState(false)
  const [focusSeconds, setFocusSeconds] = useState(25 * 60)
  const [section, setSection] = useState('dashboard')

  useEffect(() => {
    persistJSON(storage.tasks, tasks)
  }, [tasks])

  useEffect(() => {
    persistJSON(storage.schedule, schedule)
  }, [schedule])

  useEffect(() => {
    persistJSON(storage.streak, streak)
  }, [streak])

  useEffect(() => {
    persistJSON(storage.analytics, analytics)
  }, [analytics])

  useEffect(() => {
    persistJSON(storage.reflection, reflection)
  }, [reflection])

  useEffect(() => {
    persistJSON(storage.goals, weeklyGoals)
  }, [weeklyGoals])

  useEffect(() => {
    if (!focusOpen || !focusRunning) return undefined

    const timer = window.setInterval(() => {
      setFocusSeconds((current) => {
        if (current <= 1) {
          setFocusRunning(false)
          return 25 * 60
        }
        return current - 1
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [focusOpen, focusRunning])

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const addTask = () => {
    if (!taskInput.trim()) return

    const nextTask = {
      id: Date.now(),
      task: taskInput.trim(),
      priority: energyLevel === 'high' ? 'P1' : 'P2',
      estimated_time: energyLevel === 'high' ? 60 : energyLevel === 'low' ? 30 : 45,
      completed: false,
      time: 'Flexible',
      block: 'Inbox',
    }

    const nextTasks = [nextTask, ...tasks]
    setTasks(nextTasks)
    setAnalytics(computeAnalytics(nextTasks))
    setTaskInput('')
  }

  const handleVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setTaskInput((current) => `${current} ${'Draft a voice note for the planner'}`.trim())
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.interimResults = false
    recognition.continuous = false
    setIsListening(true)
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setTaskInput((current) => `${current} ${transcript}`.trim())
    }
    recognition.onend = () => setIsListening(false)
    recognition.onerror = () => setIsListening(false)
    recognition.start()
  }

  const generatePlan = async () => {
    setIsGenerating(true)
    try {
      const response = await api.post('/plan', {
        input: taskInput || tasks.map((task) => task.task).join(', '),
        energy_level: energyLevel,
        weekly_goals: weeklyGoals,
      })

      const nextTasks = response.data.tasks || tasks
      setTasks(nextTasks)
      setSchedule(response.data.schedule || nextTasks)
      setReflection(response.data.reflection || demoReflection)
      setAnalytics(computeAnalytics(nextTasks))
      setStreak((current) => ({
        ...current,
        current: current.current + 1,
        longest: Math.max(current.longest, current.current + 1),
        xp: current.xp + 40,
        heatmap: [...current.heatmap.slice(1), 3],
      }))
    } finally {
      setIsGenerating(false)
    }
  }

  const markComplete = (taskId) => {
    const nextTasks = tasks.map((task) =>
      task.id === taskId ? { ...task, completed: !task.completed } : task,
    )
    setTasks(nextTasks)
    setSchedule(nextTasks)
    setAnalytics(computeAnalytics(nextTasks))
    setStreak((current) => ({
      ...current,
      xp: current.xp + 10,
      current: nextTasks.some((task) => task.completed) ? current.current + 1 : current.current,
      longest: Math.max(current.longest, current.current + 1),
    }))
  }

  const syncReflection = async () => {
    const response = await api.post('/reflection', { tasks, weekly_goals: weeklyGoals })
    setReflection(response.data)
  }

  const burnoutWarning = tasks.length > 5 || analytics.productivity_score < 70

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-80 shrink-0 border-r border-white/10 bg-slate-950/80 p-6 backdrop-blur-xl xl:flex xl:flex-col">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-400 font-bold text-slate-950">
              TF
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">TaskForge AI</p>
              <h1 className="text-xl font-semibold text-white">Productivity cockpit</h1>
            </div>
          </div>

          <nav className="mt-8 space-y-2">
            <SidebarLink active={section === 'dashboard'} icon={FiHome} label="Dashboard" onClick={() => setSection('dashboard')} />
            <SidebarLink active={section === 'analytics'} icon={FiActivity} label="Analytics" onClick={() => setSection('analytics')} />
            <SidebarLink
              active={section === 'focus'}
              icon={FiMoon}
              label="Focus mode"
              onClick={() => {
                setSection('focus')
                setFocusOpen(true)
              }}
            />
            <SidebarLink active={section === 'profile'} icon={FiUser} label="Profile" onClick={() => navigate('/profile')} />
            <SidebarLink active={section === 'settings'} icon={FiSettings} label="Settings" onClick={() => setSection('settings')} />
          </nav>

          <div className="mt-8 rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Today</p>
            <div className="mt-4 space-y-3">
              <StatLine label="Tasks" value={tasks.length} />
              <StatLine label="Focus" value={`${Math.floor(analytics.focus_time / 60)}h`} />
              <StatLine label="XP" value={streak.xp} />
            </div>
          </div>

          <div className="mt-auto pt-6">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-100 transition hover:bg-rose-500/15"
            >
              <FiLogOut />
              Sign out
            </button>
          </div>
        </aside>

        <main className="relative flex-1 overflow-hidden">
          <div className="border-b border-white/10 bg-slate-950/75 px-4 py-4 backdrop-blur-xl md:px-6 xl:hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-slate-500">TaskForge AI</p>
                <p className="text-sm text-slate-300">{user?.name || 'Builder'}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFocusOpen(true)}
                  className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-slate-200"
                >
                  <FiPlay />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/profile')}
                  className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-slate-200"
                >
                  <FiMenu />
                </button>
              </div>
            </div>
          </div>

          <div className="h-full overflow-y-auto px-4 py-5 pb-28 md:px-6 xl:px-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto max-w-7xl space-y-6"
            >
              <section className="glass-panel-strong relative overflow-hidden p-6 md:p-8">
                <div className="absolute inset-0 bg-taskforge-grid opacity-50" />
                <div className="relative z-10 flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
                  <div className="max-w-3xl">
                    <p className="text-xs uppercase tracking-[0.32em] text-sky-300/80">Daily operating system</p>
                    <h2 className="mt-3 text-3xl font-semibold text-white md:text-5xl">
                      Good {greeting()}, {user?.name || 'Builder'}.
                    </h2>
                    <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 md:text-base">
                      Feed TaskForge a messy input, choose your energy level, and let the agent system build a structured
                      day with task priority, time blocks, and reflection.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <FocusModeButton isActive={focusOpen} onToggle={setFocusOpen} />
                    <button
                      type="button"
                      onClick={syncReflection}
                      className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/8"
                    >
                      <FiRefreshCw />
                      Refresh reflection
                    </button>
                  </div>
                </div>
              </section>

              <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <KpiCard icon={FiCheckCircle} label="Tasks completed" value={analytics.tasks_completed} accent="text-emerald-300" />
                <KpiCard icon={FiZap} label="Productivity score" value={`${analytics.productivity_score}%`} accent="text-sky-300" />
                <KpiCard icon={FiClock} label="Focus time" value={`${Math.floor(analytics.focus_time / 60)}h ${analytics.focus_time % 60}m`} accent="text-cyan-300" />
                <KpiCard icon={FiBell} label="Burnout signal" value={burnoutWarning ? 'Watch load' : 'Healthy'} accent={burnoutWarning ? 'text-amber-300' : 'text-emerald-300'} />
              </section>

              <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
                <TaskInput
                  value={taskInput}
                  onChange={setTaskInput}
                  onAdd={addTask}
                  onVoice={handleVoice}
                  isListening={isListening}
                />

                <div className="space-y-6">
                  <div className="glass-panel p-5 md:p-6">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Planning engine</p>
                        <h3 className="mt-2 text-xl font-semibold text-white">Generate my day</h3>
                      </div>
                      <FiArrowRight className="text-sky-300" />
                    </div>

                    <div className="mt-5 space-y-5">
                      <EnergySelector value={energyLevel} onChange={setEnergyLevel} />
                      <GoalInput value={weeklyGoals} onChange={setWeeklyGoals} />

                      <button
                        type="button"
                        onClick={generatePlan}
                        disabled={isGenerating}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-400 px-4 py-3.5 text-sm font-semibold text-slate-950 shadow-glow transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {isGenerating ? 'Generating...' : 'Generate My Day'}
                        <FiArrowRight />
                      </button>
                    </div>
                  </div>

                  {burnoutWarning ? (
                    <div className="rounded-[1.5rem] border border-amber-400/20 bg-amber-500/10 p-5 text-sm text-amber-100">
                      <p className="font-semibold">Burnout detection</p>
                      <p className="mt-2 text-amber-50/80">
                        This plan is getting dense. TaskForge recommends inserting a break and moving one low-priority item to tomorrow.
                      </p>
                    </div>
                  ) : null}
                </div>
              </section>

              <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
                <div className="glass-panel p-5 md:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Timeline</p>
                      <h3 className="mt-2 text-xl font-semibold text-white">Schedule view</h3>
                    </div>
                    <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-400">
                      Drag and drop ready
                    </div>
                  </div>

                  <div className="mt-5">
                    <ScheduleTimeline schedule={schedule} onTaskComplete={markComplete} />
                  </div>
                </div>

                <div className="space-y-6">
                  <StreakCard streak={streak} />
                  <div className="glass-panel p-5 md:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Reflection</p>
                        <h3 className="mt-2 text-xl font-semibold text-white">AI daily review</h3>
                      </div>
                      <FiMessageSquare className="text-sky-300" />
                    </div>
                    <p className="mt-4 text-sm leading-7 text-slate-300">{reflection.summary}</p>
                    <div className="mt-4 space-y-3">
                      {(reflection.suggestions || []).map((suggestion) => (
                        <div key={suggestion} className="rounded-[1.25rem] border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
                          {suggestion}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                <div className="glass-panel p-5 md:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Summary</p>
                      <h3 className="mt-2 text-xl font-semibold text-white">Today's plan</h3>
                    </div>
                    <FiCalendar className="text-sky-300" />
                  </div>
                  <div className="mt-5 space-y-3">
                    {tasks.slice(0, 4).map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => markComplete(task.id)}
                        className="flex w-full items-center justify-between rounded-[1.25rem] border border-white/10 bg-slate-950/50 px-4 py-3 text-left transition hover:bg-white/5"
                      >
                        <div>
                          <p className="text-sm font-medium text-white">{task.task}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {task.block || 'Task'} - {task.estimated_time} min
                          </p>
                        </div>
                        <span className={`text-xs uppercase tracking-[0.2em] ${task.completed ? 'text-emerald-300' : 'text-slate-500'}`}>
                          {task.completed ? 'Done' : task.priority}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <AnalyticsChart data={analytics} />
              </section>
            </motion.div>
          </div>

          <div className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-slate-950/85 px-3 py-3 backdrop-blur-xl xl:hidden">
            <div className="grid grid-cols-4 gap-2">
              <MobileNavButton icon={FiHome} label="Home" active={section === 'dashboard'} onClick={() => setSection('dashboard')} />
              <MobileNavButton icon={FiActivity} label="Charts" active={section === 'analytics'} onClick={() => setSection('analytics')} />
              <MobileNavButton icon={FiMoon} label="Focus" active={focusOpen} onClick={() => setFocusOpen(true)} />
              <MobileNavButton icon={FiUser} label="Profile" active={false} onClick={() => navigate('/profile')} />
            </div>
          </div>
        </main>
      </div>

      {focusOpen ? (
        <div className="fixed inset-0 z-30 grid place-items-center bg-slate-950/90 px-4 backdrop-blur-xl">
          <div className="glass-panel-strong w-full max-w-2xl p-6 md:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Focus mode</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Pomodoro session</h2>
              </div>
              <button
                type="button"
                onClick={() => setFocusOpen(false)}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200"
              >
                Close
              </button>
            </div>

            <div className="mt-8 grid place-items-center rounded-[1.75rem] border border-white/10 bg-slate-950/60 px-6 py-10">
              <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Remaining</p>
              <p className="mt-4 text-6xl font-semibold tracking-tight text-white md:text-7xl">
                {formatTime(focusSeconds)}
              </p>
              <p className="mt-4 max-w-lg text-center text-sm leading-7 text-slate-400">
                Work in a single uninterrupted block. TaskForge keeps the interface clean and nudges you to rest when the timer ends.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setFocusRunning((current) => !current)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950"
                >
                  {focusRunning ? 'Pause' : 'Start'}
                  <FiPlay />
                </button>
                <button
                  type="button"
                  onClick={() => setFocusSeconds(25 * 60)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-200"
                >
                  Reset
                  <FiRefreshCw />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'morning'
  if (hour < 18) return 'afternoon'
  return 'evening'
}

function SidebarLink({ icon: Icon, label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm transition ${
        active
          ? 'border border-sky-400/20 bg-sky-500/12 text-white'
          : 'border border-transparent text-slate-400 hover:border-white/10 hover:bg-white/5 hover:text-slate-200'
      }`}
    >
      <Icon className={active ? 'text-sky-300' : 'text-slate-500'} />
      <span>{label}</span>
    </button>
  )
}

function StatLine({ label, value }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-white">{value}</span>
    </div>
  )
}

function KpiCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="glass-panel p-5">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/5 text-sky-300">
          <Icon />
        </div>
        <div>
          <p className="text-sm text-slate-400">{label}</p>
          <p className={`mt-1 text-2xl font-semibold ${accent}`}>{value}</p>
        </div>
      </div>
    </div>
  )
}

function MobileNavButton({ icon: Icon, label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-1 rounded-2xl px-3 py-2 text-xs transition ${
        active ? 'bg-sky-500/15 text-sky-200' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
      }`}
    >
      <Icon className="text-lg" />
      <span>{label}</span>
    </button>
  )
}

export default Dashboard
