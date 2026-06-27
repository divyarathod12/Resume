import React, { useState, useRef, useEffect } from "react";
import { 
  FileText, 
  Upload, 
  Sparkles, 
  Clipboard, 
  X, 
  Send, 
  Layers, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp, 
  BookOpen, 
  Info, 
  Briefcase, 
  FileCode, 
  Printer,
  ChevronRight,
  RefreshCw,
  Award,
  BookMarked,
  Plus,
  Trash2,
  Check,
  FileCheck,
  ArrowUpDown,
  Laptop
} from "lucide-react";
import { ResumeItem, TargetRole, ResumeAnalysisResponse } from "./types";
import { DEFAULT_ROLES, PRESETS } from "./presets";
import ScoreGauge from "./components/ScoreGauge";
import CategoryMeters from "./components/CategoryMeters";
import VerdictPanel from "./components/VerdictPanel";
import ReportFindings from "./components/ReportFindings";
import SectionSuggestions from "./components/SectionSuggestions";

export default function App() {
  // Roles Management State
  const [rolesList, setRolesList] = useState<TargetRole[]>(() => {
    const saved = localStorage.getItem("custom_roles_list");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return [...DEFAULT_ROLES, ...parsed];
      } catch (e) {
        return DEFAULT_ROLES;
      }
    }
    return DEFAULT_ROLES;
  });
  const [selectedRoleId, setSelectedRoleId] = useState<string>("frontend");
  const [jobDescription, setJobDescription] = useState("");
  
  // Custom Add Role Modal/Inline toggler
  const [isAddingRole, setIsAddingRole] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDesc, setNewRoleDesc] = useState("");
  const [roleError, setRoleError] = useState("");

  // Multiple Resumes State
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null);
  
  // Active Text Copy Paste buffer state
  const [pastedText, setPastedText] = useState("");
  const [pastedName, setPastedName] = useState("Pasted Resume Copy");

  // Active Tab configuration ('upload' or 'paste')
  const [activeTab, setActiveTab] = useState<"upload" | "paste">("upload");

  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState("");
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [isPythonOpen, setIsPythonOpen] = useState(false);
  const [isCopiedPython, setIsCopiedPython] = useState(false);

  const copyPythonCode = () => {
    const pythonCode = `#!/usr/bin/env python3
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


def analyze_resume(
    resume_text: Optional[str] = None,
    resume_file_path: Optional[str] = None,
    job_description: Optional[str] = None
) -> str:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY environment variable is required.")

    client = genai.Client(api_key=api_key)
    parts = []

    if resume_file_path:
        mime_type = "application/pdf"
        if resume_file_path.endswith(".txt"):
            mime_type = "text/plain"
        elif resume_file_path.endswith(".docx"):
            mime_type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"

        with open(resume_file_path, "rb") as f:
            file_data = f.read()
        parts.append(types.Part.from_bytes(data=file_data, mime_type=mime_type))

    if resume_text and resume_text.strip():
        parts.append(f"--- PRIMARY RESUME CONTENT ---\\n\\n{resume_text}\\n\\n---")

    if job_description and job_description.strip():
        parts.append(f"--- TARGET JOB DESCRIPTION TO COMPARE AGAINST ---\\n\\n{job_description}\\n\\n---")

    system_prompt = (
        "You are an expert ATS (Applicant Tracking System) Resume Analyzer, Technical Recruiter, "
        "and Career Coach. Your feedback must be thorough, precise, actionable, and formatted strictly as JSON."
    )

    guideline_prompt = (
        "You are an elite, senior ATS Resume Analyzer. Analyze the provided materials and output a JSON compliant report.\\n"
        "Core Criteria:\\n"
        "- ATS Compatibility: Check headers, headings, structures, tables, graphical elements.\\n"
        "- Content Quality: Executive summary value, complete timelines, impact evidence.\\n"
        "- Impact Score: Metric counts, business outcomes, strong action verbs.\\n"
        "- Skills Match: Technical toolkit density, role keywords.\\n"
        "- Grammar: Passive structures, sentence pacing, clarity issues.\\n\\n"
        "If a job description is supplied, run a thorough comparison, output a Job Match score and missing terms.\\n"
        "If no job description is provided, populate defaults for jobMatch: score=0, empty lists, and explanatory text.\\n"
        "Strictly obey the provided JSON Schema."
    )
    parts.append(guideline_prompt)

    models_to_try = ["gemini-3.5-flash", "gemini-3.5-flash", "gemini-flash-latest"]
    response = None
    last_error = None

    for attempt, model_name in enumerate(models_to_try):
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

    if not response or not response.text:
        raise last_error or RuntimeError("Failed to receive content from any available Gemini models.")

    return response.text


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="AI Resume Analyzer - Python SDK Version")
    parser.add_argument("--resume-text", type=str, help="Plain text of the resume")
    parser.add_argument("--resume-file", type=str, help="Path to PDF/DOCX file")
    parser.add_argument("--job-desc", type=str, help="Job description criteria")
    args = parser.parse_args()

    # Fallback to demo test
    if not args.resume_text and not args.resume_file:
        args.resume_text = "Alex Smith\\nFull Stack Dev | React Specialist\\nSkills: React, Node.js"
        args.job_desc = "Frontend Engineer. Must have React experience."

    try:
        print(analyze_resume(args.resume_text, args.resume_file, args.job_desc))
    except Exception as e:
        print(f"Error occurred: {e}", file=sys.stderr)
        sys.exit(1)
`;
    navigator.clipboard.writeText(pythonCode);
    setIsCopiedPython(true);
    setTimeout(() => {
      setIsCopiedPython(false);
    }, 2000);
  };

  // Active dragging ref for visual transitions
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync Job Description input when selectedRoleId changes
  useEffect(() => {
    const match = rolesList.find(r => r.id === selectedRoleId);
    if (match) {
      setJobDescription(match.jobDescription);
    }
  }, [selectedRoleId, rolesList]);

  // Handle Drag events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFilesArray(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFilesArray(Array.from(e.target.files));
    }
  };

  // Convert multiple file uploads simultaneously (pdf/txt/docx)
  const processFilesArray = (filesList: File[]) => {
    setGlobalError(null);
    const validTypes = ["application/pdf", "text/plain", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/msword"];
    
    filesList.forEach(file => {
      const isPlain = file.type === "text/plain" || file.name.endsWith(".txt");
      const isValidMime = validTypes.includes(file.type) || file.name.endsWith(".pdf") || file.name.endsWith(".docx");

      if (!isValidMime && !isPlain) {
        setGlobalError(`File "${file.name}" ignored. Supported formats are PDF, TXT, or Word files (.docx).`);
        return;
      }

      const fileId = "file-" + Math.random().toString(36).substr(2, 9);
      const reader = new FileReader();

      if (isPlain) {
        reader.onload = (event) => {
          const textContent = event.target?.result as string;
          const newItem: ResumeItem = {
            id: fileId,
            name: file.name,
            text: textContent,
            fileBase64: null,
            fileMimeType: "text/plain",
            status: 'idle'
          };
          setResumes(prev => {
            const list = [...prev, newItem];
            // Auto Select the first one if none selected
            if (!selectedResumeId) setSelectedResumeId(fileId);
            return list;
          });
        };
        reader.readAsText(file);
      } else {
        reader.onload = (event) => {
          const resultUrl = event.target?.result as string;
          const commaIndex = resultUrl.indexOf(",");
          const base64Content = commaIndex !== -1 ? resultUrl.substring(commaIndex + 1) : resultUrl;
          
          const newItem: ResumeItem = {
            id: fileId,
            name: file.name,
            text: `[Uploaded Binary: ${file.name}]`,
            fileBase64: base64Content,
            fileMimeType: file.type || "application/pdf",
            status: 'idle'
          };
          setResumes(prev => {
            const list = [...prev, newItem];
            if (!selectedResumeId) setSelectedResumeId(fileId);
            return list;
          });
        };
        reader.readAsDataURL(file);
      }
    });

    // Reset file input value to allow re-upload of same file name
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Add Pasted Resume content as a distinct list item
  const handleAddPastedResume = () => {
    if (!pastedText.trim()) {
      setGlobalError("Please paste some resume text contents first.");
      return;
    }
    const id = "paste-" + Math.random().toString(36).substr(2, 9);
    const name = pastedName.trim() || `Pasted Resume #${resumes.length + 1}`;
    
    const newItem: ResumeItem = {
      id,
      name,
      text: pastedText,
      fileBase64: null,
      fileMimeType: "text/plain",
      status: "idle"
    };

    setResumes(prev => [...prev, newItem]);
    setSelectedResumeId(id);
    setPastedText("");
    setPastedName("Pasted Resume Copy");
    setGlobalError(null);
  };

  // Delete resume from queue
  const handleDeleteResume = (id: string) => {
    setResumes(prev => prev.filter(r => r.id !== id));
    if (selectedResumeId === id) {
      setSelectedResumeId(null);
    }
  };

  // Clear all resumes list
  const handleClearAllResumes = () => {
    setResumes([]);
    setSelectedResumeId(null);
    setGlobalError(null);
  };

  // Add Custom Target Role
  const handleAddCustomRole = (e: React.FormEvent) => {
    e.preventDefault();
    setRoleError("");

    if (!newRoleName.trim()) {
      setRoleError("Role title is required.");
      return;
    }
    if (!newRoleDesc.trim()) {
      setRoleError("Job description criteria is required.");
      return;
    }

    const uniqueId = "role-" + Math.random().toString(36).substr(2, 9);
    const newRole: TargetRole = {
      id: uniqueId,
      name: newRoleName.trim(),
      jobDescription: newRoleDesc.trim(),
      isCustom: true
    };

    // Store custom roles specifically in local storage
    const customsOnly = rolesList.filter(r => r.isCustom);
    const updatedCustoms = [...customsOnly, newRole];
    localStorage.setItem("custom_roles_list", JSON.stringify(updatedCustoms));

    setRolesList([...DEFAULT_ROLES, ...updatedCustoms]);
    setSelectedRoleId(uniqueId);
    setNewRoleName("");
    setNewRoleDesc("");
    setIsAddingRole(false);
  };

  // Delete Custom Role
  const handleDeleteCustomRole = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row selection dropdown trigger
    const updatedRoles = rolesList.filter(r => r.id !== id);
    const updatedCustomsOnly = updatedRoles.filter(r => r.isCustom);
    
    localStorage.setItem("custom_roles_list", JSON.stringify(updatedCustomsOnly));
    setRolesList(updatedRoles);
    
    if (selectedRoleId === id) {
      setSelectedRoleId("frontend"); // Fallback to safe default
    }
  };

  // Seed Preset Demo Scenario instantly
  const handleLoadDemoPreset = (presetIdx: number) => {
    const selected = PRESETS[presetIdx];
    
    // Add both the target job description as a custom role and the resume file
    const roleId = "preset-role-" + presetIdx;
    const existingRole = rolesList.find(r => r.id === roleId);
    
    if (!existingRole) {
      const newRole: TargetRole = {
        id: roleId,
        name: `${selected.role} Prompt`,
        jobDescription: selected.jobDescription,
        isCustom: true
      };
      setRolesList(prev => [...prev, newRole]);
      setSelectedRoleId(roleId);
    } else {
      setSelectedRoleId(roleId);
    }

    const resumeId = "preset-resume-" + presetIdx;
    const isAlreadyPresent = resumes.some(r => r.id === resumeId);

    if (!isAlreadyPresent) {
      const demoItem: ResumeItem = {
        id: resumeId,
        name: `${selected.name}'s Resume`,
        text: selected.resumeText,
        fileBase64: null,
        fileMimeType: "text/plain",
        status: "idle"
      };
      setResumes(prev => [...prev, demoItem]);
      setSelectedResumeId(resumeId);
    } else {
      setSelectedResumeId(resumeId);
    }

    setGlobalError(null);
  };

  // Single Resume Analysis execution
  const triggerResumeAnalysis = async (item: ResumeItem, activeJd: string): Promise<ResumeAnalysisResponse> => {
    const response = await fetch("/api/analyze-resume", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        resumeText: item.fileBase64 ? "" : item.text,
        resumeFile: item.fileBase64 ? {
          base64: item.fileBase64,
          mimeType: item.fileMimeType
        } : null,
        jobDescription: activeJd.trim() || undefined
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP Error ${response.status}: Failed model compilation.`);
    }

    return await response.json();
  };

  // Run Batch or Single Resume Analysis request
  const handlePerformAnalysis = async () => {
    if (resumes.length === 0) {
      setGlobalError("Please upload or paste at least one resume to evaluate.");
      return;
    }

    setLoading(true);
    setGlobalError(null);
    setLoadingStatus("Queueing resume batch...");

    // Find all resumes that are currently either 'idle' or failed
    const targetItems = resumes.filter(r => r.status === 'idle' || r.status === 'error');
    
    if (targetItems.length === 0) {
      // If all are already analyzed and they just want to re-run, run on selected
      const current = resumes.find(r => r.id === selectedResumeId);
      if (current) {
        // Force reset the status to idle so it analyzed again
        targetItems.push(current);
      } else {
        setLoading(false);
        return;
      }
    }

    // Process consecutively to handle progress, avoid rate limiting, and output beautiful status
    for (let i = 0; i < targetItems.length; i++) {
      const item = targetItems[i];
      setLoadingStatus(`Analyzing document ${i+1}/${targetItems.length}: "${item.name}"`);
      
      // Update item status to loading
      setResumes(prev => prev.map(r => r.id === item.id ? { ...r, status: 'loading' } : r));

      try {
        const resultResponse = await triggerResumeAnalysis(item, jobDescription);
        setResumes(prev => prev.map(r => r.id === item.id ? { 
          ...r, 
          status: 'success', 
          result: resultResponse,
          error: undefined 
        } : r));
      } catch (err: any) {
        console.error(`Failed during "${item.name}" parsing:`, err);
        setResumes(prev => prev.map(r => r.id === item.id ? { 
          ...r, 
          status: 'error', 
          error: err.message || "Model timeout. Please trigger again."
        } : r));
      }
    }

    setLoading(false);
    setLoadingStatus("");
  };

  // Re-run analysis specifically on a single selected resume
  const handleIndividualAnalyze = async (id: string) => {
    const item = resumes.find(r => r.id === id);
    if (!item) return;

    setResumes(prev => prev.map(r => r.id === id ? { ...r, status: 'loading', error: undefined } : r));
    
    try {
      const resultObj = await triggerResumeAnalysis(item, jobDescription);
      setResumes(prev => prev.map(r => r.id === id ? { ...r, status: 'success', result: resultObj } : r));
    } catch (err: any) {
      setResumes(prev => prev.map(r => r.id === id ? { ...r, status: 'error', error: err.message || "Failed" } : r));
    }
  };

  // Grab active selected result
  const activeResumeItem = resumes.find(r => r.id === selectedResumeId);
  const activeReport = activeResumeItem?.status === 'success' ? activeResumeItem.result : null;

  const printReport = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-100 flex flex-col antialiased">
      {/* Absolute Header Area */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/60 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-slate-900 text-white rounded-xl shadow-md shadow-slate-900/10">
              <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
            </div>
            <div>
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-indigo-600 block leading-tight">
                AI MULTI-RESUME RECIPROCATING CONSOLE
              </span>
              <h1 className="text-base font-sans font-black tracking-tight text-slate-800">
                AI Resume Analyzer <span className="text-indigo-600">Batch Hub</span>
              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <a 
              href="#batch-dashboard-matrix" 
              className="hidden md:inline-flex text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
            >
              Batch Matrix
            </a>
            <span className="h-4 w-px bg-slate-200 hidden md:block" />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 text-[11px] font-mono border border-emerald-100/60 rounded-full font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Direct Batch API Active
            </div>
          </div>
        </div>
      </header>

      {/* Primary Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Intro Pitch & Instruction Grid */}
        <div id="intro-hero-section" className="bg-slate-900 text-[#F8FAFC] p-6 sm:p-8 rounded-3xl relative overflow-hidden shadow-xl shadow-slate-900/10 mb-2">
          {/* Faded Background visual meshes */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-slate-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative max-w-4xl z-10 space-y-3">
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-500/20 text-indigo-300 font-mono text-[10px] font-extrabold tracking-widest border border-indigo-400/20 rounded-full uppercase">
              🚀 High-Yield Batch Processing Enabled
            </span>
            <h2 className="text-2xl sm:text-3xl font-sans font-extrabold tracking-tight text-white leading-tight">
              Compare & Optimize Multiple Resumes For Specific Career Roles
            </h2>
            <p className="text-slate-300 text-sm font-sans leading-relaxed">
              Add multiple documents at once (such as version updates, different candidate resumes, or specialized formats). Define standard or custom job roles to dynamically check ATS compatibility ratings, index values, and detailed improvements!
            </p>
          </div>

          {/* Quick presets list block to ease manual input speed */}
          <div className="mt-6 pt-5 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center gap-4 relative z-10">
            <span className="text-xs font-bold text-slate-400 tracking-wider font-mono">
              ⚡ LIVE DEMO PRESETS:
            </span>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  id={`preset-selector-btn-${idx}`}
                  onClick={() => handleLoadDemoPreset(idx)}
                  className="px-3.5 py-1.5 bg-white/10 hover:bg-white/15 transition-all text-xs text-white font-sans font-semibold border border-white/10 rounded-xl hover:border-white/20 hover:-translate-y-0.5"
                >
                  💼 Load {p.role} Profile Setup
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SECTION 1: Target Role Selection & Custom Roll Builder */}
        <div id="target-role-picker-card" className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-sans font-bold text-sm text-slate-800 uppercase tracking-wider">
                  Target Career Role Alignment
                </h3>
                <p className="text-xs text-slate-400">
                  Select an industry archetype style or add your own custom job role standard.
                </p>
              </div>
            </div>

            <button
              id="add-custom-role-btn"
              onClick={() => setIsAddingRole(!isAddingRole)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm hover:shadow active:bg-indigo-800 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Custom Role
            </button>
          </div>

          {/* Form to append direct new roles */}
          {isAddingRole && (
            <form onSubmit={handleAddCustomRole} className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest">
                  Create Target Job Role Standard
                </h4>
                <button 
                  type="button" 
                  onClick={() => setIsAddingRole(false)}
                  className="text-slate-400 hover:text-slate-600 text-xs"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {roleError && (
                <div className="p-2.5 bg-rose-50 text-rose-700 text-xs rounded-lg font-medium">
                  {roleError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1 space-y-1.5">
                  <label htmlFor="modal-new-role-name" className="text-xs font-semibold text-slate-500 block">
                    Role Title / Name
                  </label>
                  <input
                    id="modal-new-role-name"
                    type="text"
                    value={newRoleName}
                    onChange={(e) => setNewRoleName(e.target.value)}
                    placeholder="e.g. Senior DevOps Specialist"
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                
                <div className="md:col-span-2 space-y-1.5">
                  <label htmlFor="modal-new-role-desc" className="text-xs font-semibold text-slate-500 block">
                    Job Description Requirements
                  </label>
                  <textarea
                    id="modal-new-role-desc"
                    value={newRoleDesc}
                    onChange={(e) => setNewRoleDesc(e.target.value)}
                    placeholder="Paste the core requirements or criteria for this role standard..."
                    rows={2}
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddingRole(false)}
                  className="px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-slate-950 hover:bg-slate-850 text-white text-xs font-bold rounded-lg shadow-sm"
                >
                  Save Standard Role
                </button>
              </div>
            </form>
          )}

          {/* Dynamic grid listing of available Roles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {rolesList.map((role) => {
              const isSelected = selectedRoleId === role.id;
              return (
                <div
                  key={role.id}
                  id={`role-pill-${role.id}`}
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`border rounded-xl p-3.5 flex flex-col justify-between cursor-pointer transition-all ${
                    isSelected
                      ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                      : "bg-slate-50/60 border-slate-200/60 hover:bg-white hover:border-slate-350"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex justify-between items-start gap-1">
                      <span className={`text-[9px] font-mono font-bold tracking-widest uppercase ${isSelected ? "text-indigo-300" : "text-indigo-600"}`}>
                        {role.isCustom ? "Custom Added" : "Standard Archetype"}
                      </span>
                      {role.isCustom && (
                        <button
                          onClick={(e) => handleDeleteCustomRole(role.id, e)}
                          className="text-slate-400 hover:text-rose-500 transition-colors p-0.5 rounded"
                          title="Delete Custom Role"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <h4 className="font-sans font-bold text-xs tracking-tight leading-tight">
                      {role.name}
                    </h4>
                  </div>
                  
                  <div className="flex items-center gap-1.5 mt-3 text-[10px] font-sans font-medium opacity-80">
                    <Info className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">Active in analysis</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION 2: Dynamic Double Workspace (Upload Queue & Pasting Workspace) */}
        <div id="master-uploader-workspace-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* File Upload / Paste Panel (Width = 7/12) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 space-y-6">
              
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-slate-700" />
                  <h3 className="font-sans font-bold text-sm text-slate-800 uppercase tracking-wider">
                    Add Resume Documents
                  </h3>
                </div>

                {/* Method selector tabs */}
                <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200/40">
                  <button
                    id="tab-selector-upload"
                    onClick={() => { setActiveTab("upload"); }}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                      activeTab === "upload" 
                        ? "bg-white text-slate-900 shadow-sm" 
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Upload Files
                  </button>
                  <button
                    id="tab-selector-paste"
                    onClick={() => { setActiveTab("paste"); }}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                      activeTab === "paste" 
                        ? "bg-white text-slate-900 shadow-sm" 
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Copy & Paste
                  </button>
                </div>
              </div>

              {activeTab === "upload" && (
                <div id="file-uploader-drag-container" className="space-y-4">
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-3 group ${
                      isDragging 
                        ? "border-indigo-600 bg-slate-50" 
                        : "border-slate-200/80 hover:border-slate-400 hover:bg-slate-50/50"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.txt,.docx"
                      onChange={handleFileChange}
                      multiple
                      className="hidden"
                    />
                    
                    <div className="p-3 bg-slate-50 group-hover:bg-indigo-50 border border-slate-100 rounded-xl transition-colors">
                      <Upload className="w-6 h-6 text-slate-600 group-hover:text-indigo-600" />
                    </div>

                    <div>
                      <span className="text-xs font-sans font-bold text-slate-700 block mb-0.5">
                        Click to upload multiple or drag files here
                      </span>
                      <span className="text-[11px] font-sans text-slate-400 block">
                        Accepts multiple PDF, TXT, or Microsoft Word (.docx) documents simultaneously
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "paste" && (
                <div id="manual-paste-hub-container" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="pasted-name-input" className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                        Resume Label / Owner Name
                      </label>
                      <input
                        id="pasted-name-input"
                        type="text"
                        value={pastedName}
                        onChange={(e) => setPastedName(e.target.value)}
                        placeholder="e.g. Alex Frontend Draft"
                        className="w-full text-xs p-2.5 bg-slate-50/60 border border-slate-200 focus:border-slate-800 rounded-xl focus:outline-none focus:bg-white text-sans"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="pasted-text-input" className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                      Paste Plain text contents
                    </label>
                    <textarea
                      id="pasted-text-input"
                      value={pastedText}
                      onChange={(e) => setPastedText(e.target.value)}
                      placeholder="Paste resume contents here..."
                      rows={8}
                      className="w-full text-xs font-mono p-4 bg-slate-50/60 border border-slate-200 focus:border-slate-800 rounded-xl focus:outline-none focus:bg-white leading-relaxed resize-y"
                    />
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={handleAddPastedResume}
                      disabled={!pastedText.trim()}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-sans font-bold text-xs rounded-xl flex items-center gap-1.5 animate-pulse shadow hover:shadow-md cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Pasted Resume to Batch
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* Job description viewer parameters (Width = 5/12) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200/70 rounded-2xl shadow-sm p-6 space-y-5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Clipboard className="w-5 h-5 text-slate-700" />
                <h3 className="font-sans font-bold text-sm text-slate-800 uppercase tracking-wider">
                  Active Requirements Criteria
                </h3>
              </div>

              <div className="space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-sans font-medium text-indigo-600">
                    Target Criteria Prompt Config
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {jobDescription.length} chars
                  </span>
                </div>

                <textarea
                  id="active-job-description-text"
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste special role requirements here to test your custom specs..."
                  rows={6}
                  className="w-full text-xs font-mono p-4 bg-slate-50/60 border border-slate-200 focus:border-slate-800 focus:bg-white rounded-xl focus:outline-none transition-all leading-relaxed resize-y"
                />

                <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                  The model will cross-analyze all queued resumes in this batch against the requirements displayed above.
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* SECTION 3: Current Resumes Queue & Batch Analysis trigger */}
        <div id="batch-resumes-queue-panel" className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-sans font-bold text-sm text-slate-800 uppercase tracking-wider">
                  Uploaded Resumes Batch List ({resumes.length})
                </h3>
                <p className="text-xs text-slate-400">
                  Manage the individual resume items, monitor model statuses, and inspect overall indices.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {resumes.length > 0 && (
                <button
                  id="clear-all-resumes-btn"
                  onClick={handleClearAllResumes}
                  className="px-3.5 py-1.5 bg-slate-50 hover:bg-slate-150 text-slate-600 rounded-xl text-xs font-semibold border border-slate-250/50 transition-all cursor-pointer"
                >
                  Clear Queue
                </button>
              )}

              <button
                id="batch-analyze-trigger-btn"
                onClick={handlePerformAnalysis}
                disabled={loading || resumes.length === 0}
                className="inline-flex items-center gap-2 px-5 py-2 bg-slate-900 hover:bg-slate-800 active:bg-black text-white hover:text-white transition-all text-xs font-sans font-bold rounded-xl shadow-md disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 cursor-pointer"
              >
                {loading ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                ) : (
                  <Send className="w-3.5 h-3.5 text-indigo-300" />
                )}
                {loading ? "Analyzing Batch..." : "Analyze All Resumes"}
              </button>
            </div>
          </div>

          {resumes.length === 0 ? (
            <div className="p-10 text-center border-2 border-dashed border-slate-100 rounded-xl bg-slate-50/50">
              <div className="max-w-md mx-auto space-y-2">
                <FileCode className="w-10 h-10 text-slate-350 mx-auto" />
                <span className="text-xs font-bold text-slate-600 block">
                  Batch Queue is Empty
                </span>
                <p className="text-xs text-slate-400 font-sans">
                  Choose a live preset template above to instantly populate complete resumes with pre-loaded goals, or upload multiple files of your choice.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              
              {/* Resumes dynamic table / cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {resumes.map((item) => {
                  const isSelected = selectedResumeId === item.id;
                  const score = item.result?.overallScore;
                  
                  return (
                    <div
                      key={item.id}
                      id={`resume-card-${item.id}`}
                      onClick={() => setSelectedResumeId(item.id)}
                      className={`border rounded-2xl p-4 cursor-pointer transition-all relative flex flex-col justify-between ${
                        isSelected
                          ? "ring-2 ring-indigo-600 bg-white shadow-md border-indigo-150"
                          : "bg-slate-50/75 border-slate-200/50 hover:bg-white hover:border-slate-300"
                      }`}
                    >
                      {/* Top status & Delete */}
                      <div className="flex items-center justify-between gap-1 border-b border-slate-100 pb-2.5 mb-2.5">
                        <div className="flex items-center gap-1.5 overflow-hidden">
                          <FileCode className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                          <span className="text-[11px] font-sans font-bold text-slate-700 truncate block">
                            {item.name}
                          </span>
                        </div>
                        
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDeleteResume(item.id); }}
                          className="text-slate-400 hover:text-rose-500 p-1 rounded-md transition-colors"
                          title="Remove item"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Detail row */}
                      <div className="space-y-3.5 mb-1.5">
                        <div className="flex justify-between items-center text-[11px] font-mono">
                          <span className="text-slate-400 uppercase">Analysis status:</span>
                          
                          {item.status === 'idle' && (
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 border border-slate-200 rounded-full font-bold">
                              Ready To Analyze
                            </span>
                          )}

                          {item.status === 'loading' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full font-bold">
                              <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                              Processing...
                            </span>
                          )}

                          {item.status === 'success' && (
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-150 rounded-full font-bold">
                              Completed ✅
                            </span>
                          )}

                          {item.status === 'error' && (
                            <span className="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-150 rounded-full font-bold" title={item.error}>
                              Failed ⚠️
                            </span>
                          )}
                        </div>

                        {/* If success, render micro-metrics */}
                        {item.status === 'success' && score !== undefined && (
                          <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
                            <div>
                              <span className="text-[8px] font-sans font-bold text-slate-400 block uppercase">Overall</span>
                              <span className="text-xs font-mono font-black text-slate-800">{score}%</span>
                            </div>
                            <div>
                              <span className="text-[8px] font-sans font-bold text-slate-400 block uppercase">Formatting</span>
                              <span className="text-xs font-mono font-black text-slate-800">{item.result?.atsCompatibilityScore}%</span>
                            </div>
                            <div>
                              <span className="text-[8px] font-sans font-bold text-slate-400 block uppercase">Match</span>
                              <span className="text-xs font-mono font-black text-slate-800">{item.result?.jobMatch.jobMatchScore}%</span>
                            </div>
                          </div>
                        )}

                        {item.status === 'error' && (
                          <p className="text-[10px] text-rose-600 font-medium font-sans leading-relaxed line-clamp-2">
                            {item.error}
                          </p>
                        )}
                      </div>

                      {/* Manual individual trigger row */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 mt-2 text-[11px]">
                        <span className="text-slate-400">
                          {item.fileBase64 ? "Document upload" : "Pasted core text"}
                        </span>
                        
                        <div className="flex gap-2">
                          {item.status !== 'success' && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleIndividualAnalyze(item.id); }}
                              disabled={loading}
                              className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 transition-colors p-1"
                            >
                              Analyze File
                            </button>
                          )}
                          <span className={`font-bold transition-all px-1.5 py-0.5 rounded ${isSelected ? "text-indigo-600" : "text-slate-500"}`}>
                            {isSelected ? "Deep Dive Active 👀" : "View Details →"}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          )}

        </div>

        {/* Dynamic progress dialog overlay - strictly inline so as not to clutter screen */}
        {loading && (
          <div id="analyzing-progress-banner" className="bg-[#FAF9FF] border border-indigo-150 rounded-2xl p-6 text-center animate-pulse flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-6 h-6 animate-spin text-indigo-600" />
            <div>
              <h4 className="font-sans font-black text-sm text-slate-800 uppercase tracking-wider">
                Recruiting AI Parsing Engine In Session
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {loadingStatus || "Configuring pipeline assets..."}
              </p>
            </div>
            <div className="w-64 h-1 bg-slate-200 rounded-full overflow-hidden">
              <div className="w-1/2 h-full bg-indigo-600 animate-infinite-loading" />
            </div>
          </div>
        )}

        {/* Global Error Banner */}
        {globalError && (
          <div id="global-errors-viewport" className="p-4 bg-rose-50 border border-rose-150 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-rose-700 leading-normal font-sans font-medium">
              {globalError}
            </p>
          </div>
        )}

        {/* SECTION 4: Comparative Analytics Matrix (Visible when has any completed resumes) */}
        {resumes.filter(r => r.status === 'success' && r.result).length >= 2 && (
          <div id="batch-dashboard-matrix" className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-indigo-600" />
                <h3 className="font-sans font-bold text-sm text-slate-800 uppercase tracking-wider">
                  Comparative Analysis Matrix
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Side-by-side performance comparison of all analyzed documents to identify the strongest candidate or format.
              </p>
            </div>

            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-left text-xs font-sans min-w-[600px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200/50">
                    <th className="p-3">Resume Name</th>
                    <th className="p-3 text-center">ATS Match Score</th>
                    <th className="p-3 text-center">Formatting Rating</th>
                    <th className="p-3 text-center">Content Depth</th>
                    <th className="p-3 text-center">Action Phrasing</th>
                    <th className="p-3 text-center">Job Alignment</th>
                    <th className="p-3 text-right">Verdict State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {resumes.filter(r => r.status === 'success' && r.result).map((item) => {
                    const res = item.result!;
                    const isSelected = selectedResumeId === item.id;
                    const isApproved = res.recruiterVerdict.interviewReady.toLowerCase().startsWith("yes");
                    
                    return (
                      <tr 
                        key={item.id} 
                        onClick={() => setSelectedResumeId(item.id)}
                        className={`hover:bg-indigo-50/20 cursor-pointer transition-colors ${isSelected ? "bg-indigo-50/40 font-semibold" : ""}`}
                      >
                        <td className="p-3 font-medium text-slate-800 flex items-center gap-1.5">
                          {isSelected && <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />}
                          {item.name}
                        </td>
                        <td className="p-3 text-center">
                          <span className="font-mono font-bold bg-slate-100 px-2.5 py-1 rounded-md text-slate-800">
                            {res.overallScore}%
                          </span>
                        </td>
                        <td className="p-3 text-center font-mono text-slate-600">{res.atsCompatibilityScore}%</td>
                        <td className="p-3 text-center font-mono text-slate-600">{res.contentQualityScore}%</td>
                        <td className="p-3 text-center font-mono text-slate-600">{res.impactScore}%</td>
                        <td className="p-3 text-center">
                          <span className={`font-mono px-2 py-0.5 rounded-full ${
                            res.jobMatch.jobMatchScore >= 80 ? "bg-emerald-50 text-emerald-700" :
                            res.jobMatch.jobMatchScore >= 55 ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-750"
                          }`}>
                            {res.jobMatch.jobMatchScore}%
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                            isApproved ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                          }`}>
                            {res.recruiterVerdict.interviewReady}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SECTION 5: DEEP DIVE DETAILED REPORT (Only elements corresponding to selected SUCCESS file are rendered) */}
        {activeResumeItem && activeResumeItem.status === 'success' && activeReport ? (
          <div id="analysis-report-section" className="space-y-8 scroll-mt-20 print:bg-white print:text-black animate-fadeIn">
            
            {/* Top Toolbar reporting */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3.5 print:hidden">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-indigo-600" />
                <h2 className="font-sans font-black text-lg text-slate-800 tracking-tight">
                  Detailed Diagnostic Report: <span className="text-indigo-600">"{activeResumeItem.name}"</span>
                </h2>
              </div>
              <button
                id="print-analysis-btn"
                onClick={printReport}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 transition-colors border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-xl cursor-pointer"
              >
                <Printer className="w-4 h-4 text-slate-500" />
                Export Career Report
              </button>
            </div>

            {/* Scorecard Summary Metrics Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              
              {/* Score gauge block (Width = 4/12) */}
              <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col justify-center items-center text-center">
                <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-slate-550 mb-4 block">
                  Overall ATS Compatibility Index
                </span>
                
                <ScoreGauge score={activeReport.overallScore} label="Overall Score" size="lg" />
                
                <div className="mt-6 pt-5 border-t border-slate-100 w-full text-center space-y-2">
                  <p className="text-xs text-slate-500 font-sans leading-relaxed">
                    Weighted across standard parsing compatibility schemas, visual density, verb metrics, tool matches and readabilities.
                  </p>
                </div>
              </div>

              {/* Category meters detailed blocks (Width = 8/12) */}
              <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="font-sans font-extrabold text-base text-slate-800 tracking-tight mb-1">
                    Metric Dimensions Breakdown
                  </h3>
                  <p className="text-xs text-slate-400 mb-6 font-sans">
                    Detailed compatibility metrics audited against strict recruitment guidelines.
                  </p>
                </div>
                
                <CategoryMeters
                  metrics={[
                    {
                      label: "ATS Compatibility",
                      score: activeReport.atsCompatibilityScore,
                      description: "Audits document structure, text alignment tables, layout margins and heading hierarchy variables."
                    },
                    {
                      label: "Content Quality",
                      score: activeReport.contentQualityScore,
                      description: "Measures executive summary tone, work history depth, and academic relevance ratios."
                    },
                    {
                      label: "Impact Score",
                      score: activeReport.impactScore,
                      description: "Analyzes action-oriented phrasing, quantifiable metrics, leadership accomplishments and business outcomes."
                    },
                    {
                      label: "Skills Match",
                      score: activeReport.skillsMatchScore,
                      description: "Rounds up technical skill density, toolkit listings, soft competencies and role keyword structures."
                    },
                    {
                      label: "Grammar & Readability",
                      score: activeReport.grammarReadabilityScore,
                      description: "Detects passive syntax flow, structural typos, layout blocks and phrase lengths."
                    }
                  ]}
                />
              </div>

            </div>

            {/* Recruiter Verdict Panel Showcase */}
            <VerdictPanel verdict={activeReport.recruiterVerdict} />

            {/* Job Match Analysis Display - Only active/shown if candidate supplied target JD */}
            {jobDescription.trim().length > 0 && activeReport.jobMatch && (
              <div id="job-description-matcher-card" className="bg-[#FAF9FF] border border-indigo-150/50 rounded-3xl p-6 sm:p-8 space-y-6 animate-fadeIn">
                
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-indigo-100 pb-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-indigo-50 border border-indigo-100/50 text-indigo-700 font-mono text-[9px] font-extrabold rounded-md uppercase">
                      🎯 JOB DESCRIPTION SPECIFIC FIT
                    </span>
                    <h3 className="font-sans font-extrabold text-base text-slate-900 mt-1">
                      Competitive Role Match Rating
                    </h3>
                  </div>
                  
                  {/* Match percentage meter */}
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-sans font-bold text-slate-550">
                      JOB MATCH INDEX:
                    </span>
                    <span className={`text-xl font-sans font-extrabold px-3 py-1.5 rounded-2xl ${
                      activeReport.jobMatch.jobMatchScore >= 80 ? "bg-emerald-500 text-white" :
                      activeReport.jobMatch.jobMatchScore >= 60 ? "bg-amber-500 text-slate-900" : "bg-rose-500 text-white"
                    }`}>
                      {activeReport.jobMatch.jobMatchScore}%
                    </span>
                  </div>
                </div>

                {/* Match appraisal paragraph explanation */}
                <div className="bg-white/80 border border-indigo-100/35 rounded-2xl p-4 sm:p-5">
                  <h4 className="text-xs font-sans font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Recruiter Match Review
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed font-sans">
                    {activeReport.jobMatch.matchAnalysis}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Missing job skills list */}
                  <div className="bg-white hover:shadow-sm transition-all border border-slate-200/50 rounded-2xl p-4">
                    <h4 className="text-xs font-sans font-bold text-rose-700 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                      ❌ Missing Job Keywords
                    </h4>
                    <ul className="space-y-1.5">
                      {activeReport.jobMatch.missingJobKeywords && activeReport.jobMatch.missingJobKeywords.length > 0 ? (
                        activeReport.jobMatch.missingJobKeywords.map((item, idx) => (
                          <li key={idx} className="text-xs font-mono bg-slate-50 border border-slate-200/50 px-2 py-1 rounded-lg text-slate-650">
                            - {item}
                          </li>
                        ))
                      ) : (
                        <li className="text-xs font-sans text-slate-400 font-semibold italic">
                          No missing role keywords identified. Excellent work!
                        </li>
                      )}
                    </ul>
                  </div>

                  {/* Missing job soft/hard skills */}
                  <div className="bg-white hover:shadow-sm transition-all border border-slate-200/50 rounded-2xl p-4">
                    <h4 className="text-[11px] font-sans font-bold text-amber-700 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                      ⚠️ Core Skills Gaps
                    </h4>
                    <ul className="space-y-1.5">
                      {activeReport.jobMatch.missingJobSkills && activeReport.jobMatch.missingJobSkills.length > 0 ? (
                        activeReport.jobMatch.missingJobSkills.map((item, idx) => (
                          <li key={idx} className="text-xs font-semibold text-slate-600 leading-tight">
                            • {item}
                          </li>
                        ))
                      ) : (
                        <li className="text-xs font-sans text-slate-400 font-semibold italic font-sans animate-fade">
                          No major skills gaps. Candidate matches requirement standards!
                        </li>
                      )}
                    </ul>
                  </div>

                  {/* Missing degrees or cert requisites */}
                  <div className="bg-white hover:shadow-sm transition-all border border-slate-200/50 rounded-2xl p-4">
                    <h4 className="text-xs font-sans font-bold text-indigo-750 mb-3 flex items-center gap-1.5 uppercase tracking-widest">
                      🎓 Qualification Audits
                    </h4>
                    <ul className="space-y-1.5">
                      {activeReport.jobMatch.missingJobQualifications && activeReport.jobMatch.missingJobQualifications.length > 0 ? (
                        activeReport.jobMatch.missingJobQualifications.map((item, idx) => (
                          <li key={idx} className="text-xs font-semibold text-slate-600 leading-tight">
                            • {item}
                          </li>
                        ))
                      ) : (
                        <li className="text-xs font-sans text-slate-400 font-semibold italic">
                          Meets core degrees, timelines or cert qualifications correctly!
                        </li>
                      )}
                    </ul>
                  </div>

                </div>

              </div>
            )}

            {/* Strengths / Improvements / Keywords Grid */}
            <ReportFindings
              strengths={activeReport.strengths}
              areasForImprovement={activeReport.areasForImprovement}
              missingKeywords={activeReport.missingKeywords}
              atsRecommendations={activeReport.atsRecommendations}
            />

            {/* Section suggestions detailed view tabs */}
            <SectionSuggestions suggestions={activeReport.detailedSuggestions} />

            {/* Career Coach Action Pitch Footer block */}
            <div className="p-8 bg-slate-900 border border-slate-800 rounded-3xl text-center space-y-4 print:hidden">
              <div className="inline-flex p-3 bg-white/10 rounded-2xl">
                <BookMarked className="w-6 h-6 text-indigo-300" />
              </div>
              <h3 className="text-white font-sans font-extrabold text-base tracking-tight">
                Want to fine-tune revisions for "{activeResumeItem.name}"?
              </h3>
              <p className="text-slate-400 text-xs font-sans max-w-lg mx-auto leading-relaxed">
                Implement the corresponding detailed optimization guidelines above. Once modified, feel free to reload/update the document draft to check how much your metrics improve!
              </p>
            </div>

          </div>
        ) : activeResumeItem ? (
          <div id="no-report-available-banner" className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center space-y-3">
            <Info className="w-8 h-8 text-slate-450 mx-auto" />
            <h4 className="text-sm font-sans font-bold text-slate-700 uppercase tracking-widest">
              Reviewing "{activeResumeItem.name}"
            </h4>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              This specific document is uploaded in the batch list but has not been parsed against the active requirements yet. Click "Analyze File" next to its name or tap the black analysis button above to view diagnostics.
            </p>
          </div>
        ) : null}

        {/* SECTION 6: Python SDK Local Runner Integration */}
        <div id="python-sdk-local-integration" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5 text-slate-100 shadow-xl print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-slate-800 text-indigo-400 rounded-2xl border border-slate-700/60 shadow-sm">
                <Laptop className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 font-mono text-[9px] font-extrabold tracking-widest rounded uppercase">
                    Developer SDK Exporter
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <h3 className="font-sans font-extrabold text-[#F8FAFC] text-sm uppercase tracking-wider mt-1">
                  Local Python Implementation Runner
                </h3>
                <p className="text-xs text-slate-450 font-sans mt-0.5">
                  Execute the exact same resume analysis logic locally using the modern Python Google GenAI SDK.
                </p>
              </div>
            </div>

            <button
              id="toggle-python-exporter-btn"
              onClick={() => setIsPythonOpen(!isPythonOpen)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-indigo-300 border border-slate-700/65 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer"
            >
              {isPythonOpen ? "Hide Python Console ▲" : "View Python Script ▼"}
            </button>
          </div>

          {isPythonOpen && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Steps left column */}
                <div className="md:col-span-1 bg-slate-950/65 border border-slate-800/80 p-5 rounded-2xl space-y-4">
                  <h4 className="text-xs font-sans font-extrabold text-indigo-300 uppercase tracking-widest">
                    Quick Local Setup guide
                  </h4>

                  <ul className="space-y-3.5 text-xs text-slate-350 list-inside font-sans">
                    <li className="space-y-1">
                      <span className="font-bold text-slate-200">1. Install SDK</span>
                      <p className="text-[11px] text-slate-450 leading-relaxed font-sans pl-4">
                        Download requirements and declare the Pydantic parser dependencies:
                        <code className="block mt-1 font-mono text-indigo-400 bg-slate-900 border border-slate-800/80 p-1.5 rounded-lg text-[10px]">
                          pip install google-genai pydantic
                        </code>
                      </p>
                    </li>
                    <li className="space-y-1">
                      <span className="font-bold text-slate-200">2. Configure Secret API Key</span>
                      <p className="text-[11px] text-slate-450 leading-relaxed pl-4 font-sans">
                        Export your valid Gemini credential into terminal variables:
                        <code className="block mt-1 font-mono text-indigo-400 bg-slate-900 border border-slate-800/80 p-1.5 rounded-lg text-[10px] break-all">
                          export GEMINI_API_KEY="your-api-key"
                        </code>
                      </p>
                    </li>
                    <li className="space-y-1">
                      <span className="font-bold text-slate-200">3. Run Executable</span>
                      <p className="text-[11px] text-slate-450 leading-relaxed pl-4 font-sans">
                        Execute script inputs matching identical criteria formatting:
                        <code className="block mt-1 font-mono text-indigo-400 bg-slate-900 border border-slate-800/80 p-1.5 rounded-lg text-[10px] break-all">
                          python analyzer.py --resume-file "my_resume.pdf" --job-desc "React developer target skills..."
                        </code>
                      </p>
                    </li>
                  </ul>
                </div>

                {/* Script right column */}
                <div className="md:col-span-2 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-slate-400 tracking-wider">
                      file: /analyzer.py
                    </span>
                    <button
                      id="copy-python-code-btn"
                      onClick={copyPythonCode}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 font-bold font-sans text-xs text-white rounded-lg transition-all shadow cursor-pointer"
                    >
                      {isCopiedPython ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Copied to Clipboard!
                        </>
                      ) : (
                        <>
                          <Clipboard className="w-3.5 h-3.5 text-indigo-200" />
                          Copy Python Script
                        </>
                      )}
                    </button>
                  </div>

                  <div className="bg-[#0b0c10] border border-slate-800/60 rounded-2xl p-4 overflow-y-auto max-h-[350px] custom-scrollbar">
                    <pre className="font-mono text-[11px] text-slate-300 leading-relaxed">
{`#!/usr/bin/env python3
"""
AI Resume Analyzer - Python Implementation
"""
import os
import sys
import argparse
import json
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

class DetailedSuggestions(BaseModel):
    summary: str
    experience: str
    projects: str
    skills: str
    education: str

class RecruiterVerdict(BaseModel):
    interviewReady: str
    estimatedAtsPassRate: int
    top3Improvements: list

class JobMatch(BaseModel):
    jobMatchScore: int
    missingJobKeywords: list
    missingJobSkills: list
    missingJobQualifications: list
    matchAnalysis: str

class ResumeAnalysisResponse(BaseModel):
    overallScore: int
    atsCompatibilityScore: int
    contentQualityScore: int
    impactScore: int
    skillsMatchScore: int
    grammarReadabilityScore: int
    strengths: list
    areasForImprovement: list
    missingKeywords: list
    atsRecommendations: list
    detailedSuggestions: DetailedSuggestions
    recruiterVerdict: RecruiterVerdict
    jobMatch: JobMatch

# Call google-genai library safely
...`}
                    </pre>
                  </div>
                  <span className="text-[10px] text-slate-500 font-sans leading-relaxed block text-right italic">
                    The complete script is already saved locally on this machine as "analyzer.py". Feel free to copy or run it directly in your terminal sandbox environment.
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

      </main>

      {/* Primary footer */}
      <footer className="bg-white border-t border-slate-250/50 mt-16 py-8 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center">
          <p className="text-xs text-slate-450 font-sans">
            AI Resume Analyzer Multi-Batch Console &bull; Powered by Gemini 3.5 Flash Model
          </p>
          <p className="text-xs text-slate-450 font-sans">
            Secure client proxy layers ensure standard zero data leak parameters.
          </p>
        </div>
      </footer>
    </div>
  );
}
