import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ClassGroupSelect from './ClassGroupSelect'

describe('ClassGroupSelect', () => {
  it('uses the native desktop select and keeps mobile options on one line', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const options = [
      { value: 'dev-201', label: 'DEV201 — Développement Digital' },
      { value: 'ginf-201', label: 'GINF201 — Génie Informatique' },
      { value: 'tdi-201', label: 'TDI201 — Techniques de Développement Informatique' },
    ]

    const { rerender } = render(
      <ClassGroupSelect
        id="class-select"
        label="Class / Group"
        value=""
        options={options}
        placeholder="Select a class / group"
        required
        onChange={onChange}
      />,
    )

    const trigger = document.getElementById('class-select')
    const desktopSelect = document.getElementById('class-select-desktop')
    expect(desktopSelect).toHaveClass('hidden', 'md:block')
    expect(Array.from(desktopSelect.options).map((option) => option.textContent))
      .toEqual(['Select a class / group', ...options.map((option) => option.label)])

    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      left: 20,
      right: 300,
      top: 80,
      bottom: 120,
      width: 280,
      height: 40,
      x: 20,
      y: 80,
      toJSON: () => ({}),
    })
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 200 })
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(320)

    await user.click(trigger)
    const listbox = screen.getByRole('listbox', { name: 'Class / Group' })
    const mobileOptions = within(listbox).getAllByRole('option')

    expect(listbox.style.left).toBe('8px')
    expect(listbox.style.width).toBe('304px')
    expect(listbox.style.maxWidth).toBe('calc(-16px + 100vw)')
    expect(listbox.style.maxHeight).toBe('68px')
    expect(listbox).toHaveClass('overflow-x-hidden', 'overflow-y-auto', 'md:hidden')
    expect(mobileOptions).toHaveLength(3)
    for (const option of mobileOptions) {
      expect(option).toHaveClass('whitespace-nowrap', 'min-h-11', 'overflow-hidden')
      expect(option.firstChild).toHaveClass('truncate', 'whitespace-nowrap')
    }

    await user.click(mobileOptions[2])
    expect(onChange).toHaveBeenCalledWith('tdi-201')
    rerender(
      <ClassGroupSelect
        id="class-select"
        label="Class / Group"
        value="tdi-201"
        options={options}
        placeholder="Select a class / group"
        required
        onChange={onChange}
      />,
    )
    expect(trigger).toHaveAttribute('aria-valuetext', options[2].label)
    await user.selectOptions(desktopSelect, 'ginf-201')
    expect(onChange).toHaveBeenCalledWith('ginf-201')
  })
})
