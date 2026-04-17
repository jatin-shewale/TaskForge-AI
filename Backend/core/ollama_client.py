import ollama
from core.config import MODEL_NAME, TEMPERATURE


def call_llm(system_prompt: str, user_input: str):
    response = ollama.chat(
        model=MODEL_NAME,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_input}
        ],
        options={"temperature": TEMPERATURE}
    )

    return response["message"]["content"]