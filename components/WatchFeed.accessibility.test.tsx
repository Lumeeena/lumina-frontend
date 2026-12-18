// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { wcagViolations } from "@/lib/axeScan";
import WatchFeed from './WatchFeed';
import * as useWatchedActivity from '@/lib/useWatchedActivity';
import * as useNetwork from '@/lib/useNetwork';
import type { WatchActivity } from '@/lib/useWatchedActivity';
import type { Operation } from '@/lib/types';
import { DEFAULT_OPERATION_FILTERS } from '@/lib/operationFilters';

vi.mock('@/lib/useWatchedActivity');
vi.mock('@/lib/useNetwork');

const mockUseWatchedActivity = vi.mocked(useWatchedActivity.useWatchedActivity);
const mockUseNetwork = vi.mocked(useNetwork.useNetwork);

const TEST_ADDRESS = 'GABCDEFGHIJKLMNOPQRSTUVWXYZ234567ABCDEFGHIJKLMNOPQRS';

beforeEach(() => {
  mockUseNetwork.mockReturnValue({
    network: 'mainnet',
    setNetwork: vi.fn(),
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createMockOperation = (overrides?: Partial<Operation>): Operation => ({
  id: 'op-123',
  type: 'PAYMENT',
  createdAt: '2024-01-15T10:00:00Z',
  amount: '100',
  asset: 'XLM',
  sourceAccount: TEST_ADDRESS,
  ...overrides,
});

const createMockActivity = (overrides?: Partial<WatchActivity>): WatchActivity => ({
  id: `${TEST_ADDRESS}:op-123`,
  address: TEST_ADDRESS,
  operation: createMockOperation(),
  ...overrides,
});

describe('WatchFeed accessibility', () => {
  it('passes automated accessibility scan when not watching any addresses', async () => {
    mockUseWatchedActivity.mockReturnValue({
      activity: [],
      entries: [],
      state: 'idle',
      failureReason: null,
      retry: vi.fn(),
      watching: 0,
      alertCount: 0,
    });

    const { container } = render(<WatchFeed />);

    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it('passes automated accessibility scan when watching addresses with activity', async () => {
    mockUseWatchedActivity.mockReturnValue({
      activity: [createMockActivity()],
      entries: [{ address: TEST_ADDRESS, filters: DEFAULT_OPERATION_FILTERS }],
      state: 'connected',
      failureReason: null,
      retry: vi.fn(),
      watching: 1,
      alertCount: 0,
    });

    const { container } = render(<WatchFeed />);

    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it('passes automated accessibility scan with alert conditions', async () => {
    mockUseWatchedActivity.mockReturnValue({
      activity: [createMockActivity()],
      entries: [{ address: TEST_ADDRESS, filters: DEFAULT_OPERATION_FILTERS }],
      state: 'connected',
      failureReason: null,
      retry: vi.fn(),
      watching: 1,
      alertCount: 1,
    });

    const { container } = render(<WatchFeed />);

    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it('passes automated accessibility scan during loading state', async () => {
    mockUseWatchedActivity.mockReturnValue({
      activity: [],
      entries: [{ address: TEST_ADDRESS, filters: DEFAULT_OPERATION_FILTERS }],
      state: 'connecting',
      failureReason: null,
      retry: vi.fn(),
      watching: 1,
      alertCount: 0,
    });

    const { container } = render(<WatchFeed />);

    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });

  it('has accessible section structure with aria-labelledby', () => {
    mockUseWatchedActivity.mockReturnValue({
      activity: [createMockActivity()],
      entries: [{ address: TEST_ADDRESS, filters: DEFAULT_OPERATION_FILTERS }],
      state: 'connected',
      failureReason: null,
      retry: vi.fn(),
      watching: 1,
      alertCount: 0,
    });

    render(<WatchFeed />);

    // Section should be properly labeled
    const section = screen.getByRole('region', { name: /live activity/i });
    expect(section).toHaveAttribute('aria-labelledby');
  });

  it('has proper heading structure', () => {
    mockUseWatchedActivity.mockReturnValue({
      activity: [createMockActivity()],
      entries: [{ address: TEST_ADDRESS, filters: DEFAULT_OPERATION_FILTERS }],
      state: 'connected',
      failureReason: null,
      retry: vi.fn(),
      watching: 1,
      alertCount: 0,
    });

    render(<WatchFeed />);

    // Heading should exist and be properly linked
    const heading = screen.getByRole('heading', { name: /live activity/i });
    expect(heading).toHaveAttribute('id', 'watch-feed-heading');
  });

  it('provides accessible activity summary with count information', () => {
    mockUseWatchedActivity.mockReturnValue({
      activity: [createMockActivity(), createMockActivity({ id: 'activity-2' })],
      entries: [{ address: TEST_ADDRESS, filters: DEFAULT_OPERATION_FILTERS }],
      state: 'connected',
      failureReason: null,
      retry: vi.fn(),
      watching: 1,
      alertCount: 1,
    });

    render(<WatchFeed />);

    // Summary should communicate counts
    const summary = screen.getByTestId('watch-summary');
    expect(summary.textContent).toContain('1');
    expect(summary.textContent).toContain('alert');
  });

  it('marks activity rows with operation type badge', () => {
    mockUseWatchedActivity.mockReturnValue({
      activity: [
        createMockActivity({
          operation: createMockOperation({ type: 'PAYMENT' }),
        }),
        createMockActivity({
          id: 'activity-2',
          operation: createMockOperation({ type: 'TRUST_LINE_CHANGE', amount: undefined }),
        }),
      ],
      entries: [{ address: TEST_ADDRESS, filters: DEFAULT_OPERATION_FILTERS }],
      state: 'connected',
      failureReason: null,
      retry: vi.fn(),
      watching: 1,
      alertCount: 0,
    });

    render(<WatchFeed />);

    // Operation type badges should be present
    expect(screen.getByText('PAYMENT')).toBeTruthy();
    expect(screen.getByText('TRUST_LINE_CHANGE')).toBeTruthy();
  });

  it('provides accessible links to account pages', () => {
    mockUseWatchedActivity.mockReturnValue({
      activity: [createMockActivity()],
      entries: [{ address: TEST_ADDRESS, filters: DEFAULT_OPERATION_FILTERS }],
      state: 'connected',
      failureReason: null,
      retry: vi.fn(),
      watching: 1,
      alertCount: 0,
    });

    render(<WatchFeed />);

    // Links to accounts should be present and accessible
    const accountLink = screen.getByRole('link');
    expect(accountLink).toHaveAttribute('href');
    expect(accountLink).toHaveAccessibleName();
  });

  it('marks alert badge visually and semantically', () => {
    mockUseWatchedActivity.mockReturnValue({
      activity: [createMockActivity()],
      entries: [{ address: TEST_ADDRESS, filters: DEFAULT_OPERATION_FILTERS }],
      state: 'connected',
      failureReason: null,
      retry: vi.fn(),
      watching: 1,
      alertCount: 1,
    });

    render(<WatchFeed />);

    // Alert badge should be present and identifiable
    const alertBadge = screen.getByTestId('watch-feed-alert');
    expect(alertBadge).toHaveTextContent(/alert/i);
  });

  it('provides accessible connection state indicator', () => {
    mockUseWatchedActivity.mockReturnValue({
      activity: [],
      entries: [{ address: TEST_ADDRESS, filters: DEFAULT_OPERATION_FILTERS }],
      state: 'connecting',
      failureReason: null,
      retry: vi.fn(),
      watching: 1,
      alertCount: 0,
    });

    const { container } = render(<WatchFeed />);

    // ConnectionIndicator should be in the document
    expect(container.querySelector('svg, button')).toBeTruthy();
  });

  it('shows time information in accessible format', () => {
    mockUseWatchedActivity.mockReturnValue({
      activity: [
        createMockActivity({
          operation: createMockOperation({ createdAt: '2024-01-15T10:00:00Z' }),
        }),
      ],
      entries: [{ address: TEST_ADDRESS, filters: DEFAULT_OPERATION_FILTERS }],
      state: 'connected',
      failureReason: null,
      retry: vi.fn(),
      watching: 1,
      alertCount: 0,
    });

    const { container } = render(<WatchFeed />);

    // TimeAgo component should render
    const timeElement = container.querySelector('span.text-\\[11px\\]');
    expect(timeElement).toBeTruthy();
  });

  it('has proper visual separation between activity rows', () => {
    mockUseWatchedActivity.mockReturnValue({
      activity: [
        createMockActivity(),
        createMockActivity({
          id: 'activity-2',
          operation: createMockOperation({ type: 'TRUST_LINE_CHANGE', amount: undefined }),
        }),
      ],
      entries: [{ address: TEST_ADDRESS, filters: DEFAULT_OPERATION_FILTERS }],
      state: 'connected',
      failureReason: null,
      retry: vi.fn(),
      watching: 1,
      alertCount: 0,
    });

    const { container } = render(<WatchFeed />);

    // Rows should have borders for visual separation (except last)
    const rows = container.querySelectorAll('[class*="border-b"]');
    expect(rows.length).toBeGreaterThan(0);
  });

  it('communicates when no activity exists for watched addresses', async () => {
    mockUseWatchedActivity.mockReturnValue({
      activity: [],
      entries: [{ address: TEST_ADDRESS, filters: DEFAULT_OPERATION_FILTERS }],
      state: 'connected',
      failureReason: null,
      retry: vi.fn(),
      watching: 1,
      alertCount: 0,
    });

    const { container } = render(<WatchFeed />);

    // EmptyState should communicate waiting for activity
    expect(screen.getByText(/waiting for activity/i)).toBeTruthy();

    const violations = await wcagViolations(container);
    expect(violations).toEqual([]);
  });
});
