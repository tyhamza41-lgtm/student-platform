import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Popover from './Popover'

describe('Popover', () => {
  it('preserves default dialog semantics and Escape focus restoration without a label prop', async () => {
    const user = userEvent.setup()
    render(
      <Popover trigger="Open panel">
        <p>Popover content</p>
      </Popover>,
    )

    const trigger = screen.getByRole('button', { name: 'Open panel' })
    await user.click(trigger)

    const dialog = screen.getByRole('dialog')
    expect(dialog).not.toHaveAttribute('aria-labelledby')
    expect(dialog).not.toHaveAttribute('aria-label')

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })
})
