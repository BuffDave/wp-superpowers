/**
 * Consistent notices for panels and async loaders.
 */
import { Notice } from '@wordpress/components';

export default function NoticeBanner( { notice, onRemove, className } ) {
	if ( ! notice ) {
		return null;
	}

	const normalized =
		typeof notice === 'string'
			? { status: 'error', text: notice }
			: notice;

	return (
		<Notice
			status={ normalized.status || 'info' }
			isDismissible={ !! onRemove }
			onRemove={ onRemove }
			className={ className }
		>
			{ normalized.text }
		</Notice>
	);
}
