const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

function buildDemoToken(email) {
  const payload = {
    email,
    name: email.split('@')[0],
    sub: email,
    role: 'user',
    demo: true,
  }
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
  return `taskforge.${encoded}.local`
}

function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padding = '='.repeat((4 - (normalized.length % 4)) % 4)
  return normalized + padding
}

function decodeTaskforgeToken(token) {
  if (!token || typeof token !== 'string') return null
  const parts = token.split('.')
  const encoded = parts.length >= 2 ? parts[1] : token

  try {
    const payload = atob(decodeBase64Url(encoded))
    return JSON.parse(decodeURIComponent(escape(payload)))
  } catch {
    return null
  }
}

function localPlan(payload = {}) {
  const rawText = `${payload.input || ''} ${payload.weekly_goals || ''}`.trim()
  const seedTasks = rawText
    ? rawText
        .split(/[\n,.;]+/)
        .map((item) => item.trim())
        .filter(Boolean)
    : ['Deep work block', 'Reply to priority messages', 'Review goals', 'Wrap-up and reflection']

  const priorities = ['P0', 'P1', 'P2', 'P3']
  const startHour = payload.energy_level === 'high' ? 8 : payload.energy_level === 'low' ? 10 : 9

  const tasks = seedTasks.slice(0, 6).map((task, index) => {
    const priority = priorities[Math.min(index, priorities.length - 1)]
    const estimated_time = [90, 60, 45, 30][Math.min(index, 3)]
    const start = String(startHour + index).padStart(2, '0')
    const end = String(startHour + index + Math.max(1, Math.round(estimated_time / 60))).padStart(2, '0')
    return {
      id: `${Date.now()}-${index}`,
      task,
      priority,
      estimated_time,
      completed: false,
      time: `${start}:00 - ${end}:00`,
      block: index < 2 ? 'Deep Work' : index < 4 ? 'Operations' : 'Wind Down',
    }
  })

  return {
    summary: 'A focused plan that balances deep work, admin, and recovery blocks.',
    burnout_warning: tasks.length >= 5,
    suggestions: [
      'Protect the first two blocks for deep work.',
      'Take a 10 minute reset after every two tasks.',
    ],
    tasks,
    schedule: tasks,
    reflection: {
      summary:
        'You stayed within the target range and kept the day structured around your highest-value work.',
      suggestions: [
        'Finish one medium task before switching contexts.',
        'Move lower-energy tasks into the later afternoon.',
      ],
    },
  }
}

async function request(method, path, data) {
  const url = `${API_BASE_URL}${path}`
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  }

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  if (token) {
    options.headers.Authorization = `Bearer ${token}`
  }

  if (data !== undefined) {
    options.body = JSON.stringify(data)
  }

  try {
    const response = await fetch(url, options)
    if (!response.ok) {
      if ([404, 502, 503].includes(response.status)) {
        throw new Error(`Fallback requested for ${path}`)
      }
      const errorPayload = await response.json().catch(() => ({}))
      throw new Error(errorPayload.detail || `Request failed with status ${response.status}`)
    }
    return { data: await response.json() }
  } catch (error) {
    if (path === '/auth/signup' || path === '/auth/login') {
      const email = data?.email || 'demo@taskforge.ai'
      return { data: { token: buildDemoToken(email), user: decodeTaskforgeToken(buildDemoToken(email)) } }
    }

    if (path === '/plan') {
      return { data: localPlan(data) }
    }

    if (path === '/analytics') {
      return {
        data: {
          tasks_completed: 18,
          productivity_score: 84,
          focus_time: 315,
          weekly_trend: [45, 52, 68, 73, 81, 76, 84],
        },
      }
    }

    if (path === '/history') {
      return {
        data: [
          {
            id: 'history-1',
            task: 'Ship landing page iteration',
            priority: 'P1',
            estimated_time: 90,
            completed: true,
            time: '09:00 - 10:30',
            block: 'Deep Work',
          },
        ],
      }
    }

    if (path === '/streak/update') {
      return {
        data: {
          current_streak: 12,
          longest_streak: 28,
          last_active_date: new Date().toISOString().slice(0, 10),
        },
      }
    }

    if (path === '/reflection') {
      return {
        data: {
          summary: 'You executed your plan with strong focus and room for one fewer context switch.',
          suggestions: [
            'Batch messages into two review windows.',
            'Keep the biggest task before lunch.',
          ],
        },
      }
    }

    throw error
  }
}

const api = {
  get: (path) => request('GET', path),
  post: (path, data) => request('POST', path, data),
  buildDemoToken,
  decodeTaskforgeToken,
}

export default api
