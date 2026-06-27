#!/usr/bin/env python3
"""
AI Resume Analyzer - Batch Engine (Python Version)
Implements precise ATS (Applicant Tracking System) alignment, Resume Content Scoring,
and Job Description Match Analysis using the modern google-genai SDK.

Requirements:
    pip install google-genai pydantic

Usage:
    export GEMINI_API_KEY="your-api-key-here"
    python analyzer.py --resume-text "Alex's Dev Resume..." --job-desc "We need a React dev..."
"""

import os
import sys
import argparse
import json
import base64
from typing import List, Optional
from google import genai
from google.genai import types
from pydantic import BaseModel, Field


# ---------------------------------------------------------
# Define Structured Schema Matching TypeScript exactly
# ---------------------------------------------------------

class DetailedSuggestions(BaseModel):
    summary: str = Field(description="Deep-dive feedback and rewrite examples for Professional Summary or Objective.")
    experience: str = Field(description="Specific bullet-by-bullet formulas or restructuring guidelines for Work Experience.")
    projects: str = Field(description="Guidance on outlining personal or work projects with technologies and metrics.")
    skills: str = Field(description="Optimal categorization and design advice for Technical and Soft Skills sections.")
    education: str = Field(description="Formatting and structure guidelines for Education, certifications, and academic details.")

class RecruiterVerdict(BaseModel):
    interviewReady: str = Field(description="Is this resume ready to land interviews? Must be 'Yes', 'No', or 'Almost' with brief explanation.")
    estimatedAtsPassRate: int = Field(description="Estimated percentage likelihood of successfully passing standard filters (e.g. 85).")
    top3Improvements: List[str] = Field(description="The top 3 high-priority improvements the candidate should make to drastically bump up their score.")

class JobMatch(BaseModel):
    jobMatchScore: int = Field(description="The comparison match score against the job description from 0 to 100. Set to 0 if no job description is supplied.")
    missingJobKeywords: List[str] = Field(description="Specific terms/technologies from the job description not present on the resume.")
    missingJobSkills: List[str] = Field(description="Core competencies or soft skills from the job description absent from the resume.")
    missingJobQualifications: List[str] = Field(description="Required certs, degree tiers, or experience duration requisites from the job description not met.")
    matchAnalysis: str = Field(description="Critical appraisal explaining how well the resume matches this job role and gaps.")

class ResumeAnalysisResponse(BaseModel):
    overallScore: int = Field(description="Overall evaluation score of the resume, from 0 to 100.")
    atsCompatibilityScore: int = Field(description="ATS Compatibility rating from 0 to 100.")
    contentQualityScore: int = Field(description="Content Quality rating from 0 to 100.")
    impactScore: int = Field(description="Impact Rating based on action verbs and quantifiable metrics, from 0 to 100.")
    skillsMatchScore: int = Field(description="Skills and keywords layout optimization rating, from 0 to 100.")
    grammarReadabilityScore: int = Field(description="Grammar, passive vs active voice, and layout spacing score, from 0 to 100.")
    
    strengths: List[str] = Field(description="List of 3 to 5 clear, high-impact strengths identified in the resume.")
    areasForImprovement: List[str] = Field(description="List of 3 to 5 key structural or content areas that require revision.")
    missingKeywords: List[str] = Field(description="Industry-standard keywords or technologies that are typically expected but missing.")
    atsRecommendations: List[str] = Field(description="Specific formatting recommendations to optimize for ATS scanners.")
    
    detailedSuggestions: DetailedSuggestions
    recruiterVerdict: RecruiterVerdict
    jobMatch: JobMatch


# ---------------------------------------------------------
# Core Helper / Runner Function
# ---------------------------------------------------------

