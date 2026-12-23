export type WatchlistItem = {
	movieId: string;
	title: string;
	posterPath: string | null;
	releaseDate: string | null;
	addedAt: string;
};

export type WatchlistListRequest = {
	limit?: number;
	cursor?: string | null;
};

export type WatchlistListResponse = {
	items: WatchlistItem[];
	nextCursor: string | null;
};

export type WatchlistStatusResponse = {
	movieId: string;
	inWatchlist: boolean;
	addedAt: string | null;
};
