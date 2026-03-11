/**
 * FilterPanel — Left sidebar command panel
 * Design: Cartographic Intelligence — dark sidebar with systematic filter controls
 */
import { useSchoolData } from "@/contexts/SchoolDataContext";
import { LEVEL_COLORS, LEVEL_LABELS, type SchoolLevel } from "@/lib/types";
import { Search, X, SlidersHorizontal, GraduationCap, MapPin, Building2, Star, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

const LEVELS: SchoolLevel[] = ["PRIMARY", "SECONDARY", "JUNIOR_COLLEGE", "MIXED", "SPECIALISED"];
const ZONES = ["NORTH", "SOUTH", "EAST", "WEST"];
const TYPES = ["GOVERNMENT SCHOOL", "GOVERNMENT-AIDED SCH", "INDEPENDENT SCHOOL", "SPECIALISED SCHOOL", "SPECIALISED INDEPENDENT SCHOOL"];
const TYPE_SHORT: Record<string, string> = {
  "GOVERNMENT SCHOOL": "Government",
  "GOVERNMENT-AIDED SCH": "Govt-Aided",
  "INDEPENDENT SCHOOL": "Independent",
  "SPECIALISED SCHOOL": "Specialised",
  "SPECIALISED INDEPENDENT SCHOOL": "Spec. Independent",
};
const SPECIAL_FLAGS = ["SAP", "Autonomous", "GEP", "IP"];

export function FilterPanel({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const { filters, setFilters, stats } = useSchoolData();
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    level: true,
    zone: true,
    type: false,
    special: false,
    programmes: false,
  });

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleLevel = (level: SchoolLevel) => {
    setFilters((prev) => ({
      ...prev,
      levels: prev.levels.includes(level)
        ? prev.levels.filter((l) => l !== level)
        : [...prev.levels, level],
    }));
  };

  const toggleZone = (zone: string) => {
    setFilters((prev) => ({
      ...prev,
      zones: prev.zones.includes(zone)
        ? prev.zones.filter((z) => z !== zone)
        : [...prev.zones, zone],
    }));
  };

  const toggleType = (type: string) => {
    setFilters((prev) => ({
      ...prev,
      types: prev.types.includes(type)
        ? prev.types.filter((t) => t !== type)
        : [...prev.types, type],
    }));
  };

  const toggleSpecial = (flag: string) => {
    setFilters((prev) => ({
      ...prev,
      specialFlags: prev.specialFlags.includes(flag)
        ? prev.specialFlags.filter((f) => f !== flag)
        : [...prev.specialFlags, flag],
    }));
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      levels: [],
      zones: [],
      types: [],
      specialFlags: [],
      hasMoeProgramme: false,
      hasDistinctiveProgramme: false,
    });
  };

  const hasActiveFilters =
    filters.search ||
    filters.levels.length > 0 ||
    filters.zones.length > 0 ||
    filters.types.length > 0 ||
    filters.specialFlags.length > 0 ||
    filters.hasMoeProgramme ||
    filters.hasDistinctiveProgramme;

  if (collapsed) {
    return (
      <div className="w-12 bg-sidebar flex flex-col items-center py-4 gap-3 border-r border-sidebar-border">
        <button
          onClick={onToggle}
          className="w-8 h-8 rounded-md bg-sidebar-accent flex items-center justify-center text-sidebar-foreground hover:bg-sidebar-ring transition-colors"
          title="Open filters"
        >
          <SlidersHorizontal size={16} />
        </button>
        <div className="w-6 h-px bg-sidebar-border" />
        <div className="text-[10px] font-mono text-sidebar-foreground/60 writing-mode-vertical" style={{ writingMode: "vertical-rl" }}>
          {stats.filtered}/{stats.total}
        </div>
      </div>
    );
  }

  return (
    <div className="w-80 bg-sidebar flex flex-col border-r border-sidebar-border h-full">
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-base font-bold text-sidebar-foreground tracking-tight">SG Schools Map</h1>
            <p className="text-[11px] text-sidebar-foreground/50 font-mono mt-0.5">
              {stats.filtered} of {stats.total} schools
            </p>
          </div>
          <button
            onClick={onToggle}
            className="w-7 h-7 rounded-md bg-sidebar-accent flex items-center justify-center text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-sidebar-foreground/40" />
          <input
            type="text"
            placeholder="Search school, address, postal..."
            value={filters.search}
            onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
            className="w-full h-8 pl-8 pr-8 rounded-md bg-sidebar-accent border border-sidebar-border text-sm text-sidebar-foreground placeholder:text-sidebar-foreground/30 focus:outline-none focus:ring-1 focus:ring-sidebar-ring"
          />
          {filters.search && (
            <button
              onClick={() => setFilters((prev) => ({ ...prev, search: "" }))}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-sidebar-foreground/40 hover:text-sidebar-foreground"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex-1 overflow-y-auto sidebar-scroll p-3 space-y-1">
        {/* Clear filters button */}
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="w-full text-xs text-center py-1.5 rounded-md bg-sidebar-accent text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors mb-2"
          >
            Clear all filters
          </button>
        )}

        {/* School Level */}
        <FilterSection
          title="School Level"
          icon={<GraduationCap size={13} />}
          expanded={expandedSections.level}
          onToggle={() => toggleSection("level")}
          count={filters.levels.length}
        >
          <div className="space-y-1">
            {LEVELS.map((level) => (
              <label
                key={level}
                onClick={() => toggleLevel(level)}
                className="flex items-center gap-2.5 py-1 px-2 rounded-md hover:bg-sidebar-accent/50 cursor-pointer group transition-colors"
              >
                <div
                  className="w-3 h-3 rounded-sm border-2 flex items-center justify-center transition-all"
                  style={{
                    borderColor: LEVEL_COLORS[level],
                    backgroundColor: filters.levels.includes(level) ? LEVEL_COLORS[level] : "transparent",
                  }}
                >
                  {filters.levels.includes(level) && (
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                      <path d="M1.5 4L3 5.5L6.5 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <span className="text-xs text-sidebar-foreground/80 group-hover:text-sidebar-foreground flex-1">
                  {LEVEL_LABELS[level]}
                </span>
                <span className="text-[10px] font-mono text-sidebar-foreground/40">
                  {stats.byLevel[level]}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Zone */}
        <FilterSection
          title="Zone"
          icon={<MapPin size={13} />}
          expanded={expandedSections.zone}
          onToggle={() => toggleSection("zone")}
          count={filters.zones.length}
        >
          <div className="grid grid-cols-2 gap-1">
            {ZONES.map((zone) => (
              <button
                key={zone}
                onClick={() => toggleZone(zone)}
                className={`text-xs py-1.5 px-2 rounded-md border transition-all ${
                  filters.zones.includes(zone)
                    ? "bg-sidebar-ring/20 border-sidebar-ring text-sidebar-foreground"
                    : "border-sidebar-border text-sidebar-foreground/60 hover:border-sidebar-foreground/30"
                }`}
              >
                {zone.charAt(0) + zone.slice(1).toLowerCase()}
                <span className="ml-1 font-mono text-[10px] opacity-60">{stats.byZone[zone]}</span>
              </button>
            ))}
          </div>
        </FilterSection>

        {/* School Type */}
        <FilterSection
          title="School Type"
          icon={<Building2 size={13} />}
          expanded={expandedSections.type}
          onToggle={() => toggleSection("type")}
          count={filters.types.length}
        >
          <div className="space-y-1">
            {TYPES.map((type) => (
              <label
                key={type}
                className="flex items-center gap-2.5 py-1 px-2 rounded-md hover:bg-sidebar-accent/50 cursor-pointer group transition-colors"
              >
                <input
                  type="checkbox"
                  checked={filters.types.includes(type)}
                  onChange={() => toggleType(type)}
                  className="sr-only"
                />
                <div
                  className={`w-3 h-3 rounded-sm border-2 flex items-center justify-center transition-all ${
                    filters.types.includes(type)
                      ? "border-sidebar-ring bg-sidebar-ring"
                      : "border-sidebar-foreground/30"
                  }`}
                >
                  {filters.types.includes(type) && (
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                      <path d="M1.5 4L3 5.5L6.5 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <span className="text-xs text-sidebar-foreground/80 group-hover:text-sidebar-foreground">
                  {TYPE_SHORT[type]}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Special Programmes */}
        <FilterSection
          title="Special Designations"
          icon={<Star size={13} />}
          expanded={expandedSections.special}
          onToggle={() => toggleSection("special")}
          count={filters.specialFlags.length + (filters.hasMoeProgramme ? 1 : 0) + (filters.hasDistinctiveProgramme ? 1 : 0)}
        >
          <div className="space-y-1">
            {SPECIAL_FLAGS.map((flag) => (
              <button
                key={flag}
                onClick={() => toggleSpecial(flag)}
                className={`inline-flex items-center text-[11px] py-1 px-2.5 rounded-full border mr-1 mb-1 transition-all ${
                  filters.specialFlags.includes(flag)
                    ? "bg-sidebar-ring/20 border-sidebar-ring text-sidebar-foreground"
                    : "border-sidebar-border text-sidebar-foreground/60 hover:border-sidebar-foreground/30"
                }`}
              >
                {flag}
              </button>
            ))}
            <div className="pt-1 space-y-1">
              <label className="flex items-center gap-2.5 py-1 px-2 rounded-md hover:bg-sidebar-accent/50 cursor-pointer group transition-colors">
                <input
                  type="checkbox"
                  checked={filters.hasMoeProgramme}
                  onChange={() => setFilters((prev) => ({ ...prev, hasMoeProgramme: !prev.hasMoeProgramme }))}
                  className="sr-only"
                />
                <div
                  className={`w-3 h-3 rounded-sm border-2 flex items-center justify-center transition-all ${
                    filters.hasMoeProgramme ? "border-sidebar-ring bg-sidebar-ring" : "border-sidebar-foreground/30"
                  }`}
                >
                  {filters.hasMoeProgramme && (
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                      <path d="M1.5 4L3 5.5L6.5 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <span className="text-xs text-sidebar-foreground/80 group-hover:text-sidebar-foreground">
                  Has MOE Programme
                </span>
                <span className="text-[10px] font-mono text-sidebar-foreground/40 ml-auto">{stats.withMoe}</span>
              </label>
              <label className="flex items-center gap-2.5 py-1 px-2 rounded-md hover:bg-sidebar-accent/50 cursor-pointer group transition-colors">
                <input
                  type="checkbox"
                  checked={filters.hasDistinctiveProgramme}
                  onChange={() => setFilters((prev) => ({ ...prev, hasDistinctiveProgramme: !prev.hasDistinctiveProgramme }))}
                  className="sr-only"
                />
                <div
                  className={`w-3 h-3 rounded-sm border-2 flex items-center justify-center transition-all ${
                    filters.hasDistinctiveProgramme ? "border-sidebar-ring bg-sidebar-ring" : "border-sidebar-foreground/30"
                  }`}
                >
                  {filters.hasDistinctiveProgramme && (
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                      <path d="M1.5 4L3 5.5L6.5 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <span className="text-xs text-sidebar-foreground/80 group-hover:text-sidebar-foreground">
                  Has Distinctive Programme
                </span>
                <span className="text-[10px] font-mono text-sidebar-foreground/40 ml-auto">{stats.withSdp}</span>
              </label>
            </div>
          </div>
        </FilterSection>
      </div>

      {/* Legend */}
      <div className="p-3 border-t border-sidebar-border">
        <p className="text-[10px] text-sidebar-foreground/40 uppercase tracking-wider mb-2">Legend</p>
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {LEVELS.map((level) => (
            <div key={level} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: LEVEL_COLORS[level] }} />
              <span className="text-[10px] text-sidebar-foreground/60">{LEVEL_LABELS[level]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function FilterSection({
  title,
  icon,
  expanded,
  onToggle,
  count,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  expanded: boolean;
  onToggle: () => void;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-md border border-sidebar-border/50 overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-2 px-3 py-2 hover:bg-sidebar-accent/30 transition-colors"
      >
        <span className="text-sidebar-foreground/50">{icon}</span>
        <span className="text-xs font-medium text-sidebar-foreground/80 flex-1 text-left">{title}</span>
        {count > 0 && (
          <span className="text-[10px] font-mono bg-sidebar-ring/20 text-sidebar-ring px-1.5 py-0.5 rounded-full">
            {count}
          </span>
        )}
        {expanded ? (
          <ChevronUp size={12} className="text-sidebar-foreground/40" />
        ) : (
          <ChevronDown size={12} className="text-sidebar-foreground/40" />
        )}
      </button>
      {expanded && <div className="px-2 pb-2">{children}</div>}
    </div>
  );
}
