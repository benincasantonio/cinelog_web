import { apiClient } from '@/lib/api/client';
import type {
	WatchlistListRequest,
	WatchlistListResponse,
	WatchlistStatusResponse,
} from '../models';

const DEFAULT_WATCHLIST_PAGE_SIZE = 20;

export const listWatchlist = async (
	params: WatchlistListRequest = {}
): Promise<WatchlistListResponse> => {
	const searchParams: { limit: number; cursor?: string } = {
		limit: params.limit ?? DEFAULT_WATCHLIST_PAGE_SIZE,
	};
	if (params.cursor) searchParams.cursor = params.cursor;

	return apiClient
		.get('v1/watchlist', { searchParams })
		.json<WatchlistListResponse>();
};

export const getWatchlistStatus = async (
	movieId: string
): Promise<WatchlistStatusResponse> => {
	return apiClient
		.get(`v1/watchlist/${movieId}`)
		.json<WatchlistStatusResponse>();
};

export const addToWatchlist = async (movieId: string): Promise<void> => {
	await apiClient.put(`v1/watchlist/${movieId}`);
};

export const removeFromWatchlist = async (movieId: string): Promise<void> => {
	await apiClient.delete(`v1/watchlist/${movieId}`);
};
