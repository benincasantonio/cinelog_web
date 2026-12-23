import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useMovieLogStore } from './movieLogStore';

// Mock the repository functions
vi.mock('../repositories', () => ({
	createLog: vi.fn(),
	deleteLog: vi.fn(),
	updateLog: vi.fn(),
}));

import type { LogCreateResponse } from '../models';
import { createLog, deleteLog, updateLog } from '../repositories';

const mockCreateLog = vi.mocked(createLog);
const mockDeleteLog = vi.mocked(deleteLog);
const mockUpdateLog = vi.mocked(updateLog);

describe('useMovieLogStore', () => {
	// Mock console.error to suppress expected error logs during tests
	const consoleErrorSpy = vi
		.spyOn(console, 'error')
		.mockImplementation(() => undefined);

	beforeEach(() => {
		vi.clearAllMocks();
		// Reset the store before each test
		const { result } = renderHook(() => useMovieLogStore());
		act(() => {
			result.current.clearError();
		});
	});

	afterEach(() => {
		consoleErrorSpy.mockClear();
	});

	describe('initial state', () => {
		it('should have isLoading as false initially', () => {
			const { result } = renderHook(() => useMovieLogStore());
			expect(result.current.isLoading).toBe(false);
		});

		it('should have error as null initially', () => {
			const { result } = renderHook(() => useMovieLogStore());
			expect(result.current.error).toBeNull();
		});

		it('should have isDeleteMovieLogLoading as false initially', () => {
			const { result } = renderHook(() => useMovieLogStore());
			expect(result.current.isDeleteMovieLogLoading).toBe(false);
		});
	});

	describe('createLog', () => {
		const mockLogData = {
			movieId: 'a0000000-0000-4000-8000-000000000550',
			dateWatched: '2024-01-09',
			watchedWhere: 'cinema' as const,
		};

		it('should set isLoading to true while creating log', async () => {
			mockCreateLog.mockImplementation(
				() => new Promise((resolve) => setTimeout(resolve, 100))
			);

			const { result } = renderHook(() => useMovieLogStore());

			act(() => {
				result.current.createLog(mockLogData);
			});

			expect(result.current.isLoading).toBe(true);
		});

		it('should set isLoading to false after successful create', async () => {
			mockCreateLog.mockResolvedValueOnce({
				id: '1',
				...mockLogData,
			} as LogCreateResponse);

			const { result } = renderHook(() => useMovieLogStore());

			await act(async () => {
				await result.current.createLog(mockLogData);
			});

			expect(result.current.isLoading).toBe(false);
			expect(result.current.error).toBeNull();
		});

		it('returns the created log', async () => {
			const created: LogCreateResponse = {
				id: '1',
				...mockLogData,
				removedFromWatchlist: true,
			};
			mockCreateLog.mockResolvedValueOnce(created);

			await expect(
				useMovieLogStore.getState().createLog(mockLogData)
			).resolves.toEqual(created);
		});

		it('should set error on failed create', async () => {
			const errorMessage = 'Network error';
			mockCreateLog.mockRejectedValueOnce(new Error(errorMessage));

			const { result } = renderHook(() => useMovieLogStore());

			await act(async () => {
				try {
					await result.current.createLog(mockLogData);
				} catch {
					// Expected to throw
				}
			});

			expect(result.current.isLoading).toBe(false);
			expect(result.current.error).toBe(errorMessage);
		});

		it('should throw error on failed create', async () => {
			const errorMessage = 'Network error';
			mockCreateLog.mockRejectedValueOnce(new Error(errorMessage));

			const { result } = renderHook(() => useMovieLogStore());

			await expect(
				act(async () => {
					await result.current.createLog(mockLogData);
				})
			).rejects.toThrow(errorMessage);
		});

		it('should set default error message when error is not an Error instance', async () => {
			mockCreateLog.mockRejectedValueOnce('Unknown error');

			const { result } = renderHook(() => useMovieLogStore());

			await act(async () => {
				try {
					await result.current.createLog(mockLogData);
				} catch {
					// Expected to throw
				}
			});

			expect(result.current.error).toBe('Failed to create movie log');
		});
	});

	describe('updateLog', () => {
		const movieId = 'movie-1';
		const mockUpdateData = {
			dateWatched: '2024-01-10',
			watchedWhere: 'streaming' as const,
		};

		it('should set isLoading to true while updating log', async () => {
			mockUpdateLog.mockImplementation(
				() => new Promise((resolve) => setTimeout(resolve, 100))
			);

			const { result } = renderHook(() => useMovieLogStore());

			act(() => {
				result.current.updateLog(movieId, mockUpdateData);
			});

			expect(result.current.isLoading).toBe(true);
		});

		it('should set isLoading to false after successful update', async () => {
			mockUpdateLog.mockResolvedValueOnce({
				id: movieId,
				...mockUpdateData,
			} as LogCreateResponse);

			const { result } = renderHook(() => useMovieLogStore());

			await act(async () => {
				await result.current.updateLog(movieId, mockUpdateData);
			});

			expect(result.current.isLoading).toBe(false);
			expect(result.current.error).toBeNull();
		});

		it('should set error on failed update', async () => {
			const errorMessage = 'Update failed';
			mockUpdateLog.mockRejectedValueOnce(new Error(errorMessage));

			const { result } = renderHook(() => useMovieLogStore());

			await act(async () => {
				try {
					await result.current.updateLog(movieId, mockUpdateData);
				} catch {
					// Expected to throw
				}
			});

			expect(result.current.isLoading).toBe(false);
			expect(result.current.error).toBe(errorMessage);
		});

		it('should throw error on failed update', async () => {
			const errorMessage = 'Update failed';
			mockUpdateLog.mockRejectedValueOnce(new Error(errorMessage));

			const { result } = renderHook(() => useMovieLogStore());

			await expect(
				act(async () => {
					await result.current.updateLog(movieId, mockUpdateData);
				})
			).rejects.toThrow(errorMessage);
		});

		it('should set default error message when error is not an Error instance', async () => {
			mockUpdateLog.mockRejectedValueOnce('Unknown error');

			const { result } = renderHook(() => useMovieLogStore());

			await act(async () => {
				try {
					await result.current.updateLog(movieId, mockUpdateData);
				} catch {
					// Expected to throw
				}
			});

			expect(result.current.error).toBe('Failed to update movie log');
		});
	});

	describe('deleteLog', () => {
		const logId = 'log-1';

		it('should set isDeleteMovieLogLoading to true while deleting log', async () => {
			mockDeleteLog.mockImplementation(
				() => new Promise((resolve) => setTimeout(resolve, 100))
			);

			const { result } = renderHook(() => useMovieLogStore());

			act(() => {
				result.current.deleteLog(logId);
			});

			expect(result.current.isDeleteMovieLogLoading).toBe(true);
		});

		it('should set isDeleteMovieLogLoading to false after successful delete', async () => {
			mockDeleteLog.mockResolvedValueOnce(undefined);

			const { result } = renderHook(() => useMovieLogStore());

			await act(async () => {
				await result.current.deleteLog(logId);
			});

			expect(result.current.isDeleteMovieLogLoading).toBe(false);
			expect(result.current.error).toBeNull();
		});

		it('should set error on failed delete', async () => {
			const errorMessage = 'Delete failed';
			mockDeleteLog.mockRejectedValueOnce(new Error(errorMessage));

			const { result } = renderHook(() => useMovieLogStore());

			await act(async () => {
				try {
					await result.current.deleteLog(logId);
				} catch {
					// Expected to throw
				}
			});

			expect(result.current.isDeleteMovieLogLoading).toBe(false);
			expect(result.current.error).toBe(errorMessage);
		});

		it('should throw error on failed delete', async () => {
			const errorMessage = 'Delete failed';
			mockDeleteLog.mockRejectedValueOnce(new Error(errorMessage));

			const { result } = renderHook(() => useMovieLogStore());

			await expect(
				act(async () => {
					await result.current.deleteLog(logId);
				})
			).rejects.toThrow(errorMessage);
		});

		it('should set default error message when error is not an Error instance', async () => {
			mockDeleteLog.mockRejectedValueOnce('Unknown error');

			const { result } = renderHook(() => useMovieLogStore());

			await act(async () => {
				try {
					await result.current.deleteLog(logId);
				} catch {
					// Expected to throw
				}
			});

			expect(result.current.error).toBe('Failed to delete movie log');
		});
	});

	describe('clearError', () => {
		it('should clear error', async () => {
			mockCreateLog.mockRejectedValueOnce(new Error('Some error'));

			const { result } = renderHook(() => useMovieLogStore());

			await act(async () => {
				try {
					await result.current.createLog({
						movieId: 'a0000000-0000-4000-8000-000000000550',
						dateWatched: '2024-01-09',
					});
				} catch {
					// Expected to throw
				}
			});

			expect(result.current.error).not.toBeNull();

			act(() => {
				result.current.clearError();
			});

			expect(result.current.error).toBeNull();
		});
	});
});
