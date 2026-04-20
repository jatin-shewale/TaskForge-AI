from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
from datetime import date, datetime, timedelta
from typing import Any

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from agents.parser_agent import run_parser
from agents.priority_agent import run_priority
from agents.scheduler_agent import run_scheduler
from agents.summarizer_agent import run_time_estimation
from core.database import execute, init_db, query_all, query_one
from models.schema import (
    AuthRequest,
    AuthResponse,
    PlanRequest,
    PlanResponse,
    ReflectionRequest,
    ReflectionResponse,
    ScheduleItem,
    Streak,
    Task,
)

SECRET_KEY = os.getenv('TASKFORGE_SECRET_KEY', 'taskforge-dev-secret')
TOKEN_TTL_DAYS = int(os.getenv('TASKFORGE_TOKEN_TTL_DAYS', '14'))

app = FastAPI(title='TaskForge AI API', version='1.0.0')
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:4173',
        'http://127.0.0.1:4173',
    ],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


@app.on_event('startup')
def on_startup() -> None:
    init_db()


def _b64url_encode(payload: dict[str, Any]) -> str:
    raw = json.dumps(payload, separators=(',', ':'), sort_keys=True).encode('utf-8')
    return base64.urlsafe_b64encode(raw).decode('utf-8').rstrip('=')


def _b64url_decode(value: str) -> dict[str, Any]:
    padding = '=' * (-len(value) % 4)
    raw = base64.urlsafe_b64decode((value + padding).encode('utf-8'))
    return json.loads(raw.decode('utf-8'))


def hash_password(password: str, salt: bytes | None = None) -> str:
    salt = salt or os.urandom(16)
    derived = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, 120_000)
    return f"{base64.b64encode(salt).decode('utf-8')}${base64.b64encode(derived).decode('utf-8')}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
      salt_part, hash_part = stored_hash.split('$', 1)
      salt = base64.b64decode(salt_part.encode('utf-8'))
      expected = base64.b64decode(hash_part.encode('utf-8'))
      derived = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, 120_000)
      return hmac.compare_digest(derived, expected)
    except Exception:
      return False


def create_token(user_id: int, email: str) -> str:
    header = {'alg': 'HS256', 'typ': 'JWT'}
    payload = {
        'sub': str(user_id),
        'email': email,
        'iat': int(datetime.utcnow().timestamp()),
        'exp': int((datetime.utcnow() + timedelta(days=TOKEN_TTL_DAYS)).timestamp()),
    }
    encoded_header = _b64url_encode(header)
    encoded_payload = _b64url_encode(payload)
    signing_input = f'{encoded_header}.{encoded_payload}'.encode('utf-8')
    signature = hmac.new(SECRET_KEY.encode('utf-8'), signing_input, hashlib.sha256).digest()
    encoded_signature = base64.urlsafe_b64encode(signature).decode('utf-8').rstrip('=')
    return f'{encoded_header}.{encoded_payload}.{encoded_signature}'


def decode_token(token: str) -> dict[str, Any] | None:
    try:
        header_b64, payload_b64, signature_b64 = token.split('.')
        signing_input = f'{header_b64}.{payload_b64}'.encode('utf-8')
        signature = base64.urlsafe_b64decode(signature_b64 + '=' * (-len(signature_b64) % 4))
        expected = hmac.new(SECRET_KEY.encode('utf-8'), signing_input, hashlib.sha256).digest()
        if not hmac.compare_digest(signature, expected):
            return None

        payload = _b64url_decode(payload_b64)
        if int(payload.get('exp', 0)) < int(datetime.utcnow().timestamp()):
            return None
        return payload
    except Exception:
        return None


def get_current_user(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    if not authorization:
        raise HTTPException(status_code=401, detail='Missing Authorization header')

    token = authorization.removeprefix('Bearer ').strip()
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail='Invalid or expired token')

    user = query_one('SELECT id, email, password FROM users WHERE id = ?', [payload['sub']])
    if not user:
        raise HTTPException(status_code=401, detail='User not found')
    return dict(user)


def ensure_streak_row(user_id: int) -> dict[str, Any]:
    streak = query_one('SELECT * FROM streaks WHERE user_id = ?', [user_id])
    if streak:
        return dict(streak)

    execute('INSERT INTO streaks (user_id, current_streak, longest_streak, last_active_date, xp, level) VALUES (?, 0, 0, NULL, 0, 1)', [user_id])
    streak = query_one('SELECT * FROM streaks WHERE user_id = ?', [user_id])
    return dict(streak)


