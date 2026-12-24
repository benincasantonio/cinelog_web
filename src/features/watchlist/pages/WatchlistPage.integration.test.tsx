import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '@/lib/locales/i18n';
import { alien, arrival } from '../models/watchlist.test-utils';

const { list, remove, notify } = vi.hoisted(() => ({
	list: vi.fn(),
	remove: vi.fn(),
	notify: vi.fn(),
}));

vi.mock('../repositories', () => ({
	listWatchlist: list,
	removeFromWatchlist: remove,
	getWatchlistStatus: vi.fn(),
	addToWatchlist: vi.fn(),
}));
vi.mock('@antoniobenincasa/ui', async (original) => ({
	...(await original<typeof import('@antoniobenincasa/ui')>()),
	useNotification: () => ({ notify }),
}));

import { useMovieLogDialogStore } from '@/features/logs/stores';
import { useWatchlistStore } from '../stores';
import WatchlistPage from './WatchlistPage';

const renderPage = () =>
	render(
		<MemoryRouter>
			<WatchlistPage />
		</MemoryRouter>
	);

const movie = async (title: string) => {
	const link = await screen.findByRole('link', { name: title });
	return within(link.closest('li') as HTMLElement);
};

const openMenu = async (title: string) =>
	userEvent.click(
		(await movie(title)).getByRole('button', {
			name: `More options for ${title}`,
		})
	);

