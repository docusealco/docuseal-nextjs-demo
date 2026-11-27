import { today } from '@/lib/utils'

export type Status = 'draft' | 'expired' | 'declined' | 'awaiting' | 'opened' | 'started' | 'completed'

type SubmitterTimes = {
	completedAt: Date | null
	declinedAt: Date | null
	startedAt: Date | null
	openedAt: Date | null
}

type SubmissionState = {
	completedAt: Date | null
	expiredAt: Date | null
	submitters: SubmitterTimes[]
}

const SUBMISSION_ORDER: Status[] = ['declined', 'awaiting', 'opened', 'started', 'completed']

function submitterStatus(submitter: SubmitterTimes): Status {
	if (submitter.completedAt) return 'completed'
	if (submitter.declinedAt) return 'declined'
	if (submitter.startedAt) return 'started'
	if (submitter.openedAt) return 'opened'

	return 'awaiting'
}

export function isExpired(submission: { completedAt: Date | null; expiredAt: Date | null }) {
	return Boolean(submission.expiredAt) && !submission.completedAt
}

function submissionStatus(submission: SubmissionState): Status {
	if (isExpired(submission)) return 'expired'

	return submission.submitters
		.map(submitterStatus)
		.sort((a, b) => SUBMISSION_ORDER.indexOf(a) - SUBMISSION_ORDER.indexOf(b))[0]
}

export function documentStatus(document: { submission: SubmissionState | null }): Status {
	return document.submission ? submissionStatus(document.submission) : 'draft'
}

export function isRegistrationOpen(event: { templateId: number | null; archivedAt: Date | null; startsOn: Date }) {
	return event.templateId !== null && !event.archivedAt && event.startsOn >= today()
}
