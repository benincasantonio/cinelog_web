import { Button } from '@antoniobenincasa/ui';
import { Bookmark } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export const WatchlistEmptyState = () => {
	const { t } = useTranslation();

	return (
		<div className="flex flex-col items-center gap-2 px-4 py-20 text-center">
			<Bookmark
				aria-hidden="true"
				className="mb-2 size-10 text-gray-600 dark:text-gray-400"
			/>
			<h2 className="text-lg font-semibold">{t('WatchlistPage.emptyTitle')}</h2>
			<p className="mb-4 text-gray-600 dark:text-gray-400">
				{t('WatchlistPage.emptyDescription')}
			</p>
			<Button asChild>
				<Link to="/search">{t('WatchlistPage.searchMovies')}</Link>
			</Button>
		</div>
	);
};
