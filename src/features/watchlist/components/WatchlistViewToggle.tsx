import { Button } from '@antoniobenincasa/ui';
import { LayoutGrid, List, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { WATCHLIST_VIEW_VALUES, type WatchlistView } from '../models';

const VIEW_ICONS: Record<WatchlistView, LucideIcon> = {
	list: List,
	grid: LayoutGrid,
};

interface WatchlistViewToggleProps {
	view: WatchlistView;
	onChange: (view: WatchlistView) => void;
}

export const WatchlistViewToggle = ({
	view,
	onChange,
}: WatchlistViewToggleProps) => {
	const { t } = useTranslation();

	return (
		<fieldset
			aria-label={t('WatchlistViewToggle.label')}
			className="flex shrink-0 gap-0.5 rounded-lg border p-0.5"
		>
			{WATCHLIST_VIEW_VALUES.map((value) => {
				const Icon = VIEW_ICONS[value];
				const label = t(`WatchlistViewToggle.${value}`);

				return (
					<Button
						key={value}
						type="button"
						size="icon"
						variant={value === view ? 'default' : 'ghost'}
						aria-label={label}
						aria-pressed={value === view}
						title={label}
						className="size-11 md:size-9"
						onClick={() => onChange(value)}
					>
						<Icon aria-hidden="true" />
					</Button>
				);
			})}
		</fieldset>
	);
};
