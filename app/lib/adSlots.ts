const parseSlots = (value: string | undefined): string[] => {
  if (!value?.trim()) return []
  const trimmed = value.trim()
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed)
      if (Array.isArray(parsed)) {
        return parsed.map((v) => String(v).trim()).filter(Boolean)
      }
    } catch {
      // fall through
    }
  }
  return trimmed
    .split('|||')
    .map((v) => v.trim())
    .filter(Boolean)
}

const readEnv = (name: string): string | undefined => {
  const meta = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.[name]
  if (meta?.trim()) return meta
  const proc = typeof process !== 'undefined' ? (process.env as Record<string, string | undefined>)[name] : undefined
  return proc?.trim() ? proc : undefined
}

export const PC_RIGHT_AD_SLOTS = parseSlots(readEnv('VITE_AD_SLOTS_PC_RIGHT'))
export const SP_AD_SLOTS = parseSlots(readEnv('VITE_AD_SLOTS_SP'))
