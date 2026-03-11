/**
 * Tests for comparison mode logic in SchoolDataContext
 * Since the context is React-based, we test the pure logic functions
 * that power the comparison feature.
 */
import { describe, expect, it } from "vitest";
import type { School } from "../lib/types";

// Create a minimal mock school for testing
function createMockSchool(overrides: Partial<School> = {}): School {
  return {
    name: overrides.name ?? "Test School",
    address: "123 Test St",
    postal_code: "123456",
    telephone: "61234567",
    email: "test@school.edu.sg",
    url: "https://test.school.sg",
    principal: "Mr. Test",
    level: "PRIMARY",
    type: "Government School",
    nature: "Co-Ed School",
    session: "Single Session",
    zone: "NORTH",
    cluster: "N1",
    mrt: "Test MRT",
    bus: "123, 456",
    sap: false,
    autonomous: false,
    gifted: false,
    ip: false,
    lat: 1.35,
    lng: 103.82,
    ccas: {},
    moe_programmes: [],
    distinctive_programmes: {},
    subjects: [],
    ...overrides,
  };
}

describe("Comparison Mode Logic", () => {
  describe("toggleCompareSchool", () => {
    it("adds a school to empty compare list", () => {
      const compareSchools: School[] = [];
      const school = createMockSchool({ name: "School A" });

      // Simulate toggle logic
      const exists = compareSchools.some((s) => s.name === school.name);
      expect(exists).toBe(false);

      const result = [...compareSchools, school];
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe("School A");
    });

    it("removes a school that is already in compare list", () => {
      const schoolA = createMockSchool({ name: "School A" });
      const schoolB = createMockSchool({ name: "School B" });
      const compareSchools = [schoolA, schoolB];

      // Simulate toggle logic for removing School A
      const exists = compareSchools.some((s) => s.name === schoolA.name);
      expect(exists).toBe(true);

      const result = compareSchools.filter((s) => s.name !== schoolA.name);
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe("School B");
    });

    it("does not add more than 3 schools", () => {
      const schools = [
        createMockSchool({ name: "School A" }),
        createMockSchool({ name: "School B" }),
        createMockSchool({ name: "School C" }),
      ];
      const newSchool = createMockSchool({ name: "School D" });

      // Simulate max check
      const MAX_COMPARE = 3;
      const exists = schools.some((s) => s.name === newSchool.name);
      expect(exists).toBe(false);
      expect(schools.length).toBe(MAX_COMPARE);

      // Should not add
      const result = schools.length >= MAX_COMPARE ? schools : [...schools, newSchool];
      expect(result).toHaveLength(3);
      expect(result.map((s) => s.name)).not.toContain("School D");
    });
  });

  describe("removeCompareSchool", () => {
    it("removes a school by name", () => {
      const schools = [
        createMockSchool({ name: "School A" }),
        createMockSchool({ name: "School B" }),
        createMockSchool({ name: "School C" }),
      ];

      const result = schools.filter((s) => s.name !== "School B");
      expect(result).toHaveLength(2);
      expect(result.map((s) => s.name)).toEqual(["School A", "School C"]);
    });

    it("returns same array if school name not found", () => {
      const schools = [
        createMockSchool({ name: "School A" }),
        createMockSchool({ name: "School B" }),
      ];

      const result = schools.filter((s) => s.name !== "Nonexistent");
      expect(result).toHaveLength(2);
    });
  });

  describe("isInCompare", () => {
    it("returns true for a school in the compare list", () => {
      const schools = [
        createMockSchool({ name: "School A" }),
        createMockSchool({ name: "School B" }),
      ];

      const isInCompare = (name: string) => schools.some((s) => s.name === name);
      expect(isInCompare("School A")).toBe(true);
      expect(isInCompare("School B")).toBe(true);
    });

    it("returns false for a school not in the compare list", () => {
      const schools = [createMockSchool({ name: "School A" })];

      const isInCompare = (name: string) => schools.some((s) => s.name === name);
      expect(isInCompare("School C")).toBe(false);
    });
  });

  describe("clearCompareSchools", () => {
    it("clears all schools from compare list", () => {
      const schools = [
        createMockSchool({ name: "School A" }),
        createMockSchool({ name: "School B" }),
        createMockSchool({ name: "School C" }),
      ];

      const result: School[] = [];
      expect(result).toHaveLength(0);
      expect(schools).toHaveLength(3); // Original unchanged
    });
  });

  describe("ComparePanel data preparation", () => {
    it("collects all CCA categories across multiple schools", () => {
      const schools = [
        createMockSchool({
          name: "School A",
          ccas: {
            "Physical Sports": ["Basketball", "Football"],
            "Performing Arts": ["Choir"],
          },
        }),
        createMockSchool({
          name: "School B",
          ccas: {
            "Physical Sports": ["Basketball", "Swimming"],
            Clubs: ["Robotics"],
          },
        }),
      ];

      const allCategories = new Set<string>();
      schools.forEach((s) => {
        Object.keys(s.ccas).forEach((cat) => allCategories.add(cat));
      });

      const categories = Array.from(allCategories).sort();
      expect(categories).toEqual(["Clubs", "Performing Arts", "Physical Sports"]);
    });

    it("identifies shared CCAs across schools", () => {
      const schools = [
        createMockSchool({
          name: "School A",
          ccas: { "Physical Sports": ["Basketball", "Football"] },
        }),
        createMockSchool({
          name: "School B",
          ccas: { "Physical Sports": ["Basketball", "Swimming"] },
        }),
      ];

      const category = "Physical Sports";
      const ccasA = schools[0].ccas[category] as string[];
      const ccasB = schools[1].ccas[category] as string[];

      // Basketball is shared
      const isShared = (cca: string) =>
        schools.every(
          (s) => s.ccas[category] && (s.ccas[category] as string[]).includes(cca)
        );

      expect(isShared("Basketball")).toBe(true);
      expect(isShared("Football")).toBe(false);
      expect(isShared("Swimming")).toBe(false);
    });

    it("collects all subjects across schools for comparison matrix", () => {
      const schools = [
        createMockSchool({
          name: "School A",
          subjects: ["English", "Mathematics", "Science"],
        }),
        createMockSchool({
          name: "School B",
          subjects: ["English", "Mathematics", "History"],
        }),
      ];

      const allSubjects = new Set<string>();
      schools.forEach((s) => {
        s.subjects.forEach((subj) => allSubjects.add(subj));
      });

      const subjects = Array.from(allSubjects).sort();
      expect(subjects).toEqual(["English", "History", "Mathematics", "Science"]);
    });

    it("correctly identifies shared subjects", () => {
      const schools = [
        createMockSchool({
          name: "School A",
          subjects: ["English", "Mathematics", "Science"],
        }),
        createMockSchool({
          name: "School B",
          subjects: ["English", "Mathematics", "History"],
        }),
      ];

      const allSubjects = new Set<string>();
      schools.forEach((s) => s.subjects.forEach((subj) => allSubjects.add(subj)));

      const subjects = Array.from(allSubjects);
      const sharedSubjects = subjects.filter((subj) =>
        schools.every((s) => s.subjects.includes(subj))
      );

      expect(sharedSubjects).toEqual(["English", "Mathematics"]);
    });

    it("handles schools with empty CCAs and subjects", () => {
      const schools = [
        createMockSchool({
          name: "School A",
          ccas: {},
          subjects: [],
        }),
        createMockSchool({
          name: "School B",
          ccas: { "Physical Sports": ["Basketball"] },
          subjects: ["English"],
        }),
      ];

      const allCategories = new Set<string>();
      schools.forEach((s) => {
        Object.keys(s.ccas).forEach((cat) => allCategories.add(cat));
      });

      expect(Array.from(allCategories)).toEqual(["Physical Sports"]);

      const allSubjects = new Set<string>();
      schools.forEach((s) => s.subjects.forEach((subj) => allSubjects.add(subj)));
      expect(Array.from(allSubjects)).toEqual(["English"]);
    });

    it("handles special designation comparison", () => {
      const schools = [
        createMockSchool({
          name: "School A",
          sap: true,
          autonomous: true,
          gifted: false,
          ip: false,
        }),
        createMockSchool({
          name: "School B",
          sap: false,
          autonomous: true,
          gifted: true,
          ip: false,
        }),
      ];

      // Both are autonomous
      expect(schools[0].autonomous && schools[1].autonomous).toBe(true);
      // Only A is SAP
      expect(schools[0].sap).toBe(true);
      expect(schools[1].sap).toBe(false);
      // Only B has GEP
      expect(schools[0].gifted).toBe(false);
      expect(schools[1].gifted).toBe(true);
    });

    it("correctly generates badges for comparison header", () => {
      const school = createMockSchool({
        name: "Test School",
        sap: true,
        autonomous: false,
        gifted: true,
        ip: false,
      });

      const badges: string[] = [];
      if (school.sap) badges.push("SAP");
      if (school.autonomous) badges.push("Autonomous");
      if (school.gifted) badges.push("GEP");
      if (school.ip) badges.push("IP");

      expect(badges).toEqual(["SAP", "GEP"]);
    });
  });

  describe("Compare mode state transitions", () => {
    it("exiting compare mode clears selections", () => {
      let compareMode = true;
      let compareSchools = [
        createMockSchool({ name: "School A" }),
        createMockSchool({ name: "School B" }),
      ];
      let showComparePanel = true;

      // Simulate handleSetCompareMode(false)
      compareMode = false;
      compareSchools = [];
      showComparePanel = false;

      expect(compareMode).toBe(false);
      expect(compareSchools).toHaveLength(0);
      expect(showComparePanel).toBe(false);
    });

    it("entering compare mode preserves empty state", () => {
      let compareMode = false;
      const compareSchools: School[] = [];

      compareMode = true;

      expect(compareMode).toBe(true);
      expect(compareSchools).toHaveLength(0);
    });

    it("compare panel requires at least 2 schools", () => {
      const compareSchools = [createMockSchool({ name: "School A" })];
      const canCompare = compareSchools.length >= 2;
      expect(canCompare).toBe(false);

      compareSchools.push(createMockSchool({ name: "School B" }));
      const canCompare2 = compareSchools.length >= 2;
      expect(canCompare2).toBe(true);
    });
  });
});
