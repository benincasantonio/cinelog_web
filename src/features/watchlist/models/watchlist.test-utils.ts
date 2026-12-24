import type { WatchlistItem } from './watchlist';

export const watchlistItem = (
	overrides: Partial<WatchlistItem> = {}
): WatchlistItem => ({
	movieId: 'a0000000-0000-4000-8000-000000000001',
	title: 'Alien',
	posterPath: '/alien.jpg',
	releaseDate: '1979-05-25',
	addedAt: '2026-12-19T10:00:00Z',
	...overrides,
});

export const alien = watchlistItem();

export const arrival = watchlistItem({
	movieId: 'a0000000-0000-4000-8000-000000000002',
	title: 'Arrival',
	posterPath: null,
	releaseDate: null,
	addedAt: '2026-12-14T10:00:00Z',
});
