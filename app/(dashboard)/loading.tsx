export default function Loading() {
	return (
		<div className="flex justify-center py-16" role="status" aria-label="Loading">
			<span className="size-6 animate-spin rounded-full border-2 border-neutral-300 border-t-black"></span>
		</div>
	)
}
