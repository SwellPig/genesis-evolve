import type { Lang, LocalizedText } from '../engine/types'

export function tText(text: LocalizedText, lang: Lang): string {
  return text[lang]
}

export function formatNum(n: number, decimals = 1): string {
  if (!Number.isFinite(n)) return '∞'
  const abs = Math.abs(n)
  const sign = n < 0 ? '-' : ''
  if (abs === 0) return '0'
  if (abs < 0.01) return `${sign}${abs.toFixed(3)}`
  if (abs < 100) {
    return `${sign}${abs % 1 === 0 ? abs.toFixed(0) : abs.toFixed(decimals)}`
  }
  if (abs < 1000) {
    return `${sign}${Math.round(abs).toString()}`
  }
  if (abs < 1_000_000) {
    return `${sign}${(abs / 1_000).toFixed(2)}K`
  }
  if (abs < 1_000_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(2)}M`
  }
  return `${sign}${(abs / 1_000_000_000).toFixed(2)}B`
}

export function formatInt(n: number): string {
  if (!Number.isFinite(n)) return '∞'
  const abs = Math.abs(n)
  const sign = n < 0 ? '-' : ''
  if (abs < 1000) return `${sign}${Math.floor(abs)}`
  if (abs < 1_000_000) return `${sign}${(abs / 1_000).toFixed(2)}K`
  if (abs < 1_000_000_000) return `${sign}${(abs / 1_000_000).toFixed(2)}M`
  return `${sign}${(abs / 1_000_000_000).toFixed(2)}B`
}

export function formatRate(rate: number): string {
  if (Math.abs(rate) < 0.005) return '0/s'
  const prefix = rate > 0 ? '+' : ''
  const abs = Math.abs(rate)
  if (abs < 10) return `${prefix}${rate.toFixed(2)}/s`
  if (abs < 100) return `${prefix}${rate.toFixed(1)}/s`
  return `${prefix}${formatNum(rate, 1)}/s`
}

export function formatDuration(seconds: number, lang: Lang): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return lang === 'zh' ? '∞' : '∞'
  }
  const s = Math.ceil(seconds)
  if (s < 60) return lang === 'zh' ? `${s}秒` : `${s}s`
  const m = Math.floor(s / 60)
  const remS = s % 60
  if (m < 60) {
    return lang === 'zh'
      ? remS > 0
        ? `${m}分${remS}秒`
        : `${m}分`
      : remS > 0
        ? `${m}m ${remS}s`
        : `${m}m`
  }
  const h = Math.floor(m / 60)
  const remM = m % 60
  return lang === 'zh' ? `${h}时${remM}分` : `${h}h ${remM}m`
}

export function formatStars(rank: number): string {
  if (rank <= 0) return ''
  // rank 1 = 0★ (completed without challenges), rank 2 = 1★, ..., rank 5 = 4★
  const stars = Math.max(0, rank - 1)
  if (stars === 0) return '◇'
  return '★'.repeat(stars)
}
