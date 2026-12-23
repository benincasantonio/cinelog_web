import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { formatMediumDate } from '@/lib/utilities/date-utils';
import { WatchlistItemMenu } from './WatchlistItemMenu';
import { WatchlistPoster } from './WatchlistPoster';
import type { WatchlistItemProps } from './watchlist-item-props';

export const WatchlistGridItem = (props: WatchlistItemProps) => {
	const { item, isRemoving } = props;
	const { t, i18n } = useTranslation();
	const releaseYear = item.releaseDate?.split('-')[0];

	return (
		<li className={`relative min-w-0 ${isRemoving ? 'opacity-60' : ''}`}>
			<WatchlistPoster
				posterPath={item.posterPath}
				imageSize="w500"
				className="w-full aspect-2/3"
			/>
			<h2 className="mt-2.5 font-bold leading-snug line-clamp-2">
				{/* The link covers the whole card; the menu sits above it. */}
				<Link
					to={`/movies/${item.movieId}`}
					className="outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-primary"
				>
					{item.title}
				</Link>
			</h2>
			<div className="mt-0.5 flex flex-col text-sm text-gray-600 dark:text-gray-400">
				{releaseYear && <span>{releaseYear}</span>}
				<span>
					{t('WatchlistItem.added', {
						date: formatMediumDate(
							item.addedAt,
							i18n.resolvedLanguage ?? i18n.language
						),
					})}
				</span>
			</div>
			<WatchlistItemMenu
				{...props}
				className="absolute top-2 right-2 size-11 md:size-9 rounded-full bg-black/65 text-white hover:bg-black/80 hover:text-white dark:hover:bg-black/80"
			/>
		</li>
	);
};
