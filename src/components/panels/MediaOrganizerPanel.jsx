/**
 * Media cleanup tools shown in the module modal.
 */
import { useEffect, useState } from '@wordpress/element';
import { Button, Spinner, TabPanel, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import {
	deleteMediaUnused,
	fetchMediaAltText,
	fetchMediaUnused,
	saveMediaAltText,
} from '../../api/modules';
import useBusyAction from '../../hooks/useBusyAction';
import useNotice from '../../hooks/useNotice';
import NoticeBanner from '../NoticeBanner';

export default function MediaOrganizerPanel() {
	const [ tab, setTab ] = useState( 'alt' );
	const [ altItems, setAltItems ] = useState( [] );
	const [ altValues, setAltValues ] = useState( {} );
	const [ unused, setUnused ] = useState( [] );
	const [ loading, setLoading ] = useState( false );
	const { notice, dismissNotice, showError, showSuccess } = useNotice();
	const { busy, busyKey: busyId, run } = useBusyAction( ( error ) =>
		showError( error, __( 'Could not update media.', 'wp-superpowers' ) )
	);

	useEffect( () => {
		let active = true;
		if ( 'replace' === tab ) {
			return () => {
				active = false;
			};
		}
		setLoading( true );
		dismissNotice();
		const request = 'alt' === tab ? fetchMediaAltText() : fetchMediaUnused();
		request
			.then( ( data ) => {
				if ( ! active ) {
					return;
				}
				if ( 'alt' === tab ) {
					const items = data.items || [];
					setAltItems( items );
					setAltValues( Object.fromEntries( items.map( ( item ) => [ item.id, item.alt || '' ] ) ) );
				} else {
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
	}, [ tab, dismissNotice, showError ] );

	const saveAlt = ( id ) =>
		run( async () => {
			await saveMediaAltText( id, altValues[ id ] || '' );
			setAltItems( ( current ) => current.filter( ( item ) => item.id !== id ) );
			showSuccess( __( 'Alt text saved.', 'wp-superpowers' ) );
		}, id, ( error ) =>
			showError( error, __( 'Could not save alt text.', 'wp-superpowers' ) )
		);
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
	const tabs = [
		{ name: 'alt', title: __( 'Missing alt text', 'wp-superpowers' ) },
		{ name: 'unused', title: __( 'Unused media', 'wp-superpowers' ) },
		{ name: 'replace', title: __( 'Replace', 'wp-superpowers' ) },
	];

	return (
		<div className="wps-panel">
			<p className="wps-muted">{ __( 'Manage unlimited folders from Media → Library (sidebar on List & Grid views). Use the tools below for cleanup.', 'wp-superpowers' ) }</p>
			<TabPanel
				className="wps-tabs"
				activeClass="is-active"
				initialTabName={ tab }
				onSelect={ setTab }
				tabs={ tabs }
			>
				{ ( selectedTab ) => (
					<div className="wps-tab-content">
						<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
						{ loading && <div className="wps-loading-inline"><Spinner /></div> }
						{ ! loading && 'alt' === selectedTab.name && (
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
						{ ! loading && 'unused' === selectedTab.name && (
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
						{ 'replace' === selectedTab.name && (
							<div className="wps-empty-state">
								<p>{ __( 'Open any attachment in Media → Library → Edit, then use the “Replace file” box in the Publish panel. The attachment ID and URL stay the same.', 'wp-superpowers' ) }</p>
							</div>
						) }
					</div>
				) }
			</TabPanel>
		</div>
	);
}
