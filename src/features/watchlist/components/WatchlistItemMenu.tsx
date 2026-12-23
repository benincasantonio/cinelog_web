import {
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@antoniobenincasa/ui';
import { Clapperboard, MoreVertical, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { WatchlistItemProps } from './watchlist-item-props';

interface WatchlistItemMenuProps extends WatchlistItemProps {
	className?: string;
	/** Hides "Log Movie" where the item already shows it as a button. */
	logItemClassName?: string;
}

export const WatchlistItemMenu = ({
	item,
	isRemoving,
	onLog,
	onRemove,
	className,
	logItemClassName,
}: WatchlistItemMenuProps) => {
	const { t } = useTranslation();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button
					type="button"
					variant="ghost"
					size="icon"
					disabled={isRemoving}
					aria-busy={isRemoving}
					aria-label={t('WatchlistItem.moreOptions', { title: item.title })}
					className={className}
				>
					<MoreVertical aria-hidden="true" className="size-5" />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" collisionPadding={8}>
				<DropdownMenuItem
					className={logItemClassName}
					onClick={() => onLog(item)}
				>
					<Clapperboard aria-hidden="true" />
					{t('WatchlistItem.logMovie')}
				</DropdownMenuItem>
				<DropdownMenuItem variant="destructive" onClick={() => onRemove(item)}>
					<Trash2 aria-hidden="true" />
					{t('WatchlistItem.remove')}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
