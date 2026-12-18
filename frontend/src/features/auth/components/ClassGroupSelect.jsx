import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const VIEWPORT_GUTTER = 8
const MENU_GAP = 4
const MAX_MENU_HEIGHT = 320

function ClassGroupSelect({
  id,
  label,
  value,
  options,
  placeholder,
  disabled = false,
  required = false,
  error = '',
  focusRequest = 0,
  onChange,
}) {
  const generatedId = useId()
  const triggerId = id || generatedId
  const listboxId = `${triggerId}-listbox`
  const triggerRef = useRef(null)
  const desktopSelectRef = useRef(null)
  const menuRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [menuPosition, setMenuPosition] = useState(null)
  const selectedOption = options.find((option) => option.value === value)
  const selectedIndex = options.findIndex((option) => option.value === value)

  function updateMenuPosition() {
    const trigger = triggerRef.current
    if (!trigger) return

    const rect = trigger.getBoundingClientRect()
    const viewportWidth = document.documentElement.clientWidth
    const viewportHeight = window.innerHeight
    const availableWidth = viewportWidth - VIEWPORT_GUTTER * 2
    const width = Math.min(
      Math.max(rect.width, Math.min(320, availableWidth)),
      availableWidth,
    )
    const left = Math.max(
      VIEWPORT_GUTTER,
      Math.min(rect.left, viewportWidth - width - VIEWPORT_GUTTER),
    )
    const availableBelow = Math.max(0, viewportHeight - rect.bottom - VIEWPORT_GUTTER - MENU_GAP)
    const availableAbove = Math.max(0, rect.top - VIEWPORT_GUTTER - MENU_GAP)
    const placeBelow = availableBelow >= Math.min(160, MAX_MENU_HEIGHT) ||
      availableBelow >= availableAbove
    const maxHeight = Math.min(
      MAX_MENU_HEIGHT,
      placeBelow ? availableBelow : availableAbove,
    )
    const top = placeBelow
      ? rect.bottom + MENU_GAP
      : rect.top - maxHeight - MENU_GAP

    setMenuPosition({
      top: Math.max(VIEWPORT_GUTTER, top),
      left,
      width,
      maxHeight,
    })
  }

  function openMenu(nextIndex = selectedIndex >= 0 ? selectedIndex : 0) {
    if (disabled) return
    updateMenuPosition()
    setActiveIndex(nextIndex)
    setOpen(true)
  }

  function selectOption(option) {
    onChange(option.value)
    setOpen(false)
    triggerRef.current?.focus()
  }

  function focusSelect() {
    const control = window.innerWidth >= 768 ? desktopSelectRef.current : triggerRef.current
    control?.focus()
  }

  useEffect(() => {
    if (focusRequest === 0) return
    const control = window.innerWidth >= 768 ? desktopSelectRef.current : triggerRef.current
    control?.focus()
  }, [focusRequest])

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!open) {
        openMenu(selectedIndex >= 0 ? selectedIndex : 0)
      } else {
        setActiveIndex((index) => Math.min(options.length - 1, index + 1))
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        openMenu(selectedIndex >= 0 ? selectedIndex : options.length - 1)
      } else {
        setActiveIndex((index) => Math.max(0, index - 1))
      }
    } else if (event.key === 'Home' && open) {
      event.preventDefault()
      setActiveIndex(0)
    } else if (event.key === 'End' && open) {
      event.preventDefault()
      setActiveIndex(options.length - 1)
    } else if (event.key === 'Enter' && open && options[activeIndex]) {
      event.preventDefault()
      selectOption(options[activeIndex])
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      setOpen(false)
    } else if (event.key === 'Tab' && open) {
      setOpen(false)
    }
  }

  useEffect(() => {
    if (!open) return undefined

    function handleOutsidePointer(event) {
      if (
        !triggerRef.current?.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      ) {
        setOpen(false)
      }
    }

    updateMenuPosition()
    window.addEventListener('resize', updateMenuPosition)
    window.addEventListener('scroll', updateMenuPosition, true)
    document.addEventListener('pointerdown', handleOutsidePointer)
    return () => {
      window.removeEventListener('resize', updateMenuPosition)
      window.removeEventListener('scroll', updateMenuPosition, true)
      document.removeEventListener('pointerdown', handleOutsidePointer)
    }
  }, [open])

  useEffect(() => {
    if (open && activeIndex >= 0) {
      menuRef.current
        ?.querySelector(`[data-option-index="${activeIndex}"]`)
        ?.scrollIntoView?.({ block: 'nearest' })
    }
  }, [activeIndex, open])

  return (
    <div className="min-w-0">
      <div id={`${triggerId}-label`} onClick={focusSelect} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ms-1 text-red-500" aria-hidden="true">*</span>}
      </div>
      <input type="hidden" name="classId" value={value} />
      <select
        ref={desktopSelectRef}
        id={`${triggerId}-desktop`}
        aria-labelledby={`${triggerId}-label`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        aria-required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${triggerId}-error` : undefined}
        className={`nexus-auth-input hidden h-11 w-full cursor-pointer rounded-lg px-3 text-sm md:block ${error ? 'border-red-500' : ''}`}
      >
        <option value="" disabled>{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-label={label}
        aria-labelledby={`${triggerId}-label`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={open && activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined}
        aria-required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${triggerId}-error` : undefined}
        aria-valuetext={selectedOption?.label || placeholder}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        title={selectedOption?.label || ''}
        className={`nexus-auth-input flex h-10 w-full min-w-0 items-center justify-between gap-2 rounded-lg border px-2.5 text-start text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 sm:h-11 sm:px-3.5 md:hidden ${error ? 'border-red-500' : ''}`}
      >
        <span dir="auto" className="min-w-0 flex-1 truncate">
          {selectedOption?.label || placeholder}
        </span>
        <svg
          aria-hidden="true"
          className="size-4 shrink-0 text-slate-400"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      {error && (
        <p id={`${triggerId}-error`} role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
      {open && menuPosition && createPortal(
        <div
          ref={menuRef}
          id={listboxId}
          role="listbox"
          aria-labelledby={`${triggerId}-label`}
          className="nexus-class-group-listbox fixed z-[10000] box-border overflow-x-hidden overflow-y-auto rounded-lg border shadow-xl md:hidden"
          style={{
            top: menuPosition.top,
            left: menuPosition.left,
            width: menuPosition.width,
            maxWidth: `calc(100vw - ${VIEWPORT_GUTTER * 2}px)`,
            maxHeight: menuPosition.maxHeight,
          }}
        >
          {options.map((option, index) => (
            <div
              key={option.value}
              id={`${listboxId}-option-${index}`}
              role="option"
              aria-selected={option.value === value}
              aria-disabled={Boolean(option.disabled)}
              data-option-index={index}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => !option.disabled && selectOption(option)}
              className={[
                'box-border flex min-h-11 w-full min-w-0 cursor-pointer items-center overflow-hidden px-1 py-2',
                'whitespace-nowrap text-xs leading-5',
                option.value === value ? 'font-semibold' : 'font-normal',
                activeIndex === index ? 'bg-blue-50 text-slate-900' : 'text-slate-700',
                option.disabled ? 'cursor-not-allowed opacity-50' : '',
              ].join(' ')}
              title={option.label}
              dir="auto"
            >
              <span dir="auto" className="block min-w-0 max-w-full truncate whitespace-nowrap">
                {option.label}
              </span>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </div>
  )
}

export default ClassGroupSelect
