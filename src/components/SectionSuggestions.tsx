import React, { useState } from "react";
import { User, Briefcase, Code, Award, GraduationCap, ChevronRight } from "lucide-react";

interface SectionSuggestionsProps {
  suggestions: {
    summary: string;
    experience: string;
    projects: string;
    skills: string;
    education: string;
  };
}

export default function SectionSuggestions({ suggestions }: SectionSuggestionsProps) {
  const [activeTab, setActiveTab] = useState<keyof typeof suggestions>("summary");

  const tabs: { key: keyof typeof suggestions; label: string; icon: React.ReactNode }[] = [
    { key: "summary", label: "Professional Summary", icon: <User className="w-4 h-4" /> },
    { key: "experience", label: "Work Experience", icon: <Briefcase className="w-4 h-4" /> },
    { key: "projects", label: "Projects", icon: <Code className="w-4 h-4" /> },
    { key: "skills", label: "Skills Section", icon: <Award className="w-4 h-4" /> },
    { key: "education", label: "Education & Certs", icon: <GraduationCap className="w-4 h-4" /> },
  ];

  return (
    <div id="section-suggestions-container" className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden mt-6">
      {/* Header section */}
      <div className="p-6 border-b border-slate-100 bg-slate-50/50">
        <h3 className="font-sans font-bold text-base text-slate-800 tracking-tight">
          📝 Section-by-Section ATS Optimization Suggestions
        </h3>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          Select a section below to get detailed actionable instructions, industry examples, and strategic tips mapped directly to your current resume content.
        </p>
      </div>

      <div className="flex flex-col md:flex-row md:min-h-[300px]">
        {/* Selection side tabs */}
        <div className="w-full md:w-64 bg-slate-50 border-r border-slate-100 p-2 space-y-1 flex flex-row md:flex-col overflow-x-auto md:overflow-x-visible">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                id={`suggestion-tab-btn-${tab.key}`}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left text-xs font-semibold whitespace-nowrap transition-all flex-1 md:flex-initial cursor-pointer ${
                  isActive
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
                }`}
              >
                {tab.icon}
                <span className="flex-1 hidden sm:inline md:inline">{tab.label}</span>
                <ChevronRight className={`w-3.5 h-3.5 ml-auto hidden md:block opacity-60 ${isActive ? "translate-x-0.5" : ""}`} />
              </button>
            );
          })}
        </div>

        {/* Content detail viewport */}
        <div id="suggestions-tab-content-panel" className="flex-1 p-6 md:p-8 bg-white flex flex-col justify-between">
          <div className="prose prose-slate max-w-none">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="p-1 rounded-lg bg-slate-100 text-slate-700">
                {tabs.find((t) => t.key === activeTab)?.icon}
              </span>
              <h4 className="font-sans font-bold text-sm text-slate-800 uppercase tracking-wider">
                {tabs.find((t) => t.key === activeTab)?.label} Optimization Guide
              </h4>
            </div>
            
            <p className="text-slate-600 text-sm font-sans leading-relaxed whitespace-pre-wrap">
              {suggestions[activeTab]}
            </p>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 p-4 rounded-xl">
            <span className="text-xs text-slate-400 font-sans font-medium">
              Pro coaching recommendation
            </span>
            <span className="text-xs font-bold text-slate-700 font-mono">
              Apply structural hierarchy for 11% higher parse accuracy
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
