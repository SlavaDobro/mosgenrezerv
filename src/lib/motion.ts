import type { Attachment } from 'svelte/attachments';

/** Ставит класс is-in, когда блок первый раз показался на экране. */
export function inview(margin = '0px 0px -15% 0px'): Attachment<HTMLElement> {
	return (node) => {
		if (typeof IntersectionObserver === 'undefined') {
			node.classList.add('is-in');
			return;
		}
		const io = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting)) {
					node.classList.add('is-in');
					io.disconnect();
				}
			},
			{ rootMargin: margin }
		);
		io.observe(node);
		return () => io.disconnect();
	};
}
