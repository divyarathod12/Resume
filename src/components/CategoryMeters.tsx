import { motion } from "motion/react";

interface CategoryMeterProps {
  label: string;
  score: number;
  description: string;
}

export default function CategoryMeters({ metrics }: { metrics: CategoryMeterProps[] }) {
  const getBadgeColor = (val: number) => {
    if (val >= 80) return "bg-emerald-50 text-emerald-700 border-emerald-100";
    if (val >= 60) return "bg-amber-50 text-amber-700 border-amber-100";
    return "bg-rose-50 text-rose-700 border-rose-100";
  };

  const getBarColor = (val: number) => {
    if (val >= 80) return "bg-emerald-500";
    if (val >= 60) return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <div id="category-meters-container" className="space-y-5">
      {metrics.map((item, idx) => (
        <div key={idx} id={`category-meter-${item.label.toLowerCase().replace(/\s+/g, '-')}`} className="space-y-2">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-sans font-semibold text-sm text-slate-800 tracking-tight">
                {item.label}
              </h4>
              <p className="text-xs text-slate-400 font-normal">
                {item.description}
              </p>
            </div>
            <span className={`text-xs font-bold px-2 py-0.5 border rounded-full ${getBadgeColor(item.score)}`}>
              {item.score}/100
            </span>
          </div>
          
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <motion.div
              className={`h-full ${getBarColor(item.score)}`}
              initial={{ width: 0 }}
              animate={{ width: `${item.score}%` }}
              transition={{ duration: 1, delay: idx * 0.1, ease: "easeOut" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
