export interface DetailedSuggestions {
  summary: string;
  experience: string;
  projects: string;
  skills: string;
  education: string;
}

export interface RecruiterVerdict {
  interviewReady: string;
  estimatedAtsPassRate: number;
  top3Improvements: string[];
}

export interface JobMatch {
  jobMatchScore: number;
  missingJobKeywords: string[];
  missingJobSkills: string[];
  missingJobQualifications: string[];
  matchAnalysis: string;
}

export interface ResumeAnalysisResponse {
  overallScore: number;
  atsCompatibilityScore: number;
  contentQualityScore: number;
  impactScore: number;
  skillsMatchScore: number;
  grammarReadabilityScore: number;
  
  strengths: string[];
  areasForImprovement: string[];
  missingKeywords: string[];
  atsRecommendations: string[];
  
  detailedSuggestions: DetailedSuggestions;
  recruiterVerdict: RecruiterVerdict;
  jobMatch: JobMatch;
}

export interface ResumeItem {
  id: string;
  name: string;
  text: string;
  fileBase64: string | null;
  fileMimeType: string | null;
  status: 'idle' | 'loading' | 'success' | 'error';
  error?: string;
  result?: ResumeAnalysisResponse | null;
}

export interface TargetRole {
  id: string;
  name: string;
  jobDescription: string;
  isCustom?: boolean;
}

export interface ResumeUploadState {
  text: string;
  fileName: string | null;
  fileBase64: string | null;
  fileMimeType: string | null;
}
