"""Divide el export de OSM en archivos que el prototipo carga por sector."""

import json
import math
from pathlib import Path


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "output_alcarrizos_osm" / "mapa_canvas_alcarrizos.json"
DEST = ROOT / "sectores"
SIZE = 512
ROAD_WIDTHS = {"motorway": 16, "motorway_link": 9, "trunk": 14, "trunk_link": 8,
               "primary": 11, "primary_link": 7, "secondary": 9, "tertiary": 7.5,
               "residential": 5.5, "service": 4}


def covered_cells(points, columns, rows):
    xs = [point[0] for point in points]
    ys = [point[1] for point in points]
    x0 = max(0, min(columns - 1, int(min(xs) // SIZE)))
    x1 = max(0, min(columns - 1, int(max(xs) // SIZE)))
    y0 = max(0, min(rows - 1, int(min(ys) // SIZE)))
    y1 = max(0, min(rows - 1, int(max(ys) // SIZE)))
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            yield x, y


def main():
    source = json.loads(SOURCE.read_text(encoding="utf-8"))
    meta = source["meta"]
    columns = math.ceil(meta["width"] / SIZE)
    rows = math.ceil(meta["height"] / SIZE)
    sectors = {(x, y): {"roads": [], "buildings": [], "landmarks": []}
               for y in range(rows) for x in range(columns)}

    for index, road in enumerate(source["graph"]["edges"]):
        for cell in covered_cells(road["pts"], columns, rows):
            sectors[cell]["roads"].append({
                "id": f"osm_road_{index}",
                "pts": road["pts"], "w": ROAD_WIDTHS.get(road["highway"], road["w"]),
                "highway": road["highway"], "name": road["name"]
            })
    for index, building in enumerate(source["buildings"]):
        for cell in covered_cells(building["pts"], columns, rows):
            sectors[cell]["buildings"].append({"id": f"osm_building_{index}", **building})
    for landmark in source["landmarks"]:
        cell = next(covered_cells([[landmark["x"], landmark["y"]]], columns, rows))
        sectors[cell]["landmarks"].append(landmark)

    DEST.mkdir(exist_ok=True)
    available = []
    for (x, y), data in sectors.items():
        if not any(data.values()):
            continue
        name = f"{x}_{y}.json"
        (DEST / name).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        available.append(f"{x}_{y}")

    manifest = {
        "width": meta["width"], "height": meta["height"],
        "sectorSize": SIZE, "columns": columns, "rows": rows,
        "available": available,
        "landmarks": source["landmarks"],
        "zoneSeeds": [
            {
                "x": round(sum(point[0] for point in building["pts"]) / len(building["pts"]), 1),
                "y": round(sum(point[1] for point in building["pts"]) / len(building["pts"]), 1),
                "zone": "industrial"
            }
            for building in source["buildings"] if building.get("landuse") == "industrial"
        ],
        "source": "OpenStreetMap",
    }
    (DEST / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(available)} sectores con datos de {columns * rows} celdas; {len(source['graph']['edges'])} vías, {len(source['buildings'])} edificios.")


if __name__ == "__main__":
    main()
