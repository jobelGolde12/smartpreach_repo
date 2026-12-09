'use client'

import type { LucideIcon } from 'lucide-react'
import { useRovingRadio } from './rovingRadio'

export interface SegmentedOption<T extends string> {
  value: T
  label: string
  icon?: LucideIcon
}

export default function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  showLabels = true,
}: {
  label: string
  value: T
  options: SegmentedOption<T>[]
  onChange: (value: T) => void
  showLabels?: boolean
}) {
  const radio = useRovingRadio<T>({
    options: options.map((option) => option.value),
    value,
    onChange,
  })

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="relative grid rounded-xl bg-slate-100 p-1 dark:bg-zinc-800/60"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-1 left-1 rounded-lg bg-white shadow-sm ring-1 ring-slate-900/5 transition-transform duration-200 ease-out dark:bg-zinc-900 dark:ring-white/5"
        style={{
          width: `calc((100% - 0.5rem) / ${options.length})`,
          transform: `translateX(${radio.activeIndex * 100}%)`,
        }}
      />
      {options.map((option, index) => {
        const active = option.value === value
        const Icon = option.icon
        return (
          <button
            key={option.value}
            ref={radio.setRef(index)}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={showLabels ? undefined : option.label}
            title={showLabels ? undefined : option.label}
            tabIndex={radio.tabIndexFor(index)}
            onClick={() => onChange(option.value)}
            onKeyDown={radio.onKeyDown}
            className={`relative z-10 flex min-w-0 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-white ${
              active
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            {showLabels ? (
              <span className="truncate">{option.label}</span>
            ) : (
              <span className="sr-only">{option.label}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
