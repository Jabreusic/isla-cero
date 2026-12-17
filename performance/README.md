# Isla Cero performance captures

## Monitor

The monitor is inactive unless explicitly enabled. Use `?pilot3d=1&perf=1` for
detailed diagnostics, `?perf=basic` for frame/renderer counters without scene
traversals, or `?perf=0` to disable it. Wait for the world to finish loading and
use **Iniciar captura del escenario** after selecting a scenario. Captures contain
one-second samples; stop the capture and use **Exportar JSON** to download them.
The panel can also be toggled with **Alt+Shift+P**. No telemetry leaves the browser.

Detailed captures include a bounded route-request log, the 30 NPCs with the
most queued route calculations, and movement-stall diagnostics for NPCs with
active destinations. Stall records include stationary wall/simulation time,
logical and Three.js world positions, destination, navigation/collision state,
conversation state, last decision and pending-decision reason, simulation
scheduler tier, and the blocking subsystem/reason. It reports every retained
stalled actor (up to 512) and counts
them by subsystem. A capture resets its movement diagnostics. Each route request records its start/destination,
transport mode, reason, prior route, outcome, measured work, attempt number,
graph revision, and recent territorial changes. The monitor itself reports its
snapshot collection time. `fps.raf` is the latest short RAF window;
`fps.rafAverageCapture` is the capture-wide RAF rate; `fps.renderClassic` and
`fps.renderThree` are render counts in the latest sample interval, with separate
capture-wide rates. Frame-time percentiles use the latest one-second sample window.
Navigation counters and rankings reset for each capture; session totals remain
separate in `navigation.sessionStats` and `navigation.sessionTopActors`.

The monitor reports frame-time average/p95/p99, browser RAF and actual renderer FPS,
instrumented CPU timings, Three.js draw/resource statistics, spatial queries, route
recalculations, entity and streaming counts, WebGL contexts, long tasks, and memory.
GPU timers, JavaScript heap, and GC pauses are reported only when the browser exposes
the corresponding APIs. Draw-call and GPU-resource counts are unavailable until a
3D frame has rendered in the preceding sample; keep the game tab visible during a
capture because browsers throttle hidden pages.

## Repeatable scenarios

Run each scenario after a 30-second warm-up with the same graphics profile, viewport,
device orientation, camera preset, and save state. Capture at least 60 seconds for
short scenarios; capture the continuous-session scenario for 30 minutes.

1. **Personaje inmóvil** — leave the camera and character untouched.
2. **Rotación de cámara 360°** — rotate the camera through one full turn at a steady pace.
3. **Caminata zona concurrida** — walk the same route through a crowded area.
4. **Conducción entre distritos** — drive the same route and vehicle between districts.
5. **Entrada y salida de interiores** — enter, remain indoors, then exit the same building.
6. **Conversaciones** — conduct the same dialogue with a nearby NPC.
7. **Día y noche** — capture comparable daytime and nighttime periods.
8. **Sesión continua 30 min** — leave the game running and follow the same route periodically.

Use the exported JSON from each target device for before/after comparison. The
`baseline-before.json` file is a browser observation captured before code changes;
it is not a GTX 1070 or Poco X7 Pro result.

## Diagnostic isolation

The current safe switches isolate overall rendering and character visuals. Other
switches remain disabled until their simulation/rendering boundaries can be isolated
without changing economic or social simulation. These lab switches are temporary
and are not gameplay settings.

## NPC congestion regression

Run `node --test tests/npc-congestion.test.mjs` to exercise real NPC navigation
through a shared crossing at populations of 5, 20, 50, and 150. The test checks
work destinations, dialogue that overlaps movement, route failures, collision
diagnostics, and deterministic recovery from a sustained obstruction without
collision bypass or random destination reassignment. Results are printed in the
test output. `npc-congestion-comparison.json` records the baseline
route-invalidation defect and post-fix synthetic measurements; the baseline is
not a live-browser congestion capture.

Static batching instances repeated ambient cards per streamed terrain tile and
matching opaque building components within each building. Animated details,
transparent materials, doors, walls and facades that need per-part visibility remain
individual objects. Draw-call improvement still requires a visible, controlled
before/after capture.
