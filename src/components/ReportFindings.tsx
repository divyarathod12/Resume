import { Check, ShieldAlert, Key, HelpCircle } from "lucide-react";

interface ReportFindingsProps {
  strengths: string[];
  areasForImprovement: string[];
  missingKeywords: string[];
  atsRecommendations: string[];
}

export default function ReportFindings({
  strengths,
  areasForImprovement,
  missingKeywords,
  atsRecommendations,
}: ReportFindingsProps) {
  return (
    <div id="report-findings-grid" className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      {/* Strengths card */}
      <div id="findings-strengths-card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-3">
          <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
            <Check className="w-5 h-5" />
          </div>
          <h3 className="font-sans font-bold text-base text-slate-800 tracking-tight">
            Key Resume Strengths ({strengths.length})
          </h3>
        </div>
        <ul className="space-y-3 flex-1">
          {strengths.map((item, idx) => (
            <li key={idx} className="flex gap-2.5 items-start">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
              <span className="text-sm text-slate-600 font-sans leading-relaxed">
                {item}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Areas for Improvement card */}
      <div id="findings-improvements-card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-3">
          <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h3 className="font-sans font-bold text-base text-slate-800 tracking-tight">
            Required Revisions ({areasForImprovement.length})
          </h3>
        </div>
        <ul className="space-y-3 flex-1">
          {areasForImprovement.map((item, idx) => (
            <li key={idx} className="flex gap-2.5 items-start">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 flex-shrink-0" />
              <span className="text-sm text-slate-600 font-sans leading-relaxed">
                {item}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Missing Keywords card */}
      <div id="findings-keywords-card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-3">
          <div className="p-1.5 rounded-lg bg-teal-50 text-teal-600">
            <Key className="w-5 h-5" />
          </div>
          <h3 className="font-sans font-bold text-base text-slate-800 tracking-tight">
            Core Industry Missing Keywords
          </h3>
        </div>
        <p className="text-xs text-slate-400 mb-3 leading-relaxed">
          Incorporate these high-value industry terms naturally into your experience or skills sections to increase index alignment in ATS database keyword searches.
        </p>
        <div className="flex flex-wrap gap-2 flex-1 content-start">
          {missingKeywords.length > 0 ? (
            missingKeywords.map((item, idx) => (
              <span
                key={idx}
                className="inline-flex items-center px-3 py-1 bg-slate-50 hover:bg-slate-100/80 transition-colors text-slate-700 font-mono text-xs font-semibold border border-slate-200/60 rounded-lg"
              >
                + {item}
              </span>
            ))
          ) : (
            <span className="text-xs font-sans text-slate-400 font-medium italic">
              No general keywords flagged as missing. Awesome skill density!
            </span>
          )}
        </div>
      </div>

      {/* ATS Formatting recommendations card */}
      <div id="findings-ats-card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-3">
          <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
            <HelpCircle className="w-5 h-5" />
          </div>
          <h3 className="font-sans font-bold text-base text-slate-800 tracking-tight">
            ATS Compatibility Scanner Guidelines
          </h3>
        </div>
        <ul className="space-y-3 flex-1">
          {atsRecommendations.map((item, idx) => (
            <li key={idx} className="flex gap-2.5 items-start">
              <span className="text-slate-400 mt-1 flex-shrink-0 text-xs font-mono font-bold font-sans">
                [ATS]
              </span>
              <span className="text-sm text-slate-600 font-sans leading-relaxed">
                {item}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
