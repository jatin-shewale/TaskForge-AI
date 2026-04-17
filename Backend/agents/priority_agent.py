from core.ollama_client import call_llm
from utils.json_parser import safe_json_parse

PRIORITY_PROMPT = """
Assign priority:

P0: urgent, production issues
P1: important work
P2: normal tasks
P3: optional

Return JSON:
{
  "tasks": [
    {
      "task": "string",
      "priority": "P0/P1/P2/P3",
      "reasoning": "string"
    }
  ]
}
"""


def run_priority(tasks_json):
    output = call_llm(PRIORITY_PROMPT, str(tasks_json))
    return safe_json_parse(output)