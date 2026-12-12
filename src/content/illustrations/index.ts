import type { Component } from 'svelte'
import type { IllustrationName } from './names'

/** Feste SVG-Bilder. Jedes Bild füllt eine Fläche im Verhältnis 3 : 2 (viewBox 0 0 1200 800, wie die Werkbank). */
export const ILLUSTRATIONS: Partial<Record<IllustrationName, Component>> = {}
