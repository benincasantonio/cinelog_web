import type { WatchlistItem } from '../models';

export interface WatchlistItemProps {
	item: WatchlistItem;
	isRemoving: boolean;
	onLog: (item: WatchlistItem) => void;
	onRemove: (item: WatchlistItem) => void;
}
