/**
 * Media Library Organizer help panel.
 */
import { __ } from '@wordpress/i18n';

export default function MediaOrganizerPanel() {
	return (
		<div className="wps-panel">
			<p className="wps-muted">
				{ __( 'Manage unlimited folders from Media → Library (sidebar on List & Grid views).', 'wp-superpowers' ) }
			</p>
		</div>
	);
}
