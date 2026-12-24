export type LogCreateResponse = {
	id: string;
	movieId: string;
	dateWatched: string;
	viewingNotes?: string;
	posterPath?: string;
	watchedWhere?: string;
	movieRating?: number | null;
	/** Only returned when the log is created. */
	removedFromWatchlist?: boolean;
};
