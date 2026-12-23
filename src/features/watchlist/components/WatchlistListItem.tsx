import { Clapperboard } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { formatMediumDate } from '@/lib/utilities/date-utils';
import { WatchlistItemMenu } from './WatchlistItemMenu';
import { WatchlistPoster } from './WatchlistPoster';
import type { WatchlistItemProps } from './watchlist-item-props';

export const WatchlistListItem = (props: WatchlistItemProps) => {
	const { item, isRemoving, onLog } = props;
	const { t, i18n } = useTranslation();
	const releaseYear = item.releaseDate?.split('-')[0];

	return (
		<li
			className={`group relative flex items-center gap-3 md:gap-4 p-3 rounded-xl border border-transparent hover:bg-gray-100 dark:hover:bg-white/5 hover:border-gray-200 dark:hover:border-white/10 transition-all ${isRemoving ? 'opacity-60' : ''}`}
		>
			<WatchlistPoster
				posterPath={item.posterPath}
				imageSize="w200"
				className="w-15 h-22.5 shrink-0"
			/>
			<div className="flex-1 min-w-0">
				<h2 className="text-lg font-bold line-clamp-2 md:line-clamp-1">
					{/* The link covers the whole row; the actions sit above it. */}
					<Link
						to={`/movies/${item.movieId}`}
						className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-primary"
					>
						{item.title}
					</Link>
				</h2>
				<div className="flex flex-col md:flex-row md:items-center md:gap-2 md:mt-1 text-sm text-gray-600 dark:text-gray-400">
					{releaseYear && (
						<>
							<span>{releaseYear}</span>
							<span
								aria-hidden="true"
								className="hidden md:block w-1 h-1 rounded-full bg-current"
							/>
						</>
					)}
					<span>
						{t('WatchlistItem.added', {
							date: formatMediumDate(
								item.addedAt,
								i18n.resolvedLanguage ?? i18n.language
							),
						})}
					</span>
				</div>
			</div>
			<button
				type="button"
				disabled={isRemoving}
				onClick={() => onLog(item)}
				className="relative hidden md:flex items-center gap-1 px-3 py-1.5 rounded-full bg-green-600/10 text-green-700 dark:text-green-400 hover:bg-green-600/20 transition-colors text-sm font-medium cursor-pointer"
			>
				<Clapperboard aria-hidden="true" className="w-4 h-4" />
				{t('WatchlistItem.logMovie')}
			</button>
			<WatchlistItemMenu
				{...props}
				className="relative size-11 md:size-9"
				logItemClassName="md:hidden"
			/>
		</li>
	);
};
