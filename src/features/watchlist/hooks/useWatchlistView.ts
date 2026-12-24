import { useState } from 'react';
import { WATCHLIST_VIEW_VALUES, type WatchlistView } from '../models';

const STORAGE_KEY = 'cinelog-watchlist-view';

const readStoredView = (): WatchlistView => {
	const stored = localStorage.getItem(STORAGE_KEY);
	return WATCHLIST_VIEW_VALUES.find((view) => view === stored) ?? 'list';
};

export const useWatchlistView = () => {
	const [view, setCurrentView] = useState(readStoredView);

	const setView = (nextView: WatchlistView) => {
		localStorage.setItem(STORAGE_KEY, nextView);
		setCurrentView(nextView);
	};

	return { view, setView };
};
