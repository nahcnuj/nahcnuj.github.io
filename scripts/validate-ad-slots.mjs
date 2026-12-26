const names = ['VITE_AD_SLOTS_PC_RIGHT', 'VITE_AD_SLOTS_SP']
let failed = false

const vars = process.env.VARS_JSON ? JSON.parse(process.env.VARS_JSON) : null

for (const name of names) {
  const present = vars ? Object.hasOwn(vars, name) : Object.hasOwn(process.env, name)
  if (!present) {
    console.error(`${name}: missing (entry not set)`)
    failed = true
    continue
  }
  const value = vars ? (vars[name] ?? '') : (process.env[name] ?? '')
  if (value === '') {
    console.log(`${name}: empty (ok)`)
    continue
  }
  let parsed
  try {
    parsed = JSON.parse(value)
  } catch {
    console.error(`${name}: invalid JSON`)
    failed = true
    continue
  }
  if (!Array.isArray(parsed)) {
    console.error(`${name}: must be a JSON array`)
    failed = true
    continue
  }
  const bad = parsed.findIndex((v) => typeof v !== 'string' || v.trim() === '')
  if (bad !== -1) {
    console.error(`${name}: entry ${bad} must be a non-empty string`)
    failed = true
    continue
  }
  console.log(`${name}: ${parsed.length} slot(s) (ok)`)
}

if (failed) process.exit(1)
