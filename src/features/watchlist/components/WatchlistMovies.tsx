import { Button, Spinner, useNotification } from '@antoniobenincasa/ui';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useMovieLogDialogStore } from '@/features/logs/stores';
import type { WatchlistItem, WatchlistView } from '../models';
import { useWatchlistStore } from '../stores';
import { WatchlistEmptyState } from './WatchlistEmptyState';
import { WatchlistGridItem } from './WatchlistGridItem';
import { WatchlistListItem } from './WatchlistListItem';

interface WatchlistMoviesProps {
	view: WatchlistView;
}

export const WatchlistMovies = ({ view }: WatchlistMoviesProps) => {
	const { t } = useTranslation();
	const { notify } = useNotification();
	const items = useWatchlistStore((state) => state.items);
	const nextCursor = useWatchlistStore((state) => state.nextCursor);
	const isLoadingMore = useWatchlistStore((state) => state.isLoadingMore);
	const hasLoaded = useWatchlistStore((state) => state.hasLoaded);
	const hasError = useWatchlistStore((state) => state.hasError);
	const removingMovieIds = useWatchlistStore((state) => state.removingMovieIds);
	const loadWatchlist = useWatchlistStore((state) => state.loadWatchlist);
	const loadMore = useWatchlistStore((state) => state.loadMore);
	const removeMovie = useWatchlistStore((state) => state.removeMovie);
	const openLogDialog = useMovieLogDialogStore((state) => state.open);
	const listEnd = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (
			!nextCursor ||
			isLoadingMore ||
			hasError ||
			!listEnd.current ||
			typeof IntersectionObserver === 'undefined'
		)
			return;

		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) void loadMore();
			},
			{ rootMargin: '200px' }
		);
		observer.observe(listEnd.current);
		return () => observer.disconnect();
	}, [nextCursor, isLoadingMore, hasError, loadMore]);

	if (hasError && !hasLoaded) {
		return (
			<div className="flex flex-col items-center gap-3 py-8">
				<p role="alert" className="text-lg text-gray-600 dark:text-gray-400">
					{t('WatchlistPage.error')}
				</p>
				<Button type="button" variant="outline" onClick={loadWatchlist}>
					{t('WatchlistPage.retry')}
				</Button>
			</div>
		);
	}

	if (!hasLoaded) {
		return (
			<div
				role="status"
				className="flex items-center justify-center gap-2 py-8 text-lg text-gray-600 dark:text-gray-400"
			>
				<Spinner className="size-6 text-primary" />
				{t('WatchlistPage.loading')}
			</div>
		);
	}

	if (items.length === 0 && !nextCursor) {
		return <WatchlistEmptyState />;
	}

	const handleLog = ({ movieId, title }: WatchlistItem) =>
		openLogDialog({ prefilledMovie: { movieId, title } });

	const handleRemove = async ({ movieId, title }: WatchlistItem) => {
		try {
			await removeMovie(movieId);
			notify({
				variant: 'success',
				message: t('WatchlistPage.removed', { title }),
			});
		} catch {
			notify({
				variant: 'danger',
				message: t('WatchlistPage.removeError', { title }),
			});
		}
	};

	const Item = view === 'grid' ? WatchlistGridItem : WatchlistListItem;

	return (
		<>
			<ul
				className={
					view === 'grid'
						? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-6 md:gap-x-6 md:gap-y-7'
						: 'flex flex-col gap-2 -mx-3'
				}
			>
				{items.map((item) => (
					<Item
						key={item.movieId}
						item={item}
						isRemoving={removingMovieIds.includes(item.movieId)}
						onLog={handleLog}
						onRemove={handleRemove}
					/>
				))}
			</ul>

			{nextCursor && (
				<div ref={listEnd} className="flex flex-col items-center gap-3 pt-6">
					{hasError && (
						<p
							role="alert"
							className="text-sm text-gray-600 dark:text-gray-400"
						>
							{t('WatchlistPage.error')}
						</p>
					)}
					<Button
						type="button"
						variant="outline"
						disabled={isLoadingMore}
						aria-busy={isLoadingMore}
						onClick={loadMore}
					>
						{t(hasError ? 'WatchlistPage.retry' : 'WatchlistPage.loadMore')}
					</Button>
				</div>
			)}
		</>
	);
};
