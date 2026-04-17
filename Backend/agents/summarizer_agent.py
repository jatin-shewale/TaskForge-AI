from core.ollama_client import call_llm
from utils.json_parser import safe_json_parse

TIME_PROMPT = """
Estimate time for each task.

Return JSON:
{
  "tasks": [
    {
      "task": "string",
      "estimated_minutes": number
    }
  ]
}
"""


def run_time_estimation(tasks_json):
    output = call_llm(TIME_PROMPT, str(tasks_json))
    return safe_json_parse(output)