/**
 * Unused media cleanup tools.
 */
import { useEffect, useState } from '@wordpress/element';
import { Button, Spinner } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { deleteMediaUnused, fetchMediaUnused } from '../../api/modules';
import useBusyAction from '../../hooks/useBusyAction';
import useNotice from '../../hooks/useNotice';
import NoticeBanner from '../NoticeBanner';

export default function UnusedMediaPanel() {
	const [ unused, setUnused ] = useState( [] );
	const [ loading, setLoading ] = useState( true );
	const { notice, dismissNotice, showError, showSuccess } = useNotice();
	const { busy, busyKey: busyId, run } = useBusyAction( ( error ) =>
		showError( error, __( 'Could not update media.', 'wp-superpowers' ) )
	);

	useEffect( () => {
		let active = true;
		setLoading( true );
		dismissNotice();
		fetchMediaUnused()
			.then( ( data ) => {
				if ( active ) {
					setUnused( data.items || [] );
				}
			} )
			.catch( ( error ) => {
				if ( active ) {
					showError( error, __( 'Could not load media.', 'wp-superpowers' ) );
				}
			} )
			.finally( () => {
				if ( active ) {
					setLoading( false );
				}
			} );
		return () => {
			active = false;
		};
	}, [ dismissNotice, showError ] );

	const removeUnused = ( id ) => {
		if ( ! window.confirm( __( 'Permanently delete this file?', 'wp-superpowers' ) ) ) {
			return;
		}
		run( async () => {
			await deleteMediaUnused( id );
			setUnused( ( current ) => current.filter( ( item ) => item.id !== id ) );
			showSuccess( __( 'Media file deleted.', 'wp-superpowers' ) );
		}, id, ( error ) =>
			showError( error, __( 'Could not delete the media file.', 'wp-superpowers' ) )
		);
	};

	return (
		<div className="wps-panel">
			<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
			{ loading && <div className="wps-loading-inline"><Spinner /></div> }
			{ ! loading && (
				<div className="wps-table-wrap">
					<table className="wps-table">
						<thead><tr><th>{ __( 'Preview', 'wp-superpowers' ) }</th><th>{ __( 'Title', 'wp-superpowers' ) }</th><th>{ __( 'MIME', 'wp-superpowers' ) }</th><th><span className="screen-reader-text">{ __( 'Actions', 'wp-superpowers' ) }</span></th></tr></thead>
						<tbody>
							{ ! unused.length && <tr><td colSpan="4">{ __( 'No unused media found (scanned recent attachments).', 'wp-superpowers' ) }</td></tr> }
							{ unused.map( ( item ) => (
								<tr key={ item.id }>
									<td>{ item.thumb && <img className="wps-media-thumb" src={ item.thumb } alt="" width="48" height="48" /> }</td>
									<td><a href={ item.url } target="_blank" rel="noreferrer">{ item.title }</a></td>
									<td>{ item.mime }</td>
									<td><Button isDestructive variant="tertiary" onClick={ () => removeUnused( item.id ) } isBusy={ busyId === item.id } disabled={ busy }>{ __( 'Delete', 'wp-superpowers' ) }</Button></td>
								</tr>
							) ) }
						</tbody>
					</table>
				</div>
			) }
		</div>
	);
}
