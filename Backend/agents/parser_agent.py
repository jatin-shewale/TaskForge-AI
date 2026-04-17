from core.ollama_client import call_llm
from utils.json_parser import safe_json_parse

PARSER_PROMPT = """
Extract all actionable tasks.

Return JSON:
{
  "tasks": [
    {
      "task": "string"
    }
  ]
}
"""


def run_parser(input_text: str):
    output = call_llm(PARSER_PROMPT, input_text)
    return safe_json_parse(output)