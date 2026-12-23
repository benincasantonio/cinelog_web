import {
	Button,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	useNotification,
} from '@antoniobenincasa/ui';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMovieLogDialogStore } from '../stores';
import { useMovieLogStore } from '../stores/movieLogStore';
import { MovieLogForm } from './MovieLogForm';

export const CreateMovieLogDialog = () => {
	const { t } = useTranslation();
	const { notify } = useNotification();
	const [readySession, setReadySession] = useState<number | null>(null);
	const sessionId = useMovieLogDialogStore((state) => state.sessionId);
	const onReadyChange = useCallback(
		(ready: boolean) => setReadySession(ready ? sessionId : null),
		[sessionId]
	);
	const isOpen = useMovieLogDialogStore((state) => state.isOpen);
	const close = useMovieLogDialogStore((state) => state.close);

	const movieToEdit = useMovieLogDialogStore((state) => state.movieToEdit);
	const isFormLoading = useMovieLogStore((state) => state.isLoading);

	const editMode = !!movieToEdit;

	const submitText = editMode
		? t('CreateMovieLogDialog.submitUpdate')
		: t('CreateMovieLogDialog.submitCreate');

	const submittingText = editMode
		? t('CreateMovieLogDialog.submittingUpdate')
		: t('CreateMovieLogDialog.submittingCreate');

	const onOpenChange = (open: boolean) => {
		if (!open) {
			close();
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent
				showCloseButton
				className="w-full max-w-106.25 sm:max-w-lg max-[360px]:px-5 max-h-[calc(100dvh-2rem)] overflow-y-auto"
			>
				<DialogHeader>
					<DialogTitle>
						{editMode
							? t('CreateMovieLogDialog.titleUpdate')
							: t('CreateMovieLogDialog.titleCreate')}
					</DialogTitle>
					<DialogDescription>
						{t('CreateMovieLogDialog.description')}
					</DialogDescription>
				</DialogHeader>

				<MovieLogForm
					key={sessionId}
					formId="log-movie-form"
					showSubmitButton={false}
					onReadyChange={onReadyChange}
					onSuccess={(createdLog) => {
						close();
						if (createdLog?.removedFromWatchlist) {
							notify({
								variant: 'success',
								message: t('CreateMovieLogDialog.removedFromWatchlist'),
							});
						}
					}}
				/>

				<DialogFooter>
					<DialogClose asChild>
						<Button variant="secondary">
							{t('CreateMovieLogDialog.close')}
						</Button>
					</DialogClose>
					<Button
						form="log-movie-form"
						type="submit"
						disabled={isFormLoading || readySession !== sessionId}
					>
						{isFormLoading ? submittingText : submitText}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
