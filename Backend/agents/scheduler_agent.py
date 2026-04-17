from core.ollama_client import call_llm
from utils.json_parser import safe_json_parse

SCHEDULER_PROMPT = """
Create a daily schedule from tasks.

Work hours: 09:00 to 18:00

Return JSON:
{
  "schedule": [
    {
      "task": "string",
      "start_time": "HH:MM",
      "end_time": "HH:MM"
    }
  ]
}
"""


def run_scheduler(tasks_json):
    output = call_llm(SCHEDULER_PROMPT, str(tasks_json))
    return safe_json_parse(output)