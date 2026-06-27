import { CheckCircle, AlertTriangle, XCircle, ArrowRight } from "lucide-react";
import { RecruiterVerdict } from "../types";

export default function VerdictPanel({ verdict }: { verdict: RecruiterVerdict }) {
  const isReady = verdict.interviewReady.trim().toLowerCase().startsWith("yes");
  const isAlmost = verdict.interviewReady.trim().toLowerCase().startsWith("almost") || 
                  (!isReady && verdict.estimatedAtsPassRate >= 70);

  const getStatusConfig = () => {
    if (isReady) {
      return {
        icon: <CheckCircle className="w-8 h-8 text-emerald-600" />,
        bgColor: "bg-emerald-50 border-emerald-100",
        badgeColor: "bg-emerald-500 text-white",
        textColor: "text-emerald-900",
        label: "APPROVED FOR SUBMISSIONS",
        desc: "Excellent formatting, strong keywords, and solid action-oriented metrics make this resume fully competitive for active applications."
      };
    }
    if (isAlmost) {
      return {
        icon: <AlertTriangle className="w-8 h-8 text-amber-600" />,
        bgColor: "bg-amber-50 border-amber-100",
        badgeColor: "bg-amber-500 text-slate-900",
        textColor: "text-amber-900",
        label: "MINOR REVISIONS RECOMMENDED",
        desc: "You are extremely close. A few essential keyword enhancements or formatting cleanup will significantly multiply your interview conversion rate."
      };
    }
    return {
      icon: <XCircle className="w-8 h-8 text-rose-600" />,
      bgColor: "bg-rose-50 border-rose-100",
      badgeColor: "bg-rose-600 text-white",
      textColor: "text-rose-900",
      label: "URGENT EDITS REQUIRED",
      desc: "Critical deficiencies detected in standard layout conventions, content density, or impact phrasing. Optimize utilizing recommended steps before applying."
    };
  };

  const status = getStatusConfig();

  return (
    <div id="verdict-panel-card" className={`border rounded-2xl p-6 ${status.bgColor} transition-all shadow-sm`}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-black/5 pb-4 mb-4">
        <div className="flex items-center gap-3">
          {status.icon}
          <div>
            <span className="text-[10px] font-sans font-bold tracking-widest text-slate-500 block">
              RECRUITER VERDICT
            </span>
            <h3 className={`font-sans font-extrabold text-lg ${status.textColor}`}>
              Interview Ready: {verdict.interviewReady}
            </h3>
          </div>
        </div>
        <span className={`text-[11px] font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full px-4 py-1.5 ${status.badgeColor}`}>
          {status.label}
        </span>
      </div>

      <p className="text-sm text-slate-600 font-sans leading-relaxed mb-6">
        {status.desc}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pass rate circular/numeric bar */}
        <div className="bg-white/80 backdrop-blur-sm border border-black/5 rounded-xl p-4 flex flex-col justify-center">
          <span className="text-xs font-sans font-semibold text-slate-400 block mb-1">
            ESTIMATED ATS PASS PROBABILITY
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-sans font-extrabold text-slate-800">
              {verdict.estimatedAtsPassRate}%
            </span>
            <span className="text-sm font-semibold text-slate-400">confidence</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 mt-2.5 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ${
                verdict.estimatedAtsPassRate >= 80 ? "bg-emerald-500" :
                verdict.estimatedAtsPassRate >= 65 ? "bg-amber-500" : "bg-rose-500"
              }`}
              style={{ width: `${verdict.estimatedAtsPassRate}%` }}
            />
          </div>
        </div>

        {/* Top 3 focus areas */}
        <div className="bg-white/80 backdrop-blur-sm border border-black/5 rounded-xl p-4">
          <span className="text-xs font-sans font-bold text-slate-500 uppercase tracking-wider block mb-2.5">
            🔑 Top 3 Strategic Improvements
          </span>
          <ul className="space-y-2">
            {verdict.top3Improvements.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-600">
                <div className="mt-0.5 min-w-[18px] h-4 flex items-center justify-center rounded-full bg-slate-800 text-white font-mono text-[9px] font-bold">
                  {idx + 1}
                </div>
                <span className="leading-tight font-sans font-medium">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
