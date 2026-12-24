export const WATCHLIST_VIEW_VALUES = ['list', 'grid'] as const;

export type WatchlistView = (typeof WATCHLIST_VIEW_VALUES)[number];