describe('WatchlistPage', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		localStorage.removeItem('cinelog-watchlist-view');
		useWatchlistStore.getState().reset();
		useMovieLogDialogStore.getState().close();
		list.mockResolvedValue({ items: [alien, arrival], nextCursor: null });
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('shows each movie with its year, added date and details link', async () => {
		renderPage();

		const first = await movie('Alien');
		expect(first.getByRole('link', { name: 'Alien' })).toHaveAttribute(
			'href',
			`/movies/${alien.movieId}`
		);
		expect(first.getByText('1979')).toBeInTheDocument();
		expect(first.getByText('Added Dec 19, 2026')).toBeInTheDocument();

		const second = await movie('Arrival');
		expect(second.getByText('No Image')).toBeInTheDocument();
		expect(second.getByText('Added Dec 14, 2026')).toBeInTheDocument();
	});

	it('switches between list and grid and keeps the same movies', async () => {
		const { unmount } = renderPage();
		await movie('Alien');

		await userEvent.click(screen.getByRole('button', { name: 'Grid view' }));

		expect(screen.getByRole('button', { name: 'Grid view' })).toHaveAttribute(
			'aria-pressed',
			'true'
		);
		expect((await movie('Alien')).getByText('1979')).toBeInTheDocument();
		expect(
			(await movie('Arrival')).getByText('Added Dec 14, 2026')
		).toBeInTheDocument();
		expect(list).toHaveBeenCalledOnce();

		unmount();
		renderPage();
		await movie('Alien');
		expect(screen.getByRole('button', { name: 'Grid view' })).toHaveAttribute(
			'aria-pressed',
			'true'
		);
	});

	it.each([
		'list',
		'grid',
	])('removes a movie from the %s view', async (view) => {
		localStorage.setItem('cinelog-watchlist-view', view);
		renderPage();

		await openMenu('Alien');
		await userEvent.click(
			screen.getByRole('menuitem', { name: 'Remove from watchlist' })
		);

		await waitFor(() =>
			expect(
				screen.queryByRole('link', { name: 'Alien' })
			).not.toBeInTheDocument()
		);
		expect(remove).toHaveBeenCalledWith(alien.movieId);
		expect(notify).toHaveBeenCalledWith({
			variant: 'success',
			message: 'Alien was removed from your watchlist.',
		});
		expect(screen.getByRole('link', { name: 'Arrival' })).toBeInTheDocument();
	});

	it('keeps the movie and reports a failed removal', async () => {
		remove.mockRejectedValue(new Error('offline'));
		renderPage();

		await openMenu('Alien');
		await userEvent.click(
			screen.getByRole('menuitem', { name: 'Remove from watchlist' })
		);

		await waitFor(() =>
			expect(notify).toHaveBeenCalledWith({
				variant: 'danger',
				message: 'Could not remove Alien from your watchlist.',
			})
		);
		expect(screen.getByRole('link', { name: 'Alien' })).toBeInTheDocument();
	});

	it.each([
		'list',
		'grid',
	])('opens the log dialog for the movie from the %s menu', async (view) => {
		localStorage.setItem('cinelog-watchlist-view', view);
		renderPage();

		await openMenu('Alien');
		await userEvent.click(screen.getByRole('menuitem', { name: 'Log Movie' }));

		expect(useMovieLogDialogStore.getState()).toMatchObject({
			isOpen: true,
			prefilledMovie: { movieId: alien.movieId, title: 'Alien' },
		});
	});

	it('opens the log dialog from the row button', async () => {
		renderPage();

		await userEvent.click(
			(await movie('Arrival')).getByRole('button', { name: 'Log Movie' })
		);

		expect(useMovieLogDialogStore.getState().prefilledMovie).toEqual({
			movieId: arrival.movieId,
			title: 'Arrival',
		});
	});

	it('shows the empty state without the view switch', async () => {
		list.mockResolvedValue({ items: [], nextCursor: null });
		renderPage();

		expect(
			await screen.findByText('Your watchlist is empty')
		).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Search movies' })).toHaveAttribute(
			'href',
			'/search'
		);
		expect(
			screen.queryByRole('button', { name: 'Grid view' })
		).not.toBeInTheDocument();
	});

	it('shows the empty state after the last movie leaves', async () => {
		list.mockResolvedValue({ items: [alien], nextCursor: null });
		renderPage();
		await movie('Alien');

		act(() => useWatchlistStore.getState().dropMovie(alien.movieId));

		expect(screen.getByText('Your watchlist is empty')).toBeInTheDocument();
	});

	it('retries after the first page fails', async () => {
		list.mockRejectedValueOnce(new Error('offline'));
		renderPage();

		expect(await screen.findByRole('alert')).toHaveTextContent(
			'Failed to load your watchlist'
		);
		await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

		expect(await screen.findByRole('link', { name: 'Alien' })).toBeVisible();
	});

	it('loads more with the button and retries a failed page', async () => {
		list
			.mockResolvedValueOnce({ items: [alien], nextCursor: 'next' })
			.mockRejectedValueOnce(new Error('offline'))
			.mockResolvedValueOnce({ items: [arrival], nextCursor: null });
		renderPage();

		await userEvent.click(
			await screen.findByRole('button', { name: 'Load more' })
		);
		expect(await screen.findByRole('alert')).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Alien' })).toBeInTheDocument();

		await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

		expect(
			await screen.findByRole('link', { name: 'Arrival' })
		).toBeInTheDocument();
		expect(list).toHaveBeenLastCalledWith({ cursor: 'next' });
		expect(
			screen.queryByRole('button', { name: 'Load more' })
		).not.toBeInTheDocument();
	});

	it('loads more when the end of the list scrolls into view', async () => {
		let reachEnd!: () => void;
		vi.stubGlobal(
			'IntersectionObserver',
			class {
				constructor(callback: (entries: unknown[]) => void) {
					reachEnd = () => callback([{ isIntersecting: true }]);
				}
				observe = vi.fn();
				disconnect = vi.fn();
			}
		);
		list
			.mockResolvedValueOnce({ items: [alien], nextCursor: 'next' })
			.mockResolvedValueOnce({ items: [arrival], nextCursor: null });
		renderPage();
		await movie('Alien');

		act(() => reachEnd());

		expect(
			await screen.findByRole('link', { name: 'Arrival' })
		).toBeInTheDocument();
	});
});
