import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { WatchlistListResponse } from '../models';
import { alien, arrival } from '../models/watchlist.test-utils';

const { list, remove } = vi.hoisted(() => ({ list: vi.fn(), remove: vi.fn() }));

vi.mock('../repositories', () => ({
	listWatchlist: list,
	removeFromWatchlist: remove,
}));

import { useWatchlistStore } from './useWatchlistStore';

const store = () => useWatchlistStore.getState();

const deferred = <T>() => {
	let resolve!: (value: T) => void;
	let reject!: (error: Error) => void;
	const promise = new Promise<T>((done, fail) => {
		resolve = done;
		reject = fail;
	});
	return { promise, resolve, reject };
};

describe('useWatchlistStore', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		store().reset();
	});

	describe('loadWatchlist', () => {
		it('loads the first page', async () => {
			list.mockResolvedValue({ items: [alien], nextCursor: 'next' });

			const loading = store().loadWatchlist();
			expect(store().isLoading).toBe(true);
			await loading;

			expect(store()).toMatchObject({
				items: [alien],
				nextCursor: 'next',
				isLoading: false,
				hasLoaded: true,
				hasError: false,
			});
		});

		it('reports a failure and recovers on retry', async () => {
			list.mockRejectedValueOnce(new Error('offline'));
			await store().loadWatchlist();
			expect(store()).toMatchObject({ hasError: true, isLoading: false });

			list.mockResolvedValue({ items: [alien], nextCursor: null });
			await store().loadWatchlist();
			expect(store()).toMatchObject({ hasError: false, items: [alien] });
		});

		it('ignores success and failure that arrive after a reset', async () => {
			const success = deferred<WatchlistListResponse>();
			const failure = deferred<WatchlistListResponse>();
			list
				.mockReturnValueOnce(success.promise)
				.mockReturnValueOnce(failure.promise);

			const first = store().loadWatchlist();
			store().reset();
			success.resolve({ items: [alien], nextCursor: null });
			await first;

			const second = store().loadWatchlist();
			store().reset();
			failure.reject(new Error('late'));
			await second;

			expect(store()).toMatchObject({
				items: [],
				hasLoaded: false,
				hasError: false,
			});
		});
	});

	describe('loadMore', () => {
		it('appends the next page', async () => {
			useWatchlistStore.setState({ items: [alien], nextCursor: 'next' });
			list.mockResolvedValue({ items: [arrival], nextCursor: null });

			await store().loadMore();

			expect(list).toHaveBeenCalledWith({ cursor: 'next' });
			expect(store()).toMatchObject({
				items: [alien, arrival],
				nextCursor: null,
				isLoadingMore: false,
			});
		});

		it('does nothing on the last page or while a request is running', async () => {
			await store().loadMore();
			useWatchlistStore.setState({ nextCursor: 'next', isLoadingMore: true });
			await store().loadMore();
			useWatchlistStore.setState({ isLoadingMore: false, isLoading: true });
			await store().loadMore();

			expect(list).not.toHaveBeenCalled();
		});

		it('keeps the loaded movies and the cursor when it fails', async () => {
			useWatchlistStore.setState({ items: [alien], nextCursor: 'next' });
			list.mockRejectedValue(new Error('offline'));

			await store().loadMore();

			expect(store()).toMatchObject({
				items: [alien],
				nextCursor: 'next',
				isLoadingMore: false,
				hasError: true,
			});
		});

		it('ignores a page that arrives after a reset', async () => {
			const page = deferred<WatchlistListResponse>();
			list.mockReturnValueOnce(page.promise);
			useWatchlistStore.setState({ items: [alien], nextCursor: 'next' });

			const loading = store().loadMore();
			store().reset();
			page.resolve({ items: [arrival], nextCursor: null });
			await loading;

			expect(store().items).toEqual([]);
		});
	});

	describe('removeMovie', () => {
		beforeEach(() => {
			useWatchlistStore.setState({ items: [alien, arrival] });
		});

		it('drops the movie once the server confirms', async () => {
			const request = deferred<void>();
			remove.mockReturnValueOnce(request.promise);

			const removing = store().removeMovie(alien.movieId);
			expect(store().removingMovieIds).toEqual([alien.movieId]);
			expect(store().items).toEqual([alien, arrival]);
			request.resolve();
			await removing;

			expect(remove).toHaveBeenCalledWith(alien.movieId);
			expect(store()).toMatchObject({ items: [arrival], removingMovieIds: [] });
		});

		it('keeps the movie and rethrows when the request fails', async () => {
			remove.mockRejectedValue(new Error('offline'));

			await expect(store().removeMovie(alien.movieId)).rejects.toThrow(
				'offline'
			);

			expect(store()).toMatchObject({
				items: [alien, arrival],
				removingMovieIds: [],
			});
		});
	});

	it('drops a movie locally without calling the server', () => {
		useWatchlistStore.setState({ items: [alien, arrival] });

		store().dropMovie(arrival.movieId);

		expect(store().items).toEqual([alien]);
		expect(remove).not.toHaveBeenCalled();
	});
});
