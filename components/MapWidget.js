"use client";

import dynamic from "next/dynamic";

const MapCanvas = dynamic(() => import("./MapCanvas"), { ssr: false, loading: () => <div className="map-loading">Loading map…</div> });

export default function MapWidget(props) {
  return <MapCanvas {...props}/>;
}
