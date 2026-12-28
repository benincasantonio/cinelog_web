import { Skeleton, useNotification } from '@antoniobenincasa/ui';
import { Bookmark } from 'lucide-react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useMovieLogDialogStore } from '@/features/logs/stores';
import { formatMediumDate } from '@/lib/utilities/date-utils';
import { useWatchlistStatusStore } from '../stores';

interface WatchlistButtonProps {
	movieId: string;
	showAddedAt?: boolean;
}

export const WatchlistButton = ({
	movieId,
	showAddedAt,
}: WatchlistButtonProps) => {
	const { t, i18n } = useTranslation();
	const { notify } = useNotification();
	const statusMovieId = useWatchlistStatusStore((state) => state.movieId);
	const inWatchlist = useWatchlistStatusStore((state) => state.inWatchlist);
	const addedAt = useWatchlistStatusStore((state) => state.addedAt);
	const isLoading = useWatchlistStatusStore((state) => state.isLoading);
	const isUpdating = useWatchlistStatusStore((state) => state.isUpdating);
	const loadStatus = useWatchlistStatusStore((state) => state.loadStatus);
	const addMovie = useWatchlistStatusStore((state) => state.addMovie);
	const removeMovie = useWatchlistStatusStore((state) => state.removeMovie);
	const reset = useWatchlistStatusStore((state) => state.reset);
	const logRefreshCount = useMovieLogDialogStore((state) => state.triggerCount);

	// biome-ignore lint/correctness/useExhaustiveDependencies: Logging a movie takes it off the watchlist.
	useEffect(() => {
		loadStatus(movieId);
	}, [movieId, loadStatus, logRefreshCount]);

	useEffect(() => reset, [reset]);

	if (statusMovieId !== movieId || (isLoading && inWatchlist === null)) {
		return <Skeleton className="h-7 w-36 rounded-full" />;
	}

	const handleClick = async () => {
		try {
			await (inWatchlist ? removeMovie() : addMovie());
		} catch {
			notify({
				variant: 'danger',
				message: t(
					inWatchlist
						? 'WatchlistButton.removeError'
						: 'WatchlistButton.addError'
				),
			});
		}
	};

	return (
		<div className="flex flex-wrap items-center gap-2">
			<button
				type="button"
				aria-label={t(
					inWatchlist ? 'WatchlistButton.remove' : 'WatchlistButton.add'
				)}
				aria-disabled={isUpdating}
				aria-busy={isUpdating}
				onClick={handleClick}
				className={`flex items-center gap-1 px-3 py-1 rounded-full transition-colors font-medium cursor-pointer aria-disabled:cursor-default aria-disabled:opacity-60 ${
					inWatchlist
						? 'bg-sky-700 text-white hover:bg-sky-800'
						: 'bg-sky-600/10 text-sky-700 hover:bg-sky-600/20 dark:bg-sky-500/15 dark:text-sky-300 dark:hover:bg-sky-500/25'
				}`}
			>
				<Bookmark
					aria-hidden="true"
					className={`w-4 h-4 ${inWatchlist ? 'fill-current' : ''}`}
				/>
				<span>
					{t(
						inWatchlist ? 'WatchlistButton.inWatchlist' : 'WatchlistButton.add'
					)}
				</span>
			</button>
			{inWatchlist && addedAt && showAddedAt && (
				<span data-testid="added-at">
					{t('WatchlistButton.added', {
						date: formatMediumDate(
							addedAt,
							i18n.resolvedLanguage ?? i18n.language
						),
					})}
				</span>
			)}
		</div>
	);
};
