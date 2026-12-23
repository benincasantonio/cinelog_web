import { beforeEach, describe, expect, it, vi } from 'vitest';
import { alien } from '../models/watchlist.test-utils';

const { mockGet, mockPut, mockDelete, mockJson } = vi.hoisted(() => ({
	mockGet: vi.fn(),
	mockPut: vi.fn(),
	mockDelete: vi.fn(),
	mockJson: vi.fn(),
}));

vi.mock('@/lib/api/client', () => ({
	apiClient: { get: mockGet, put: mockPut, delete: mockDelete },
}));

import {
	addToWatchlist,
	getWatchlistStatus,
	listWatchlist,
	removeFromWatchlist,
} from './watchlist-repository';

describe('watchlist repository', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockGet.mockReturnValue({ json: mockJson });
	});

	it('requests the first page with the default page size', async () => {
		const page = { items: [alien], nextCursor: 'cursor-1' };
		mockJson.mockResolvedValue(page);

		await expect(listWatchlist()).resolves.toEqual(page);

		expect(mockGet).toHaveBeenCalledWith('v1/watchlist', {
			searchParams: { limit: 20 },
		});
	});

	it('forwards limit and cursor', async () => {
		await listWatchlist({ limit: 5, cursor: 'cursor-1' });

		expect(mockGet).toHaveBeenCalledWith('v1/watchlist', {
			searchParams: { limit: 5, cursor: 'cursor-1' },
		});
	});

	it('omits a null cursor', async () => {
		await listWatchlist({ cursor: null });

		expect(mockGet).toHaveBeenCalledWith('v1/watchlist', {
			searchParams: { limit: 20 },
		});
	});

	it('returns the status of one movie', async () => {
		const status = {
			movieId: alien.movieId,
			inWatchlist: true,
			addedAt: alien.addedAt,
		};
		mockJson.mockResolvedValue(status);

		await expect(getWatchlistStatus(alien.movieId)).resolves.toEqual(status);

		expect(mockGet).toHaveBeenCalledWith(`v1/watchlist/${alien.movieId}`);
	});

	it('adds a movie', async () => {
		await expect(addToWatchlist(alien.movieId)).resolves.toBeUndefined();

		expect(mockPut).toHaveBeenCalledWith(`v1/watchlist/${alien.movieId}`);
	});

	it('removes a movie', async () => {
		await expect(removeFromWatchlist(alien.movieId)).resolves.toBeUndefined();

		expect(mockDelete).toHaveBeenCalledWith(`v1/watchlist/${alien.movieId}`);
	});
});
