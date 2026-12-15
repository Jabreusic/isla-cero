import os
import re
import json
import osmnx as ox
import geopandas as gpd
import pandas as pd
from shapely.geometry import Polygon, MultiPolygon

BBOX = (-70.06, 18.50, -70.00, 18.54)
OUTPUT_DIR = "output_alcarrizos_osm"
os.makedirs(OUTPUT_DIR, exist_ok=True)

UTM_CRS = "EPSG:32619"
SCALE = 1.0

ANCHOS_M = {
    "trunk": 14.0, "primary": 11.0, "secondary": 9.0,
    "tertiary": 7.5, "residential": 5.5, "service": 4.0
}
SPEED_MS = {
    "trunk": 22.0, "primary": 17.0, "secondary": 14.0,
    "tertiary": 11.0, "residential": 8.0, "service": 5.5
}

ox.settings.use_cache = True
ox.settings.log_console = False


def clean_val(val, default=""):
    if isinstance(val, list):
        val = val[0] if val else default
    if pd.isna(val) or str(val).strip() == "":
        return default
    return str(val).strip()


def to_canvas_xy(x, y, min_x, max_y):
    return [round((x - min_x) * SCALE, 1), round((max_y - y) * SCALE, 1)]


def parse_speed_ms(raw, hw):
    m = re.search(r"(\d+)", str(raw or ""))
    if m:
        return round(int(m.group(1)) / 3.6, 1)
    return SPEED_MS.get(hw, 8.0)


def main():
    print("[1/3] Descargando red vial desde OpenStreetMap (tarda ~15-40 seg)...")
    G = ox.graph.graph_from_bbox(bbox=BBOX, network_type="drive_service", simplify=True)
    ox.save_graphml(G, os.path.join(OUTPUT_DIR, "red_vial_alcarrizos.graphml"))

    G_utm = ox.project_graph(G, to_crs=UTM_CRS)
    nodes_gdf, edges_gdf = ox.graph_to_gdfs(G_utm)
    min_x, min_y, max_x, max_y = edges_gdf.total_bounds

    graph_nodes = {
        str(osmid): to_canvas_xy(row.geometry.x, row.geometry.y, min_x, max_y)
        for osmid, row in nodes_gdf.iterrows()
    }

    graph_edges = []
    outgoing = {nid: [] for nid in graph_nodes}

    for (u, v, _), row in edges_gdf.iterrows():
        u_s, v_s = str(u), str(v)
        hw = clean_val(row.get("highway"), "unclassified").split("/")[0].strip()
        ms_raw = clean_val(row.get("maxspeed"), "")
        pts = [to_canvas_xy(x, y, min_x, max_y) for x, y in row.geometry.coords]

        eid = len(graph_edges)
        graph_edges.append({
            "u": u_s, "v": v_s,
            "name": clean_val(row.get("name"), "desconocido"),
            "highway": hw,
            "w": round(ANCHOS_M.get(hw, 5.0) * SCALE, 1),
            "oneway": bool(row.get("oneway", False)),
            "length": round(float(row.get("length", 0.0)), 1),
            "speed": parse_speed_ms(ms_raw, hw),
            "maxspeed_raw": ms_raw,
            "pts": pts
        })
        outgoing.setdefault(u_s, []).append(eid)

    print("[2/3] Descargando edificios e hitos...")
    buildings_out, landmarks_out = [], []
    seen_lm = set()
    landmark_rx = re.compile(
        r"(zona franca|hato nuevo|puente blanco|los americanos|vinicio calventi|ayuntamiento|telef[eé]rico|hospital|terminal)",
        re.IGNORECASE
    )

    try:
        seeds = ox.features.features_from_bbox(bbox=BBOX, tags={
            "building": True,
            "amenity": ["hospital", "townhall", "clinic", "school", "police"],
            "aerialway": ["station"],
            "landuse": ["industrial", "commercial", "retail"]
        }).to_crs(UTM_CRS)

        for _, row in seeds.iterrows():
            geom = row.geometry
            if geom is None or geom.is_empty:
                continue
            name = clean_val(row.get("name"), "")
            amenity = clean_val(row.get("amenity"), "")
            aerial = clean_val(row.get("aerialway"), "")
            landuse = clean_val(row.get("landuse"), "")

            is_lm = bool(name) and (
                landmark_rx.search(name) or aerial == "station" or amenity in ("hospital", "townhall")
            )
            if is_lm and name.lower() not in seen_lm:
                seen_lm.add(name.lower())
                c = geom.centroid
                cx, cy = to_canvas_xy(c.x, c.y, min_x, max_y)
                landmarks_out.append({"name": name, "x": cx, "y": cy})

            if isinstance(geom, (Polygon, MultiPolygon)):
                polys = [geom] if isinstance(geom, Polygon) else list(geom.geoms)
                for poly in polys:
                    pts = [to_canvas_xy(x, y, min_x, max_y) for x, y in poly.exterior.coords]
                    if len(pts) >= 3:
                        buildings_out.append({"name": name, "landuse": landuse, "pts": pts})
    except Exception as e:
        print(f"  [!] Aviso en edificios/hitos: {e}")

    print("[3/3] Exportando JSON para HTML5 Canvas...")
    out_path = os.path.join(OUTPUT_DIR, "mapa_canvas_alcarrizos.json")
    payload = {
        "meta": {
            "crs": UTM_CRS,
            "scale_px_per_m": SCALE,
            "width": round((max_x - min_x) * SCALE, 1),
            "height": round((max_y - min_y) * SCALE, 1),
            "nodes_count": len(graph_nodes),
            "edges_count": len(graph_edges)
        },
        "graph": {"nodes": graph_nodes, "edges": graph_edges, "outgoing": outgoing},
        "buildings": buildings_out,
        "landmarks": landmarks_out
    }

    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))

    print(f"\nLISTO: {out_path} ({os.path.getsize(out_path) / 1024:.1f} KB)")
    print(f"Nodos: {len(graph_nodes)} | Aristas: {len(graph_edges)} | Edificios: {len(buildings_out)} | Landmarks: {len(landmarks_out)}")


if __name__ == "__main__":
    main()
