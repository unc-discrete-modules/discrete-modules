import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import ModuleCard from './ModuleCard'
import type { ModuleSummary } from '@/types/types'
import { ProgressContext } from '@/context/progress-context-value'

const { useModule } = vi.hoisted(() => ({
  useModule: vi.fn(),
}))

vi.mock('@/hooks/use-modules', () => ({ useModule }))

const moduleSummary: ModuleSummary = {
  id: 8,
  title: 'Sets',
  display_order: 0,
}

describe('ModuleCard', () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('links to the first lesson in the module lesson list', () => {
    useModule.mockReturnValue({
      module: {
        ...moduleSummary,
        quiz_id: null,
        lessons: [
          { id: 23, title: 'First lesson' },
          { id: 4, title: 'Second lesson' },
        ],
      },
      loading: false,
      error: null,
      retry: vi.fn(),
    })

    render(
      <MemoryRouter>
        <ModuleCard module={moduleSummary} />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('link', { name: /Module 1: Sets/ }),
    ).toHaveAttribute('href', '/modules/8/lessons/23')
    expect(screen.queryByText('No lessons available.')).not.toBeInTheDocument()
  })

  it('includes progress in the link name without nested interactive controls', () => {
    useModule.mockReturnValue({
      module: {
        ...moduleSummary,
        lessons: [{ id: 23 }, { id: 24 }],
      },
    })

    render(
      <MemoryRouter>
        <ProgressContext.Provider
          value={{
            progress: [
              {
                module_id: 8,
                lesson_count: 2,
                completed_lesson_ids: [23],
                best_quiz_attempt: null,
              },
            ],
            loading: false,
            error: null,
            retry: vi.fn(),
            complete: vi.fn(),
          }}
        >
          <ModuleCard module={moduleSummary} />
        </ProgressContext.Provider>
      </MemoryRouter>,
    )

    const link = screen.getByRole('link', {
      name: /Module 1: Sets.*Progress.*50%/,
    })
    expect(link).toHaveAttribute('href', '/modules/8/lessons/24')
    expect(link.querySelector('a, button, input, select, textarea')).toBeNull()
  })

  it('links to the module page when it has no lessons without showing a message', () => {
    useModule.mockReturnValue({
      module: { ...moduleSummary, quiz_id: null, lessons: [] },
      loading: false,
      error: null,
      retry: vi.fn(),
    })

    render(
      <MemoryRouter>
        <ModuleCard module={moduleSummary} />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link')).toHaveAttribute('href', '/modules/8')
    expect(screen.queryByText('No lessons available.')).not.toBeInTheDocument()
  })
})
