import { create } from 'zustand';
import { createLatestRequestGuard } from '@/lib/utilities/latest-request-guard';
import {
	addToWatchlist,
	getWatchlistStatus,
	removeFromWatchlist,
} from '../repositories';

interface WatchlistStatusStore {
	movieId: string | null;
	/** `null` while the status is loading or could not be loaded. */
	inWatchlist: boolean | null;
	addedAt: string | null;
	isLoading: boolean;
	isUpdating: boolean;
	loadStatus: (movieId: string) => Promise<void>;
	addMovie: () => Promise<void>;
	removeMovie: () => Promise<void>;
	reset: () => void;
}

const initialState = {
	movieId: null as string | null,
	inWatchlist: null as boolean | null,
	addedAt: null as string | null,
	isLoading: false,
	isUpdating: false,
};

export const useWatchlistStatusStore = create<WatchlistStatusStore>(
	(set, get) => {
		const requestGuard = createLatestRequestGuard();

		const update = async (
			request: (movieId: string) => Promise<void>,
			onSaved: () => Pick<WatchlistStatusStore, 'inWatchlist' | 'addedAt'>
		) => {
			const { movieId, isUpdating } = get();
			if (!movieId || isUpdating) return;

			const requestId = requestGuard.start();
			set({ isUpdating: true, isLoading: false });

			try {
				await request(movieId);
				if (!requestGuard.isStale(requestId)) set(onSaved());
			} finally {
				if (!requestGuard.isStale(requestId)) set({ isUpdating: false });
			}
		};

		return {
			...initialState,

			loadStatus: async (movieId) => {
				const requestId = requestGuard.start();
				set((state) => ({
					...(state.movieId === movieId ? {} : { ...initialState, movieId }),
					isLoading: true,
					isUpdating: false,
				}));

				try {
					const { inWatchlist, addedAt } = await getWatchlistStatus(movieId);
					if (requestGuard.isStale(requestId)) return;

					set({ inWatchlist, addedAt, isLoading: false });
				} catch {
					// Adding is idempotent, so the button stays usable without a status.
					if (!requestGuard.isStale(requestId)) set({ isLoading: false });
				}
			},

			addMovie: () =>
				update(addToWatchlist, () => ({
					inWatchlist: true,
					// With an unknown status the movie may already have an older date.
					addedAt:
						get().inWatchlist === false ? new Date().toISOString() : null,
				})),

			removeMovie: () =>
				update(removeFromWatchlist, () => ({
					inWatchlist: false,
					addedAt: null,
				})),

			reset: () => {
				requestGuard.invalidate();
				set(initialState);
			},
		};
	}
);
