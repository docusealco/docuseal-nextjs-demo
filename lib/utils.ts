const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'long', day: '2-digit', year: 'numeric', timeZone: 'UTC' })
const shortDateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', timeZone: 'UTC' })
const dateTimeFormat = new Intl.DateTimeFormat('en-US', {
	month: 'short',
	day: 'numeric',
	hour: 'numeric',
	minute: '2-digit',
	timeZone: 'UTC',
})
const listFormat = new Intl.ListFormat('en', { type: 'conjunction' })

export function formatDate(date: Date) {
	return dateFormat.format(date)
}

export function formatShortDate(date: Date) {
	return shortDateFormat.format(date)
}

export function formatDateTime(date: Date) {
	return dateTimeFormat.format(date)
}

export function formatList(items: string[]) {
	return listFormat.format(items)
}

export function toDateInputValue(date: Date) {
	return date.toISOString().slice(0, 10)
}

export function today() {
	return new Date(toDateInputValue(new Date()))
}

export function addMonths(date: Date, months: number) {
	const result = new Date(date)
	const day = result.getUTCDate()

	result.setUTCDate(1)
	result.setUTCMonth(result.getUTCMonth() + months)
	result.setUTCDate(
		Math.min(day, new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate()),
	)

	return result
}
