import type { Component } from 'svelte'
import type { IllustrationName } from './names'
import BatteriePole from './BatteriePole.svelte'
import Fassung from './Fassung.svelte'
import Gluehlampe from './Gluehlampe.svelte'
import KabelAufbau from './KabelAufbau.svelte'
import Kraftwerke from './Kraftwerke.svelte'
import SchalterSelbstbau from './SchalterSelbstbau.svelte'
import Steckdose from './Steckdose.svelte'
import SymbolBatterie from './SymbolBatterie.svelte'
import SymbolLampe from './SymbolLampe.svelte'
import SymbolSchalterOffen from './SymbolSchalterOffen.svelte'
import SymbolSchalterZu from './SymbolSchalterZu.svelte'
import Warnschild from './Warnschild.svelte'

/** Feste SVG-Bilder. Jedes Bild füllt eine Fläche im Verhältnis 3 : 2 (viewBox 0 0 600 400). */
export const ILLUSTRATIONS: Record<IllustrationName, Component> = {
  gluehlampe: Gluehlampe,
  'batterie-pole': BatteriePole,
  fassung: Fassung,
  steckdose: Steckdose,
  'schalter-selbstbau': SchalterSelbstbau,
  'kabel-aufbau': KabelAufbau,
  warnschild: Warnschild,
  kraftwerke: Kraftwerke,
  'symbol-batterie': SymbolBatterie,
  'symbol-lampe': SymbolLampe,
  'symbol-schalter-offen': SymbolSchalterOffen,
  'symbol-schalter-zu': SymbolSchalterZu,
}