def serialize_task(row: Any) -> dict[str, Any]:
    return {
        'id': row['id'],
        'task': row['task'],
        'priority': row['priority'],
        'estimated_time': row['estimated_time'],
        'completed': bool(row['completed']),
        'date': row['task_date'],
        'time': row['time_block'],
        'block': row['block_name'] or 'Task',
    }


def create_local_plan(payload: PlanRequest) -> dict[str, Any]:
    raw_text = f"{payload.input} {payload.weekly_goals}".strip()
    seed_tasks = [item.strip() for item in raw_text.replace('\n', ',').split(',') if item.strip()]
    if not seed_tasks:
        seed_tasks = [
            'Deep work block',
            'Reply to priority messages',
            'Review goals',
            'Wrap-up and reflection',
        ]

    priorities = ['P0', 'P1', 'P2', 'P3']
    start_hour = 8 if payload.energy_level == 'high' else 10 if payload.energy_level == 'low' else 9
    tasks = []

    for index, task in enumerate(seed_tasks[:6]):
        estimated_time = [90, 60, 45, 30][min(index, 3)]
        start = start_hour + index
        end = start + max(1, round(estimated_time / 60))
        tasks.append(
            {
                'id': f'local-{index}',
                'task': task,
                'priority': priorities[min(index, 3)],
                'estimated_time': estimated_time,
                'completed': False,
                'time': f'{str(start).zfill(2)}:00 - {str(end).zfill(2)}:00',
                'block': 'Deep Work' if index < 2 else 'Operations' if index < 4 else 'Wind Down',
            }
        )

    return {
        'summary': 'A structured day with deep work first, then lighter operational tasks.',
        'burnout_warning': len(tasks) >= 5,
        'suggestions': [
            'Protect the first two blocks for your highest-impact work.',
            'Add a short reset after every pair of tasks.',
        ],
        'tasks': tasks,
        'schedule': tasks,
        'reflection': {
            'summary': 'You kept the day organized and avoided context switching in the morning.',
            'suggestions': [
                'Move one low-priority task into a later block.',
                'Keep the final hour for review and cleanup.',
            ],
        },
    }


def build_plan(payload: PlanRequest) -> dict[str, Any]:
    try:
        parsed = run_parser(payload.input or payload.weekly_goals)
        prioritized = run_priority(parsed)
        estimated = run_time_estimation(prioritized)
        scheduled = run_scheduler(estimated)

        tasks = []
        parsed_tasks = parsed.get('tasks', []) if isinstance(parsed, dict) else []
        prioritized_tasks = prioritized.get('tasks', []) if isinstance(prioritized, dict) else []
        estimated_tasks = estimated.get('tasks', []) if isinstance(estimated, dict) else []
        schedule_items = scheduled.get('schedule', []) if isinstance(scheduled, dict) else []

        for index, schedule_item in enumerate(schedule_items):
            task_name = schedule_item.get('task') or parsed_tasks[index].get('task', f'Task {index + 1}')
            priority = prioritized_tasks[index].get('priority', 'P2') if index < len(prioritized_tasks) else 'P2'
            estimated_time = estimated_tasks[index].get('estimated_minutes', 45) if index < len(estimated_tasks) else 45
            start_time = schedule_item.get('start_time', '09:00')
            end_time = schedule_item.get('end_time', '10:00')
            tasks.append(
                {
                    'id': f'ai-{index}',
                    'task': task_name,
                    'priority': priority,
                    'estimated_time': estimated_time,
                    'completed': False,
                    'time': f'{start_time} - {end_time}',
                    'block': 'AI Scheduled',
                }
            )

        if not tasks:
            raise ValueError('No tasks returned by agent pipeline')

        return {
            'summary': 'Your AI plan was generated through the multi-agent pipeline.',
            'burnout_warning': len(tasks) >= 5,
            'suggestions': [
                'Lock the first two tasks before checking messages.',
                'Reserve a buffer after the most complex block.',
            ],
            'tasks': tasks,
            'schedule': tasks,
            'reflection': {
                'summary': 'Your plan looks strong and balanced for the day.',
                'suggestions': [
                    'Keep a small break after the first deep-work block.',
                    'Move optional work to the final block if energy dips.',
                ],
            },
        }
    except Exception:
        return create_local_plan(payload)


