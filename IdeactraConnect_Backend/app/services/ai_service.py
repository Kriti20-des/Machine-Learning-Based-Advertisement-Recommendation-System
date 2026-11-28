import json
import os

from dotenv import load_dotenv
from groq import Groq

load_dotenv()

# Lazily instantiated so importing this module (and therefore booting the
# app) never requires GROQ_API_KEY to be set — the client (and any error
# about a missing key) is only created when an AI feature is actually used.
_groq_client = None


def _get_client() -> Groq:
    global _groq_client
    if _groq_client is None:
        _groq_client = Groq(api_key=os.environ.get("GROQ_API_KEY"))
    return _groq_client


def generate_job_description(payload):
    company_context = (
        payload.company_description.strip()
        if payload.company_description and payload.company_description.strip()
        else "No company description was provided by the employer."
    )

    keyword_context = (
        payload.keywords.strip()
        if payload.keywords and payload.keywords.strip()
        else "No additional notes were provided."
    )

    prompt = f"""Write a professional job description in HTML format for the role
of "{payload.job_title}".

Employment type: {payload.employment_type or "Not specified"}
Location: {payload.location or "Not specified"}

Company description provided by employer: {company_context}
Additional notes from the hiring manager: {keyword_context}

Structure the output as HTML using only <p>, <ul>, and <li> tags (no markdown,
no code fences). The output MUST contain exactly these three sections, each
starting with its label wrapped in <strong> tags, in this order:

1. <strong>Company Description</strong> — one paragraph. If a company
description was provided, rewrite it professionally. If none was provided,
write a brief, neutral paragraph about a growing company without inventing
specific facts, names, or numbers.

2. <strong>Role Description</strong> — one to two paragraphs describing
day-to-day responsibilities, what the role involves, and how it contributes
to the team.

3. <strong>Qualifications</strong> — a bullet list (<ul><li>) of 6-7 required
skills or qualifications for this role.

Keep the total length around 200-300 words. No placeholders like
[Company Name] — refer to "the company" or "our team" if no name is known.
"""

    completion = _get_client().chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.7,
        max_tokens=700,
    )

    return completion.choices[0].message.content


def generate_hiring_insights(data):

    prompt = f"""You are an expert HR assistant. Based on the job details below,
return a JSON object with exactly these keys:

"ai_summary" 
A 2-3 sentence professional overview of the role.

"required_skills"
A list of 4-6 must-have skills as short strings.

"preferred_skills"
A list of 3-5 nice-to-have skills as short strings.

"candidate_profile"
A 2-3 sentence description of the ideal candidate's traits and background.

Job title: {data.job_title}
Employment type: {data.employment_type}
Experience: {data.experience}
Location: {data.location}
Salary range: {data.salary_range}
Job description: {data.job_description}

Return ONLY valid JSON.
"""

    completion = _get_client().chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.6,
        max_tokens=700,
        response_format={
            "type": "json_object"
        }
    )

    result = json.loads(
        completion.choices[0].message.content
    )

    return {
        "ai_summary": result.get("ai_summary", ""),
        "required_skills": result.get("required_skills", []),
        "preferred_skills": result.get("preferred_skills", []),
        "candidate_profile": result.get("candidate_profile", ""),
    }