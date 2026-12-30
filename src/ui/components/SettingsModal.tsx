import { useState } from 'react'
import { hardResetGame, softResetRun } from '../../engine/actions'
import { deserializeSave, serializeSave } from '../../engine/save'
import type { GameState, ThemeId } from '../../engine/types'
import { THEME_LABELS, UI } from '../../i18n/ui'

interface SettingsModalProps {
  state: GameState
  mutate: (fn: (s: GameState) => void) => void
  replaceState: (next: GameState) => void
  saveNow: () => boolean
  onClose: () => void
}

const THEMES: ThemeId[] = ['obsidian', 'parchment', 'phosphor']

export function SettingsModal({
  state,
  mutate,
  replaceState,
  saveNow,
  onClose,
}: SettingsModalProps) {
  const lang = state.settings.lang
  const [exportCode, setExportCode] = useState('')
  const [importCode, setImportCode] = useState('')
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [confirmWipe, setConfirmWipe] = useState(false)

  const handleSave = () => {
    const ok = saveNow()
    setStatusMsg(
      ok
        ? lang === 'zh'
          ? '已保存至本地浏览器存档。'
          : 'Saved to local browser storage.'
        : lang === 'zh'
          ? '保存失败，请检查浏览器存储权限。'
          : 'Failed to save to localStorage.'
    )
  }

  const handleExport = async () => {
    const code = serializeSave(state)
    setExportCode(code)
    try {
      await navigator.clipboard.writeText(code)
      setStatusMsg(
        lang === 'zh'
          ? '已生成存档码并复制到剪贴板！'
          : 'Save string copied to clipboard!'
      )
    } catch {
      setStatusMsg(
        lang === 'zh'
          ? '已生成存档码，请全选下方文本框复制。'
          : 'Save string generated below.'
      )
    }
  }

  const handleImport = () => {
    const parsed = deserializeSave(importCode)
    if (!parsed) {
      setStatusMsg(
        lang === 'zh'
          ? '存档码无效或已损坏，未修改当前进度。'
          : 'Invalid save string; current game untouched.'
      )
      return
    }
    replaceState(parsed)
    setStatusMsg(lang === 'zh' ? '存档导入成功！' : 'Save imported successfully!')
    setImportCode('')
  }

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={UI.settings[lang]}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>{UI.settings[lang]}</h2>
          <button type="button" className="btn btn-sm" onClick={onClose}>
            {UI.close[lang]}
          </button>
        </div>

        <div className="panel-box">
          <div className="section-title">{UI.themeLabel[lang]}</div>
          <div className="inline-controls" style={{ flexWrap: 'wrap' }}>
            {THEMES.map((tid) => (
              <button
                key={tid}
                type="button"
                className={`btn btn-sm ${state.settings.theme === tid ? 'btn-active' : ''}`}
                onClick={() =>
                  mutate((s) => {
                    s.settings.theme = tid
                  })
                }
              >
                {THEME_LABELS[tid][lang]}
              </button>
            ))}
          </div>

          <div className="section-title" style={{ marginTop: 12 }}>
            {UI.langLabel[lang]}
          </div>
          <div className="inline-controls">
            <button
              type="button"
              className={`btn btn-sm ${lang === 'zh' ? 'btn-active' : ''}`}
              onClick={() =>
                mutate((s) => {
                  s.settings.lang = 'zh'
                })
              }
            >
              简体中文
            </button>
            <button
              type="button"
              className={`btn btn-sm ${lang === 'en' ? 'btn-active' : ''}`}
              onClick={() =>
                mutate((s) => {
                  s.settings.lang = 'en'
                })
              }
            >
              English
            </button>
          </div>

          <div className="section-title" style={{ marginTop: 12 }}>
            {UI.largeNum[lang]}
          </div>
          <div className="inline-controls">
            <button
              type="button"
              className={`btn btn-sm ${!state.settings.largeNumbers ? 'btn-active' : ''}`}
              onClick={() =>
                mutate((s) => {
                  s.settings.largeNumbers = false
                })
              }
            >
              {lang === 'zh' ? '标准字号' : 'Standard'}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${state.settings.largeNumbers ? 'btn-active' : ''}`}
              onClick={() =>
                mutate((s) => {
                  s.settings.largeNumbers = true
                })
              }
            >
              {lang === 'zh' ? 'A+ 大号高对比数字' : 'A+ Large Numbers'}
            </button>
          </div>
        </div>

        <div className="panel-box">
          <div className="section-title">
            {lang === 'zh' ? '本地存档与 Base64 导入导出' : 'Save & Backup'}
          </div>
          <div className="inline-controls" style={{ marginBottom: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleSave}>
              {UI.saveNow[lang]}
            </button>
            <button type="button" className="btn btn-sm" onClick={handleExport}>
              {UI.exportSave[lang]}
            </button>
          </div>

          {exportCode && (
            <textarea
              className="save-textarea"
              readOnly
              value={exportCode}
              style={{ marginBottom: 10 }}
              onFocus={(e) => e.currentTarget.select()}
            />
          )}

          <textarea
            className="save-textarea"
            placeholder={
              lang === 'zh'
                ? '在此粘贴 Base64 存档码后点击导入...'
                : 'Paste Base64 save string here...'
            }
            value={importCode}
            onChange={(e) => setImportCode(e.target.value)}
            style={{ marginBottom: 8 }}
          />
          <button
            type="button"
            className="btn btn-sm"
            disabled={!importCode.trim()}
            onClick={handleImport}
          >
            {UI.importSave[lang]}
          </button>

          {statusMsg && (
            <p className="card-desc" style={{ marginTop: 8, color: 'var(--accent-primary)' }}>
              {statusMsg}
            </p>
          )}
        </div>

        <div className="panel-box">
          <div className="section-title" style={{ color: 'var(--accent-neg)' }}>
            {lang === 'zh' ? '重置选项' : 'Reset Controls'}
          </div>
          <div className="inline-controls" style={{ flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                mutate((s) => softResetRun(s))
                onClose()
              }}
            >
              {UI.softReset[lang]}
            </button>
            {!confirmWipe ? (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => setConfirmWipe(true)}
              >
                {UI.hardReset[lang]}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  replaceState(hardResetGame(Date.now()))
                  onClose()
                }}
              >
                {lang === 'zh' ? '再次点击确认彻底清空！' : 'Click Again to Confirm Wipe!'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
