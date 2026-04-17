def fallback_time_estimate(task: str):
    task = task.lower()

    if "bug" in task or "fix" in task:
        return 90
    elif "review" in task:
        return 60
    elif "meeting" in task:
        return 30
    elif "email" in task:
        return 20
    else:
        return 45