from fastapi import FastAPI
from pydantic import BaseModel, Field, StrictBool

app = FastAPI(title="LexBL planning assessment", docs_url=None, redoc_url=None, openapi_url=None)
TOPICS = ["location", "eligible governing entity", "land or campus", "financing", "recognition and affiliation", "leadership and safety"]

class Assessment(BaseModel):
    checks: list[StrictBool] = Field(min_length=6, max_length=6)

@app.get("/health")
def health():
    return {"status": "ok", "mode": "rule-based"}

@app.post("/assess")
def assess(data: Assessment):
    gaps = [topic for topic, checked in zip(TOPICS, data.checks) if not checked]
    summary = ("Review these planning topics: " + ", ".join(gaps) + ".") if gaps else "All six planning topics identified. Evidence and authorised review are still required."
    return {"mode": "rule-based", "identified": 6-len(gaps), "gaps": gaps, "summary": summary + " This is not eligibility, legal advice or licensing approval."}
