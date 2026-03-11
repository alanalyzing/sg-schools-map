export interface School {
  name: string;
  address: string;
  postal_code: string;
  lat: number;
  lng: number;
  zone: "NORTH" | "SOUTH" | "EAST" | "WEST";
  type: string;
  nature: string;
  level: string;
  session: string;
  sap: boolean;
  autonomous: boolean;
  gifted: boolean;
  ip: boolean;
  principal: string;
  url: string;
  telephone: string;
  email: string;
  mrt: string;
  bus: string;
  ccas: Record<string, string[]>;
  moe_programmes: string[];
  distinctive_programmes: {
    alp?: { domain: string; title: string };
    llp?: { domain: string; title: string };
  };
  subjects: string[];
}

export type SchoolLevel =
  | "PRIMARY"
  | "SECONDARY"
  | "JUNIOR_COLLEGE"
  | "MIXED"
  | "SPECIALISED";

export function getSchoolLevel(level: string): SchoolLevel {
  if (level === "PRIMARY") return "PRIMARY";
  if (level.includes("SECONDARY") && !level.includes("MIXED"))
    return "SECONDARY";
  if (level === "JUNIOR COLLEGE") return "JUNIOR_COLLEGE";
  if (level.includes("MIXED")) return "MIXED";
  return "SPECIALISED";
}

export const LEVEL_COLORS: Record<SchoolLevel, string> = {
  PRIMARY: "#d4a030",
  SECONDARY: "#2a9d8f",
  JUNIOR_COLLEGE: "#5a67d8",
  MIXED: "#e07a5f",
  SPECIALISED: "#b07cc6",
};

export const LEVEL_LABELS: Record<SchoolLevel, string> = {
  PRIMARY: "Primary",
  SECONDARY: "Secondary",
  JUNIOR_COLLEGE: "Junior College",
  MIXED: "Mixed Level",
  SPECIALISED: "Specialised",
};

export const ZONE_COLORS: Record<string, string> = {
  NORTH: "#4ade80",
  SOUTH: "#60a5fa",
  EAST: "#fbbf24",
  WEST: "#f87171",
};

export interface FilterState {
  search: string;
  levels: SchoolLevel[];
  zones: string[];
  types: string[];
  specialFlags: string[];
  hasMoeProgramme: boolean;
  hasDistinctiveProgramme: boolean;
}

export const DEFAULT_FILTERS: FilterState = {
  search: "",
  levels: [],
  zones: [],
  types: [],
  specialFlags: [],
  hasMoeProgramme: false,
  hasDistinctiveProgramme: false,
};
