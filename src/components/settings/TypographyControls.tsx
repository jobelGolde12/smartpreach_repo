'use client'

import {
  FONT_FAMILY_OPTIONS,
  FONT_SIZE_OPTIONS,
  getFontFamilyClass,
  type FontFamilyPreference,
  type FontSizePreference,
} from '@/lib/typography'
import SegmentedControl from './SegmentedControl'
import { useRovingRadio } from './rovingRadio'

export default function TypographyControls({
  fontSize,
  fontFamily,
  onFontSizeChange,
  onFontFamilyChange,
  translationAbbr = 'KJV',
  compact = false,
}: {
  fontSize: FontSizePreference
  fontFamily: FontFamilyPreference
  onFontSizeChange: (value: FontSizePreference) => void
  onFontFamilyChange: (value: FontFamilyPreference) => void
  translationAbbr?: string
  compact?: boolean
}) {
  const sizeOption =
    FONT_SIZE_OPTIONS.find((option) => option.id === fontSize) ?? FONT_SIZE_OPTIONS[1]
  const familyOption =
    FONT_FAMILY_OPTIONS.find((option) => option.id === fontFamily) ?? FONT_FAMILY_OPTIONS[0]

  const sizeRadio = useRovingRadio<FontSizePreference>({
    options: FONT_SIZE_OPTIONS.map((option) => option.id),
    value: fontSize,
    onChange: onFontSizeChange,
  })

  return (
    <div className={compact ? 'space-y-3.5' : 'space-y-5'}>
      <div>
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <p
            className={`font-medium text-slate-900 dark:text-white ${
              compact ? 'text-xs' : 'text-sm'
            }`}
          >
            Font size
          </p>
          <span className="text-[11px] font-medium text-slate-400 dark:text-zinc-500">
            {sizeOption.label}
          </span>
        </div>
        <div role="radiogroup" aria-label="Verse font size" className="grid grid-cols-3 gap-2">
          {FONT_SIZE_OPTIONS.map((option, index) => {
            const active = fontSize === option.id
            return (
              <button
                key={option.id}
                ref={sizeRadio.setRef(index)}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={sizeRadio.tabIndexFor(index)}
                onClick={() => onFontSizeChange(option.id)}
                onKeyDown={sizeRadio.onKeyDown}
                className={`group flex flex-col items-center justify-center gap-1 rounded-xl border px-2 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-white ${
                  compact ? 'py-2' : 'py-3'
                } ${
                  active
                    ? 'border-slate-900 bg-slate-50 shadow-sm dark:border-white dark:bg-zinc-800'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-600 dark:hover:bg-zinc-800/60'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`${familyOption.className} leading-none text-slate-900 transition-all duration-300 dark:text-white`}
                  style={{ fontSize: `${option.previewPx}px` }}
                >
                  Aa
                </span>
                <span
                  className={`text-[11px] font-medium transition-colors ${
                    active
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 dark:text-zinc-400'
                  }`}
                >
                  {option.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <p
          className={`mb-2 font-medium text-slate-900 dark:text-white ${
            compact ? 'text-xs' : 'text-sm'
          }`}
        >
          Font style
        </p>
        <SegmentedControl<FontFamilyPreference>
          label="Verse font style"
          value={fontFamily}
          onChange={onFontFamilyChange}
          options={FONT_FAMILY_OPTIONS.map((option) => ({
            value: option.id,
            label: option.label,
          }))}
        />
        {!compact && (
          <p className="mt-1.5 text-[11px] text-slate-400 dark:text-zinc-500">
            {familyOption.description} — applied to verse text and presentations.
          </p>
        )}
      </div>

      <div
        className={`rounded-xl border border-slate-200 bg-slate-50 dark:border-zinc-800 dark:bg-zinc-800/40 ${
          compact ? 'p-3' : 'p-4 sm:p-5'
        }`}
        aria-live="polite"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-zinc-500">
            Live preview
          </p>
          <span className="text-[10px] font-medium text-slate-400 dark:text-zinc-500">
            {sizeOption.label} · {familyOption.label} · {translationAbbr}
          </span>
        </div>
        <blockquote
          className={`break-words text-slate-900 transition-[font-size] duration-300 ease-out dark:text-zinc-100 ${getFontFamilyClass(fontFamily)} ${
            compact ? 'mt-2' : 'mt-3'
          }`}
          style={{
            fontSize: `${sizeOption.previewPx}px`,
            lineHeight: 1.5,
          }}
        >
          {compact
            ? '“For God so loved the world…”'
            : '“For God so loved the world, that he gave his only begotten Son…”'}
        </blockquote>
        <p className="mt-2 text-[11px] text-slate-400 dark:text-zinc-500">John 3:16</p>
      </div>
    </div>
  )
}
