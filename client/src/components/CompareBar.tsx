/**
 * CompareBar — Floating bar at the top of the map when compare mode is active
 * Shows selected schools as chips and a "Compare Now" button
 */
import { useSchoolData } from "@/contexts/SchoolDataContext";
import { getSchoolLevel, LEVEL_COLORS, LEVEL_LABELS } from "@/lib/types";
import { X, GitCompareArrows, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function CompareBar() {
  const {
    compareMode,
    setCompareMode,
    compareSchools,
    removeCompareSchool,
    clearCompareSchools,
    setShowComparePanel,
  } = useSchoolData();

  if (!compareMode) return null;

  const slotsRemaining = 3 - compareSchools.length;
  const canCompare = compareSchools.length >= 2;

  return (
    <motion.div
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -60, opacity: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="absolute top-3 left-1/2 -translate-x-1/2 z-30 bg-white rounded-xl shadow-xl border border-border/60 px-4 py-2.5 flex items-center gap-3 max-w-[700px]"
    >
      {/* Compare icon */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
          <GitCompareArrows size={16} className="text-primary" />
        </div>
        <div className="hidden sm:block">
          <p className="text-[11px] font-semibold text-foreground leading-tight">Compare Mode</p>
          <p className="text-[10px] text-muted-foreground">
            {compareSchools.length === 0
              ? "Click schools to select"
              : `${compareSchools.length}/3 selected`}
          </p>
        </div>
      </div>

      {/* Divider */}
      <div className="w-px h-8 bg-border/60 flex-shrink-0" />

      {/* Selected school chips */}
      <div className="flex items-center gap-1.5 flex-1 min-w-0 overflow-x-auto">
        <AnimatePresence mode="popLayout">
          {compareSchools.map((school) => {
            const level = getSchoolLevel(school.level);
            const color = LEVEL_COLORS[level];
            return (
              <motion.div
                key={school.name}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                layout
                className="flex items-center gap-1.5 pl-2 pr-1 py-1 rounded-lg border flex-shrink-0 max-w-[180px]"
                style={{
                  borderColor: `${color}50`,
                  backgroundColor: `${color}08`,
                }}
              >
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="text-[11px] font-medium text-foreground truncate">
                  {school.name}
                </span>
                <button
                  onClick={() => removeCompareSchool(school.name)}
                  className="w-5 h-5 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors flex-shrink-0"
                >
                  <X size={11} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Empty slots */}
        {Array.from({ length: slotsRemaining }).map((_, i) => (
          <div
            key={`empty-${i}`}
            className="w-[120px] h-[30px] rounded-lg border-2 border-dashed border-border/40 flex items-center justify-center flex-shrink-0"
          >
            <Plus size={12} className="text-muted-foreground/40" />
          </div>
        ))}
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button
          onClick={() => {
            if (canCompare) {
              setShowComparePanel(true);
            }
          }}
          disabled={!canCompare}
          className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
            canCompare
              ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          }`}
        >
          Compare
        </button>
        <button
          onClick={() => {
            clearCompareSchools();
            setCompareMode(false);
          }}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
          title="Exit compare mode"
        >
          <X size={14} />
        </button>
      </div>
    </motion.div>
  );
}
