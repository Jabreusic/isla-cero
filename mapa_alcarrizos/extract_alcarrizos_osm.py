import os
import json
import osmnx as ox
import geopandas as gpd
import pandas as pd
from shapely.geometry import Polygon, MultiPolygon

INPUT_DIR = "output_alcarrizos_osm"
GRAPHML_PATH = os.path.join(INPUT_DIR, "alcarrizos_corredor.graphml")  # Ajusta si se llama red_vial_alcarrizos.graphml
SEMILLAS_PATH = os.path.join(INPUT_DIR, "semillas_edificios_hitos.geojson")
OUTPUT_JSON = os.path.join(INPUT_DIR, "mapa_canvas_alcarrizos.json")

SCALE = 1.0
UTM_CRS = "EPSG:32619"

ANCHOS_M = {
    "trunk": 14.0,
    "primary": 11.0,
    "secondary": 9.0,
    "tertiary": 7.5,
    "residential": 5.5,
    "service": 4.0
}


def clean_val(val, default=None):
    if isinstance(val, list):
        val = val[0] if val else default
    if pd.isna(val) or str(val).strip() == "":
        return default
    return str(val).strip()


def to_canvas_xy(x, y, min_x, max_y, scale=1.0):
    return [round((x - min_x) * scale, 1), round((max_y - y) * scale, 1)]


def main():
    # 1. Cargar GraphML y proyectar a UTM (metros)
    G = ox.load_graphml(GRAPHML_PATH)
    G_utm = ox.project_graph(G, to_crs=UTM_CRS)

    # graph_to_gdfs rellena automáticamente las geometrías rectas faltantes
    nodes_gdf, edges_gdf = ox.graph_to_gdfs(G_utm)
    min_x, min_y, max_x, max_y = edges_gdf.total_bounds

    # 2. Nodos del grafo: diccionario { "osmid": [x, y] } para lookup O(1) en JS
    graph_nodes = {}
    for osmid, row in nodes_gdf.iterrows():
        graph_nodes[str(osmid)] = to_canvas_xy(row.geometry.x, row.geometry.y, min_x, max_y, SCALE)

    # 3. Aristas del grafo (topología + geometría de render)
    graph_edges = []
    for (u, v, k), row in edges_gdf.iterrows():
        hw_raw = clean_val(row.get("highway"), "unclassified").split("/")[0].strip()
        pts = [to_canvas_xy(x, y, min_x, max_y, SCALE) for x, y in row.geometry.coords]

        graph_edges.append({
            "u": str(u),
            "v": str(v),
            "name": clean_val(row.get("name"), "desconocido"),
            "highway": hw_raw,
            "w": round(ANCHOS_M.get(hw_raw, 5.0) * SCALE, 1),
            "oneway": bool(row.get("oneway", False)),
            "length": round(float(row.get("length", 0.0)), 1),
            "maxspeed": clean_val(row.get("maxspeed"), None),  # None si no existe en OSM
            "pts": pts
        })

    # 4. Edificios e hitos (misma transformación UTM -> Canvas)
    buildings_out, landmarks_out = [], []
    if os.path.exists(SEMILLAS_PATH):
        semillas = gpd.read_file(SEMILLAS_PATH).to_crs(UTM_CRS)
        for _, row in semillas.iterrows():
            geom = row.geometry
            if geom is None or geom.is_empty:
                continue

            name = clean_val(row.get("name"), "")
            if bool(row.get("is_key_landmark", False)) and name:
                c = geom.centroid
                cx, cy = to_canvas_xy(c.x, c.y, min_x, max_y, SCALE)
                landmarks_out.append({"name": name, "x": cx, "y": cy})

            if isinstance(geom, (Polygon, MultiPolygon)):
                polys = [geom] if isinstance(geom, Polygon) else list(geom.geoms)
                for poly in polys:
                    pts = [to_canvas_xy(x, y, min_x, max_y, SCALE) for x, y in poly.exterior.coords]
                    if len(pts) >= 3:
                        buildings_out.append({
                            "name": name,
                            "landuse": clean_val(row.get("landuse"), ""),
                            "pts": pts
                        })

    payload = {
        "meta": {
            "crs": UTM_CRS,
            "scale_px_per_m": SCALE,
            "width": round((max_x - min_x) * SCALE, 1),
            "height": round((max_y - min_y) * SCALE, 1),
            "nodes_count": len(graph_nodes),
            "edges_count": len(graph_edges)
        },
        "graph": {
            "nodes": graph_nodes,
            "edges": graph_edges
        },
        "buildings": buildings_out,
        "landmarks": landmarks_out
    }

    with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))

    print(f"Listo: {OUTPUT_JSON} ({os.path.getsize(OUTPUT_JSON) / 1024:.1f} KB)")
    print(f"Nodos: {len(graph_nodes)} | Aristas: {len(graph_edges)} | Edificios: {len(buildings_out)}")


if __name__ == "__main__":
    main()