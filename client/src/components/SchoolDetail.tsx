/**
 * SchoolDetail — Detailed info panel for a selected school
 * Design: Cartographic Intelligence — clean data presentation with systematic sections
 */
import { useSchoolData } from "@/contexts/SchoolDataContext";
import { getSchoolLevel, LEVEL_COLORS, LEVEL_LABELS } from "@/lib/types";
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
  ExternalLink,
} from "lucide-react";

export function SchoolDetail() {
  const { selectedSchool, setSelectedSchool } = useSchoolData();

  if (!selectedSchool) return null;

  const s = selectedSchool;
  const level = getSchoolLevel(s.level);
  const color = LEVEL_COLORS[level];

  const badges: string[] = [];
  if (s.sap) badges.push("SAP");
  if (s.autonomous) badges.push("Autonomous");
  if (s.gifted) badges.push("GEP");
  if (s.ip) badges.push("IP");

  const ccaCategories = Object.entries(s.ccas);
  const hasCcas = ccaCategories.length > 0;
  const hasMoe = s.moe_programmes.length > 0;
  const hasSdp = Object.keys(s.distinctive_programmes).length > 0;
  const hasSubjects = s.subjects.length > 0;

  return (
    <div className="absolute right-3 top-3 bottom-16 w-[380px] bg-white rounded-xl shadow-2xl border border-border/50 z-20 flex flex-col animate-fade-in-up overflow-hidden">
      {/* Header with color accent */}
      <div className="flex-shrink-0">
        <div className="h-1.5 w-full" style={{ backgroundColor: color }} />
        <div className="p-4 pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-1" style={{ color }}>
                {LEVEL_LABELS[level]} &middot; {s.zone}
              </p>
              <h2 className="text-base font-bold text-foreground leading-tight">{s.name}</h2>
            </div>
            <button
              onClick={() => setSelectedSchool(null)}
              className="w-7 h-7 rounded-md bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors flex-shrink-0"
            >
              <X size={14} />
            </button>
          </div>

          {/* Badges */}
          {badges.length > 0 && (
            <div className="flex gap-1.5 mt-2">
              {badges.map((b) => (
                <span
                  key={b}
                  className="text-[10px] font-medium px-2 py-0.5 rounded-full border"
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

      {/* Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-4 detail-scroll">
        <div className="space-y-4">
          {/* Basic Info */}
          <Section title="General Information">
            <InfoRow icon={<MapPin size={13} />} label="Address" value={`${s.address.trim()}, S${s.postal_code}`} />
            <InfoRow icon={<Phone size={13} />} label="Phone" value={s.telephone} />
            <InfoRow icon={<Mail size={13} />} label="Email" value={s.email} />
            <InfoRow icon={<User size={13} />} label="Principal" value={s.principal} />
            <InfoRow icon={<Train size={13} />} label="MRT" value={s.mrt} />
            <InfoRow icon={<Bus size={13} />} label="Bus" value={s.bus} />
            {s.url && s.url !== "na" && (
              <a
                href={s.url.startsWith("http") ? s.url : `https://${s.url}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs mt-2 px-2.5 py-1.5 rounded-md bg-primary/5 hover:bg-primary/10 transition-colors"
                style={{ color }}
              >
                <Globe size={12} />
                Visit School Website
                <ExternalLink size={10} className="ml-auto" />
              </a>
            )}
          </Section>

          {/* School Details */}
          <Section title="School Details">
            <div className="grid grid-cols-2 gap-2">
              <DetailChip label="Type" value={s.type} />
              <DetailChip label="Nature" value={s.nature} />
              <DetailChip label="Session" value={s.session} />
              <DetailChip label="Level" value={s.level} />
            </div>
          </Section>

          {/* MOE Programmes */}
          {hasMoe && (
            <Section title="MOE Programmes" icon={<Award size={13} />}>
              <div className="space-y-1">
                {Array.from(new Set(s.moe_programmes.map(p => p.trim()))).map((p, i) => (
                  <div key={i} className="text-xs text-foreground/80 py-1.5 px-2.5 rounded-md bg-muted/50">
                    {p}
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Distinctive Programmes */}
          {hasSdp && (
            <Section title="Distinctive Programmes" icon={<Lightbulb size={13} />}>
              <div className="space-y-2">
                {s.distinctive_programmes.alp && (
                  <div className="p-2.5 rounded-md bg-muted/50 border border-border/30">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-1">
                      Applied Learning Programme
                    </p>
                    <p className="text-xs font-medium text-foreground">{s.distinctive_programmes.alp.title}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{s.distinctive_programmes.alp.domain}</p>
                  </div>
                )}
                {s.distinctive_programmes.llp && (
                  <div className="p-2.5 rounded-md bg-muted/50 border border-border/30">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-1">
                      Learning for Life Programme
                    </p>
                    <p className="text-xs font-medium text-foreground">{s.distinctive_programmes.llp.title}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{s.distinctive_programmes.llp.domain}</p>
                  </div>
                )}
              </div>
            </Section>
          )}

          {/* CCAs */}
          {hasCcas && (
            <Section title="Co-Curricular Activities" icon={<GraduationCap size={13} />}>
              <div className="space-y-2.5">
                {ccaCategories.map(([category, items]) => (
                  <div key={category}>
                    <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-1 px-1">
                      {category}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {(items as string[]).map((item, i) => (
                        <span
                          key={i}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-foreground/70 border border-border/30"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Subjects */}
          {hasSubjects && (
            <Section title={`Subjects Offered (${s.subjects.length})`} icon={<BookOpen size={13} />}>
              <div className="flex flex-wrap gap-1">
                {s.subjects.map((subj, i) => (
                  <span
                    key={i}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-foreground/70 border border-border/30"
                  >
                    {subj}
                  </span>
                ))}
              </div>
            </Section>
          )}
        </div>
        <div className="h-4" />
      </div>
    </div>
  );
}

function Section({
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
      <div className="flex items-center gap-1.5 mb-2">
        {icon && <span className="text-muted-foreground">{icon}</span>}
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  if (!value || value === "na" || value === "nan") return null;
  return (
    <div className="flex items-start gap-2 py-1">
      <span className="text-muted-foreground mt-0.5 flex-shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-muted-foreground">{label}</p>
        <p className="text-xs text-foreground/90 break-words">{value}</p>
      </div>
    </div>
  );
}

function DetailChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-2 rounded-md bg-muted/50 border border-border/30">
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className="text-[11px] font-medium text-foreground/80 leading-tight mt-0.5">{value}</p>
    </div>
  );
}
