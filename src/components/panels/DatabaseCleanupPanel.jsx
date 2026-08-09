import { useState } from '@wordpress/element';
import { Button } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { runDatabaseCleanup } from '../../api/modules';
import useBusyAction from '../../hooks/useBusyAction';
import useNotice from '../../hooks/useNotice';
import NoticeBanner from '../NoticeBanner';

export default function DatabaseCleanupPanel() {
	const [ result, setResult ] = useState( null );
	const { notice, dismissNotice, showError } = useNotice();
	const { busy, run } = useBusyAction( ( error ) =>
		showError( error, __( 'Cleanup failed.', 'wp-superpowers' ) )
	);
	const cleanup = () => {
		dismissNotice();
		run( async () => setResult( await runDatabaseCleanup() ) );
	};

	return (
		<div className="wps-panel">
			<p>{ __( 'Remove revisions, trashed posts, spam comments, expired transients, and orphaned post meta.', 'wp-superpowers' ) }</p>
			<Button variant="primary" onClick={ cleanup } disabled={ busy } isBusy={ busy }>{ __( 'Run cleanup', 'wp-superpowers' ) }</Button>
			<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
			{ result && <ul className="wps-stats">
				<li>{ __( 'Revisions:', 'wp-superpowers' ) } { result.revisions }</li>
				<li>{ __( 'Trashed posts:', 'wp-superpowers' ) } { result.trashed }</li>
				<li>{ __( 'Spam comments:', 'wp-superpowers' ) } { result.spam }</li>
				<li>{ __( 'Transients:', 'wp-superpowers' ) } { result.transients }</li>
				<li>{ __( 'Orphaned meta:', 'wp-superpowers' ) } { result.orphaned_meta }</li>
			</ul> }
		</div>
	);
}
