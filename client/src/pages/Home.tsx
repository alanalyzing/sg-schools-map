/**
 * Home — Main page assembling the Singapore Schools Educational Map
 * Design: Cartographic Intelligence — full-viewport map-first layout with sidebar
 */
import { useState } from "react";
import { FilterPanel } from "@/components/FilterPanel";
import { SchoolList } from "@/components/SchoolList";
import { SchoolMap } from "@/components/SchoolMap";
import { SchoolDetail } from "@/components/SchoolDetail";
import { StatsBar } from "@/components/StatsBar";
import { SchoolChatbot } from "@/components/SchoolChatbot";
import { CompareBar } from "@/components/CompareBar";
import { ComparePanel } from "@/components/ComparePanel";
import { useSchoolData } from "@/contexts/SchoolDataContext";
import { Loader2, GitCompareArrows } from "lucide-react";
import { AnimatePresence } from "framer-motion";

export default function Home() {
  const { loading, compareMode, setCompareMode } = useSchoolData();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<"filters" | "list">("filters");

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-background gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-foreground">Loading School Data</p>
          <p className="text-xs text-muted-foreground mt-1">337 schools across Singapore</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex overflow-hidden">
      {/* Left Sidebar */}
      {sidebarCollapsed ? (
        <FilterPanel collapsed={true} onToggle={() => setSidebarCollapsed(false)} />
      ) : (
        <div className="flex flex-col h-full w-80 flex-shrink-0">
          {/* Header + Search (always visible) */}
          <FilterPanel collapsed={false} onToggle={() => setSidebarCollapsed(true)} />

          {/* Compare Mode Toggle + Tab switcher */}
          <div className="bg-sidebar border-t border-sidebar-border px-3 py-1.5 flex flex-col gap-1.5">
            <button
              onClick={() => setCompareMode(!compareMode)}
              className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-[11px] font-semibold transition-all ${
                compareMode
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-sidebar-accent text-sidebar-foreground hover:bg-sidebar-accent/80"
              }`}
            >
              <GitCompareArrows size={14} />
              {compareMode ? "Exit Compare Mode" : "Compare Schools"}
            </button>
            <div className="flex gap-1">
              <button
                onClick={() => setActiveTab("filters")}
                className={`flex-1 text-[11px] py-1.5 rounded-md transition-colors ${
                  activeTab === "filters"
                    ? "bg-sidebar-accent text-sidebar-foreground font-medium"
                    : "text-sidebar-foreground/50 hover:text-sidebar-foreground/70"
                }`}
              >
                Filters
              </button>
              <button
                onClick={() => setActiveTab("list")}
                className={`flex-1 text-[11px] py-1.5 rounded-md transition-colors ${
                  activeTab === "list"
                    ? "bg-sidebar-accent text-sidebar-foreground font-medium"
                    : "text-sidebar-foreground/50 hover:text-sidebar-foreground/70"
                }`}
              >
                School List
              </button>
            </div>
          </div>

          {/* Tab content */}
          {activeTab === "list" && (
            <div className="bg-sidebar flex-1 overflow-hidden">
              <SchoolList />
            </div>
          )}
        </div>
      )}

      {/* Map Area */}
      <div className="flex-1 relative">
        <SchoolMap />
        <AnimatePresence>
          <CompareBar />
        </AnimatePresence>
        {!compareMode && <SchoolDetail />}
        <StatsBar />
        <SchoolChatbot />
        <AnimatePresence>
          <ComparePanel />
        </AnimatePresence>
      </div>
    </div>
  );
}
