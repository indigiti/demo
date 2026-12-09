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

class TopicQuery(BaseModel):
    topic: str = Field(min_length=1, max_length=40)
TOPIC_GUIDE = {
    "licensing": ("Brand licensing requires an authorised agreement; it does not grant recognition or board affiliation.", "lexicon-school-franchise"),
    "investment": ("Separate campus capital, operating costs, working capital and agreed brand charges. No official prices or returns are published.", "feasibility"),
    "land": ("Review location, tenure, access, local permissions and the intended school requirements with qualified professionals.", "landowner-partnerships"),
    "stem": ("Discuss ThinkerPlace scope, delivery, teacher preparation and resources through an approved agreement.", "stem-education"),
    "existing-school": ("Review governance, approvals, infrastructure and student continuity before any proposed brand transition.", "existing-school-partnerships"),
}
@app.post("/guide")
def guide(data: TopicQuery):
    answer, route = TOPIC_GUIDE.get(data.topic, ("Explore the knowledge centre and choose a planning topic. No approval is implied.", "knowledge"))
    return {"mode": "rule-based", "answer": answer, "route": route}
