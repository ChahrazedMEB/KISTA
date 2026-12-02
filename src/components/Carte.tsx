"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

export type Point = { lat: number; lng: number; type: "livreur" | "restaurant"; libelle: string };

const STYLES: Record<Point["type"], string> = {
  livreur: "background:#F0462B;width:26px;height:26px;border:3px solid #fff",
  restaurant: "background:#1E1424;width:18px;height:18px;border:3px solid #fff",
};

/** Petite carte OpenStreetMap avec le livreur et le restaurant. */
export function Carte({ points, hauteur = 200 }: { points: Point[]; hauteur?: number }) {
  const conteneur = useRef<HTMLDivElement>(null);
  const carte = useRef<import("leaflet").Map | null>(null);
  const calque = useRef<import("leaflet").LayerGroup | null>(null);
  const cle = JSON.stringify(points);

  useEffect(() => {
    let annule = false;
    (async () => {
      const L = await import("leaflet");
      if (annule || !conteneur.current) return;
      if (!carte.current) {
        carte.current = L.map(conteneur.current, { zoomControl: false, attributionControl: true });
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19, attribution: "© OpenStreetMap",
        }).addTo(carte.current);
        carte.current.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
        calque.current = L.layerGroup().addTo(carte.current);
      }
      const pts: Point[] = JSON.parse(cle);
      calque.current!.clearLayers();
      for (const p of pts) {
        const icone = L.divIcon({ className: "", html: `<div style="${STYLES[p.type]};border-radius:50%;box-shadow:0 1px 4px rgba(0,0,0,.4)"></div>`, iconSize: [26, 26], iconAnchor: [13, 13] });
        L.marker([p.lat, p.lng], { icon: icone, title: p.libelle }).bindTooltip(p.libelle).addTo(calque.current!);
      }
      if (pts.length === 1) carte.current.setView([pts[0].lat, pts[0].lng], 15);
      else if (pts.length > 1) carte.current.fitBounds(L.latLngBounds(pts.map((p) => [p.lat, p.lng])), { padding: [36, 36], maxZoom: 16 });
    })();
    return () => { annule = true; };
  }, [cle]);

  useEffect(() => () => { carte.current?.remove(); carte.current = null; }, []);

  if (!points.length) return null;
  return <div ref={conteneur} className="carte" style={{ height: hauteur }} role="img" aria-label="Carte du suivi" />;
}
