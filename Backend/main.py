from fastapi import FastAPI
from agents.parser_agent import run_parser
from agents.priority_agent import run_priority
from agents.summarizer_agent import run_time_estimation
from agents.scheduler_agent import run_scheduler

app = FastAPI()


@app.post("/plan")
def generate_plan(data: dict):
    user_input = data.get("input", "")

    # Step 1: Parse
    parsed = run_parser(user_input)

    # Step 2: Prioritize
    prioritized = run_priority(parsed)

    # Step 3: Estimate time
    estimated = run_time_estimation(prioritized)

    # Step 4: Schedule
    schedule = run_scheduler(estimated)

    return {
        "parsed": parsed,
        "prioritized": prioritized,
        "estimated": estimated,
        "final_schedule": schedule
    }