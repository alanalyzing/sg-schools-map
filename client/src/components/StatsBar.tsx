/**
 * StatsBar — Bottom floating stats ribbon
 * Design: Cartographic Intelligence — compact data display with systematic color coding
 */
import { useSchoolData } from "@/contexts/SchoolDataContext";
import { LEVEL_COLORS, LEVEL_LABELS, type SchoolLevel } from "@/lib/types";

const LEVELS: SchoolLevel[] = ["PRIMARY", "SECONDARY", "JUNIOR_COLLEGE", "MIXED", "SPECIALISED"];

export function StatsBar() {
  const { stats } = useSchoolData();

  return (
    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 max-w-[calc(100%-2rem)]">
      <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-lg border border-border/50 px-3 py-2 flex items-center gap-4 text-nowrap overflow-x-auto">
        {/* Total count */}
        <div className="flex items-center gap-1.5 pr-3 border-r border-border flex-shrink-0">
          <span className="text-xl font-bold text-foreground tabular-nums">{stats.filtered}</span>
          <div className="leading-none">
            <p className="text-[9px] text-muted-foreground">schools</p>
            <p className="text-[9px] text-muted-foreground">shown</p>
          </div>
        </div>

        {/* Level breakdown */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          {LEVELS.map((level) => {
            const count = stats.byLevel[level];
            if (count === 0) return null;
            return (
              <div key={level} className="flex items-center gap-1">
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: LEVEL_COLORS[level] }}
                />
                <span className="text-[10px] text-foreground/60">{LEVEL_LABELS[level]}</span>
                <span className="text-[10px] font-mono font-semibold text-foreground tabular-nums">{count}</span>
              </div>
            );
          })}
        </div>

        {/* Programme stats */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-border flex-shrink-0">
          <div className="text-center">
            <p className="text-xs font-bold text-foreground tabular-nums">{stats.withMoe}</p>
            <p className="text-[8px] text-muted-foreground uppercase tracking-wider">MOE Prog</p>
          </div>
          <div className="text-center">
            <p className="text-xs font-bold text-foreground tabular-nums">{stats.withSdp}</p>
            <p className="text-[8px] text-muted-foreground uppercase tracking-wider">Distinctive</p>
          </div>
        </div>
      </div>
    </div>
  );
}
