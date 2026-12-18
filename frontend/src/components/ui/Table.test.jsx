import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Table from './Table'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Table horizontal overflow guidance', () => {
  it('announces and reveals the scroll hint when its table exceeds the viewport', async () => {
    vi.stubGlobal('ResizeObserver', undefined)
    const hint = 'Scroll horizontally to see more columns'
    render(
      <Table aria-label="User accounts" scrollHint={hint}>
        <tbody>
          <tr><td>Student</td><td>Actions</td></tr>
        </tbody>
      </Table>,
    )

    const scrollRegion = screen.getByRole('region', { name: hint })
    expect(scrollRegion).toHaveAttribute('tabindex', '0')
    Object.defineProperties(scrollRegion, {
      clientWidth: { configurable: true, value: 240 },
      scrollWidth: { configurable: true, value: 560 },
    })
    fireEvent(window, new Event('resize'))

    expect(await screen.findByText(hint)).toBeInTheDocument()
  })
})
