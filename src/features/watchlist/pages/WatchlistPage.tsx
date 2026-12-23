import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { WatchlistMovies, WatchlistViewToggle } from '../components';
import { useWatchlistView } from '../hooks/useWatchlistView';
import { useWatchlistStore } from '../stores';

const WatchlistPage = () => {
	const { t } = useTranslation();
	const { view, setView } = useWatchlistView();
	const hasMovies = useWatchlistStore((state) => state.items.length > 0);
	const loadWatchlist = useWatchlistStore((state) => state.loadWatchlist);
	const reset = useWatchlistStore((state) => state.reset);

	useEffect(() => {
		loadWatchlist();

		return reset;
	}, [loadWatchlist, reset]);

	return (
		<>
			<title>{t('WatchlistPage.pageTitle')}</title>
			<div className="mx-auto w-full max-w-5xl">
				<div className="mb-5 grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1">
					<h1 className="text-2xl font-bold">{t('WatchlistPage.title')}</h1>
					<p className="row-start-2 col-span-2 md:col-span-1 text-sm text-gray-600 dark:text-gray-400">
						{t('WatchlistPage.subtitle')}
					</p>
					{hasMovies && (
						<div className="col-start-2 row-start-1 md:row-end-3">
							<WatchlistViewToggle view={view} onChange={setView} />
						</div>
					)}
				</div>
				<WatchlistMovies view={view} />
			</div>
		</>
	);
};

export default WatchlistPage;
