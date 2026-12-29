import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseSlots } from '../app/lib/adSlots.ts'

const outputDir = process.argv[2]
if (!outputDir) {
  console.error('Usage: node scripts/write-ad-slots-html.mjs <output-dir>')
  process.exit(1)
}

mkdirSync(outputDir, { recursive: true })

for (const name of ['VITE_AD_SLOTS_PC_RIGHT', 'VITE_AD_SLOTS_SP']) {
  if (!(name in process.env)) {
    console.error(`${name} must be set`)
    process.exit(1)
  }
  const slots = parseSlots(name, process.env[name])
  const body = slots.map((slot) => slot.toString()).join('\n')
  writeFileSync(
    join(outputDir, `${name}.html`),
    `<!DOCTYPE html>\n<html lang="en">\n<head><meta charset="utf-8"><title>${name}</title></head>\n<body>\n${body}\n</body>\n</html>\n`,
  )
}
