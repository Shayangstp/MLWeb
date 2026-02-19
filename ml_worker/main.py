"""ML simulation service.

This service intentionally behaves like a black-box CPU/GPU inference endpoint:
- accepts POST /process
- blocks for ~30 seconds
- randomly returns success or failure
"""

from fastapi import FastAPI
from fastapi.responses import JSONResponse
import time
import random

app = FastAPI()


@app.post('/process')
def process_job(payload: dict):
    """Simulate long-running model inference for a submitted job payload."""
    # Simulate ML inference latency.
    time.sleep(30)

    # Randomly return success/failure.
    if random.random() < 0.7:
        return {'status': 'done'}
    return JSONResponse(status_code=500, content={'error': 'processing failed'})
