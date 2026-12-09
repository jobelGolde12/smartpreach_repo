'use client'

import { useRef, type KeyboardEvent } from 'react'

/**
 * Roving tab-index + arrow-key support for a group of buttons that behave
 * like native radio buttons. Only the selected option is in the tab order;
 * arrow keys, Home, and End move selection and focus together.
 */
export function useRovingRadio<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly T[]
  value: T
  onChange: (value: T) => void
}) {
  const refs = useRef<Map<number, HTMLButtonElement>>(new Map())
  const activeIndex = Math.max(0, options.indexOf(value))

  const setRef = (index: number) => (element: HTMLButtonElement | null) => {
    if (element) refs.current.set(index, element)
    else refs.current.delete(index)
  }

  const select = (index: number) => {
    const nextIndex = (index + options.length) % options.length
    const nextValue = options[nextIndex]
    if (!nextValue) return
    onChange(nextValue)
    // Focus after React has committed the new selection.
    requestAnimationFrame(() => refs.current.get(nextIndex)?.focus())
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    let nextIndex: number | null = null

    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex = activeIndex - 1
        break
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = activeIndex + 1
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = options.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    select(nextIndex)
  }

  return {
    activeIndex,
    setRef,
    onKeyDown,
    tabIndexFor: (index: number) => (index === activeIndex ? 0 : -1),
  }
}
