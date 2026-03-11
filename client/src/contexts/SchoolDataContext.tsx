import { createContext, useContext, useEffect, useState, useMemo, useCallback, type ReactNode } from "react";
import type { School, FilterState, SchoolLevel } from "@/lib/types";
import { getSchoolLevel, DEFAULT_FILTERS } from "@/lib/types";

const DATA_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663249428057/E75cPSgNUfhPGih2UFHjYP/schools_data_034af820.json";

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
}

const SchoolDataContext = createContext<SchoolDataContextType | null>(null);

export function SchoolDataProvider({ children }: { children: ReactNode }) {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);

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
      // Search filter
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match =
          s.name.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q) ||
          s.postal_code.includes(q);
        if (!match) return false;
      }
      // Level filter
      if (filters.levels.length > 0) {
        const level = getSchoolLevel(s.level);
        if (!filters.levels.includes(level)) return false;
      }
      // Zone filter
      if (filters.zones.length > 0) {
        if (!filters.zones.includes(s.zone)) return false;
      }
      // Type filter
      if (filters.types.length > 0) {
        if (!filters.types.includes(s.type)) return false;
      }
      // Special flags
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
      // MOE programme filter
      if (filters.hasMoeProgramme && s.moe_programmes.length === 0)
        return false;
      // Distinctive programme filter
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
