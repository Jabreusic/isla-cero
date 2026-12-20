// Early diagnostics for repeatable browser-side performance captures.
(() => {
  if (typeof window === 'undefined' || typeof document === 'undefined'
    || typeof HTMLCanvasElement === 'undefined'
    || typeof window.requestAnimationFrame !== 'function'
    || typeof window.cancelAnimationFrame !== 'function'
    || typeof window.setInterval !== 'function'
    || typeof window.clearInterval !== 'function') return;

  const requestedMode = new URLSearchParams(location.search).get('perf');
  if (!['1', 'basic', 'detail'].includes(requestedMode)) return;
  const diagnosticMode = requestedMode === 'basic' ? 'basic' : 'detail';
  const nativeRequestAnimationFrame = window.requestAnimationFrame.bind(window);
  const nativeCancelAnimationFrame = window.cancelAnimationFrame.bind(window);
  const nativeSetInterval = window.setInterval.bind(window);
  const nativeClearInterval = window.clearInterval.bind(window);
  const pendingFrames = new Map();
  const intervals = new Map();
  const webglContexts = new Set();
  const twoDContexts = new Set();
  const lostContexts = new WeakSet();
  const measurements = new Map();
  const frameSamples = [];
  const gpuQueries = [];
  const activeGpuQueries = new WeakMap();
  const frameCounters = { classic: 0, three: 0 };
  const activeLoops = new Set();
  const lab = {
    rendering: true, characters: true, traffic: true, lighting: true,
    vegetation: true, buildings: true, interiors: true, navigation: true,
    economy: true, effects: true
  };
  const supportedLab = new Set([
    'rendering', 'characters', 'traffic', 'lighting', 'vegetation',
    'buildings', 'interiors', 'effects'
  ]);
  const scenarios = [
    'Personaje inmóvil', 'Rotación de cámara 360°', 'Caminata zona concurrida',
    'Conducción entre distritos', 'Entrada y salida de interiores',
    'Conversaciones', 'Día y noche', 'Sesión continua 30 min'
  ];
  const showOnStart = new URLSearchParams(location.search).get('perf') === '1';
  let recording = false;
  let scenario = 'Sin escenario seleccionado';
  let captureStarted = 0;
  let lastFrameTime = 0;
  let lastSampleTime = performance.now();
  let lastCounts = { classic: 0, three: 0 };
  let frameRates = { classic: 0, three: 0 };
  let textureUpdateCount = 0;
  let lastTextureUpdateCount = 0;
  let textureUpdatesPerSecond = 0;
  let longTaskObserver = null;
  let gcObserver = null;
  let longTasks = 0;
  let longTaskMs = 0;
  let gcEntriesSupported = false;
  let gcPauses = 0;
  let gcPauseMs = 0;
  let totalGpuQueries = 0;
  let droppedGpuQueries = 0;
  let latestCounts = {};
  let panel;
  let panelBody;
  let recordingButton;
  let scenarioSelect;
  let rafCallbacks = 0;
  let captureRafFrames = 0;
  let captureRenderFrames = { classic: 0, three: 0 };
  let lastNavigationRequestId = 0;

  const now = () => performance.now();

  function addMeasurement(name, durationMs) {
    let metric = measurements.get(name);
    if (!metric) {
      metric = { count: 0, totalMs: 0, maxMs: 0, recent: [] };
      measurements.set(name, metric);
    }
    metric.count++;
    metric.totalMs += durationMs;
    metric.maxMs = Math.max(metric.maxMs, durationMs);
    metric.recent.push(durationMs);
    if (metric.recent.length > 300) metric.recent.shift();
  }

  function measure(name, callback) {
    const started = now();
    try {
      return callback();
    } finally {
      addMeasurement(name, Math.max(0, now() - started));
    }
  }

  function percentile(values, fraction) {
    if (!values.length) return 0;
    const sorted = values.slice().sort((a, b) => a - b);
    return sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * fraction))];
  }

  function pollGpuQueries() {
    for (let i = gpuQueries.length - 1; i >= 0; i--) {
      const item = gpuQueries[i];
      try {
        const available = item.webgl2
          ? item.gl.getQueryParameter(item.query, item.gl.QUERY_RESULT_AVAILABLE)
          : item.extension.getQueryObjectEXT(item.query, item.extension.QUERY_RESULT_AVAILABLE_EXT);
        if (!available) continue;
        const disjoint = item.gl.getParameter(item.extension.GPU_DISJOINT_EXT);
        if (disjoint) droppedGpuQueries++;
        else {
          const nanoseconds = item.webgl2
            ? item.gl.getQueryParameter(item.query, item.gl.QUERY_RESULT)
            : item.extension.getQueryObjectEXT(item.query, item.extension.QUERY_RESULT_EXT);
          addMeasurement(`gpu.${item.label}`, nanoseconds / 1e6);
        }
        if (item.webgl2) item.gl.deleteQuery(item.query);
        else item.extension.deleteQueryEXT(item.query);
        gpuQueries.splice(i, 1);
      } catch {
        droppedGpuQueries++;
        gpuQueries.splice(i, 1);
      }
    }
  }

  function beginGpuTimer(gl, label) {
    if (!gl || activeGpuQueries.has(gl)) return null;
    try {
      const webgl2 = typeof gl.createQuery === 'function';
      const extension = gl.getExtension(webgl2
        ? 'EXT_disjoint_timer_query_webgl2' : 'EXT_disjoint_timer_query');
      if (!extension) return null;
      const query = webgl2 ? gl.createQuery() : extension.createQueryEXT();
      if (!query) return null;
      if (webgl2) gl.beginQuery(extension.TIME_ELAPSED_EXT, query);
      else extension.beginQueryEXT(extension.TIME_ELAPSED_EXT, query);
      const timer = { gl, extension, query, webgl2, label };
      activeGpuQueries.set(gl, timer);
      totalGpuQueries++;
      return timer;
    } catch {
      return null;
    }
  }

  function endGpuTimer(timer) {
    if (!timer) return;
    try {
      if (timer.webgl2) timer.gl.endQuery(timer.extension.TIME_ELAPSED_EXT);
      else timer.extension.endQueryEXT(timer.extension.TIME_ELAPSED_EXT);
      gpuQueries.push(timer);
      activeGpuQueries.delete(timer.gl);
    } catch {
      droppedGpuQueries++;
      activeGpuQueries.delete(timer.gl);
    }
  }

  function renderStats() {
    const pilot = window.ISLA_PILOT_3D;
    const renderer = pilot && pilot.renderer;
    if (!renderer) return null;
    const info = renderer.info;
    const renderObserved = frameCounters.three > lastCounts.three;
    if (diagnosticMode !== 'detail') {
      return {
        drawCalls: renderObserved ? info.render.calls : null,
        triangles: renderObserved ? info.render.triangles : null,
        lines: renderObserved ? info.render.lines : null,
        points: renderObserved ? info.render.points : null,
        geometries: renderObserved ? info.memory.geometries : null,
        textures: renderObserved ? info.memory.textures : null,
        pixelRatio: renderer.getPixelRatio(),
        detailTraversal: false
      };
    }
    const rankingTime = now();
    let meshCount = 0;
    let visibleMeshCount = 0;
    let instancedMeshCount = 0;
    let instanceCount = 0;
    const materialSet = new Set();
    const visibility = new WeakMap();
    if (pilot.scene && typeof pilot.scene.traverse === 'function') {
      pilot.scene.traverse(object => {
        const parentVisible = object.parent ? visibility.get(object.parent) !== false : true;
        const effectivelyVisible = parentVisible && object.visible;
        visibility.set(object, effectivelyVisible);
        if (!object.isMesh && !object.isLine && !object.isPoints) return;
        meshCount++;
        if (effectivelyVisible) visibleMeshCount++;
        if (object.isInstancedMesh) {
          instancedMeshCount++;
          instanceCount += object.count;
        }
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        for (const material of materials) if (material) materialSet.add(material);
      });
    }
    const costRanking = [];
    const roots = pilot && typeof pilot.getPerformanceRoots === 'function'
      ? pilot.getPerformanceRoots() : [];
    for (const entry of roots) {
      const root = entry.root;
      if (!root) continue;
      const record = {
        id: entry.id || root.uuid,
        label: entry.label || entry.id || root.name || root.uuid,
        category: entry.category || 'other',
        meshes: 0, visibleMeshes: 0, estimatedDrawCalls: 0, triangles: 0,
        materials: new Set(), textures: new Set(), geometries: new Set(),
        geometryBytes: 0, textureBytes: 0
      };
      for (const costRoot of [root, ...(entry.extraRoots || [])]) {
        const costVisibility = new WeakMap();
        costRoot.traverse(object => {
          const parentVisible = object.parent
            ? costVisibility.get(object.parent) !== false : true;
          const effectivelyVisible = parentVisible && object.visible;
          costVisibility.set(object, effectivelyVisible);
          if (!object.isMesh && !object.isLine && !object.isPoints) return;
          record.meshes++;
          if (effectivelyVisible) {
            record.visibleMeshes++;
            const groups = object.geometry && object.geometry.groups;
            const materialCount = Array.isArray(object.material)
              ? object.material.length : object.material ? 1 : 0;
            record.estimatedDrawCalls += groups && groups.length
              ? groups.filter(group => !Array.isArray(object.material)
                || object.material[group.materialIndex]).length
              : Math.max(1, materialCount);
          }
          const geometry = object.geometry;
          if (geometry && !record.geometries.has(geometry)) {
            record.geometries.add(geometry);
            for (const attribute of Object.values(geometry.attributes || {})) {
              const array = attribute && (attribute.array || attribute.data?.array);
              if (array) record.geometryBytes += array.byteLength;
            }
            if (geometry.index && geometry.index.array)
              record.geometryBytes += geometry.index.array.byteLength;
          }
          if (effectivelyVisible && geometry && object.isMesh) {
            const count = geometry.groups && geometry.groups.length
              ? geometry.groups.reduce((sum, group) => sum + group.count, 0)
              : geometry.index ? geometry.index.count
                : geometry.getAttribute('position')?.count || 0;
            record.triangles += Math.floor(count / 3)
              * (object.isInstancedMesh ? Math.max(1, object.count) : 1);
          }
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          for (const material of materials) {
            if (!material) continue;
            record.materials.add(material);
            for (const textureName of ['map', 'alphaMap', 'aoMap', 'emissiveMap',
              'lightMap', 'metalnessMap', 'normalMap', 'roughnessMap']) {
              const texture = material[textureName];
              if (!texture || record.textures.has(texture)) continue;
              record.textures.add(texture);
              const image = texture.image || texture.source?.data;
              const width = Number(image && (image.width || image.videoWidth));
              const height = Number(image && (image.height || image.videoHeight));
              if (width > 0 && height > 0) record.textureBytes += width * height * 4;
            }
          }
        });
      }
      const metrics = entry.metrics || root.userData && root.userData.performance || {};
      costRanking.push({
        id: record.id, label: record.label, category: record.category,
        meshes: record.meshes, visibleMeshes: record.visibleMeshes,
        estimatedDrawCalls: record.estimatedDrawCalls, triangles: record.triangles,
        materials: record.materials.size, textures: record.textures.size,
        geometryBytes: record.geometryBytes, textureBytes: record.textureBytes,
        buildMs: Number(metrics.buildMs) || 0,
        updateMs: Number(metrics.updateMs) || 0,
        averageUpdateMs: Number(metrics.updates) > 0
          ? Number(metrics.updateMs) / Number(metrics.updates) : 0,
        rebuilds: Number(metrics.rebuilds) || 0,
        rebuildsPerMinute: Array.isArray(metrics.rebuildTimes)
          ? metrics.rebuildTimes.filter(timestamp => rankingTime - timestamp < 60000).length : 0,
        updates: Number(metrics.updates) || 0,
        compiledMeshes: Number(metrics.compiledMeshes) || 0,
        compiledBatches: Number(metrics.compiledBatches) || 0
      });
    }
    costRanking.sort((a, b) => b.estimatedDrawCalls - a.estimatedDrawCalls
      || b.triangles - a.triangles || b.geometryBytes - a.geometryBytes);
    return {
      drawCalls: renderObserved ? info.render.calls : null,
      triangles: renderObserved ? info.render.triangles : null,
      lines: renderObserved ? info.render.lines : null,
      points: renderObserved ? info.render.points : null,
      meshes: meshCount, visibleMeshes: visibleMeshCount,
      instancedMeshes: instancedMeshCount, instances: instanceCount,
      materials: materialSet.size,
      geometries: renderObserved ? info.memory.geometries : null,
      textures: renderObserved ? info.memory.textures : null,
      pixelRatio: renderer.getPixelRatio(),
      estimatedDrawCalls: costRanking.reduce((sum, item) => sum + item.estimatedDrawCalls, 0),
      costRanking: costRanking.slice(0, 30),
      modelCompiler: pilot.modelCompiler && pilot.modelCompiler.getStats
        ? pilot.modelCompiler.getStats() : null
    };
  }

  function getSnapshot() {
    const snapshotStarted = now();
    const currentTime = now();
    const frames = frameSamples.slice(-60);
    const frameMean = frames.length
      ? frames.reduce((sum, value) => sum + value, 0) / frames.length : 0;
    const recentFrames = frameSamples.slice(-10);
    const recentFrameMean = recentFrames.length
      ? recentFrames.reduce((sum, value) => sum + value, 0) / recentFrames.length : 0;
    const elapsedCaptureMs = captureStarted ? Math.max(0, currentTime - captureStarted) : 0;
    const recentGpu = Array.from(measurements.entries())
      .filter(([name]) => name.startsWith('gpu.'))
      .map(([name, value]) => ({
        name, count: value.count,
        avgMs: value.count ? value.totalMs / value.count : 0,
        p95Ms: percentile(value.recent, .95)
      }));
    const navigation=diagnosticMode==='detail'&&window.NPC_SPATIAL_MOBILITY
      &&typeof window.NPC_SPATIAL_MOBILITY.getDiagnostics==='function'
      ?window.NPC_SPATIAL_MOBILITY.getDiagnostics(recording?lastNavigationRequestId:0):null;
    const snapshot = {
      timestamp: new Date().toISOString(),
      elapsedMs: elapsedCaptureMs,
      recording, scenario,
      fps: {
        raf: recentFrameMean ? 1000 / recentFrameMean : 0,
        rafAverageCapture: elapsedCaptureMs ? captureRafFrames * 1000 / elapsedCaptureMs : 0,
        renderClassic: frameRates.classic,
        renderThree: frameRates.three,
        renderClassicAverageCapture: elapsedCaptureMs ? captureRenderFrames.classic * 1000 / elapsedCaptureMs : 0,
        renderThreeAverageCapture: elapsedCaptureMs ? captureRenderFrames.three * 1000 / elapsedCaptureMs : 0
      },
      textureUpdatesPerSecond,
      textureUpdateCount,
      frameTimeMs: {
        average: frameMean,
        p95: percentile(frames, .95),
        p99: percentile(frames, .99),
        windowFrames: frames.length,
        windowMs: frames.reduce((sum, value) => sum + value, 0),
        captureAverage: captureRafFrames ? elapsedCaptureMs / captureRafFrames : 0
      },
      cpuBySystem: Array.from(measurements.entries()).map(([name, metric]) => ({
        name, count: metric.count, totalMs: metric.totalMs,
        avgMs: metric.count ? metric.totalMs / metric.count : 0,
        p95Ms: percentile(metric.recent, .95), maxMs: metric.maxMs
      })),
      gpuTimers: {
        supported: totalGpuQueries > 0,
        completed: recentGpu, pending: gpuQueries.length,
        dropped: droppedGpuQueries
      },
      three: renderStats(),
      navigation,
      webglContexts: Array.from(webglContexts).filter(context => !lostContexts.has(context)).length,
      canvasContexts: { webgl: webglContexts.size, canvas2d: twoDContexts.size },
      animationLoops: {
        active: Array.from(activeLoops),
        activeCount: activeLoops.size,
        pendingAnimationFrameCallbacks: pendingFrames.size,
        callbacksLastSecond: rafCallbacks,
        intervals: Array.from(intervals.values()).map(item => ({
          delayMs: item.delayMs, calls: item.calls
        }))
      },
      longTasks: { count: longTasks, totalMs: longTaskMs },
      garbageCollection: {
        supported: gcEntriesSupported, pauses: gcPauses, totalPauseMs: gcPauseMs
      },
      entities: latestCounts,
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      viewport: {
        width: innerWidth, height: innerHeight, devicePixelRatio,
        screenWidth: screen.width, screenHeight: screen.height
      },
      memory: performance.memory ? {
        usedJSHeapSize: performance.memory.usedJSHeapSize,
        totalJSHeapSize: performance.memory.totalJSHeapSize,
        jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
      } : null,
      gpuInfo: (() => {
        const renderer = window.ISLA_PILOT_3D && window.ISLA_PILOT_3D.renderer;
        if (!renderer) return null;
        const gl = renderer.getContext();
        const extension = gl.getExtension('WEBGL_debug_renderer_info');
        return extension ? {
          vendor: gl.getParameter(extension.UNMASKED_VENDOR_WEBGL),
          renderer: gl.getParameter(extension.UNMASKED_RENDERER_WEBGL)
        } : null;
      })()
    };
    addMeasurement('monitor.snapshot', Math.max(0, now() - snapshotStarted));
    return snapshot;
  }

  function captureSample() {
    const current = now();
    const elapsed = current - lastSampleTime;
    frameRates = {
      classic: elapsed ? (frameCounters.classic - lastCounts.classic) * 1000 / elapsed : 0,
      three: elapsed ? (frameCounters.three - lastCounts.three) * 1000 / elapsed : 0
    };
    textureUpdatesPerSecond = elapsed
      ? (textureUpdateCount - lastTextureUpdateCount) * 1000 / elapsed : 0;
    pollGpuQueries();
    if (!recording && !(panel && panel.style.display !== 'none')) {
      lastSampleTime = current;
      lastCounts = { ...frameCounters };
      lastTextureUpdateCount = textureUpdateCount;
      rafCallbacks = 0;
      return;
    }
    const sample = getSnapshot();
    sample.sampleIntervalMs = elapsed;
    if (recording) {
      const history = window.ISLA_PERFORMANCE.samples;
      history.push(sample);
      if (history.length > 1800) history.shift();
      if(sample.navigation&&Number.isFinite(sample.navigation.lastRequestId)){
        lastNavigationRequestId=sample.navigation.lastRequestId;
      }
    }
    frameSamples.length = 0;
    lastSampleTime = current;
    lastCounts = { ...frameCounters };
    lastTextureUpdateCount = textureUpdateCount;
    rafCallbacks = 0;
    if (panel && panel.style.display !== 'none') updatePanel(sample);
  }

  function recordFrame(engine) {
    if (engine === 'classic') {
      frameCounters.classic++;
      if (recording) captureRenderFrames.classic++;
    } else if (engine === 'three') {
      frameCounters.three++;
      if (recording) captureRenderFrames.three++;
    }
  }

  function setLab(system, enabled) {
    if (!Object.prototype.hasOwnProperty.call(lab, system)) {
      throw new RangeError(`Sistema de laboratorio desconocido: ${system}`);
    }
    if (!supportedLab.has(system)) {
      throw new Error(`El interruptor "${system}" aún no tiene aislamiento seguro implementado.`);
    }
    lab[system] = !!enabled;
    return lab[system];
  }

  function startCapture(nextScenario) {
    scenario = scenarios.includes(nextScenario) ? nextScenario : scenario;
    captureStarted = now();
    recording = true;
    window.ISLA_PERFORMANCE.samples.length = 0;
    frameSamples.length = 0;
    captureRafFrames = 0;
    captureRenderFrames = { classic: 0, three: 0 };
    measurements.clear();
    longTasks = 0;
    longTaskMs = 0;
    gcPauses = 0;
    gcPauseMs = 0;
    longTaskObserver && longTaskObserver.takeRecords();
    gcObserver && gcObserver.takeRecords();
    lastCounts = { ...frameCounters };
    lastTextureUpdateCount = textureUpdateCount;
    lastSampleTime = captureStarted;
    const mobility=window.NPC_SPATIAL_MOBILITY;
    lastNavigationRequestId=mobility&&typeof mobility.beginCapture==='function'
      ?mobility.beginCapture():0;
  }

  function stopCapture() {
    recording = false;
    const mobility=window.NPC_SPATIAL_MOBILITY;
    if(mobility&&typeof mobility.endCapture==='function')mobility.endCapture();
  }

  function exportCapture() {
    const data = {
      format: 'isla-cero-performance-v1',
      exportedAt: new Date().toISOString(),
      scenario, recording, samples: window.ISLA_PERFORMANCE.samples.slice(),
      finalSnapshot: getSnapshot()
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json'
    }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `isla-cero-perf-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return data;
  }

  window.requestAnimationFrame = callback => {
    let id;
    id = nativeRequestAnimationFrame(timestamp => {
      pendingFrames.delete(id);
      rafCallbacks++;
      callback.call(window, timestamp);
    });
    pendingFrames.set(id, callback);
    return id;
  };
  window.cancelAnimationFrame = id => {
    pendingFrames.delete(id);
    return nativeCancelAnimationFrame(id);
  };
  window.setInterval = (callback, delay, ...args) => {
    const item = { delayMs: Number(delay) || 0, calls: 0 };
    const id = nativeSetInterval(() => {
      item.calls++;
      if (typeof callback === 'function') callback(...args);
      else window.eval(callback);
    }, delay, ...args);
    intervals.set(id, item);
    return id;
  };
  window.clearInterval = id => {
    intervals.delete(id);
    return nativeClearInterval(id);
  };

  const originalGetContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function(type, ...args) {
    const context = originalGetContext.call(this, type, ...args);
    if (context && /^webgl2?$|^experimental-webgl$/i.test(type)) {
      webglContexts.add(context);
      this.addEventListener('webglcontextlost', () => lostContexts.add(context), { once: true });
    } else if (context && type === '2d') {
      twoDContexts.add(context);
    }
    return context;
  };

  if (typeof PerformanceObserver === 'function') {
    const supportedTypes = PerformanceObserver.supportedEntryTypes || [];
    if (supportedTypes.includes('longtask')) {
      try {
        longTaskObserver = new PerformanceObserver(entries => {
          for (const entry of entries.getEntries()) {
            longTasks++;
            longTaskMs += entry.duration;
          }
        });
        longTaskObserver.observe({ entryTypes: ['longtask'] });
      } catch {
        // Long-task entries are optional browser diagnostics.
      }
    }
    if (supportedTypes.includes('gc')) {
      try {
        gcObserver = new PerformanceObserver(entries => {
          for (const entry of entries.getEntries()) {
            gcPauses++;
            gcPauseMs += entry.duration;
          }
        });
        gcObserver.observe({ entryTypes: ['gc'] });
        gcEntriesSupported = true;
      } catch {
        gcEntriesSupported = false;
      }
    }
  }

  window.ISLA_PERFORMANCE = {
    samples: [],
    diagnosticMode,
    scenarios,
    lab,
    getSnapshot,
    measure,
    record: addMeasurement,
    recordFrame,
    beginGpuTimer,
    endGpuTimer,
    setCounts(counts) { latestCounts = { ...counts }; },
    setLoop(name, enabled) {
      if (enabled) activeLoops.add(name);
      else activeLoops.delete(name);
    },
    recordTextureUpdate() { textureUpdateCount++; },
    isEnabled(system) { return lab[system] !== false; },
    setLab,
    startCapture,
    stopCapture,
    exportCapture,
    togglePanel,
    isPanelVisible() { return !!(panel && panel.style.display !== 'none'); },
    get recording() { return recording; },
    get scenario() { return scenario; }
  };

  function format(value) {
    return Number.isFinite(value) ? value.toFixed(1) : '—';
  }

  function updatePanel(snapshot) {
    if (!panelBody) return;
    const three = snapshot.three || {};
    const systems = snapshot.cpuBySystem.map(item =>
      `${item.name}: ${format(item.avgMs)} ms avg / ${format(item.p95Ms)} ms p95 (${item.count})`
    ).join('\n') || 'Sin mediciones CPU instrumentadas todavía.';
    panelBody.textContent =
      `RAF: ${format(snapshot.fps.raf)} FPS · 3D: ${snapshot.fps.renderThree} frames/s\n` +
      `Frame: ${format(snapshot.frameTimeMs.average)} avg / ${format(snapshot.frameTimeMs.p95)} p95 / ${format(snapshot.frameTimeMs.p99)} p99 ms\n` +
      `Three: ${three.drawCalls ?? '—'} calls medidos · ${three.estimatedDrawCalls ?? '—'} estimados · ${three.triangles ?? '—'} tris · ${three.meshes ?? '—'} meshes (${three.visibleMeshes ?? '—'} visible)\n` +
      `Recursos: ${three.geometries ?? '—'} geoms · ${three.materials ?? '—'} mats · ${three.textures ?? '—'} textures · ${snapshot.webglContexts} WebGL\n` +
      `Ranking (estimado, top 10; JSON exporta 30):\n${(three.costRanking || []).slice(0, 10).map((item, index) =>
        `${index + 1}. ${item.category}/${item.label}: ${item.estimatedDrawCalls} draws · ${item.triangles} tris · ${item.meshes} mallas · ${item.materials} mats · ${item.geometryBytes} B geom · ${item.textureBytes} B tex est. · ${item.buildMs.toFixed(2)} ms build · ${item.averageUpdateMs.toFixed(3)} ms/update · ${item.rebuildsPerMinute}/min · ${item.compiledMeshes}→${item.compiledBatches} batches`
      ).join('\n') || 'No disponible'}\n` +
      `Compilador: ${three.modelCompiler
        ? `${three.modelCompiler.sourceMeshesCompiled} source · ${three.modelCompiler.batchesCompiled} batches · ${three.modelCompiler.cacheHits} hits · ${three.modelCompiler.cachedBytes} B cache`
        : 'No disponible'}\n` +
      `Bucles: ${snapshot.animationLoops.active.join(', ') || 'ninguno'} · ${snapshot.animationLoops.pendingAnimationFrameCallbacks} rAF pendientes · ${snapshot.animationLoops.intervals.length} intervalos\n` +
      `Actualizaciones de texturas: ${format(snapshot.textureUpdatesPerSecond)}/s (solicitadas)\n` +
      `GC: ${snapshot.garbageCollection.supported ? `${snapshot.garbageCollection.pauses} pausas / ${format(snapshot.garbageCollection.totalPauseMs)} ms` : 'API no disponible'} · Long tasks: ${snapshot.longTasks.count} (${format(snapshot.longTasks.totalMs)} ms)\n` +
      `CPU por sistema:\n${systems}\n` +
      `Entidades: ${JSON.stringify(snapshot.entities)}\n` +
      `GPU: ${snapshot.gpuInfo ? `${snapshot.gpuInfo.vendor} / ${snapshot.gpuInfo.renderer}` : 'sin identificador expuesto'}`;
    if (recordingButton) recordingButton.textContent = recording
      ? 'Detener captura' : 'Iniciar captura del escenario';
  }

  function createPanel() {
    panel = document.createElement('section');
    panel.setAttribute('aria-label', 'Laboratorio de rendimiento de Isla Cero');
    Object.assign(panel.style, {
      position: 'fixed', left: '12px', bottom: '12px', zIndex: '2147483000',
      width: 'min(540px, calc(100vw - 24px))', maxHeight: '75vh', overflow: 'auto',
      padding: '12px', borderRadius: '12px', background: 'rgba(7,13,24,.96)',
      border: '1px solid #38bdf8', color: '#f8fafc', font: '12px/1.45 ui-monospace, monospace',
      boxShadow: '0 8px 32px #0009', display: 'none'
    });
    const heading = document.createElement('strong');
    heading.textContent = 'ISLA CERO · OPERATION PERFORMANCE';
    const close = document.createElement('button');
    close.textContent = 'Cerrar · Alt+Shift+P';
    close.style.cssText = 'float:right;background:#1e293b;color:#fff;border:1px solid #64748b;border-radius:6px;padding:4px 8px';
    close.addEventListener('click', () => { panel.style.display = 'none'; });
    scenarioSelect = document.createElement('select');
    scenarioSelect.setAttribute('aria-label', 'Escenario reproducible');
    for (const label of scenarios) {
      const option = document.createElement('option');
      option.value = label;
      option.textContent = label;
      scenarioSelect.appendChild(option);
    }
    recordingButton = document.createElement('button');
    recordingButton.addEventListener('click', () => {
      if (recording) stopCapture();
      else startCapture(scenarioSelect.value);
      updatePanel(getSnapshot());
    });
    const exportButton = document.createElement('button');
    exportButton.textContent = 'Exportar JSON';
    exportButton.addEventListener('click', exportCapture);
    const controls = document.createElement('div');
    controls.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin:8px 0';
    for (const button of [scenarioSelect, recordingButton, exportButton]) {
      button.style.cssText = 'background:#1e293b;color:#fff;border:1px solid #64748b;border-radius:6px;padding:5px';
      controls.appendChild(button);
    }
    panelBody = document.createElement('pre');
    panelBody.style.cssText = 'white-space:pre-wrap;margin:8px 0 0';
    const labTitle = document.createElement('strong');
    labTitle.textContent = 'Aislamiento temporal';
    const labControls = document.createElement('div');
    labControls.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:6px';
    for (const [key, enabled] of Object.entries(lab)) {
      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = enabled;
      checkbox.disabled = !supportedLab.has(key);
      checkbox.title = checkbox.disabled ? 'Aislamiento aún no conectado' : 'Solo diagnóstico';
      checkbox.addEventListener('change', () => {
        try { setLab(key, checkbox.checked); }
        catch (error) { checkbox.checked = lab[key]; checkbox.title = error.message; }
      });
      label.append(checkbox, document.createTextNode(` ${key}`));
      labControls.appendChild(label);
    }
    const notice = document.createElement('small');
    notice.textContent = 'Top 30 exportable: draws por entidad y memoria son estimaciones; draw calls globales son las medidas por Three.js. Los interruptores deshabilitados aún no aíslan ese sistema.';
    notice.style.cssText = 'display:block;margin-top:8px;color:#cbd5e1';
    panel.append(heading, close, controls, panelBody, labTitle, labControls, notice);
    document.body.appendChild(panel);
    updatePanel(getSnapshot());
  }

  function togglePanel() {
    if (!panel) createPanel();
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    if (panel.style.display !== 'none') updatePanel(getSnapshot());
  }

  document.addEventListener('keydown', event => {
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'p') {
      event.preventDefault();
      togglePanel();
    }
  }, true);

  nativeRequestAnimationFrame(function observeFrame(timestamp) {
    if (lastFrameTime) {
      const delta = timestamp - lastFrameTime;
      if (delta > 0 && delta < 1000) {
        frameSamples.push(delta);
        if (frameSamples.length > 600) frameSamples.shift();
        if (recording) captureRafFrames++;
      }
    }
    lastFrameTime = timestamp;
    nativeRequestAnimationFrame(observeFrame);
  });
  nativeSetInterval(captureSample, 1000);
  if (showOnStart) {
    const initializePanel = () => { if (!panel) createPanel(); panel.style.display = 'block'; };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializePanel, { once: true });
    else initializePanel();
  }
})();
