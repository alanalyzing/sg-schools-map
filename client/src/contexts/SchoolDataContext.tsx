import { createContext, useContext, useEffect, useState, useMemo, useCallback, type ReactNode } from "react";
import type { School, FilterState, SchoolLevel } from "@/lib/types";
import { getSchoolLevel, DEFAULT_FILTERS } from "@/lib/types";

const DATA_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663249428057/E75cPSgNUfhPGih2UFHjYP/schools_data_034af820.json";

const MAX_COMPARE = 3;

interface SchoolDataContextType {
  schools: School[];
  filteredSchools: School[];
  loading: boolean;
  filters: FilterState;
  setFilters: (f: FilterState | ((prev: FilterState) => FilterState)) => void;
  selectedSchool: School | null;
  setSelectedSchool: (s: School | null) => void;
  stats: {
    total: number;
    filtered: number;
    byLevel: Record<SchoolLevel, number>;
    byZone: Record<string, number>;
    withMoe: number;
    withSdp: number;
  };
  // Comparison mode
  compareMode: boolean;
  setCompareMode: (on: boolean) => void;
  compareSchools: School[];
  toggleCompareSchool: (s: School) => void;
  removeCompareSchool: (name: string) => void;
  clearCompareSchools: () => void;
  isInCompare: (name: string) => boolean;
  showComparePanel: boolean;
  setShowComparePanel: (show: boolean) => void;
}

const SchoolDataContext = createContext<SchoolDataContextType | null>(null);

export function SchoolDataProvider({ children }: { children: ReactNode }) {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [compareSchools, setCompareSchools] = useState<School[]>([]);
  const [showComparePanel, setShowComparePanel] = useState(false);

  useEffect(() => {
    fetch(DATA_URL)
      .then((r) => r.json())
      .then((data: School[]) => {
        setSchools(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load school data:", err);
        setLoading(false);
      });
  }, []);

  const filteredSchools = useMemo(() => {
    return schools.filter((s) => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match =
          s.name.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q) ||
          s.postal_code.includes(q);
        if (!match) return false;
      }
      if (filters.levels.length > 0) {
        const level = getSchoolLevel(s.level);
        if (!filters.levels.includes(level)) return false;
      }
      if (filters.zones.length > 0) {
        if (!filters.zones.includes(s.zone)) return false;
      }
      if (filters.types.length > 0) {
        if (!filters.types.includes(s.type)) return false;
      }
      if (filters.specialFlags.length > 0) {
        const hasFlag = filters.specialFlags.some((flag) => {
          if (flag === "SAP") return s.sap;
          if (flag === "Autonomous") return s.autonomous;
          if (flag === "GEP") return s.gifted;
          if (flag === "IP") return s.ip;
          return false;
        });
        if (!hasFlag) return false;
      }
      if (filters.hasMoeProgramme && s.moe_programmes.length === 0)
        return false;
      if (
        filters.hasDistinctiveProgramme &&
        Object.keys(s.distinctive_programmes).length === 0
      )
        return false;
      return true;
    });
  }, [schools, filters]);

  const stats = useMemo(() => {
    const byLevel: Record<SchoolLevel, number> = {
      PRIMARY: 0,
      SECONDARY: 0,
      JUNIOR_COLLEGE: 0,
      MIXED: 0,
      SPECIALISED: 0,
    };
    const byZone: Record<string, number> = {
      NORTH: 0,
      SOUTH: 0,
      EAST: 0,
      WEST: 0,
    };
    let withMoe = 0;
    let withSdp = 0;

    filteredSchools.forEach((s) => {
      byLevel[getSchoolLevel(s.level)]++;
      byZone[s.zone]++;
      if (s.moe_programmes.length > 0) withMoe++;
      if (Object.keys(s.distinctive_programmes).length > 0) withSdp++;
    });

    return {
      total: schools.length,
      filtered: filteredSchools.length,
      byLevel,
      byZone,
      withMoe,
      withSdp,
    };
  }, [schools, filteredSchools]);

  const handleSetSelectedSchool = useCallback((s: School | null) => {
    setSelectedSchool(s);
  }, []);

  const toggleCompareSchool = useCallback((school: School) => {
    setCompareSchools((prev) => {
      const exists = prev.some((s) => s.name === school.name);
      if (exists) {
        return prev.filter((s) => s.name !== school.name);
      }
      if (prev.length >= MAX_COMPARE) {
        return prev; // Don't add if at max
      }
      return [...prev, school];
    });
  }, []);

  const removeCompareSchool = useCallback((name: string) => {
    setCompareSchools((prev) => prev.filter((s) => s.name !== name));
  }, []);

  const clearCompareSchools = useCallback(() => {
    setCompareSchools([]);
    setShowComparePanel(false);
  }, []);

  const isInCompare = useCallback(
    (name: string) => compareSchools.some((s) => s.name === name),
    [compareSchools]
  );

  const handleSetCompareMode = useCallback((on: boolean) => {
    setCompareMode(on);
    if (!on) {
      // When exiting compare mode, clear selections
      setCompareSchools([]);
      setShowComparePanel(false);
    }
  }, []);

  return (
    <SchoolDataContext.Provider
      value={{
        schools,
        filteredSchools,
        loading,
        filters,
        setFilters,
        selectedSchool,
        setSelectedSchool: handleSetSelectedSchool,
        stats,
        compareMode,
        setCompareMode: handleSetCompareMode,
        compareSchools,
        toggleCompareSchool,
        removeCompareSchool,
        clearCompareSchools,
        isInCompare,
        showComparePanel,
        setShowComparePanel,
      }}
    >
      {children}
    </SchoolDataContext.Provider>
  );
}

export function useSchoolData() {
  const ctx = useContext(SchoolDataContext);
  if (!ctx) throw new Error("useSchoolData must be used within SchoolDataProvider");
  return ctx;
}
