/**
 * SchoolMap — Google Maps integration with school markers
 * Design: Cartographic Intelligence — clean markers with color-coded school levels
 */
import { MapView } from "@/components/Map";
import { useSchoolData } from "@/contexts/SchoolDataContext";
import { getSchoolLevel, LEVEL_COLORS, LEVEL_LABELS } from "@/lib/types";
import type { School } from "@/lib/types";
import { useRef, useCallback, useEffect } from "react";

// Singapore center coordinates
const SG_CENTER = { lat: 1.3521, lng: 103.8198 };
const SG_ZOOM = 12;

function createMarkerContent(school: School, isSelected: boolean): HTMLElement {
  const level = getSchoolLevel(school.level);
  const color = LEVEL_COLORS[level];

  const container = document.createElement("div");
  container.style.cssText = `
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  `;

  const size = isSelected ? 22 : 12;
  const dot = document.createElement("div");
  dot.style.cssText = `
    width: ${size}px;
    height: ${size}px;
    border-radius: 50%;
    background-color: ${color};
    border: 2px solid white;
    box-shadow: 0 1px 4px rgba(0,0,0,0.3);
    transition: all 0.2s ease;
  `;

  if (isSelected) {
    dot.style.boxShadow = `0 0 0 4px ${color}40, 0 2px 8px rgba(0,0,0,0.3)`;
    dot.style.zIndex = "10";
  }

  // Gold border for schools with special designations
  const hasSpecial = school.sap || school.gifted || school.ip || school.autonomous;
  if (hasSpecial && !isSelected) {
    dot.style.border = "2px solid #fbbf24";
  }

  container.appendChild(dot);
  return container;
}

function createInfoWindowContent(school: School): string {
  const level = getSchoolLevel(school.level);
  const color = LEVEL_COLORS[level];
  const badges: string[] = [];
  if (school.sap) badges.push("SAP");
  if (school.autonomous) badges.push("Autonomous");
  if (school.gifted) badges.push("GEP");
  if (school.ip) badges.push("IP");

  return `
    <div style="font-family: 'DM Sans', sans-serif; max-width: 260px; padding: 4px;">
      <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
        <div style="width: 8px; height: 8px; border-radius: 50%; background: ${color}; flex-shrink: 0;"></div>
        <span style="font-size: 10px; color: ${color}; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">
          ${LEVEL_LABELS[level]}
        </span>
      </div>
      <h3 style="font-size: 13px; font-weight: 700; color: #1a1a2e; margin: 0 0 4px 0; line-height: 1.3;">
        ${school.name}
      </h3>
      <p style="font-size: 11px; color: #666; margin: 0 0 4px 0;">
        ${school.address.trim()}, S${school.postal_code}
      </p>
      ${badges.length > 0 ? `
        <div style="display: flex; gap: 4px; flex-wrap: wrap; margin-top: 4px;">
          ${badges.map(b => `<span style="font-size: 9px; padding: 1px 6px; border-radius: 10px; background: ${color}15; color: ${color}; border: 1px solid ${color}40; font-weight: 500;">${b}</span>`).join("")}
        </div>
      ` : ""}
      <p style="font-size: 10px; color: #999; margin-top: 6px; font-style: italic;">Click for full details</p>
    </div>
  `;
}

export function SchoolMap() {
  const { filteredSchools, selectedSchool, setSelectedSchool } = useSchoolData();
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const filteredSchoolsRef = useRef<School[]>([]);

  const clearMarkers = useCallback(() => {
    markersRef.current.forEach((m) => {
      m.map = null;
    });
    markersRef.current = [];
  }, []);

  const addMarkers = useCallback((schools: School[], selected: School | null) => {
    if (!mapRef.current) return;

    clearMarkers();

    if (!infoWindowRef.current) {
      infoWindowRef.current = new google.maps.InfoWindow();
    }

    const markers = schools.map((school) => {
      const isSelected = selected?.name === school.name;
      const marker = new google.maps.marker.AdvancedMarkerElement({
        map: mapRef.current!,
        position: { lat: school.lat, lng: school.lng },
        title: school.name,
        content: createMarkerContent(school, isSelected),
      });

      marker.addListener("gmp-click", () => {
        setSelectedSchool(school);
        mapRef.current?.panTo({ lat: school.lat, lng: school.lng });

        if (infoWindowRef.current) {
          infoWindowRef.current.close();
          infoWindowRef.current.setContent(createInfoWindowContent(school));
          infoWindowRef.current.open({
            map: mapRef.current!,
            anchor: marker,
          });
        }
      });

      // Hover effect
      const content = marker.content as HTMLElement;
      content.addEventListener("mouseenter", () => {
        const dot = content.firstChild as HTMLElement;
        if (dot) dot.style.transform = "scale(1.4)";
      });
      content.addEventListener("mouseleave", () => {
        const dot = content.firstChild as HTMLElement;
        if (dot) dot.style.transform = "scale(1)";
      });

      return marker;
    });

    markersRef.current = markers;
  }, [clearMarkers, setSelectedSchool]);

  // Update markers when filtered schools change
  useEffect(() => {
    if (mapRef.current && filteredSchools !== filteredSchoolsRef.current) {
      filteredSchoolsRef.current = filteredSchools;
      addMarkers(filteredSchools, selectedSchool);
    }
  }, [filteredSchools, addMarkers, selectedSchool]);

  // Pan to selected school
  useEffect(() => {
    if (mapRef.current && selectedSchool) {
      mapRef.current.panTo({ lat: selectedSchool.lat, lng: selectedSchool.lng });
      if (mapRef.current.getZoom()! < 14) {
        mapRef.current.setZoom(14);
      }
    }
  }, [selectedSchool]);

  const handleMapReady = useCallback(
    (map: google.maps.Map) => {
      mapRef.current = map;

      // Clean map options
      map.setOptions({
        mapTypeControl: false,
        fullscreenControl: true,
        zoomControl: true,
        streetViewControl: false,
      });

      // Add markers after map is ready
      addMarkers(filteredSchools, selectedSchool);

      // Close info window and deselect when clicking on map
      map.addListener("click", () => {
        if (infoWindowRef.current) {
          infoWindowRef.current.close();
        }
        setSelectedSchool(null);
      });
    },
    [addMarkers, setSelectedSchool, filteredSchools, selectedSchool]
  );

  return (
    <MapView
      className="w-full h-full"
      initialCenter={SG_CENTER}
      initialZoom={SG_ZOOM}
      onMapReady={handleMapReady}
    />
  );
}
