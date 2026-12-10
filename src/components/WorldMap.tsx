import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import FlagBall from './FlagBall';
import { COUNTRY_NAMES } from '../game/countries';
import worldTopo from 'world-atlas/countries-50m.json';

interface WorldMapProps {
  playerCountry: string | null;
  conquered: string[];
  onSelectCountry: (name: string) => void;
  mode: 'pick' | 'play';
}

interface BallPos {
  name: string;
  x: number;
  y: number;
  size: number;
}

let topoCache: unknown = null;
let geoCache: { features: any[]; pathStrings: string[]; centroids: Array<[number, number]> } | null = null;

// Per-country ball tweaks: size and exact lon/lat anchor point
const BALL_OVERRIDES: Record<string, { size?: number; lon?: number; lat?: number }> = {
  Turkey: { size: 8, lon: 35.2, lat: 39.1 },
  India: { size: 8, lon: 78.8, lat: 23.5 },
  China: { size: 8, lon: 103.5, lat: 34.5 },
  'Saudi Arabia': { size: 8, lon: 45.0, lat: 24.2 },
};

async function loadTopo(): Promise<unknown> {
  if (topoCache) return topoCache;
  topoCache = worldTopo;
  return topoCache;
}

// Centroid of the largest polygon only, so distant territories (Alaska, overseas
// regions, islands) don't pull the ball away from the main landmass.
function largestPolygonCentroid(f: any, path: d3.GeoPath): [number, number] | null {
  const geom = f?.geometry;
  if (!geom) return null;
  if (geom.type !== 'MultiPolygon') {
    const c = path.centroid(f);
    return isFinite(c[0]) && isFinite(c[1]) ? [c[0], c[1]] : null;
  }
  let bestArea = -1;
  let best = f;
  for (const coords of geom.coordinates) {
    const part = { ...f, geometry: { type: 'Polygon', coordinates: coords } };
    const area = Math.abs(d3.geoArea(part));
    if (area > bestArea) {
      bestArea = area;
      best = part;
    }
  }
  const c = path.centroid(best);
  return isFinite(c[0]) && isFinite(c[1]) ? [c[0], c[1]] : null;
}

export default function WorldMap({ playerCountry, onSelectCountry }: WorldMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<{ features: any[]; pathStrings: string[]; path: d3.GeoPath; projection: d3.GeoProjection } | null>(null);
  const [ballPositions, setBallPositions] = useState<BallPos[]>([]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const topo = (await loadTopo()) as Topology;
      if (cancelled || !containerRef.current) return;
      const el = containerRef.current;
      const width = el.clientWidth;
      const height = el.clientHeight;

      const fc = feature(topo, topo.objects.countries as any) as any;
      const gameFeatures: any[] = fc.features.filter(
        (f: any) => f?.properties?.name && COUNTRY_NAMES[f.properties.name],
      );

      const projection = d3
        .geoMercator()
        .fitExtent(
          [
            [10, 10],
            [width - 10, height - 10],
          ],
          { type: 'FeatureCollection', features: gameFeatures } as any,
        );
      const path = d3.geoPath(projection);
      const pathStrings = gameFeatures.map((f: any) => path(f) ?? '');
      setGeo({ features: gameFeatures, pathStrings, path, projection });
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Compute ball positions once geo is ready — only for countries with a hat (hero countries)
  useEffect(() => {
    if (!geo) return;
    const positions: BallPos[] = [];
    for (const f of geo.features) {
      const name = f?.properties?.name as string;
      if (!name) continue;
      const meta = COUNTRY_NAMES[name];
      if (!meta?.hero) continue;
      const c = BALL_OVERRIDES[name]?.lon !== undefined && BALL_OVERRIDES[name]?.lat !== undefined
        ? (() => {
            const pt = geo.projection([BALL_OVERRIDES[name].lon!, BALL_OVERRIDES[name].lat!]);
            return pt && isFinite(pt[0]) && isFinite(pt[1]) ? [pt[0], pt[1]] as [number, number] : null;
          })()
        : largestPolygonCentroid(f, geo.path);
      if (!c || !isFinite(c[0]) || !isFinite(c[1])) continue;
      positions.push({ name, x: c[0], y: c[1], size: BALL_OVERRIDES[name]?.size ?? 16 });
    }
    setBallPositions(positions);
  }, [geo]);

  const zoomBehavior = useMemo(
    () =>
      d3
        .zoom<SVGSVGElement, unknown>()
        .scaleExtent([1, 14])
        .on('zoom', (event) => {
          const el = containerRef.current;
          if (!el) return;
          const g = el.querySelector<SVGGElement>('#map-g');
          const balls = el.querySelector<HTMLDivElement>('#balls-layer');
          const { x, y, k } = event.transform;
          if (g) g.setAttribute('transform', `translate(${x},${y}) scale(${k})`);
          if (balls) {
            balls.style.transformOrigin = '0 0';
            balls.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
          }
        }),
    [],
  );

  useEffect(() => {
    if (!geo || !containerRef.current) return;
    const el = containerRef.current;
    const svg = d3.select(el).select<SVGSVGElement>('svg');
    if (svg.empty()) {
      d3.select(el).append('svg').attr('width', el.clientWidth).attr('height', el.clientHeight);
    }
    d3.select(el).select<SVGSVGElement>('svg').call(zoomBehavior);
  }, [geo, zoomBehavior]);

  return (
    <div ref={containerRef} className="map-container">
      {geo && (
        <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
          <g id="map-g">
            {geo.features.map((f: any, i: number) => {
              const name = f?.properties?.name as string;
              const isPlayer = name === playerCountry;
              return (
                <path
                  key={i}
                  className={`country-path ${isPlayer ? 'player-owned' : ''}`}
                  d={geo.pathStrings[i]}
                  fill={isPlayer ? '#E5484D' : '#FDF6E3'}
                  stroke="#1a1a1a"
                  strokeWidth={0.7}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (name && COUNTRY_NAMES[name]?.hero) onSelectCountry(name);
                  }}
                />
              );
            })}
          </g>
        </svg>
      )}
      {geo && (
        <div id="balls-layer" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', transformOrigin: '0 0' }}>
          {ballPositions.map((b) => {
            const meta = COUNTRY_NAMES[b.name];
            return (
              <div
                key={b.name}
                style={{
                  position: 'absolute',
                  left: b.x,
                  top: b.y,
                  transform: 'translate(-50%, -50%)',
                  pointerEvents: 'auto',
                  cursor: 'pointer',
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (b.name && COUNTRY_NAMES[b.name]?.hero) onSelectCountry(b.name);
                }}
              >
                <div style={{ transform: 'translate(-50%, -50%)' }}>
                  <FlagBall iso2={meta.iso2} size={b.size} custom={meta.customBall} animated={false} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
