import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({
	useTranslation: () => ({ t: (key: string) => key }),
}));

import { WatchlistViewToggle } from './WatchlistViewToggle';

describe('WatchlistViewToggle', () => {
	it('marks the current view and reports the chosen one', async () => {
		const onChange = vi.fn();
		render(<WatchlistViewToggle view="list" onChange={onChange} />);

		expect(
			screen.getByRole('group', { name: 'WatchlistViewToggle.label' })
		).toBeInTheDocument();
		expect(
			screen.getByRole('button', { name: 'WatchlistViewToggle.list' })
		).toHaveAttribute('aria-pressed', 'true');
		const grid = screen.getByRole('button', {
			name: 'WatchlistViewToggle.grid',
		});
		expect(grid).toHaveAttribute('aria-pressed', 'false');

		await userEvent.click(grid);

		expect(onChange).toHaveBeenCalledWith('grid');
	});
});