def compute_analytics(user_id: int) -> dict[str, Any]:
    tasks = query_all('SELECT * FROM tasks WHERE user_id = ?', [user_id])
    completed = [task for task in tasks if task['completed']]
    focus_time = sum(task['estimated_time'] for task in completed)
    productivity = min(100, 55 + len(completed) * 4 + max(0, len(tasks) - len(completed)) * 2)
    weekly_trend = [max(30, min(100, productivity - 12 + i * 2)) for i in range(7)]

    return {
        'tasks_completed': len(completed),
        'productivity_score': productivity,
        'focus_time': focus_time,
        'weekly_trend': weekly_trend,
    }


@app.get('/health')
def health():
    return {'status': 'ok', 'service': 'taskforge-ai'}


@app.post('/auth/signup', response_model=AuthResponse)
def signup(payload: AuthRequest):
    email = payload.email.strip().lower()
    if '@' not in email:
        raise HTTPException(status_code=400, detail='A valid email is required')

    existing = query_one('SELECT id, email FROM users WHERE email = ?', [email])
    if existing:
      raise HTTPException(status_code=400, detail='Email already registered')

    user_id = execute('INSERT INTO users (email, password) VALUES (?, ?)', [email, hash_password(payload.password)])
    execute('INSERT OR IGNORE INTO streaks (user_id, current_streak, longest_streak, last_active_date, xp, level) VALUES (?, 0, 0, NULL, 0, 1)', [user_id])
    token = create_token(user_id, email)
    return {'token': token, 'user': {'id': user_id, 'email': email, 'name': email.split('@')[0], 'demo': False}}


@app.post('/auth/login', response_model=AuthResponse)
def login(payload: AuthRequest):
    email = payload.email.strip().lower()
    user = query_one('SELECT id, email, password FROM users WHERE email = ?', [email])
    if not user or not verify_password(payload.password, user['password']):
        raise HTTPException(status_code=401, detail='Invalid email or password')

    token = create_token(user['id'], user['email'])
    return {'token': token, 'user': {'id': user['id'], 'email': user['email'], 'name': user['email'].split('@')[0], 'demo': False}}


@app.post('/plan', response_model=PlanResponse)
def plan_day(payload: PlanRequest, current_user: dict[str, Any] = Depends(get_current_user)):
    plan = build_plan(payload)
    today = date.today().isoformat()

    for item in plan['tasks']:
        execute(
            'INSERT INTO tasks (user_id, task, priority, estimated_time, completed, task_date, time_block, block_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [
                current_user['id'],
                item['task'],
                item['priority'],
                item['estimated_time'],
                int(item['completed']),
                today,
                item['time'],
                item['block'],
            ],
        )

    return plan


@app.get('/history')
def history(current_user: dict[str, Any] = Depends(get_current_user)):
    rows = query_all('SELECT * FROM tasks WHERE user_id = ? ORDER BY id DESC LIMIT 100', [current_user['id']])
    return [serialize_task(row) for row in rows]


@app.get('/analytics')
def analytics(current_user: dict[str, Any] = Depends(get_current_user)):
    return compute_analytics(current_user['id'])


@app.post('/streak/update')
def streak_update(current_user: dict[str, Any] = Depends(get_current_user)):
    streak = ensure_streak_row(current_user['id'])
    today = date.today().isoformat()
    yesterday = (date.today() - timedelta(days=1)).isoformat()

    current = int(streak['current_streak'])
    longest = int(streak['longest_streak'])
    last_active = streak['last_active_date']

    if last_active == today:
        pass
    elif last_active == yesterday:
        current += 1
    else:
        current = 1

    longest = max(longest, current)
    xp = int(streak['xp']) + 25
    level = max(1, xp // 200 + 1)

    execute(
        'UPDATE streaks SET current_streak = ?, longest_streak = ?, last_active_date = ?, xp = ?, level = ? WHERE user_id = ?',
        [current, longest, today, xp, level, current_user['id']],
    )

    return {'current_streak': current, 'longest_streak': longest, 'last_active_date': today, 'xp': xp, 'level': level}


@app.post('/reflection', response_model=ReflectionResponse)
def reflection(payload: ReflectionRequest, current_user: dict[str, Any] = Depends(get_current_user)):
    completed = sum(1 for task in payload.tasks if task.completed)
    total = len(payload.tasks)
    summary = (
        f'You completed {completed} of {total} tasks. '
        'The structure looks strong, with room to improve context switching.'
    )
    suggestions = [
        'Protect the first deep-work block from interruptions.',
        'Batch lightweight admin instead of spreading it across the day.',
    ]

    execute(
        'INSERT INTO reflections (user_id, summary, suggestions) VALUES (?, ?, ?)',
        [current_user['id'], summary, json.dumps(suggestions)],
    )
    return {'summary': summary, 'suggestions': suggestions}
