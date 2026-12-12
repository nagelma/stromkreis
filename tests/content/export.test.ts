import { buildMarkdown } from '../../scripts/export-content'
import { QUESTIONS } from '../../src/content/index'
import { TOPICS } from '../../src/content/topics'

describe('Inhalts-Export', () => {
  it('enthält alle Themen und alle Fragen', () => {
    expect(TOPICS.length).toBe(8)
    const md = buildMarkdown()
    expect((md.match(/^## Thema: /gm) ?? []).length).toBe(TOPICS.length)
    expect((md.match(/^#### Frage \d+ \(/gm) ?? []).length).toBe(QUESTIONS.length)
  })
})
