/**
 * SchoolList — Scrollable list of filtered schools in the sidebar
 * Design: Cartographic Intelligence — compact list items with level color indicators
 * Supports compare mode with selection checkboxes
 */
import { useSchoolData } from "@/contexts/SchoolDataContext";
import { getSchoolLevel, LEVEL_COLORS, LEVEL_LABELS } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MapPin, Award, Lightbulb, Check } from "lucide-react";

export function SchoolList() {
  const {
    filteredSchools,
    selectedSchool,
    setSelectedSchool,
    compareMode,
    toggleCompareSchool,
    isInCompare,
    compareSchools,
  } = useSchoolData();

  if (filteredSchools.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <img
          src="https://d2xsxph8kpxj0f.cloudfront.net/310519663249428057/E75cPSgNUfhPGih2UFHjYP/sg-schools-empty-state-brFCZSbtxsashL2GW4aAJR.webp"
          alt="No results"
          className="w-32 h-auto opacity-60 mb-3"
        />
        <p className="text-xs text-sidebar-foreground/60">No schools match your filters</p>
        <p className="text-[10px] text-sidebar-foreground/40 mt-1">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1 sidebar-scroll">
      <div className="p-2 space-y-0.5">
        {filteredSchools.map((school) => {
          const level = getSchoolLevel(school.level);
          const color = LEVEL_COLORS[level];
          const isSelected = selectedSchool?.name === school.name;
          const isCompareSelected = isInCompare(school.name);
          const badges: string[] = [];
          if (school.sap) badges.push("SAP");
          if (school.gifted) badges.push("GEP");
          if (school.ip) badges.push("IP");
          if (school.autonomous) badges.push("Auto");

          const atMax = compareSchools.length >= 3 && !isCompareSelected;

          return (
            <button
              key={school.name}
              onClick={() => {
                if (compareMode) {
                  if (!atMax || isCompareSelected) {
                    toggleCompareSchool(school);
                  }
                } else {
                  setSelectedSchool(school);
                }
              }}
              className={`w-full text-left p-2.5 rounded-lg transition-all group ${
                isCompareSelected
                  ? "bg-[#6366f1]/15 border border-[#6366f1]/30"
                  : isSelected
                  ? "bg-sidebar-accent border border-sidebar-ring/30"
                  : compareMode && atMax
                  ? "opacity-40 border border-transparent cursor-not-allowed"
                  : "hover:bg-sidebar-accent/50 border border-transparent"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {/* Compare checkbox or color indicator */}
                {compareMode ? (
                  <div
                    className={`w-5 h-5 rounded-md mt-0.5 flex-shrink-0 flex items-center justify-center border-2 transition-all ${
                      isCompareSelected
                        ? "bg-[#6366f1] border-[#6366f1]"
                        : "border-sidebar-foreground/30"
                    }`}
                  >
                    {isCompareSelected && <Check size={12} className="text-white" />}
                  </div>
                ) : (
                  <div
                    className="w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0"
                    style={{ backgroundColor: color }}
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-sidebar-foreground truncate leading-tight">
                    {school.name}
                  </p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <span className="text-[10px] text-sidebar-foreground/50">{LEVEL_LABELS[level]}</span>
                    <span className="text-[10px] text-sidebar-foreground/30">·</span>
                    <span className="text-[10px] text-sidebar-foreground/50">{school.zone}</span>
                  </div>
                  {/* Badges and indicators */}
                  <div className="flex items-center gap-1 mt-1 flex-wrap">
                    {badges.map((b) => (
                      <span
                        key={b}
                        className="text-[9px] px-1.5 py-0 rounded-full font-medium"
                        style={{
                          backgroundColor: `${color}20`,
                          color: color,
                        }}
                      >
                        {b}
                      </span>
                    ))}
                    {school.moe_programmes.length > 0 && (
                      <span className="text-[9px] text-sidebar-foreground/40 flex items-center gap-0.5">
                        <Award size={9} />
                        MOE
                      </span>
                    )}
                    {Object.keys(school.distinctive_programmes).length > 0 && (
                      <span className="text-[9px] text-sidebar-foreground/40 flex items-center gap-0.5">
                        <Lightbulb size={9} />
                        SDP
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </ScrollArea>
  );
}
