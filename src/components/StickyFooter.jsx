/**
 * Sticky action footer whose shadow appears only while pinned.
 */
import { useEffect, useRef, useState } from '@wordpress/element';

export default function StickyFooter( { children, className = '' } ) {
	const footerRef = useRef( null );
	const sentinelRef = useRef( null );
	const [ stuck, setStuck ] = useState( false );

	useEffect( () => {
		const footer = footerRef.current;
		const sentinel = sentinelRef.current;
		const scrollRoot = footer?.closest( '.components-modal__content' );

		if (
			! sentinel ||
			! scrollRoot ||
			'function' !== typeof window.IntersectionObserver
		) {
			return undefined;
		}

		const observer = new window.IntersectionObserver(
			( [ entry ] ) => {
				const rootBottom =
					entry.rootBounds?.bottom ??
					scrollRoot.getBoundingClientRect().bottom;
				const naturalPositionIsBelow =
					! entry.isIntersecting &&
					entry.boundingClientRect.top >= rootBottom;

				setStuck( naturalPositionIsBelow );
			},
			{
				root: scrollRoot,
				rootMargin: '0px 0px 24px 0px',
				threshold: 0,
			}
		);

		observer.observe( sentinel );

		return () => observer.disconnect();
	}, [] );

	return (
		<>
			<div
				ref={ footerRef }
				className={ `${ className }${ stuck ? ' is-stuck' : '' }` }
			>
				{ children }
			</div>
			<span
				ref={ sentinelRef }
				className="wps-sticky-footer__sentinel"
				aria-hidden="true"
			/>
		</>
	);
}
