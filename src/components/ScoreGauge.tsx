import { motion } from "motion/react";

interface ScoreGaugeProps {
  score: number;
  label: string;
  size?: "sm" | "md" | "lg";
}

export default function ScoreGauge({ score, label, size = "md" }: ScoreGaugeProps) {
  // Determine color theme based on score
  const getColor = (val: number) => {
    if (val >= 80) return { text: "text-emerald-500", stroke: "stroke-emerald-500", bg: "bg-emerald-50 text-emerald-700 border-emerald-100" };
    if (val >= 60) return { text: "text-amber-500", stroke: "stroke-amber-400", bg: "bg-amber-50 text-amber-700 border-amber-100" };
    return { text: "text-rose-500", stroke: "stroke-rose-500", bg: "bg-rose-50 text-rose-700 border-rose-100" };
  };

  const colors = getColor(score);
  
  // Settings based on component scale
  const dimensions = {
    sm: { size: 60, strokeWidth: 4, radius: 24, text: "text-sm", title: "text-xs" },
    md: { size: 100, strokeWidth: 8, radius: 40, text: "text-xl", title: "text-sm" },
    lg: { size: 160, strokeWidth: 12, radius: 64, text: "text-4xl", title: "text-base" }
  }[size];

  const circumference = 2 * Math.PI * dimensions.radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div id={`score-gauge-${label.toLowerCase().replace(/\s+/g, '-')}`} className="flex flex-col items-center justify-center p-2 text-center">
      <div className="relative flex items-center justify-center">
        <svg
          width={dimensions.size}
          height={dimensions.size}
          className="transform -rotate-90"
        >
          {/* Background Indicator track */}
          <circle
            cx={dimensions.size / 2}
            cy={dimensions.size / 2}
            r={dimensions.radius}
            className="stroke-gray-100"
            strokeWidth={dimensions.strokeWidth}
            fill="transparent"
          />
          {/* Active progress track */}
          <motion.circle
            cx={dimensions.size / 2}
            cy={dimensions.size / 2}
            r={dimensions.radius}
            className={colors.stroke}
            strokeWidth={dimensions.strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute text-center flex flex-col justify-center items-center">
          <span className={`font-sans font-bold tracking-tight ${dimensions.text} text-slate-900`}>
            {score}
          </span>
          {size === "lg" && <span className="text-xs text-slate-400 font-medium">/100</span>}
        </div>
      </div>
      <span className={`mt-2 font-sans font-medium text-slate-600 ${dimensions.title}`}>
        {label}
      </span>
    </div>
  );
}
