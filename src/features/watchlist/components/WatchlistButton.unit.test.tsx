import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { alien, arrival } from '../models/watchlist.test-utils';

const { getStatus, add, remove, notify } = vi.hoisted(() => ({
	getStatus: vi.fn(),
	add: vi.fn(),
	remove: vi.fn(),
	notify: vi.fn(),
}));

vi.mock('../repositories', () => ({
	getWatchlistStatus: getStatus,
	addToWatchlist: add,
	removeFromWatchlist: remove,
	listWatchlist: vi.fn(),
}));
vi.mock('@/features/logs/repositories', () => ({
	createLog: vi.fn(),
	updateLog: vi.fn(),
	deleteLog: vi.fn(),
}));
vi.mock('react-i18next', () => ({
	useTranslation: () => ({
		t: (key: string, values?: { date?: string }) =>
			values?.date ? `${key} ${values.date}` : key,
		i18n: { language: 'en-US', resolvedLanguage: 'en-US' },
	}),
}));
vi.mock('@antoniobenincasa/ui', async (original) => ({
	...(await original<typeof import('@antoniobenincasa/ui')>()),
	useNotification: () => ({ notify }),
}));

import { useMovieLogDialogStore } from '@/features/logs/stores';
import { useWatchlistStatusStore } from '../stores';
import { WatchlistButton } from './WatchlistButton';

const addButton = () => screen.findByRole('button', { name: /\.add$/ });
const removeButton = () => screen.findByRole('button', { name: /\.remove$/ });

describe('WatchlistButton', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		useWatchlistStatusStore.getState().reset();
	});

	it('shows a placeholder until the status is known', async () => {
		getStatus.mockResolvedValue({
			movieId: alien.movieId,
			inWatchlist: false,
			addedAt: null,
		});

		render(<WatchlistButton movieId={alien.movieId} />);

		expect(screen.queryByRole('button')).not.toBeInTheDocument();
		expect(await addButton()).toHaveTextContent('WatchlistButton.add');
	});

	it('adds and then removes the movie', async () => {
		getStatus.mockResolvedValue({
			movieId: alien.movieId,
			inWatchlist: false,
			addedAt: null,
		});
		render(<WatchlistButton movieId={alien.movieId} showAddedAt={true} />);

		await userEvent.click(await addButton());

		expect(add).toHaveBeenCalledWith(alien.movieId);
		expect(await removeButton()).toHaveTextContent(
			'WatchlistButton.inWatchlist'
		);
		expect(screen.getByText(/WatchlistButton.added/)).toBeInTheDocument();

		await userEvent.click(await removeButton());

		expect(remove).toHaveBeenCalledWith(alien.movieId);
		expect(await addButton()).toBeInTheDocument();
		expect(screen.queryByText(/WatchlistButton.added/)).not.toBeInTheDocument();
	});

	it('shows when the movie was added', async () => {
		getStatus.mockResolvedValue({
			movieId: alien.movieId,
			inWatchlist: true,
			addedAt: alien.addedAt,
		});

		render(<WatchlistButton movieId={alien.movieId} showAddedAt={true} />);

		expect(
			await screen.findByText('WatchlistButton.added Dec 19, 2026')
		).toBeInTheDocument();
	});

	it('does not show when the movie was added if showAddedAt is false', async () => {
		getStatus.mockResolvedValue({
			movieId: alien.movieId,
			inWatchlist: true,
			addedAt: alien.addedAt,
		});

		render(<WatchlistButton movieId={alien.movieId} showAddedAt={false} />);

		expect(screen.queryByTestId('added-at')).not.toBeInTheDocument();
	});

	it.each([
		{ inWatchlist: false, find: addButton, error: 'WatchlistButton.addError' },
		{
			inWatchlist: true,
			find: removeButton,
			error: 'WatchlistButton.removeError',
		},
	])('reports $error and keeps the current state', async ({
		inWatchlist,
		find,
		error,
	}) => {
		getStatus.mockResolvedValue({
			movieId: alien.movieId,
			inWatchlist,
			addedAt: inWatchlist ? alien.addedAt : null,
		});
		add.mockRejectedValue(new Error('offline'));
		remove.mockRejectedValue(new Error('offline'));
		render(<WatchlistButton movieId={alien.movieId} />);

		await userEvent.click(await find());

		await waitFor(() =>
			expect(notify).toHaveBeenCalledWith({ variant: 'danger', message: error })
		);
		expect(await find()).toBeInTheDocument();
	});

	it('offers to add the movie when the status cannot be loaded', async () => {
		getStatus.mockRejectedValue(new Error('offline'));

		render(<WatchlistButton movieId={alien.movieId} />);

		expect(await addButton()).toBeInTheDocument();
	});

	it('reloads the status after a log is saved and when the movie changes', async () => {
		getStatus.mockImplementation(async (movieId: string) => ({
			movieId,
			inWatchlist: getStatus.mock.calls.length === 1,
			addedAt: null,
		}));
		const { rerender } = render(<WatchlistButton movieId={alien.movieId} />);
		await removeButton();

		act(() => useMovieLogDialogStore.getState().triggerUpdate());
		expect(await addButton()).toBeInTheDocument();
		expect(getStatus).toHaveBeenCalledTimes(2);

		rerender(<WatchlistButton movieId={arrival.movieId} />);
		await addButton();
		expect(getStatus).toHaveBeenLastCalledWith(arrival.movieId);
	});
});
