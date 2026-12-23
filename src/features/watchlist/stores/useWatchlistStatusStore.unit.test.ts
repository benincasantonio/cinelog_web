import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { WatchlistStatusResponse } from '../models';
import { alien, arrival } from '../models/watchlist.test-utils';

const { getStatus, add, remove } = vi.hoisted(() => ({
	getStatus: vi.fn(),
	add: vi.fn(),
	remove: vi.fn(),
}));

vi.mock('../repositories', () => ({
	getWatchlistStatus: getStatus,
	addToWatchlist: add,
	removeFromWatchlist: remove,
}));

import { useWatchlistStatusStore } from './useWatchlistStatusStore';

const store = () => useWatchlistStatusStore.getState();
const inWatchlist: WatchlistStatusResponse = {
	movieId: alien.movieId,
	inWatchlist: true,
	addedAt: alien.addedAt,
};
const notInWatchlist: WatchlistStatusResponse = {
	movieId: alien.movieId,
	inWatchlist: false,
	addedAt: null,
};

describe('useWatchlistStatusStore', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		store().reset();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('loads the status of a movie', async () => {
		getStatus.mockResolvedValue(inWatchlist);

		const loading = store().loadStatus(alien.movieId);
		expect(store()).toMatchObject({ isLoading: true, inWatchlist: null });
		await loading;

		expect(store()).toMatchObject({ ...inWatchlist, isLoading: false });
	});

	it('keeps the known status while the same movie reloads', async () => {
		getStatus.mockResolvedValue(inWatchlist);
		await store().loadStatus(alien.movieId);

		const reload = store().loadStatus(alien.movieId);
		expect(store().inWatchlist).toBe(true);
		await reload;
	});

	it('leaves the status unknown when it cannot be loaded', async () => {
		getStatus.mockRejectedValue(new Error('offline'));

		await store().loadStatus(alien.movieId);

		expect(store()).toMatchObject({ inWatchlist: null, isLoading: false });
	});

	it('ignores the status of a movie the user already left', async () => {
		let finishAlien!: (status: WatchlistStatusResponse) => void;
		getStatus
			.mockReturnValueOnce(
				new Promise((resolve) => {
					finishAlien = resolve;
				})
			)
			.mockResolvedValueOnce({ ...notInWatchlist, movieId: arrival.movieId });

		const first = store().loadStatus(alien.movieId);
		await store().loadStatus(arrival.movieId);
		finishAlien(inWatchlist);
		await first;

		expect(store()).toMatchObject({
			movieId: arrival.movieId,
			inWatchlist: false,
		});
	});

	it('adds the movie and shows today as the added date', async () => {
		vi.useFakeTimers({ now: new Date('2026-12-23T09:00:00Z') });
		getStatus.mockResolvedValue(notInWatchlist);
		await store().loadStatus(alien.movieId);

		await store().addMovie();

		expect(add).toHaveBeenCalledWith(alien.movieId);
		expect(store()).toMatchObject({
			inWatchlist: true,
			addedAt: '2026-12-23T09:00:00.000Z',
			isUpdating: false,
		});
	});

	it('does not guess the added date when the previous status is unknown', async () => {
		getStatus.mockRejectedValue(new Error('offline'));
		await store().loadStatus(alien.movieId);

		await store().addMovie();

		expect(store()).toMatchObject({ inWatchlist: true, addedAt: null });
	});

	it('removes the movie', async () => {
		getStatus.mockResolvedValue(inWatchlist);
		await store().loadStatus(alien.movieId);

		await store().removeMovie();

		expect(remove).toHaveBeenCalledWith(alien.movieId);
		expect(store()).toMatchObject({ inWatchlist: false, addedAt: null });
	});

	it('keeps the previous status and rethrows when an update fails', async () => {
		getStatus.mockResolvedValue(inWatchlist);
		await store().loadStatus(alien.movieId);
		remove.mockRejectedValue(new Error('offline'));

		await expect(store().removeMovie()).rejects.toThrow('offline');

		expect(store()).toMatchObject({ ...inWatchlist, isUpdating: false });
	});

	it('runs one update at a time and only for a loaded movie', async () => {
		await store().addMovie();
		expect(add).not.toHaveBeenCalled();

		getStatus.mockResolvedValue(notInWatchlist);
		await store().loadStatus(alien.movieId);
		await Promise.all([store().addMovie(), store().addMovie()]);

		expect(add).toHaveBeenCalledOnce();
	});

	it('does not apply an update to the next movie', async () => {
		let finishAdd!: () => void;
		add.mockReturnValueOnce(
			new Promise<void>((resolve) => {
				finishAdd = resolve;
			})
		);
		getStatus
			.mockResolvedValueOnce(notInWatchlist)
			.mockResolvedValueOnce({ ...notInWatchlist, movieId: arrival.movieId });
		await store().loadStatus(alien.movieId);

		const adding = store().addMovie();
		await store().loadStatus(arrival.movieId);
		finishAdd();
		await adding;

		expect(store()).toMatchObject({
			movieId: arrival.movieId,
			inWatchlist: false,
			isUpdating: false,
		});
	});
});
