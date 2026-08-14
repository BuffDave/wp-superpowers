/**
 * Media Replace dashboard tools.
 */
import { useEffect, useRef, useState } from '@wordpress/element';
import { Button, Spinner, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { fetchMediaReplaceLibrary, saveMediaFile } from '../../api/modules';
import useBusyAction from '../../hooks/useBusyAction';
import useNotice from '../../hooks/useNotice';
import NoticeBanner from '../NoticeBanner';

export default function MediaReplacePanel() {
	const [ items, setItems ] = useState( [] );
	const [ page, setPage ] = useState( 1 );
	const [ totalPages, setTotalPages ] = useState( 1 );
	const [ search, setSearch ] = useState( '' );
	const [ appliedSearch, setAppliedSearch ] = useState( '' );
	const [ loading, setLoading ] = useState( true );
	const replaceInput = useRef( null );
	const replaceTargetId = useRef( null );
	const { notice, dismissNotice, showError, showSuccess } = useNotice();
	const { busy, busyKey: busyId, run } = useBusyAction( ( error ) =>
		showError( error, __( 'Could not update media.', 'wp-superpowers' ) )
	);

	useEffect( () => {
		let active = true;
		setLoading( true );
		dismissNotice();
		fetchMediaReplaceLibrary( { page, search: appliedSearch } )
			.then( ( data ) => {
				if ( ! active ) {
					return;
				}
				setItems( data.items || [] );
				setTotalPages( Math.max( 1, Number( data.total_pages ) || 1 ) );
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
	}, [ page, appliedSearch, dismissNotice, showError ] );

	const applyItemUpdate = ( attachment ) => {
		if ( ! attachment?.id ) {
			return;
		}
		setItems( ( current ) => current.map( ( item ) => {
			if ( item.id !== attachment.id ) {
				return item;
			}
			return {
				...item,
				title: attachment.title || item.title,
				filename: attachment.filename || item.filename,
				url: attachment.url || item.url,
				thumb: attachment.sizes?.thumbnail?.url || attachment.url || item.thumb,
				mime: attachment.mime || item.mime,
				is_image: 'image' === attachment.type || item.is_image,
			};
		} ) );
	};

	const replaceItem = ( id ) => {
		replaceTargetId.current = id;
		replaceInput.current?.click();
	};

	const onReplaceFile = ( event ) => {
		const file = event.target.files?.[ 0 ];
		const id = replaceTargetId.current;
		event.target.value = '';
		replaceTargetId.current = null;
		if ( ! file || ! id ) {
			return;
		}
		run( async () => {
			const data = await saveMediaFile( { id, op: 'replace', file } );
			applyItemUpdate( data.attachment );
			showSuccess( __( 'Media file replaced.', 'wp-superpowers' ) );
		}, id, ( error ) =>
			showError( error, __( 'Could not replace the media file.', 'wp-superpowers' ) )
		);
	};

	const renameItem = ( item ) => {
		const current = String( item.filename || '' ).replace( /\.[^.]+$/, '' );
		const name = window.prompt( __( 'New filename', 'wp-superpowers' ), current );
		if ( ! name?.trim() ) {
			return;
		}
		run( async () => {
			const data = await saveMediaFile( { id: item.id, op: 'rename', basename: name.trim() } );
			applyItemUpdate( data.attachment );
			showSuccess( __( 'Media file renamed.', 'wp-superpowers' ) );
		}, item.id, ( error ) =>
			showError( error, __( 'Could not rename the media file.', 'wp-superpowers' ) )
		);
	};

	const regenerateItem = ( id ) => {
		run( async () => {
			const data = await saveMediaFile( { id, op: 'regenerate' } );
			applyItemUpdate( data.attachment );
			showSuccess( __( 'Thumbnails regenerated.', 'wp-superpowers' ) );
		}, id, ( error ) =>
			showError( error, __( 'Could not regenerate thumbnails.', 'wp-superpowers' ) )
		);
	};

	return (
		<div className="wps-panel">
			<p className="wps-muted">
				{ __( 'Replace keeps the same attachment ID. Renaming changes the file URL.', 'wp-superpowers' ) }
			</p>
			<input ref={ replaceInput } type="file" hidden onChange={ onReplaceFile } />
			<div className="wps-tab-toolbar">
				<TextControl
					label={ __( 'Search media', 'wp-superpowers' ) }
					value={ search }
					onChange={ setSearch }
					__nextHasNoMarginBottom
				/>
				<Button
					variant="secondary"
					onClick={ () => {
						setPage( 1 );
						setAppliedSearch( search );
					} }
				>
					{ __( 'Search', 'wp-superpowers' ) }
				</Button>
			</div>
			<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
			{ loading && <div className="wps-loading-inline"><Spinner /></div> }
			{ ! loading && (
				<div className="wps-table-wrap">
					<table className="wps-table">
						<thead>
							<tr>
								<th>{ __( 'Preview', 'wp-superpowers' ) }</th>
								<th>{ __( 'Title', 'wp-superpowers' ) }</th>
								<th>{ __( 'Filename', 'wp-superpowers' ) }</th>
								<th>{ __( 'MIME', 'wp-superpowers' ) }</th>
								<th><span className="screen-reader-text">{ __( 'Actions', 'wp-superpowers' ) }</span></th>
							</tr>
						</thead>
						<tbody>
							{ ! items.length && (
								<tr><td colSpan="5">{ __( 'No media found.', 'wp-superpowers' ) }</td></tr>
							) }
							{ items.map( ( item ) => (
								<tr key={ item.id }>
									<td>{ item.thumb && <img className="wps-media-thumb" src={ item.thumb } alt="" width="48" height="48" /> }</td>
									<td><a href={ item.url } target="_blank" rel="noreferrer">{ item.title }</a></td>
									<td><code>{ item.filename }</code></td>
									<td>{ item.mime }</td>
									<td>
										<div className="wps-actions">
											<Button variant="secondary" onClick={ () => replaceItem( item.id ) } isBusy={ busyId === item.id } disabled={ busy }>
												{ __( 'Replace', 'wp-superpowers' ) }
											</Button>
											<Button variant="tertiary" onClick={ () => renameItem( item ) } isBusy={ busyId === item.id } disabled={ busy }>
												{ __( 'Rename', 'wp-superpowers' ) }
											</Button>
											{ item.is_image && (
												<Button variant="tertiary" onClick={ () => regenerateItem( item.id ) } isBusy={ busyId === item.id } disabled={ busy }>
													{ __( 'Regenerate', 'wp-superpowers' ) }
												</Button>
											) }
										</div>
									</td>
								</tr>
							) ) }
						</tbody>
					</table>
				</div>
			) }
			{ ! loading && (
				<div className="wps-optimizer__pagination">
					<Button variant="secondary" disabled={ 1 >= page || busy } onClick={ () => setPage( page - 1 ) }>
						{ __( 'Previous', 'wp-superpowers' ) }
					</Button>
					<span>{ page } / { totalPages }</span>
					<Button variant="secondary" disabled={ page >= totalPages || busy } onClick={ () => setPage( page + 1 ) }>
						{ __( 'Next', 'wp-superpowers' ) }
					</Button>
				</div>
			) }
		</div>
	);
}
