import '@testing-library/jest-dom'
import { render, screen } from '@testing-library/react'
import React from 'react'
import TimeAgo from '../src'

test('1 minute ago', () => {
  render(<TimeAgo date={Date.now() - 1000 * 60} />)
  expect(screen.getByText('1 minute ago')).toBeInTheDocument()
})

it('should handle null formatter gracefully', () => {
  render(<TimeAgo date={Date.now() - 1000 * 60} formatter={null} />)
  expect(screen.getByText('1 minute ago')).toBeInTheDocument()
})

it('should handle empty function formatter', () => {
  render(<TimeAgo date={Date.now() - 2000 * 60 * 60} formatter={() => {}} />)
  expect(screen.getByText('2 hours ago')).toBeInTheDocument()
})

it('should handle formatter throwing an error', () => {
  render(
    <TimeAgo
      date={Date.now() - 2000 * 60}
      formatter={() => {
        throw new Error('Faulty formatter')
      }}
    />,
  )
  expect(screen.getByText('2 minutes ago')).toBeInTheDocument()
})

test('delegates to the default formatter with the current values', () => {
  const date = 1_000_000_000_000
  const logError = jest.spyOn(console, 'error').mockImplementation(() => {})

  try {
    render(
      <TimeAgo
        date={date}
        now={() => date + 60_000}
        live={false}
        formatter={(_, unit, _suffix, _epochMilliseconds, nextFormatter) =>
          unit === 'second' ? 'just now' : nextFormatter()
        }
      />,
    )
    expect(screen.getByText('1 minute ago')).toBeInTheDocument()
    expect(logError).not.toHaveBeenCalled()
  } finally {
    logError.mockRestore()
  }
})

test('allows overriding one delegated argument without passing the rest', () => {
  const date = 1_000_000_000_000

  render(
    <TimeAgo
      date={date}
      now={() => date + 60_000}
      live={false}
      formatter={(_, _unit, _suffix, _epochMilliseconds, nextFormatter) =>
        nextFormatter(2)
      }
    />,
  )
  expect(screen.getByText('2 minutes ago')).toBeInTheDocument()
})
