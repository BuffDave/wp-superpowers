/**
 * Missing alt text cleanup tools.
 */
import { useEffect, useState } from '@wordpress/element';
import { Button, Spinner, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { fetchMediaAltText, saveMediaAltText } from '../../api/modules';
import useBusyAction from '../../hooks/useBusyAction';
import useNotice from '../../hooks/useNotice';
import NoticeBanner from '../NoticeBanner';

export default function MissingAltTextPanel() {
	const [ altItems, setAltItems ] = useState( [] );
	const [ altValues, setAltValues ] = useState( {} );
	const [ loading, setLoading ] = useState( true );
	const { notice, dismissNotice, showError, showSuccess } = useNotice();
	const { busy, busyKey: busyId, run } = useBusyAction( ( error ) =>
		showError( error, __( 'Could not update media.', 'wp-superpowers' ) )
	);

	useEffect( () => {
		let active = true;
		setLoading( true );
		dismissNotice();
		fetchMediaAltText()
			.then( ( data ) => {
				if ( ! active ) {
					return;
				}
				const items = data.items || [];
				setAltItems( items );
				setAltValues( Object.fromEntries( items.map( ( item ) => [ item.id, item.alt || '' ] ) ) );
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

	const saveAlt = ( id ) =>
		run( async () => {
			await saveMediaAltText( id, altValues[ id ] || '' );
			setAltItems( ( current ) => current.filter( ( item ) => item.id !== id ) );
			showSuccess( __( 'Alt text saved.', 'wp-superpowers' ) );
		}, id, ( error ) =>
			showError( error, __( 'Could not save alt text.', 'wp-superpowers' ) )
		);

	return (
		<div className="wps-panel">
			<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
			{ loading && <div className="wps-loading-inline"><Spinner /></div> }
			{ ! loading && (
				<div className="wps-table-wrap">
					<table className="wps-table">
						<thead><tr><th>{ __( 'Preview', 'wp-superpowers' ) }</th><th>{ __( 'Title', 'wp-superpowers' ) }</th><th>{ __( 'Alt text', 'wp-superpowers' ) }</th><th><span className="screen-reader-text">{ __( 'Actions', 'wp-superpowers' ) }</span></th></tr></thead>
						<tbody>
							{ ! altItems.length && <tr><td colSpan="4">{ __( 'No images missing alt text.', 'wp-superpowers' ) }</td></tr> }
							{ altItems.map( ( item ) => (
								<tr key={ item.id }>
									<td>{ item.thumb && <img className="wps-media-thumb" src={ item.thumb } alt="" width="48" height="48" /> }</td>
									<td>{ item.title }</td>
									<td><TextControl label={ __( 'Alt text', 'wp-superpowers' ) } hideLabelFromVision value={ altValues[ item.id ] || '' } onChange={ ( value ) => setAltValues( ( current ) => ( { ...current, [ item.id ]: value } ) ) } __nextHasNoMarginBottom /></td>
									<td><Button variant="secondary" onClick={ () => saveAlt( item.id ) } isBusy={ busyId === item.id } disabled={ busy }>{ __( 'Save', 'wp-superpowers' ) }</Button></td>
								</tr>
							) ) }
						</tbody>
					</table>
				</div>
			) }
		</div>
	);
}
