"use client";

import { useEffect, useRef, useState } from "react";
import { majPosition } from "./actions";

/** Envoie la position du livreur toutes les 15 s environ tant que l'écran est ouvert et qu'il est actif. */
export function SuiviGPS() {
  const [refus, setRefus] = useState(false);
  const dernier = useRef(0);

  useEffect(() => {
    if (!("geolocation" in navigator)) return;
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        setRefus(false);
        const maintenant = pos.timestamp || new Date().getTime();
        if (maintenant - dernier.current < 15000) return;
        dernier.current = maintenant;
        majPosition(pos.coords.latitude, pos.coords.longitude).catch(() => {});
      },
      (err) => { if (err.code === err.PERMISSION_DENIED) setRefus(true); },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 30000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, []);

  if (!refus) return null;
  return (
    <div className="alerte" role="alert">
      Activez la localisation pour recevoir les courses les plus proches de vous et être suivi par le restaurant.
    </div>
  );
}
