import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { AnimationStep, GatePlacement, LatLng, PointRole } from '../types/fence';

export interface FocusTarget {
  lat: number;
  lng: number;
  label: string;
  key: number;
}

interface FarmMapProps {
  points: LatLng[];
  pointRoles: PointRole[];
  corners: LatLng[];
  gate: GatePlacement | null;
  animationStep: AnimationStep | null;
  showWalkedPath: boolean;
  focusTarget: FocusTarget | null;
  mapTapEnabled: boolean;
  onMapTap: (point: LatLng) => void;
  onMovePoint: (index: number, nextPos: LatLng) => void;
  onDeletePoint: (index: number) => void;
  onUpdatePointNote: (index: number, note: string) => void;
  onSelectGateEdge: (edgeIndex: number) => void;
  onMapCenterChange?: (center: LatLng) => void;
}

const DEFAULT_CENTER: [number, number] = [17.385, 78.4867];
const DEFAULT_ZOOM = 16;

function createPointIcon(index: number): L.DivIcon {
  return L.divIcon({
    className: 'farm-point-pin',
    html: `<span>${index + 1}</span>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}

export function FarmMap({
  points,
  pointRoles,
  corners,
  gate,
  animationStep,
  showWalkedPath,
  focusTarget,
  mapTapEnabled,
  onMapTap,
  onMovePoint,
  onDeletePoint,
  onUpdatePointNote,
  onSelectGateEdge,
  onMapCenterChange,
}: FarmMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const [tilesUnavailable, setTilesUnavailable] = useState(!navigator.onLine);
  const pointsLayerRef = useRef<L.LayerGroup | null>(null);
  const fenceLayerRef = useRef<L.LayerGroup | null>(null);
  const focusLayerRef = useRef<L.LayerGroup | null>(null);
  const onMapTapRef = useRef(onMapTap);
  const onMovePointRef = useRef(onMovePoint);
  const onDeletePointRef = useRef(onDeletePoint);
  const onUpdatePointNoteRef = useRef(onUpdatePointNote);
  const onSelectGateEdgeRef = useRef(onSelectGateEdge);
  const onMapCenterChangeRef = useRef(onMapCenterChange);
  const mapTapEnabledRef = useRef(mapTapEnabled);
  const prevCountRef = useRef(0);

  onMapTapRef.current = onMapTap;
  onMovePointRef.current = onMovePoint;
  onDeletePointRef.current = onDeletePoint;
  onUpdatePointNoteRef.current = onUpdatePointNote;
  onSelectGateEdgeRef.current = onSelectGateEdge;
  onMapCenterChangeRef.current = onMapCenterChange;
  mapTapEnabledRef.current = mapTapEnabled;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: true,
    });

    const tileLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution:
          'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community',
        maxZoom: 20,
      },
    ).addTo(map);

    tileLayer.on('tileerror', () => setTilesUnavailable(true));
    tileLayer.on('tileload', () => setTilesUnavailable(false));

    const handleOnline = () => setTilesUnavailable(false);
    const handleOffline = () => setTilesUnavailable(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const fenceLayer = L.layerGroup().addTo(map);
    const pointsLayer = L.layerGroup().addTo(map);
    const focusLayer = L.layerGroup().addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (!mapTapEnabledRef.current) return;
      onMapTapRef.current({
        lat: Number(e.latlng.lat.toFixed(6)),
        lng: Number(e.latlng.lng.toFixed(6)),
      });
    });

    map.on('moveend', () => {
      const c = map.getCenter();
      onMapCenterChangeRef.current?.({
        lat: Number(c.lat.toFixed(6)),
        lng: Number(c.lng.toFixed(6)),
      });
    });

    mapRef.current = map;
    fenceLayerRef.current = fenceLayer;
    pointsLayerRef.current = pointsLayer;
    focusLayerRef.current = focusLayer;

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      map.remove();
      mapRef.current = null;
      fenceLayerRef.current = null;
      pointsLayerRef.current = null;
      focusLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const pointsLayer = pointsLayerRef.current;
    const fenceLayer = fenceLayerRef.current;
    if (!map || !pointsLayer || !fenceLayer) return;

    pointsLayer.clearLayers();
    fenceLayer.clearLayers();

    if (animationStep && animationStep.stack.length >= 2) {
      L.polyline(
        animationStep.stack.map((p) => [p.lat, p.lng] as [number, number]),
        {
          color: '#ffd400',
          weight: 5,
          opacity: 1,
          dashArray: animationStep.phase === 'done' ? undefined : '8 6',
        },
      ).addTo(fenceLayer);

      if (animationStep.candidate) {
        L.circleMarker([animationStep.candidate.lat, animationStep.candidate.lng], {
          radius: 9,
          color: '#1e1b16',
          weight: 3,
          fillColor: '#ffffff',
          fillOpacity: 1,
        }).addTo(fenceLayer);
      }
    } else if (corners.length >= 3) {
      if (showWalkedPath && points.length >= 3) {
        L.polygon(
          points.map((p) => [p.lat, p.lng] as [number, number]),
          {
            color: '#b45309',
            weight: 3,
            dashArray: '6 6',
            fillColor: '#b45309',
            fillOpacity: 0.12,
          },
        ).addTo(fenceLayer);
      }

      const latLngs = corners.map((c) => [c.lat, c.lng] as [number, number]);
      L.polygon(latLngs, {
        color: '#ffd400',
        weight: 4,
        opacity: 1,
        fillColor: '#ffd400',
        fillOpacity: 0.16,
      }).addTo(fenceLayer);

      corners.forEach((c, idx) => {
        const nextCorner = corners[(idx + 1) % corners.length];

        // Wide transparent hit line so farmers can tap an edge easily to place a gate.
        const edgeHit = L.polyline(
          [
            [c.lat, c.lng],
            [nextCorner.lat, nextCorner.lng],
          ],
          {
            color: '#ffd400',
            weight: 18,
            opacity: 0.01,
          },
        ).addTo(fenceLayer);

        edgeHit.on('click', (ev: L.LeafletMouseEvent) => {
          L.DomEvent.stopPropagation(ev);
          onSelectGateEdgeRef.current(idx);
        });

        L.circleMarker([c.lat, c.lng], {
          radius: 7,
          color: '#1e1b16',
          weight: 2,
          fillColor: '#ffd400',
          fillOpacity: 1,
        })
          .bindTooltip(`Corner ${idx + 1}`, { direction: 'top' })
          .addTo(fenceLayer);
      });

      if (gate && gate.edgeIndex >= 0 && gate.edgeIndex < corners.length) {
        const a = corners[gate.edgeIndex];
        const b = corners[(gate.edgeIndex + 1) % corners.length];
        const midLat = (a.lat + b.lat) / 2;
        const midLng = (a.lng + b.lng) / 2;
        const gateIcon = L.divIcon({
          className: 'gate-pin',
          html: `<span>GATE</span>`,
          iconSize: [46, 22],
          iconAnchor: [23, 11],
        });
        L.marker([midLat, midLng], { icon: gateIcon, interactive: false }).addTo(fenceLayer);
      }
    }

    points.forEach((p, idx) => {
      const marker = L.marker([p.lat, p.lng], {
        draggable: true,
        icon: createPointIcon(idx),
      }).addTo(pointsLayer);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        onMovePointRef.current(idx, {
          lat: Number(pos.lat.toFixed(6)),
          lng: Number(pos.lng.toFixed(6)),
        });
      });

      const popupEl = document.createElement('div');
      popupEl.className = 'pin-popup';

      const coordsEl = document.createElement('div');
      coordsEl.className = 'pin-popup-coords';
      coordsEl.textContent = `Point ${idx + 1}: ${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`;
      popupEl.appendChild(coordsEl);

      const role = pointRoles[idx];
      if (role) {
        const roleEl = document.createElement('div');
        roleEl.className = 'pin-popup-role';
        roleEl.textContent = role.reason;
        popupEl.appendChild(roleEl);
      }

      const noteRow = document.createElement('div');
      noteRow.className = 'pin-popup-note-row';
      const noteInput = document.createElement('input');
      noteInput.type = 'text';
      noteInput.className = 'pin-popup-note-input';
      noteInput.placeholder = 'Landmark note (e.g. Neem tree)';
      noteInput.value = p.note ?? '';
      const noteSaveBtn = document.createElement('button');
      noteSaveBtn.type = 'button';
      noteSaveBtn.className = 'pin-popup-note-save';
      noteSaveBtn.textContent = 'Save note';
      noteSaveBtn.addEventListener('click', () => {
        onUpdatePointNoteRef.current(idx, noteInput.value);
        map.closePopup();
      });
      noteRow.appendChild(noteInput);
      noteRow.appendChild(noteSaveBtn);
      popupEl.appendChild(noteRow);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'pin-popup-delete';
      delBtn.textContent = 'Delete point';
      delBtn.addEventListener('click', () => {
        map.closePopup();
        onDeletePointRef.current(idx);
      });
      popupEl.appendChild(delBtn);

      marker.bindPopup(popupEl);
    });

    if (points.length > 0 && prevCountRef.current === 0) {
      const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number]));
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [48, 48], maxZoom: 18 });
      }
    } else if (points.length > prevCountRef.current + 1) {
      // Fit bounds when loading multiple points at once (e.g. sample farm, CSV, pasted list).
      const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number]));
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [48, 48], maxZoom: 18 });
      }
    }
    prevCountRef.current = points.length;
  }, [points, pointRoles, corners, gate, animationStep, showWalkedPath]);

  useEffect(() => {
    const map = mapRef.current;
    const focusLayer = focusLayerRef.current;
    if (!map || !focusLayer) return;

    focusLayer.clearLayers();
    if (!focusTarget) return;

    L.circleMarker([focusTarget.lat, focusTarget.lng], {
      radius: 8,
      color: '#1e1b16',
      weight: 2.5,
      fillColor: '#ffffff',
      fillOpacity: 0.9,
    })
      .bindTooltip(focusTarget.label, { direction: 'top' })
      .addTo(focusLayer);

    map.setView([focusTarget.lat, focusTarget.lng], 16, { animate: true });
  }, [focusTarget]);

  return (
    <div className="map-area">
      <div className="map-banner">
        {tilesUnavailable
          ? 'Map imagery unavailable offline — calculator & saved farms still work'
          : mapTapEnabled
            ? 'Tap the satellite map to mark a corner'
            : 'Map tap paused — switch to Map Tap to mark corners'}
      </div>
      <div ref={containerRef} className="map-container" aria-label="Satellite farm map" />
    </div>
  );
}
