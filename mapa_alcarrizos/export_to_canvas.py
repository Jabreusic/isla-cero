import os
import json
import geopandas as gpd
from shapely.geometry import LineString, MultiLineString, Polygon, MultiPolygon, Point

INPUT_DIR = "output_alcarrizos_osm"
CALLES_PATH = os.path.join(INPUT_DIR, "calles_alcarrizos.geojson")
SEMILLAS_PATH = os.path.join(INPUT_DIR, "semillas_edificios_hitos.geojson")
OUTPUT_JSON = os.path.join(INPUT_DIR, "mapa_canvas_alcarrizos.json")

# Escala: 1.0 = 1 metro por píxel. Sube a 2.0 si quieres más detalle o baja a 0.5 para mapas más compactos.
SCALE = 1.0
UTM_CRS = "EPSG:32619"  # Santo Domingo / RD

ANCHOS_M = {
    "trunk": 14.0,
    "primary": 11.0,
    "secondary": 9.0,
    "tertiary": 7.5,
    "residential": 5.5,
    "service": 4.0
}


def to_canvas_xy(x, y, min_x, max_y, scale=1.0):
    """Convierte metros UTM a coordenadas de Canvas (origen 0,0 arriba-izquierda)."""
    cx = round((x - min_x) * scale, 1)
    cy = round((max_y - y) * scale, 1)  # Eje Y invertido
    return [cx, cy]


def extract_coords(geom, min_x, max_y, scale):
    """Extrae listas de puntos normalizados según el tipo de geometría."""
    if isinstance(geom, LineString):
        return [[to_canvas_xy(x, y, min_x, max_y, scale) for x, y in geom.coords]]
    if isinstance(geom, MultiLineString):
        return [[to_canvas_xy(x, y, min_x, max_y, scale) for x, y in line.coords] for line in geom.geoms]
    if isinstance(geom, Polygon):
        return [[to_canvas_xy(x, y, min_x, max_y, scale) for x, y in geom.exterior.coords]]
    if isinstance(geom, MultiPolygon):
        return [[to_canvas_xy(x, y, min_x, max_y, scale) for x, y in poly.exterior.coords] for poly in geom.geoms]
    if isinstance(geom, Point):
        return [[to_canvas_xy(geom.x, geom.y, min_x, max_y, scale)]]
    return []


def main():
    calles = gpd.read_file(CALLES_PATH).to_crs(UTM_CRS)
    semillas = gpd.read_file(SEMILLAS_PATH).to_crs(UTM_CRS) if os.path.exists(SEMILLAS_PATH) else gpd.GeoDataFrame()

    # Calcular límites globales usando la red vial como referencia
    min_x, min_y, max_x, max_y = calles.total_bounds
    world_w = round((max_x - min_x) * SCALE, 1)
    world_h = round((max_y - min_y) * SCALE, 1)

    # 1. Procesar calles
    roads_out = []
    for _, row in calles.iterrows():
        # Si highway tiene varios valores ("primary / secondary"), toma el primero
        hw_raw = str(row.get("highway", "unclassified")).split("/")[0].strip()
        width = round(ANCHOS_M.get(hw_raw, 5.0) * SCALE, 1)

        paths = extract_coords(row.geometry, min_x, max_y, SCALE)
        for pts in paths:
            if len(pts) >= 2:
                roads_out.append({
                    "name": row.get("name", "desconocido"),
                    "type": hw_raw,
                    "w": width,
                    "oneway": bool(row.get("oneway", False)),
                    "pts": pts
                })

    # 2. Procesar semillas (edificios e hitos)
    buildings_out = []
    landmarks_out = []

    if not semillas.empty:
        for _, row in semillas.iterrows():
            geom = row.geometry
            if geom is None or geom.is_empty:
                continue

            is_landmark = bool(row.get("is_key_landmark", False))
            name = str(row.get("name", "")).strip()

            # Si es hito clave, guardar su centroide como punto de referencia
            if is_landmark and name:
                c = geom.centroid
                landmarks_out.append({
                    "name": name,
                    "x": round((c.x - min_x) * SCALE, 1),
                    "y": round((max_y - c.y) * SCALE, 1)
                })

            # Guardar polígonos de edificios / zonas industriales
            if isinstance(geom, (Polygon, MultiPolygon)):
                polys = extract_coords(geom, min_x, max_y, SCALE)
                for poly in polys:
                    if len(poly) >= 3:
                        buildings_out.append({
                            "name": name,
                            "landuse": str(row.get("landuse", "")),
                            "pts": poly
                        })

    payload = {
        "meta": {
            "crs": UTM_CRS,
            "scale_px_per_m": SCALE,
            "width": world_w,
            "height": world_h,
            "roads_count": len(roads_out),
            "buildings_count": len(buildings_out),
            "landmarks_count": len(landmarks_out)
        },
        "roads": roads_out,
        "buildings": buildings_out,
        "landmarks": landmarks_out
    }

    with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
        # separators compactos para reducir el peso del JSON en un ~25%
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))

    size_kb = os.path.getsize(OUTPUT_JSON) / 1024
    print(f"Exportado: {OUTPUT_JSON} ({size_kb:.1f} KB)")
    print(f"Dimensiones Canvas: {world_w} x {world_h} px | Calles: {len(roads_out)} | Edificios: {len(buildings_out)}")


if __name__ == "__main__":
    main()