def analyze_resume(
    resume_text: Optional[str] = None,
    resume_file_path: Optional[str] = None,
    job_description: Optional[str] = None
) -> str:
    """
    Submits resume assets and target job descriptions to Gemini API
    and returns a structured json evaluation matching the schema exactly.
    """
    # 1. Inspect API Credential Presence
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise ValueError(
            "GEMINI_API_KEY environment variable is required.\n"
            "Please configure it locally: export GEMINI_API_KEY='your-key'"
        )

    # 2. Setup the official Client Client
    client = genai.Client(api_key=api_key)

    # 3. Assemble Prompt Parts
    parts = []

    if resume_file_path:
        if not os.path.exists(resume_file_path):
            raise FileNotFoundError(f"Resume file path not found: {resume_file_path}")
        
        # Determine MIME Type from file extensions safely
        mime_type = "application/pdf"
        if resume_file_path.endswith(".txt"):
            mime_type = "text/plain"
        elif resume_file_path.endswith(".docx"):
            mime_type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        elif resume_file_path.endswith(".doc"):
            mime_type = "application/msword"

        with open(resume_file_path, "rb") as f:
            file_data = f.read()
            
        parts.append(
            types.Part.from_bytes(
                data=file_data,
                mime_type=mime_type
            )
        )
        print(f"[Python] Loaded file: {resume_file_path} ({len(file_data)} bytes)", file=sys.stderr)

    if resume_text and resume_text.strip():
        parts.append(f"--- PRIMARY RESUME CONTENT ---\n\n{resume_text}\n\n---")

    if job_description and job_description.strip():
        parts.append(f"--- TARGET JOB DESCRIPTION TO COMPARE AGAINST ---\n\n{job_description}\n\n---")

    # Guard against missing resume content
    if not resume_text and not resume_file_path:
        raise ValueError("Must supply either resume text or a valid file path to evaluate.")

    # Primary technical prompting standard
    system_prompt = (
        "You are an expert ATS (Applicant Tracking System) Resume Analyzer, Technical Recruiter, "
        "and Career Coach. Your feedback must be thorough, precise, actionable, and formatted strictly as JSON."
    )

    guideline_prompt = (
        "You are an elite, senior ATS Resume Analyzer. Analyze the provided materials and output a JSON compliant report.\n"
        "Core Criteria:\n"
        "- ATS Compatibility: Check headers, headings, structures, tables, graphical elements.\n"
        "- Content Quality: Executive summary value, complete timelines, impact evidence.\n"
        "- Impact Score: Metric counts, business outcomes, strong action verbs.\n"
        "- Skills Match: Technical toolkit density, role keywords.\n"
        "- Grammar: Passive structures, sentence pacing, clarity issues.\n\n"
        "If a job description is supplied, run a thorough comparison, output a Job Match score and missing terms.\n"
        "If no job description is provided, populate defaults for jobMatch: score=0, empty lists, and explanatory text.\n"
        "Strictly obey the provided JSON Schema."
    )
    parts.append(guideline_prompt)

    # 4. Handle reliable model fallbacks matching TypeScript logic
    models_to_try = ["gemini-3.5-flash", "gemini-3.5-flash", "gemini-flash-latest"]
    response = None
    last_error = None

    for attempt, model_name in enumerate(models_to_try):
        print(f"[Python] Request attempt {attempt + 1}/{len(models_to_try)} using model '{model_name}'...", file=sys.stderr)
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=parts,
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    response_mime_type="application/json",
                    response_schema=ResumeAnalysisResponse,
                    temperature=0.2
                )
            )
            if response and response.text:
                break
        except Exception as err:
            last_error = err
            print(f"[Python] Warning: Attempt {attempt + 1} with '{model_name}' failed: {err}", file=sys.stderr)

    if not response or not response.text:
        raise last_error or RuntimeError("Failed to receive content from any available Gemini models.")

    return response.text


# ---------------------------------------------------------
# Dynamic Command Line Interface
# ---------------------------------------------------------

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="AI Resume Analyzer - Batch Executable (Python SDK Version)")
    parser.add_argument("--resume-text", type=str, help="Plain text content of the candidate's resume")
    parser.add_argument("--resume-file", type=str, help="Absolute or relative path to PDF, DOCX, or TXT file")
    parser.add_argument("--job-desc", type=str, help="Plain text content of the target job description requirements")
    parser.add_argument("--pretty", action="store_true", help="Print structured output as pretty JSON")

    args = parser.parse_args()

    # If no parameters provided, demo standard values
    if not args.resume_text and not args.resume_file:
        print("[Python] No inputs supplied. Running standard diagnostic fallback test...", file=sys.stderr)
        demo_resume = (
            "Alex Smith\n"
            "Full Stack Dev | React Specialist\n"
            "Skills: HTML, CSS, React, node.js\n"
            "Experience:\n"
            "- Worked at Tech Corp making web pages. Fixed some bugs."
        )
        demo_jd = (
            "Frontend Engineer wanted. "
            "Must have experience with React, TypeScript, and Tailwind CSS. Docker containerization is a plus."
        )
        args.resume_text = demo_resume
        args.job_desc = demo_jd

    try:
        raw_json_output = analyze_resume(
            resume_text=args.resume_text,
            resume_file_path=args.resume_file,
            job_description=args.job_desc
        )
        
        if args.pretty:
            parsed = json.loads(raw_json_output)
            print(json.dumps(parsed, indent=4))
        else:
            print(raw_json_output)

    except Exception as e:
        print(f"\n[Python] Error occurred: {e}", file=sys.stderr)
        sys.exit(1)
