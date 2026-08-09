import { useState } from '@wordpress/element';
import { Button, TextareaControl } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { fetchBackupExport, importBackup } from '../../api/modules';
import useBusyAction from '../../hooks/useBusyAction';
import useNotice from '../../hooks/useNotice';
import NoticeBanner from '../NoticeBanner';

export default function BackupPanel() {
	const [ importJson, setImportJson ] = useState( '' );
	const { notice, dismissNotice, showError, showSuccess } = useNotice();
	const { busy, run } = useBusyAction();
	const doExport = () => run( async () => {
		const data = await fetchBackupExport();
		const url = URL.createObjectURL( new Blob( [ JSON.stringify( data, null, 2 ) ], { type: 'application/json' } ) );
		const link = document.createElement( 'a' );
		link.href = url;
		link.download = `wp-superpowers-export-${ Date.now() }.json`;
		link.click();
		URL.revokeObjectURL( url );
		showSuccess( __( 'Export downloaded.', 'wp-superpowers' ) );
	}, true, ( caught ) =>
		showError( caught, __( 'Could not download the export.', 'wp-superpowers' ) )
	);
	const doImport = () => run( async () => {
		const next = await importBackup( JSON.parse( importJson ) );
		showSuccess( sprintf(
			/* translators: 1: imported posts, 2: imported settings */
			__( 'Imported posts: %1$d, settings: %2$d', 'wp-superpowers' ),
			next.imported_posts,
			next.imported_settings
		) );
	}, true, ( caught ) =>
		showError( caught, __( 'Invalid JSON or import failed.', 'wp-superpowers' ) )
	);
	return (
		<div className="wps-panel">
			<p className="wps-muted">{ __( 'Exports posts/pages and Superpowers settings as JSON. This is not a full site backup.', 'wp-superpowers' ) }</p>
			<Button variant="primary" onClick={ doExport } isBusy={ busy } disabled={ busy }>{ __( 'Download export', 'wp-superpowers' ) }</Button>
			<hr />
			<TextareaControl label={ __( 'Paste import JSON', 'wp-superpowers' ) } value={ importJson } onChange={ setImportJson } rows={ 8 } __nextHasNoMarginBottom />
			<Button variant="secondary" onClick={ doImport } isBusy={ busy } disabled={ busy || ! importJson }>{ __( 'Import', 'wp-superpowers' ) }</Button>
			<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
		</div>
	);
}
