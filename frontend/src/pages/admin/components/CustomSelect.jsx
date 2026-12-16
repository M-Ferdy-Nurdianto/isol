import React, { useState, useRef, useEffect, useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'
import { FaChevronDown, FaSpinner } from 'react-icons/fa'

const CustomSelect = ({
  options = [],
  value,
  onChange,
  placeholder = 'Select...',
  className = '',
  variant = 'filter',
  disabled = false,
  loading = false
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [openUp, setOpenUp] = useState(false)
  const containerRef = useRef(null)
  const menuRef = useRef(null)
  const [fixedCoords, setFixedCoords] = useState({ top: 0, left: 0, width: 0 })

  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (e) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target) &&
        (!menuRef.current || !menuRef.current.contains(e.target))
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  const estimatedMenuHeight = Math.min(Math.max(options.length, 1) * 34 + 16, 250)

  useLayoutEffect(() => {
    if (isOpen && variant === 'status' && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      const spaceBelow = window.innerHeight - rect.bottom
      const shouldOpenUp = spaceBelow < estimatedMenuHeight && rect.top > spaceBelow
      setOpenUp(shouldOpenUp)

      setFixedCoords({
        top: shouldOpenUp ? rect.top - 4 : rect.bottom + 4,
        left: rect.left,
        width: Math.max(rect.width, 160)
      })
    }
  }, [isOpen, variant, estimatedMenuHeight])

  const handleToggle = () => {
    if (!isOpen && variant === 'status' && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      const spaceBelow = window.innerHeight - rect.bottom
      const shouldOpenUp = spaceBelow < estimatedMenuHeight && rect.top > spaceBelow
      setOpenUp(shouldOpenUp)
      setFixedCoords({
        top: shouldOpenUp ? rect.top - 4 : rect.bottom + 4,
        left: rect.left,
        width: Math.max(rect.width, 160)
      })
    }
    setIsOpen(prev => !prev)
  }

  const handleSelect = (val) => {
    if (onChange) {
      onChange({ target: { value: val } })
    }
    setIsOpen(false)
  }

  const selectedOption = options.find(opt => String(opt.value) === String(value))

  const getStatusStyle = (statusVal) => {
    switch (statusVal) {
      case 'pending':
        return 'bg-[#FFEDD5] text-[#7C2D12] border-[#EA580C]/50 hover:bg-[#FED7AA] dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/40 dark:hover:bg-amber-500/25'
      case 'checked':
      case 'paid':
      case 'packing':
      case 'shipped':
        return 'bg-[#E0F2FE] text-[#0C4A6E] border-[#0284C7]/50 hover:bg-[#BAE6FD] dark:bg-cyan-500/15 dark:text-[#00e5e5] dark:border-[#00e5e5]/45 dark:hover:bg-cyan-500/25'
      case 'cupon':
        return 'bg-[#EDE9FE] text-[#4C1D95] border-[#7C3AED]/50 hover:bg-[#DDD6FE] dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/40 dark:hover:bg-purple-500/25'
      case 'completed':
        return 'bg-[#DCFCE7] text-[#14532D] border-[#16A34A]/50 hover:bg-[#BBF7D0] dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/50 dark:hover:bg-emerald-500/30'
      case 'cancelled':
        return 'bg-[#FEE2E2] text-[#7F1D1D] border-[#DC2626]/50 hover:bg-[#FECACA] dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/40 dark:hover:bg-red-500/25'
      default:
        return 'bg-[var(--surface)] text-[var(--text-secondary)] border-[var(--border)] hover:bg-[var(--primary)]/15'
    }
  }

  const getStatusOptionColor = (statusVal) => {
    switch (statusVal) {
      case 'pending':
        return { dot: 'bg-[#C2410C] dark:bg-amber-300', text: 'text-[#7C2D12] dark:text-amber-300', border: 'border-[#EA580C] dark:border-amber-500' }
      case 'checked':
      case 'paid':
      case 'packing':
      case 'shipped':
        return { text: 'text-[#0C4A6E] dark:text-[#00e5e5]', border: 'border-[#0284C7] dark:border-[#00e5e5]' }
      case 'cupon':
        return { dot: 'bg-[#6D28D9] dark:bg-purple-300', text: 'text-[#4C1D95] dark:text-purple-300', border: 'border-[#7C3AED] dark:border-purple-500' }
      case 'completed':
        return { dot: 'bg-[#15803D] dark:bg-emerald-400', text: 'text-[#14532D] dark:text-emerald-300', border: 'border-[#16A34A] dark:border-emerald-500' }
      case 'cancelled':
        return { dot: 'bg-[#B91C1C] dark:bg-red-400', text: 'text-[#7F1D1D] dark:text-red-400', border: 'border-[#DC2626] dark:border-red-500' }
      default:
        return { dot: 'bg-[var(--text-secondary)]', text: 'text-[var(--text-primary)]', border: 'border-[var(--primary)]' }
    }
  }

  return (
    <div className={`relative inline-block w-full custom-dropdown-container ${className}`} ref={containerRef}>
      <button
        type="button"
        disabled={disabled || loading}
        onClick={handleToggle}
        className={`w-full h-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl font-bold transition-all border outline-none ${
          disabled || loading ? 'opacity-80 cursor-wait pointer-events-none' : ''
        } ${variant === 'filter'
            ? `min-h-[44px] px-3.5 py-2.5 text-sm text-[var(--input-text)] hover:border-[var(--primary)]/50 min-w-0 ${
                isOpen
                  ? 'bg-[var(--input-bg-focus)] border-[var(--input-focus)] ring-2 ring-[var(--input-focus)]/15'
                  : 'bg-[var(--input-bg)] border-[var(--input-border)]'
              }`
            : `min-h-[36px] text-[13px] cursor-pointer ${getStatusStyle(value)}`
          }`}
      >
        <span className={`truncate ${!value && value !== 0 ? 'text-[var(--text-secondary)] font-normal' : ''}`}>
          {selectedOption?.label || (value ? value : placeholder)}
        </span>
        {loading ? (
          <FaSpinner className="animate-spin text-[10px] shrink-0 text-[var(--primary)]" />
        ) : (
          <FaChevronDown className={`text-[10px] transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
        )}
      </button>

      {isOpen && variant !== 'status' && (
        <div
          ref={menuRef}
          className="absolute left-0 right-0 top-full mt-1.5 bg-[var(--surface)] rounded-xl shadow-2xl border border-[var(--border)] py-1.5 z-[100] max-h-60 overflow-y-auto custom-scrollbar"
        >
          {options.map((opt) => {
            const isSelected = String(opt.value) === String(value)
            return (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => handleSelect(opt.value)}
                className={`w-full text-left px-3.5 py-2.5 text-[13px] font-medium transition-colors ${isSelected
                    ? 'bg-[var(--primary)]/15 text-[var(--primary-text)] font-bold border-l-2 border-[var(--primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-sub)] hover:text-[var(--text-primary)]'
                  }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      )}

      {isOpen && variant === 'status' && createPortal(
        <div
          ref={menuRef}
          className="fixed bg-[var(--surface)] rounded-xl shadow-2xl border border-[var(--border)] py-1.5 z-[9999] custom-scrollbar max-h-60 overflow-y-auto"
          style={{
            top: `${fixedCoords.top}px`,
            left: `${fixedCoords.left}px`,
            width: `${fixedCoords.width}px`,
            transform: openUp ? 'translateY(-100%)' : 'none',
          }}
        >
          {options.map((opt) => {
            const isSelected = String(opt.value) === String(value)
            const optColor = getStatusOptionColor(opt.value)
            return (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => handleSelect(opt.value)}
                className={`w-full text-left px-3.5 py-2.5 text-[13px] font-medium transition-colors ${isSelected
                    ? `bg-[var(--surface-sub)] ${optColor.text} font-bold border-l-2 ${optColor.border}`
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-sub)] hover:text-[var(--text-primary)]'
                  }`}
              >
                <span>{opt.label}</span>
              </button>
            )
          })}
        </div>,
        document.body
      )}
    </div>
  )
}

export default CustomSelect
