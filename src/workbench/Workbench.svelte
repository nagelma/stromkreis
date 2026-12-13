<script lang="ts">
  import { onMount } from 'svelte'
  import { CURRENT_VISIBLE, MATERIALS } from '../sim/constants'
  import { simulate } from '../sim/simulate'
  import type { Circuit, MaterialId, Part, TerminalRef } from '../sim/types'
  import { MAX_BENDS, addBend, addPart, addWire, moveBend, movePart, removeBend, removePart, removeWire, rotatePart, toggleLamp, toggleSwitch } from './editor'
  import { BOARD, TERMINAL_HIT_RADIUS, bendInsertIndex, freeSpot, hitPart, hitTerminal, terminalPosition, wirePath, type Point } from './geometry'
  import { createGestures, TAP_SLOP_CSS, type GestureAction, type PaletteItem, type Target } from './gestures'
  import { dropWireStep, sameRef, tapTerminalStep, type WireStep } from './wiring'
  import CurrentDots from './CurrentDots.svelte'
  import Palette from './Palette.svelte'
  import Schematic from '../schematic/Schematic.svelte'
  import ShortWarning from './ShortWarning.svelte'
  import WirePath from './WirePath.svelte'
  import Battery from './parts/Battery.svelte'
  import Lamp from './parts/Lamp.svelte'
  import Switch from './parts/Switch.svelte'
  import TestObject from './parts/TestObject.svelte'

  let { circuit, onchange, palette = 'all', readonlyLayout = false }: {
    circuit: Circuit
    onchange: (c: Circuit) => void
    palette?: PaletteItem[] | 'all'
    readonlyLayout?: boolean
  } = $props()

  /** Ansicht: Bild der Werkbank oder Schaltplan (nur Oberfläche, wird nicht gespeichert) */
  let mode = $state<'bild' | 'schaltplan'>('bild')

  const ALL_ITEMS: PaletteItem[] = [
    { kind: 'battery' }, { kind: 'lamp' }, { kind: 'switch' },
    ...(Object.keys(MATERIALS) as MaterialId[]).map(material => ({ kind: 'object' as const, material })),
  ]
  const paletteItems = $derived(readonlyLayout || mode === 'schaltplan' ? [] : palette === 'all' ? ALL_ITEMS : palette)
  const WIRE_COLORS = ['#d62839', '#2b6cb0', '#2f9e44', '#f08c00', '#7b3fa0']
  const MARGIN = 70
  const TERMINALS = [0, 1] as const

  let svg = $state<SVGSVGElement>()
  let root = $state<HTMLDivElement>()
  let paletteEl = $state<HTMLDivElement>()
  let scale = $state(1)
  let reduced = $state(false)
  let boxOpen = $state(false)

  /** gewählter erster Anschluss für ein neues Kabel */
  let selected = $state<TerminalRef | null>(null)
  /** Teil, das gerade gezogen wird (Position nur lokal, gespeichert wird erst beim Loslassen) */
  let drag = $state<{ id: string; x: number; y: number; dx: number; dy: number } | null>(null)
  /** Kabel, das gerade von einem Anschluss aus gezogen wird */
  let wireDrag = $state<{ from: TerminalRef; x: number; y: number } | null>(null)
  /** Knickpunkt, der gerade gezogen wird (isNew: wird beim Loslassen neu eingefügt) */
  let bendDrag = $state<{ wireId: string; index: number; isNew: boolean; x: number; y: number } | null>(null)
  /** schwebendes Menü nach langem Druck */
  let menu = $state<{ kind: 'part' | 'wire'; id: string; at: Point } | null>(null)
  let downPt: Point = { x: 0, y: 0 }

  // Mindestens 44 CSS-px Trefferfläche, auch wenn die Werkbank klein dargestellt wird.
  const hitR = $derived(Math.max(TERMINAL_HIT_RADIUS, 24 / scale))
  const bendR = $derived(Math.max(28, 22 / scale))

  const view = $derived.by((): Circuit => {
    const d = drag
    const b = bendDrag
    let c = circuit
    if (d) c = { ...c, parts: c.parts.map(p => (p.id === d.id ? { ...p, x: d.x, y: d.y } : p)) }
    if (b) {
      c = {
        ...c,
        wires: c.wires.map(w => {
          if (w.id !== b.wireId) return w
          const pts = [...(w.points ?? [])]
          if (b.isNew) pts.splice(b.index, 0, { x: b.x, y: b.y })
          else pts[b.index] = { x: b.x, y: b.y }
          return { ...w, points: pts }
        }),
      }
    }
    return c
  })
  const sim = $derived(simulate(circuit))
  const partById = $derived(new Map(view.parts.map(p => [p.id, p])))

  const wires = $derived(view.wires.flatMap(w => {
    const a = partById.get(w.a.partId)
    const b = partById.get(w.b.partId)
    if (!a || !b) return []
    const n = Number(/\d+/.exec(w.id)?.[0] ?? 0)
    return [{
      id: w.id,
      d: wirePath(terminalPosition(a, w.a.terminal), terminalPosition(b, w.b.terminal), w.points),
      points: w.points ?? [],
      color: WIRE_COLORS[n % WIRE_COLORS.length],
      current: sim.wireCurrent[w.id] ?? 0,
    }]
  }))

  const wireSnap = $derived.by(() => {
    if (!wireDrag) return null
    const hit = hitTerminal(view, wireDrag, hitR)
    return hit && !sameRef(hit, wireDrag.from) ? hit : null
  })
  const rubberBand = $derived.by(() => {
    if (!wireDrag) return null
    const from = partById.get(wireDrag.from.partId)
    if (!from) return null
    const snapPart = wireSnap ? partById.get(wireSnap.partId) : undefined
    const end = snapPart && wireSnap ? terminalPosition(snapPart, wireSnap.terminal) : { x: wireDrag.x, y: wireDrag.y }
    return wirePath(terminalPosition(from, wireDrag.from.terminal), end)
  })

  const menuPos = $derived.by(() => {
    if (!menu) return null
    const p = menu.kind === 'part' ? partById.get(menu.id) : undefined
    const at = p ? { x: p.x, y: p.y - 125 } : { x: menu.at.x, y: menu.at.y - 100 }
    const y = at.y < 60 ? at.y + (p ? 250 : 200) : at.y
    return { left: (Math.min(Math.max(at.x, 80), BOARD.width - 80) / BOARD.width) * 100, top: (y / BOARD.height) * 100 }
  })

  const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi)
  const clampToBoard = (pt: Point): Point => ({
    x: clamp(pt.x, MARGIN, BOARD.width - MARGIN), y: clamp(pt.y, MARGIN, BOARD.height - MARGIN),
  })

  function applyWireStep(step: WireStep) {
    selected = step.selected
    if (step.connect) onchange(addWire(circuit, step.connect[0], step.connect[1]).circuit)
  }

  function onAction(a: GestureAction): string | void {
    switch (a.type) {
      case 'tapTerminal':
        applyWireStep(tapTerminalStep(selected, a.ref))
        return
      case 'tapEmpty':
        selected = null
        return
      case 'tapPart': {
        const p = circuit.parts.find(x => x.id === a.id)
        if (p?.kind === 'switch') onchange(toggleSwitch(circuit, a.id))
        else if (p?.kind === 'lamp') onchange(toggleLamp(circuit, a.id))
        return
      }
      case 'dragPart': {
        if (readonlyLayout) return
        if (!drag || drag.id !== a.id) {
          const p = circuit.parts.find(x => x.id === a.id)
          if (!p) return
          drag = { id: a.id, x: p.x, y: p.y, dx: p.x - downPt.x, dy: p.y - downPt.y }
        }
        drag = { ...drag, x: a.x + drag.dx, y: a.y + drag.dy }
        return
      }
      case 'dropPart': {
        const d = drag
        drag = null
        if (readonlyLayout || !d || d.id !== a.id) return
        // Auch über der Leiste wird nichts gelöscht (nur über den Papierkorb nach langem Druck): Das Teil bleibt am Rand liegen.
        const pt = clampToBoard({ x: a.x + d.dx, y: a.y + d.dy })
        onchange(movePart(circuit, a.id, pt.x, pt.y))
        return
      }
      case 'spawnFromPalette': {
        if (readonlyLayout) return
        const start = clampToBoard(a)
        const r = addPart(circuit, a.item.kind, start.x, start.y, { material: a.item.material })
        onchange(r.circuit)
        boxOpen = false
        drag = { id: r.id, x: a.x, y: a.y, dx: 0, dy: 0 }
        return r.id
      }
      case 'tapPalette': {
        if (readonlyLayout) return
        const pt = clampToBoard(freeSpot(circuit))
        onchange(addPart(circuit, a.item.kind, pt.x, pt.y, { material: a.item.material }).circuit)
        boxOpen = false
        return
      }
      case 'longPress':
        if (a.target.kind === 'part' && readonlyLayout) return
        selected = null
        menu = { ...a.target, at: { ...downPt } }
        return
      case 'dragWire':
        // Auswahl bleibt bis zum Loslassen: Endet das Ziehen auf dem Start-Anschluss, war es ein Tippen.
        wireDrag = { from: a.from, x: a.x, y: a.y }
        return
      case 'dragBend': {
        const pt = clampToBoard(a)
        if (!bendDrag || bendDrag.wireId !== a.wireId) {
          const w = circuit.wires.find(x => x.id === a.wireId)
          const pa = w && partById.get(w.a.partId)
          const pb = w && partById.get(w.b.partId)
          if (!w || !pa || !pb) return
          const pts = w.points ?? []
          if (a.index === null) {
            if (pts.length >= MAX_BENDS) return
            const index = bendInsertIndex(terminalPosition(pa, w.a.terminal), pts, terminalPosition(pb, w.b.terminal), downPt)
            bendDrag = { wireId: a.wireId, index, isNew: true, ...pt }
          } else {
            if (!(a.index in pts)) return
            bendDrag = { wireId: a.wireId, index: a.index, isNew: false, ...pt }
          }
        }
        selected = null
        bendDrag = { ...bendDrag, ...pt }
        return
      }
      case 'dropBend': {
        const b = bendDrag
        bendDrag = null
        if (!b || b.wireId !== a.wireId) return
        const c = clampToBoard(a)
        const pt = { x: Math.round(c.x), y: Math.round(c.y) }
        onchange(b.isNew ? addBend(circuit, b.wireId, b.index, pt) : moveBend(circuit, b.wireId, b.index, pt))
        return
      }
      case 'tapBend':
        onchange(removeBend(circuit, a.wireId, a.index))
        return
      case 'dropWire': {
        const snap = hitTerminal(view, a, hitR)
        wireDrag = null
        applyWireStep(dropWireStep(selected, a.from, snap))
        return
      }
    }
  }

  const gestures = createGestures(onAction, undefined, () => TAP_SLOP_CSS / scale)

  function toBoard(e: PointerEvent): Point {
    const m = svg?.getScreenCTM()
    if (!m) return { x: 0, y: 0 }
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    return { x: p.x, y: p.y }
  }

  function overPalette(e: PointerEvent): boolean {
    const r = paletteEl?.getBoundingClientRect()
    return !!r && r.width > 0 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
  }

  function capture(e: PointerEvent) {
    try { root?.setPointerCapture(e.pointerId) } catch { /* Zeiger schon weg */ }
  }

  // Ein zweiter Finger darf nichts am Zustand des ersten ändern (Menü, Kiste, downPt, Zeiger-Capture).
  function onBoardDown(e: PointerEvent) {
    if (e.button !== 0 || !gestures.accepts(e.pointerId)) return
    if (menu) { menu = null; return } // Tippen anderswo schließt nur das Menü
    boxOpen = false
    const pt = toBoard(e)
    let target: Target = { kind: 'empty' }
    // Reihenfolge: Anschluss, Knickpunkt, Teil (Kabel liegen darunter), Kabel, breite Kabel-Trefferfläche
    const el = e.target instanceof Element ? e.target : null
    const term = hitTerminal(view, pt, hitR)
    const bendWire = el?.getAttribute('data-bend-wire')
    const bendIndex = Number(el?.getAttribute('data-bend-index'))
    const coreId = el?.getAttribute('data-wire-core')
    const partId = hitPart(view, pt)
    const wideId = el?.getAttribute('data-wire')
    if (term) target = { kind: 'terminal', ref: term }
    else if (bendWire && Number.isInteger(bendIndex)) target = { kind: 'bend', wireId: bendWire, index: bendIndex }
    else if (partId) target = { kind: 'part', id: partId }
    else if (coreId) target = { kind: 'wire', id: coreId }
    else if (wideId) target = { kind: 'wire', id: wideId }
    downPt = pt
    capture(e)
    gestures.down(e.pointerId, pt, target)
  }

  function onPick(e: PointerEvent, item: PaletteItem) {
    e.preventDefault()
    if (e.button !== 0 || !gestures.accepts(e.pointerId)) return
    menu = null
    const pt = toBoard(e)
    downPt = pt
    capture(e)
    gestures.down(e.pointerId, pt, { kind: 'palette', item })
  }

  const onMove = (e: PointerEvent) => gestures.move(e.pointerId, toBoard(e), overPalette(e))
  const onUp = (e: PointerEvent) => gestures.up(e.pointerId, toBoard(e), overPalette(e))
  function onCancel(e: PointerEvent) {
    if (!gestures.owns(e.pointerId)) return // fremder Finger oder Geste schon beendet
    gestures.cancel(e.pointerId)
    drag = null
    wireDrag = null
    bendDrag = null
  }

  function deleteTarget() {
    if (!menu) return
    onchange(menu.kind === 'part' ? removePart(circuit, menu.id) : removeWire(circuit, menu.id))
    if (selected?.partId === menu.id) selected = null
    menu = null
  }

  function rotateTarget() {
    if (menu?.kind === 'part') onchange(rotatePart(circuit, menu.id))
  }

  function setMode(m: 'bild' | 'schaltplan') {
    mode = m
    selected = null; menu = null; boxOpen = false; drag = null; wireDrag = null; bendDrag = null
  }

  // Teile/Kabel, die es nicht mehr gibt (z. B. nach „Alles abräumen“), aus der Auswahl nehmen
  $effect(() => {
    if (selected && !circuit.parts.some(p => p.id === selected!.partId)) selected = null
    if (menu && !(menu.kind === 'part' ? circuit.parts : circuit.wires).some(x => x.id === menu!.id)) menu = null
  })

  onMount(() => {
    const mq = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
    reduced = !!mq?.matches
    const onMq = () => { reduced = !!mq?.matches }
    mq?.addEventListener?.('change', onMq)
    return () => { mq?.removeEventListener?.('change', onMq) }
  })

  // Die Bild-Ansicht verschwindet im Schaltplan und kommt wieder: Größe jedes Mal neu messen
  $effect(() => {
    const el = svg
    if (!el) return
    const measure = () => { scale = Math.max(0.1, el.getBoundingClientRect().width / BOARD.width) }
    measure()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    ro?.observe(el)
    return () => ro?.disconnect()
  })

  const isShort = (p: Part) => sim.shortBatteries.includes(p.id)
  // Warnung auf die Seite, die von der kurzgeschlossenen Batterie weiter weg ist
  const shortAtBottom = $derived(view.parts.some(p => sim.shortBatteries.includes(p.id) && p.y < BOARD.height / 2))
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="workbench" bind:this={root}
  onpointermove={onMove} onpointerup={onUp} onpointercancel={onCancel} onlostpointercapture={onCancel}
  oncontextmenu={e => e.preventDefault()}>
  <div class="modes" role="group" aria-label="Ansicht">
    <button type="button" class="mode" aria-pressed={mode === 'bild'} onclick={() => setMode('bild')}>🖼 Bild</button>
    <button type="button" class="mode" aria-pressed={mode === 'schaltplan'} onclick={() => setMode('schaltplan')}>⚡ Schaltplan</button>
  </div>

  {#if mode === 'schaltplan'}
    <p class="hint">So zeichnet man den Stromkreis mit Schaltzeichen. Tippe auf den Schalter, um ihn zu schalten.</p>
    <div class="board-wrap">
      <Schematic {circuit} {sim} ontoggleSwitch={id => onchange(toggleSwitch(circuit, id))} />
      {#if sim.short}
        <div class="short" class:bottom={shortAtBottom}><ShortWarning /></div>
      {/if}
    </div>
  {:else}
  <p class="hint">Tippe einen Anschluss an und dann einen zweiten – schon liegt ein Kabel. Zieh am Kabel, um es um die Teile herumzulegen.</p>

  <div class="board-wrap" class:dragging={!!drag}>
    <svg bind:this={svg} viewBox="0 0 {BOARD.width} {BOARD.height}" class="board" onpointerdown={onBoardDown}
      role="img" aria-label="Werkbank">
      <defs>
        <radialGradient id="lamp-glow">
          <stop offset="0" stop-color="#fff7b0" stop-opacity="1" />
          <stop offset="0.45" stop-color="#ffd43b" stop-opacity="0.6" />
          <stop offset="1" stop-color="#ffd43b" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#deae73" />
          <stop offset="1" stop-color="#cf9a5c" />
        </linearGradient>
      </defs>

      <!-- Werkbank aus Holzbrettern -->
      <rect width={BOARD.width} height={BOARD.height} rx="28" fill="url(#wood)" />
      <g class="grain">
        {#each [0, 1, 2, 3] as i (i)}
          <path d="M 0 {i * 200 + 200} H {BOARD.width}" class="plank" />
          <path d="M 30 {i * 200 + 60} C 250 {i * 200 + 40}, 420 {i * 200 + 90}, 700 {i * 200 + 66} S 1050 {i * 200 + 50}, 1180 {i * 200 + 72}" />
          <path d="M 10 {i * 200 + 130} C 200 {i * 200 + 150}, 520 {i * 200 + 110}, 760 {i * 200 + 140} S 1000 {i * 200 + 160}, 1190 {i * 200 + 128}" />
          <ellipse cx={(i * 337 + 240) % 1100 + 50} cy={i * 200 + 100} rx="26" ry="9" class="knot" />
        {/each}
      </g>
      <rect width={BOARD.width} height={BOARD.height} rx="28" class="frame" />

      <!-- Kabel liegen unter den Teilen und verdecken sie nie; Knickpunkte und Anschlüsse liegen oben -->
      {#each wires as w (w.id)}
        <WirePath id={w.id} d={w.d} color={w.color} marked={menu?.kind === 'wire' && menu.id === w.id} />
      {/each}
      {#each wires as w (w.id)}
        {#if Math.abs(w.current) > CURRENT_VISIBLE}
          <CurrentDots d={w.d} current={w.current} {reduced} />
        {/if}
      {/each}

      {#each view.parts as p (p.id)}
        <g transform="translate({p.x} {p.y}) rotate({p.rotation})" class="part"
          class:lifted={drag?.id === p.id} class:marked={menu?.kind === 'part' && menu.id === p.id}>
          {#if p.kind === 'battery'}<Battery rotation={p.rotation} short={isShort(p)} />
          {:else if p.kind === 'lamp'}<Lamp brightness={sim.lampBrightness[p.id] ?? 0} removed={!!p.removed} />
          {:else if p.kind === 'switch'}<Switch rotation={p.rotation} closed={!!p.closed} />
          {:else if p.material}<TestObject material={p.material} rotation={p.rotation} />{/if}
        </g>
      {/each}

      <!-- Knickpunkte liegen über den Teilen, damit man sie greifen kann -->
      {#each wires as w (w.id)}
        {#each w.points as pt, i (i)}
          <g transform="translate({pt.x} {pt.y})" class="bend" class:active={bendDrag?.wireId === w.id && bendDrag.index === i}>
            <circle r={bendR} class="hit" data-bend-wire={w.id} data-bend-index={i} />
            <circle r="13" class="knob" style:fill={w.color} />
          </g>
        {/each}
      {/each}

      {#if rubberBand}
        <path d={rubberBand} class="rubber" />
      {/if}

      {#each view.parts as p (p.id)}
        {#each TERMINALS as t (t)}
          {@const pos = terminalPosition(p, t)}
          {@const ref = { partId: p.id, terminal: t }}
          <g transform="translate({pos.x} {pos.y})" class="terminal {p.kind === 'battery' ? (t === 0 ? 'plus' : 'minus') : 'clip'}"
            class:snap={sameRef(wireSnap, ref)}>
            <circle r={hitR} class="hit" />
            {#if sameRef(selected, ref) || sameRef(wireDrag?.from ?? null, ref)}
              <circle r="30" class="ring" />
            {/if}
            <circle r="22" class="dot" />
            {#if p.kind === 'battery'}
              <text y="9" class="sign">{t === 0 ? '+' : '−'}</text>
            {:else}
              <circle r="7" class="screw" />
            {/if}
          </g>
        {/each}
      {/each}
    </svg>

    {#if menu && menuPos}
      <div class="menu" style:left="{menuPos.left}%" style:top="{menuPos.top}%">
        <button type="button" class="menu-btn delete" aria-label="Wegwerfen" onclick={deleteTarget}>🗑</button>
        {#if menu.kind === 'part'}
          <button type="button" class="menu-btn" aria-label="Drehen" onclick={rotateTarget}>🔄</button>
        {/if}
      </div>
    {/if}

    {#if sim.short}
      <div class="short" class:bottom={shortAtBottom}><ShortWarning /></div>
    {/if}
  </div>

  {#if paletteItems.length > 0}
    <div bind:this={paletteEl} class="palette-wrap">
      <Palette items={paletteItems} onpick={onPick} bind:boxOpen />
    </div>
  {/if}
  {/if}
</div>

<style>
  .workbench {
    --wb-chrome: 12.5rem;
    display: flex; flex-direction: column; align-items: center;
    user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
  }
  .modes { display: flex; margin-bottom: 0.5rem; border: 3px solid #8a5a2e; border-radius: 1.8rem; overflow: hidden; background: #fff8ec; }
  .mode { min-height: 48px; min-width: 8.5rem; padding: 0 1.2rem; border: 0; background: transparent; font: inherit; font-weight: 700; color: #5a3a14; cursor: pointer; }
  .mode[aria-pressed='true'] { background: #8a5a2e; color: #fff; }
  .hint { margin: 0 0 0.4rem; font-size: 0.85rem; font-weight: 700; color: #6b4a22; text-align: center; }
  .board-wrap {
    position: relative; z-index: 1;
    width: min(100%, calc((100dvh - var(--wb-chrome)) * 1.5));
    min-width: min(100%, 420px);
    aspect-ratio: 3 / 2;
  }
  .board-wrap.dragging { z-index: 10; }
  .board { display: block; width: 100%; height: 100%; overflow: visible; touch-action: none; border-radius: 1.25rem 1.25rem 0 0; }
  .palette-wrap { position: relative; z-index: 2; width: min(100%, calc((100dvh - var(--wb-chrome)) * 1.5)); min-width: min(100%, 420px); }

  .grain path { fill: none; stroke: rgb(120 70 20 / 0.18); stroke-width: 3; stroke-linecap: round; }
  .grain .plank { stroke: rgb(110 60 15 / 0.35); stroke-width: 4; }
  .knot { fill: none; stroke: rgb(120 70 20 / 0.22); stroke-width: 3; }
  .frame { fill: none; stroke: #9c6a33; stroke-width: 10; }

  .part.lifted { filter: drop-shadow(6px 12px 6px rgb(0 0 0 / 0.3)); }
  .part.marked { filter: drop-shadow(0 0 6px #fff) drop-shadow(0 0 4px #fff); }

  .terminal .hit { fill: transparent; }
  .terminal .dot { fill: #d9b24a; stroke: #7a5b13; stroke-width: 4; }
  .terminal .screw { fill: #a88420; }
  .terminal.plus .dot { fill: var(--c-plus); stroke: #7d1220; }
  .terminal.minus .dot { fill: #2b2f36; stroke: #0d0f12; }
  .terminal .sign { fill: #fff; font-size: 30px; font-weight: 700; text-anchor: middle; pointer-events: none; font-family: inherit; }
  .terminal.snap .dot { stroke: #fff; stroke-width: 6; }
  .ring {
    fill: none; stroke: #fff; stroke-width: 6;
    transform-box: fill-box; transform-origin: center;
    animation: pulse 0.9s ease-in-out infinite alternate;
  }
  @keyframes pulse { from { transform: scale(1); opacity: 1; } to { transform: scale(1.35); opacity: 0.45; } }
  @media (prefers-reduced-motion: reduce) { .ring { animation: none; stroke-dasharray: 8 6; } }

  .bend .hit { fill: transparent; }
  .bend .knob { stroke: #fff; stroke-width: 5; pointer-events: none; filter: drop-shadow(1px 2px 1px rgb(0 0 0 / 0.35)); }
  .bend.active .knob { stroke-width: 7; }

  .rubber { fill: none; stroke: #6b6b6b; stroke-width: 11; stroke-linecap: round; stroke-dasharray: 2 16; pointer-events: none; }

  .menu {
    position: absolute; transform: translate(-50%, -50%); z-index: 20;
    display: flex; gap: 0.5rem; padding: 0.4rem; border-radius: 2rem;
    background: #fff8ec; border: 3px solid #8a5a2e; box-shadow: 0 6px 16px rgb(0 0 0 / 0.3);
  }
  .menu-btn { width: 60px; height: 60px; border-radius: 50%; border: 2px solid #8a5a2e; background: #fff; font-size: 1.8rem; line-height: 1; cursor: pointer; padding: 0; }
  .menu-btn.delete { background: #ffe3e3; border-color: #c92a2a; }

  .short { position: absolute; top: 0.6rem; left: 50%; transform: translateX(-50%); width: min(92%, 34rem); z-index: 15; }
  .short.bottom { top: auto; bottom: 0.6rem; }
</style>
