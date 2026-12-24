import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useWatchlistView } from './useWatchlistView';

describe('useWatchlistView', () => {
	beforeEach(() => {
		localStorage.clear();
	});

	it('starts with the list', () => {
		const { result } = renderHook(() => useWatchlistView());

		expect(result.current.view).toBe('list');
	});

	it('remembers the chosen view for the next visit', () => {
		const { result, unmount } = renderHook(() => useWatchlistView());

		act(() => result.current.setView('grid'));
		expect(result.current.view).toBe('grid');
		unmount();

		expect(renderHook(() => useWatchlistView()).result.current.view).toBe(
			'grid'
		);
	});

	it('falls back to the list when the stored value is not a view', () => {
		localStorage.setItem('cinelog-watchlist-view', 'carousel');

		const { result } = renderHook(() => useWatchlistView());

		expect(result.current.view).toBe('list');
	});
});
