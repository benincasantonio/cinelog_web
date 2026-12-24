import { useTranslation } from 'react-i18next';

interface WatchlistPosterProps {
	posterPath: string | null;
	/** TMDB image width closest to the rendered size. */
	imageSize: 'w200' | 'w500';
	className?: string;
}

/** Decorative: the movie title is always rendered next to the poster. */
export const WatchlistPoster = ({
	posterPath,
	imageSize,
	className = '',
}: WatchlistPosterProps) => {
	const { t } = useTranslation();

	if (!posterPath) {
		return (
			<div
				className={`flex items-center justify-center rounded-lg bg-gray-200 dark:bg-gray-800 shadow-md ${className}`}
			>
				<span className="text-center text-xs text-gray-600 dark:text-gray-400">
					{t('MovieLogItem.noImage')}
				</span>
			</div>
		);
	}

	return (
		<img
			src={`https://image.tmdb.org/t/p/${imageSize}${posterPath}`}
			alt=""
			loading="lazy"
			className={`rounded-lg bg-gray-200 dark:bg-gray-800 object-cover shadow-md ${className}`}
		/>
	);
};
