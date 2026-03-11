/**
 * ComparePanel — Full-screen overlay showing side-by-side school comparison
 * Design: Clean data table with systematic sections for each data category
 */
import { useSchoolData } from "@/contexts/SchoolDataContext";
import { getSchoolLevel, LEVEL_COLORS, LEVEL_LABELS } from "@/lib/types";
import type { School } from "@/lib/types";
import {
  X,
  MapPin,
  Phone,
  Mail,
  Globe,
  Train,
  Bus,
  User,
  BookOpen,
  Award,
  Lightbulb,
  GraduationCap,
  Check,
  Minus,
  GitCompareArrows,
} from "lucide-react";
import { motion } from "framer-motion";

export function ComparePanel() {
  const { compareSchools, showComparePanel, setShowComparePanel, clearCompareSchools } =
    useSchoolData();

  if (!showComparePanel || compareSchools.length < 2) return null;

  const schools = compareSchools;
  const colCount = schools.length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => setShowComparePanel(false)}
    >
      <motion.div
        initial={{ y: 40, opacity: 0, scale: 0.97 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="bg-white rounded-2xl shadow-2xl border border-border/50 w-full max-w-[1100px] max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/50 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <GitCompareArrows size={18} className="text-primary" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">School Comparison</h2>
              <p className="text-xs text-muted-foreground">
                Comparing {colCount} schools side by side
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                clearCompareSchools();
                setShowComparePanel(false);
              }}
              className="text-xs text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-md hover:bg-muted transition-colors"
            >
              Clear all
            </button>
            <button
              onClick={() => setShowComparePanel(false)}
              className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 min-h-0 overflow-y-auto detail-scroll">
          <div className="p-6 space-y-6">
            {/* School Name Headers */}
            <div className={`grid gap-4`} style={{ gridTemplateColumns: `repeat(${colCount}, 1fr)` }}>
              {schools.map((school) => {
                const level = getSchoolLevel(school.level);
                const color = LEVEL_COLORS[level];
                const badges: string[] = [];
                if (school.sap) badges.push("SAP");
                if (school.autonomous) badges.push("Autonomous");
                if (school.gifted) badges.push("GEP");
                if (school.ip) badges.push("IP");

                return (
                  <div
                    key={school.name}
                    className="rounded-xl border overflow-hidden"
                    style={{ borderColor: `${color}40` }}
                  >
                    <div className="h-1.5" style={{ backgroundColor: color }} />
                    <div className="p-4">
                      <p
                        className="text-[10px] font-mono uppercase tracking-wider mb-1"
                        style={{ color }}
                      >
                        {LEVEL_LABELS[level]} &middot; {school.zone}
                      </p>
                      <h3 className="text-sm font-bold text-foreground leading-tight">
                        {school.name}
                      </h3>
                      {badges.length > 0 && (
                        <div className="flex gap-1 mt-2 flex-wrap">
                          {badges.map((b) => (
                            <span
                              key={b}
                              className="text-[9px] font-medium px-2 py-0.5 rounded-full border"
                              style={{
                                borderColor: color,
                                color: color,
                                backgroundColor: `${color}15`,
                              }}
                            >
                              {b}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* General Information */}
            <CompareSection title="General Information">
              <CompareRow label="Address" icon={<MapPin size={12} />}>
                {schools.map((s) => (
                  <CellText key={s.name} value={`${s.address.trim()}, S${s.postal_code}`} />
                ))}
              </CompareRow>
              <CompareRow label="Type">
                {schools.map((s) => (
                  <CellText key={s.name} value={s.type} />
                ))}
              </CompareRow>
              <CompareRow label="Nature">
                {schools.map((s) => (
                  <CellText key={s.name} value={s.nature} />
                ))}
              </CompareRow>
              <CompareRow label="Session">
                {schools.map((s) => (
                  <CellText key={s.name} value={s.session} />
                ))}
              </CompareRow>
              <CompareRow label="Principal" icon={<User size={12} />}>
                {schools.map((s) => (
                  <CellText key={s.name} value={s.principal} />
                ))}
              </CompareRow>
              <CompareRow label="Phone" icon={<Phone size={12} />}>
                {schools.map((s) => (
                  <CellText key={s.name} value={s.telephone} />
                ))}
              </CompareRow>
              <CompareRow label="Email" icon={<Mail size={12} />}>
                {schools.map((s) => (
                  <CellText key={s.name} value={s.email} />
                ))}
              </CompareRow>
              <CompareRow label="MRT" icon={<Train size={12} />}>
                {schools.map((s) => (
                  <CellText key={s.name} value={s.mrt} />
                ))}
              </CompareRow>
              <CompareRow label="Bus" icon={<Bus size={12} />}>
                {schools.map((s) => (
                  <CellText key={s.name} value={s.bus} />
                ))}
              </CompareRow>
              <CompareRow label="Website" icon={<Globe size={12} />}>
                {schools.map((s) => (
                  <div key={s.name} className="text-xs">
                    {s.url && s.url !== "na" ? (
                      <a
                        href={s.url.startsWith("http") ? s.url : `https://${s.url}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline truncate block"
                      >
                        Visit site
                      </a>
                    ) : (
                      <span className="text-muted-foreground/50">N/A</span>
                    )}
                  </div>
                ))}
              </CompareRow>
            </CompareSection>

            {/* Special Designations */}
            <CompareSection title="Special Designations">
              <CompareRow label="SAP School">
                {schools.map((s) => (
                  <CellBoolean key={s.name} value={s.sap} />
                ))}
              </CompareRow>
              <CompareRow label="Autonomous">
                {schools.map((s) => (
                  <CellBoolean key={s.name} value={s.autonomous} />
                ))}
              </CompareRow>
              <CompareRow label="Gifted Education (GEP)">
                {schools.map((s) => (
                  <CellBoolean key={s.name} value={s.gifted} />
                ))}
              </CompareRow>
              <CompareRow label="Integrated Programme (IP)">
                {schools.map((s) => (
                  <CellBoolean key={s.name} value={s.ip} />
                ))}
              </CompareRow>
            </CompareSection>

            {/* MOE Programmes */}
            <CompareSection title="MOE Programmes" icon={<Award size={13} />}>
              <div
                className="grid gap-4"
                style={{ gridTemplateColumns: `repeat(${colCount}, 1fr)` }}
              >
                {schools.map((s) => (
                  <div key={s.name}>
                    {s.moe_programmes.length > 0 ? (
                      <div className="space-y-1">
                        {Array.from(new Set(s.moe_programmes.map((p) => p.trim()))).map(
                          (p, i) => (
                            <div
                              key={i}
                              className="text-[11px] text-foreground/80 py-1.5 px-2.5 rounded-md bg-muted/50"
                            >
                              {p}
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground/50 italic">None</p>
                    )}
                  </div>
                ))}
              </div>
            </CompareSection>

            {/* Distinctive Programmes */}
            <CompareSection title="Distinctive Programmes" icon={<Lightbulb size={13} />}>
              <CompareRow label="Applied Learning (ALP)">
                {schools.map((s) => (
                  <div key={s.name} className="text-xs">
                    {s.distinctive_programmes.alp ? (
                      <div>
                        <p className="font-medium text-foreground/90 leading-tight">
                          {s.distinctive_programmes.alp.title}
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {s.distinctive_programmes.alp.domain}
                        </p>
                      </div>
                    ) : (
                      <span className="text-muted-foreground/50 italic">None</span>
                    )}
                  </div>
                ))}
              </CompareRow>
              <CompareRow label="Learning for Life (LLP)">
                {schools.map((s) => (
                  <div key={s.name} className="text-xs">
                    {s.distinctive_programmes.llp ? (
                      <div>
                        <p className="font-medium text-foreground/90 leading-tight">
                          {s.distinctive_programmes.llp.title}
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {s.distinctive_programmes.llp.domain}
                        </p>
                      </div>
                    ) : (
                      <span className="text-muted-foreground/50 italic">None</span>
                    )}
                  </div>
                ))}
              </CompareRow>
            </CompareSection>

            {/* CCAs Comparison */}
            <CompareSection title="Co-Curricular Activities" icon={<GraduationCap size={13} />}>
              <CCAComparison schools={schools} />
            </CompareSection>

            {/* Subjects Comparison */}
            <CompareSection title="Subjects Offered" icon={<BookOpen size={13} />}>
              <SubjectsComparison schools={schools} />
            </CompareSection>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ---- Helper components ---- */

function CompareSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border/40">
        {icon && <span className="text-muted-foreground">{icon}</span>}
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h3>
      </div>
      <div className="space-y-0">{children}</div>
    </div>
  );
}

function CompareRow({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  const childArray = Array.isArray(children) ? children : [children];
  const colCount = childArray.length;

  return (
    <div className="flex items-start py-2.5 border-b border-border/20 last:border-b-0">
      <div className="w-[140px] flex-shrink-0 flex items-center gap-1.5 pr-3">
        {icon && <span className="text-muted-foreground/60 flex-shrink-0">{icon}</span>}
        <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
      </div>
      <div
        className="flex-1 grid gap-4"
        style={{ gridTemplateColumns: `repeat(${colCount}, 1fr)` }}
      >
        {children}
      </div>
    </div>
  );
}

function CellText({ value }: { value: string }) {
  if (!value || value === "na" || value === "nan") {
    return <span className="text-xs text-muted-foreground/50">N/A</span>;
  }
  return <span className="text-xs text-foreground/80">{value}</span>;
}

function CellBoolean({ value }: { value: boolean }) {
  return value ? (
    <div className="flex items-center gap-1">
      <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
        <Check size={12} className="text-green-600" />
      </div>
      <span className="text-[11px] font-medium text-green-700">Yes</span>
    </div>
  ) : (
    <div className="flex items-center gap-1">
      <div className="w-5 h-5 rounded-full bg-muted flex items-center justify-center">
        <Minus size={12} className="text-muted-foreground/40" />
      </div>
      <span className="text-[11px] text-muted-foreground/50">No</span>
    </div>
  );
}

function CCAComparison({ schools }: { schools: School[] }) {
  // Collect all CCA categories across all schools
  const allCategories = new Set<string>();
  schools.forEach((s) => {
    Object.keys(s.ccas).forEach((cat) => allCategories.add(cat));
  });

  const categories = Array.from(allCategories).sort();
  const colCount = schools.length;

  if (categories.length === 0) {
    return <p className="text-xs text-muted-foreground/50 italic">No CCA data available</p>;
  }

  return (
    <div className="space-y-3">
      {categories.map((category) => (
        <div key={category}>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 px-1">
            {category}
          </p>
          <div
            className="grid gap-4"
            style={{ gridTemplateColumns: `repeat(${colCount}, 1fr)` }}
          >
            {schools.map((s) => {
              const ccas = s.ccas[category] as string[] | undefined;
              return (
                <div key={s.name}>
                  {ccas && ccas.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {ccas.map((cca, i) => {
                        // Highlight CCAs that are shared across all schools
                        const isShared = schools.every(
                          (other) =>
                            other.ccas[category] &&
                            (other.ccas[category] as string[]).includes(cca)
                        );
                        return (
                          <span
                            key={i}
                            className={`text-[10px] px-2 py-0.5 rounded-full border ${
                              isShared
                                ? "bg-primary/10 border-primary/30 text-primary font-medium"
                                : "bg-muted/50 border-border/30 text-foreground/60"
                            }`}
                          >
                            {cca}
                          </span>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="text-[10px] text-muted-foreground/40 italic">None</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function SubjectsComparison({ schools }: { schools: School[] }) {
  // Collect all subjects across all schools
  const allSubjects = new Set<string>();
  schools.forEach((s) => {
    s.subjects.forEach((subj) => allSubjects.add(subj));
  });

  const subjects = Array.from(allSubjects).sort();
  const colCount = schools.length;

  if (subjects.length === 0) {
    return <p className="text-xs text-muted-foreground/50 italic">No subject data available</p>;
  }

  // Show as a matrix: subject name | school1 | school2 | school3
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border/40">
            <th className="text-left py-2 pr-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground w-[200px]">
              Subject
            </th>
            {schools.map((s) => {
              const level = getSchoolLevel(s.level);
              const color = LEVEL_COLORS[level];
              return (
                <th
                  key={s.name}
                  className="text-center py-2 px-2 text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color }}
                >
                  {s.name.length > 20 ? s.name.slice(0, 20) + "..." : s.name}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {subjects.map((subject) => {
            const offeredBy = schools.filter((s) => s.subjects.includes(subject));
            const isShared = offeredBy.length === schools.length;
            return (
              <tr
                key={subject}
                className={`border-b border-border/10 ${isShared ? "bg-primary/[0.03]" : ""}`}
              >
                <td className="py-1.5 pr-3 text-[11px] text-foreground/80">{subject}</td>
                {schools.map((s) => {
                  const has = s.subjects.includes(subject);
                  return (
                    <td key={s.name} className="text-center py-1.5 px-2">
                      {has ? (
                        <Check size={14} className="text-green-500 mx-auto" />
                      ) : (
                        <Minus size={14} className="text-muted-foreground/20 mx-auto" />
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="flex items-center gap-4 mt-3 pt-2 border-t border-border/30">
        {schools.map((s) => {
          const level = getSchoolLevel(s.level);
          const color = LEVEL_COLORS[level];
          return (
            <div key={s.name} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-[10px] text-muted-foreground">
                {s.name}: {s.subjects.length} subjects
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
