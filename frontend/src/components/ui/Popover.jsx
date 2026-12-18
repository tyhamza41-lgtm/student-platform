import { useState, useRef, useEffect, isValidElement } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../utils/cn'
import { useFloatingPosition } from './useFloatingPosition'

function Popover({
  trigger,
  children,
  side = 'bottom',
  align = 'center',
  isOpen,
  onOpenChange,
  ariaLabelledBy,
  className,
}) {
  const [internalOpen, setInternalOpen] = useState(false)
  const containerRef = useRef(null)
  const triggerRef = useRef(null)
  const popoverRef = useRef(null)

  const isControlled = isOpen !== undefined
  const open = isControlled ? isOpen : internalOpen
  const position = useFloatingPosition({
    open,
    anchorRef: triggerRef,
    panelRef: popoverRef,
    side,
    align,
  })

  const setOpen = (next) => {
    if (!isControlled) {
      setInternalOpen(next)
    }
    if (onOpenChange) {
      onOpenChange(next)
    }
  }

  useEffect(() => {
    if (!open) return

    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target) &&
        !popoverRef.current?.contains(event.target)
      ) {
        if (!isControlled) {
          setInternalOpen(false)
        }
        if (onOpenChange) {
          onOpenChange(false)
        }
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        if (!isControlled) {
          setInternalOpen(false)
        }
        if (onOpenChange) {
          onOpenChange(false)
        }
        const triggerTarget = triggerRef.current?.querySelector('button, [tabindex="0"]') || triggerRef.current
        triggerTarget?.focus()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open, isControlled, onOpenChange])

  const toggle = () => setOpen(!open)

  const isStringTrigger = typeof trigger === 'string'
  const isInteractiveElement = isValidElement(trigger) && (
    trigger.type === 'button' ||
    trigger.type === 'a' ||
    trigger.props?.role === 'button' ||
    trigger.type?.name === 'Button' ||
    trigger.type?.name === 'IconButton'
  )

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      toggle()
    }
  }

  const renderTrigger = () => {
    if (isStringTrigger) {
      return (
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={toggle}
          onKeyDown={handleKeyDown}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        >
          {trigger}
        </button>
      )
    }

    if (isInteractiveElement) {
      return (
        <div
          ref={triggerRef}
          onClick={toggle}
          onKeyDown={handleKeyDown}
          aria-haspopup="dialog"
          aria-expanded={open}
          className="inline-flex cursor-pointer"
        >
          {trigger}
        </div>
      )
    }

    return (
      <div
        ref={triggerRef}
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={toggle}
        onKeyDown={handleKeyDown}
        className="inline-flex cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-lg"
      >
        {trigger}
      </div>
    )
  }

  return (
    <div ref={containerRef} className="relative inline-block text-start">
      {renderTrigger()}

      {open && typeof document !== 'undefined' && createPortal(
        <div
          ref={popoverRef}
          role="dialog"
          aria-modal="false"
          aria-labelledby={ariaLabelledBy}
          data-side={position?.side || side}
          style={{
            position: 'fixed',
            left: position?.left ?? 8,
            top: position?.top ?? 8,
            maxHeight: position?.maxHeight,
          }}
          className={cn(
            'z-50 min-w-[min(14rem,calc(100vw-1rem))] max-w-[calc(100vw-1rem)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-xl',
            'transition-all duration-150 animate-in fade-in zoom-in-95',
            className,
          )}
        >
          {children}
        </div>,
        document.body,
      )}
    </div>
  )
}

export default Popover
