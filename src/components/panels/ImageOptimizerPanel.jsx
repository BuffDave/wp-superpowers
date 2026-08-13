/**
 * Browser-powered image compression and conversion.
 */
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import {
	Button,
	CheckboxControl,
	RadioControl,
	Spinner,
	TabPanel,
	TextControl,
} from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import {
	commitOptimizedImage,
	fetchImageOptimizerLibrary,
} from '../../api/modules';
import {
	fetchMediaFile,
	processImageFile,
	resultBlob,
	resultFilename,
} from '../../image-optimizer/processor';
import {
	downloadResult,
	downloadResultsZip,
} from '../../image-optimizer/downloads';
import NoticeBanner from '../NoticeBanner';
import StickyFooter from '../StickyFooter';

const CONVERTER_ACCEPT = '.heic,.heif,.jpg,.jpeg,.png,.webp,.gif,.bmp,.tif,.tiff,.avif,.ico,.svg,image/*';
const COMPRESSOR_ACCEPT = '.jpg,.jpeg,.png,.webp,.gif,.svg,image/jpeg,image/png,image/webp,image/gif,image/svg+xml';
const OUTPUTS = [ 'jpg', 'png', 'webp', 'avif' ];
const COMPRESSIBLE_EXTENSIONS = [ 'jpg', 'jpeg', 'png', 'webp', 'gif', 'svg' ];

function formatBytes( bytes ) {
	if ( ! Number.isFinite( bytes ) ) {
		return '';
	}
	if ( bytes < 1024 ) {
		return sprintf( __( '%d B', 'wp-superpowers' ), bytes );
	}
	if ( bytes < 1024 * 1024 ) {
		return sprintf( __( '%s KB', 'wp-superpowers' ), ( bytes / 1024 ).toFixed( 1 ) );
	}
	return sprintf( __( '%s MB', 'wp-superpowers' ), ( bytes / ( 1024 * 1024 ) ).toFixed( 1 ) );
}

function statusLabel( result ) {
	if ( 'queued' === result?.status ) {
		return __( 'Ready', 'wp-superpowers' );
	}
	if ( 'processing' === result?.status ) {
		return __( 'Processing…', 'wp-superpowers' );
	}
	if ( 'already_optimized' === result?.status ) {
		return __( 'Already optimized', 'wp-superpowers' );
	}
	if ( 'error' === result?.status ) {
		return __( 'Failed', 'wp-superpowers' );
	}
	if ( 'complete' === result?.status ) {
		return __( 'Complete', 'wp-superpowers' );
	}
	return '';
}

function isCompressible( item ) {
	const mime = item.file?.type || item.mime || '';
	if ( [ 'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml' ].includes( mime ) ) {
		return true;
	}
	const name = ( item.file?.name || item.filename || item.name || '' ).toLowerCase();
	return COMPRESSIBLE_EXTENSIONS.some( ( extension ) => name.endsWith( `.${ extension }` ) );
}

function isGif( item ) {
	const mime = item.file?.type || item.mime || '';
	const name = ( item.file?.name || item.filename || item.name || '' ).toLowerCase();
	return 'image/gif' === mime || name.endsWith( '.gif' );
}

export default function ImageOptimizerPanel( { operation } ) {
	const fileInput = useRef( null );
	const resultUrls = useRef( [] );
	const [ source, setSource ] = useState( 'local' );
	const [ localItems, setLocalItems ] = useState( [] );
	const [ mediaItems, setMediaItems ] = useState( [] );
	const [ selectedMedia, setSelectedMedia ] = useState( [] );
	const [ output, setOutput ] = useState( 'webp' );
	const [ saveMode, setSaveMode ] = useState( 'copy' );
	const [ results, setResults ] = useState( {} );
	const [ busy, setBusy ] = useState( false );
	const [ loadingMedia, setLoadingMedia ] = useState( false );
	const [ search, setSearch ] = useState( '' );
	const [ appliedSearch, setAppliedSearch ] = useState( '' );
	const [ page, setPage ] = useState( 1 );
	const [ pages, setPages ] = useState( 1 );
	const [ notice, setNotice ] = useState( null );
	const [ dragging, setDragging ] = useState( false );

	useEffect( () => () => {
		resultUrls.current.forEach( ( url ) => URL.revokeObjectURL( url ) );
	}, [] );

	useEffect( () => {
		if ( 'media' !== source ) {
			return undefined;
		}
		let active = true;
		setLoadingMedia( true );
		fetchImageOptimizerLibrary( { operation, page, search: appliedSearch } )
			.then( ( data ) => {
				if ( active ) {
					const items = data.items || [];
					setMediaItems(
						'compress' === operation
							? items.filter( isCompressible )
							: items
					);
					setPages( Math.max( 1, data.total_pages || 1 ) );
					setSelectedMedia( [] );
					setResults( {} );
				}
			} )
			.catch( () => {
				if ( active ) {
					setNotice( {
						status: 'error',
						text: __( 'Could not load Media Library images.', 'wp-superpowers' ),
					} );
				}
			} )
			.finally( () => {
				if ( active ) {
					setLoadingMedia( false );
				}
			} );
		return () => {
			active = false;
		};
	}, [ source, page, appliedSearch, operation ] );

	const selectedItems = useMemo( () => {
		if ( 'local' === source ) {
			return localItems;
		}
		return mediaItems.filter( ( item ) => selectedMedia.includes( item.id ) );
	}, [ localItems, mediaItems, selectedMedia, source ] );
	const hasGifSelection = selectedItems.some( isGif );

	const downloadable = Object.values( results ).filter( ( result ) => result.blob );

	const addFiles = ( fileList ) => {
		const chosen = Array.from( fileList || [] );
		const accepted = 'compress' === operation
			? chosen.filter( ( file ) => isCompressible( { file } ) )
			: chosen;
		const additions = accepted.map( ( file, index ) => ( {
			file,
			key: `local-${ file.name }-${ file.lastModified }-${ file.size }-${ Date.now() }-${ index }`,
			name: file.name,
			size: file.size,
		} ) );
		setLocalItems( ( current ) => [ ...current, ...additions ] );
		setResults( {} );
		setNotice(
			accepted.length < chosen.length
				? {
					status: 'warning',
					text: __( 'Only JPEG, PNG, WebP, GIF, and SVG files can be compressed.', 'wp-superpowers' ),
				}
				: null
		);
	};

	const removeLocal = ( key ) => {
		setLocalItems( ( current ) => current.filter( ( item ) => item.key !== key ) );
		setResults( ( current ) => {
			const next = { ...current };
			delete next[ key ];
			return next;
		} );
	};

	const updateResult = ( key, value ) => {
		setResults( ( current ) => ( {
			...current,
			[ key ]: { ...current[ key ], ...value },
		} ) );
	};

	const processSelected = async () => {
		if ( ! selectedItems.length ) {
			return;
		}
		if (
			'media' === source &&
			'replace' === saveMode &&
			! window.confirm( __( 'Replace the selected Media Library files? WordPress will update the attachments, but format changes also change file URLs and may affect hard-coded links.', 'wp-superpowers' ) )
		) {
			return;
		}

		setBusy( true );
		setNotice( null );
		resultUrls.current.forEach( ( url ) => URL.revokeObjectURL( url ) );
		resultUrls.current = [];
		setResults( {} );
		let completed = 0;

		for ( const item of selectedItems ) {
			const key = 'local' === source ? item.key : `media-${ item.id }`;
			updateResult( key, { status: 'processing' } );
			try {
				const file = 'local' === source ? item.file : await fetchMediaFile( item );
				const processed = await processImageFile( file, {
					format: output,
					operation,
				} );
				const processorResult = processed.result;
				if ( 'already_optimized' === processorResult.status ) {
					updateResult( key, {
						afterSize: processorResult.afterSize,
						beforeSize: processorResult.beforeSize,
						status: 'already_optimized',
					} );
					continue;
				}

				const blob = resultBlob( processorResult );
				const filename = resultFilename( file.name, processorResult, operation );
				if ( 'media' === source ) {
					const committed = await commitOptimizedImage( {
						attachmentId: item.id,
						blob,
						filename,
						mode: saveMode,
						operation,
					} );
					updateResult( key, {
						afterSize: committed.size || processorResult.afterSize,
						beforeSize: processorResult.beforeSize,
						filename: committed.filename,
						status: 'complete',
						url: committed.url,
						warning: processorResult.warning,
					} );
				} else {
					const url = URL.createObjectURL( blob );
					resultUrls.current.push( url );
					updateResult( key, {
						afterSize: processorResult.afterSize,
						beforeSize: processorResult.beforeSize,
						blob,
						filename,
						status: 'complete',
						url,
						warning: processorResult.warning,
					} );
				}
				completed++;
			} catch ( error ) {
				updateResult( key, {
					message: __( 'This image could not be processed.', 'wp-superpowers' ),
					status: 'error',
				} );
			}
		}

		setBusy( false );
		if ( 'media' === source ) {
			setSelectedMedia( [] );
		}
		setNotice( {
			status: completed ? 'success' : 'warning',
			text: completed
				? sprintf(
					/* translators: %d: number of processed images. */
					__( 'Processed %d images.', 'wp-superpowers' ),
					completed
				)
				: __( 'No images were changed.', 'wp-superpowers' ),
		} );
	};

	const actionLabel = sprintf(
		/* translators: 1: operation, 2: image count. */
		__( '%1$s %2$d images', 'wp-superpowers' ),
		'convert' === operation ? __( 'Convert', 'wp-superpowers' ) : __( 'Compress', 'wp-superpowers' ),
		selectedItems.length
	);

	const renderResults = ( items, itemSource ) => (
		<div className="wps-optimizer__queue">
			{ items.map( ( item ) => {
				const key = 'local' === itemSource ? item.key : `media-${ item.id }`;
				const selected = 'local' === itemSource || selectedMedia.includes( item.id );
				const result = results[ key ] || { status: selected ? 'queued' : '' };
				const savings = result.beforeSize > result.afterSize
					? Math.round( ( 1 - result.afterSize / result.beforeSize ) * 100 )
					: 0;
				return (
					<div className={ `wps-optimizer-item is-${ result.status }` } key={ key }>
						{ 'media' === itemSource && (
							<CheckboxControl
								label=""
								checked={ selectedMedia.includes( item.id ) }
								onChange={ ( checked ) => setSelectedMedia( ( current ) =>
									checked
										? [ ...current, item.id ]
										: current.filter( ( id ) => id !== item.id )
								) }
								disabled={ busy }
								__nextHasNoMarginBottom
							/>
						) }
						{ 'media' === itemSource && item.thumb && (
							<img src={ item.thumb } alt="" width="52" height="52" />
						) }
						<div className="wps-optimizer-item__details">
							<strong>{ item.name || item.title }</strong>
							<span>
								{ formatBytes( result.beforeSize || item.size || item.filesize ) }
								{ result.afterSize ? ` → ${ formatBytes( result.afterSize ) }` : '' }
								{ savings ? ` (${ savings }% ${ __( 'smaller', 'wp-superpowers' ) })` : '' }
							</span>
							{ result.warning && <span className="wps-optimizer-item__warning">{ result.warning }</span> }
							{ result.message && <span className="wps-optimizer-item__warning">{ result.message }</span> }
						</div>
						<span className="wps-optimizer-item__status">
							{ 'processing' === result.status && <Spinner /> }
							{ statusLabel( result ) }
						</span>
						{ result.url && (
							<a href={ result.url } target="_blank" rel="noreferrer">
								{ __( 'View', 'wp-superpowers' ) }
							</a>
						) }
						{ result.blob && (
							<Button variant="secondary" onClick={ () => downloadResult( result ) }>
								{ __( 'Download', 'wp-superpowers' ) }
							</Button>
						) }
						{ 'local' === itemSource && ! busy && (
							<Button isDestructive variant="tertiary" onClick={ () => removeLocal( key ) }>
								{ __( 'Remove', 'wp-superpowers' ) }
							</Button>
						) }
					</div>
				);
			} ) }
		</div>
	);

	return (
		<div className="wps-panel wps-optimizer">
			<p className="wps-muted">
				{ 'compress' === operation
					? __( 'Compress images privately in your browser without changing their format.', 'wp-superpowers' )
					: __( 'Convert images privately in your browser. Files are never sent to an external service.', 'wp-superpowers' ) }
			</p>
			{ 'compress' === operation ? (
				<div className="wps-optimizer__format-note" role="note">
					<strong>{ __( 'Compression keeps the current format.', 'wp-superpowers' ) }</strong>
					<p>{ __( 'For most websites, WebP is the preferred general-purpose format. Use the Image Converter when you want to change formats.', 'wp-superpowers' ) }</p>
				</div>
			) : (
				<div className="wps-optimizer__format-note" role="note">
					<strong>{ __( 'Preferred format: WebP', 'wp-superpowers' ) }</strong>
					<p>{ __( 'WebP is the best default for most website images because it balances small files, quality, transparency, and browser support.', 'wp-superpowers' ) }</p>
					<ul>
						<li>{ __( 'AVIF: smallest files when broad legacy compatibility is not required.', 'wp-superpowers' ) }</li>
						<li>{ __( 'JPG: photos that need maximum compatibility and no transparency.', 'wp-superpowers' ) }</li>
						<li>{ __( 'PNG: screenshots, sharp graphics, or images that need transparency.', 'wp-superpowers' ) }</li>
						<li>{ __( 'Keep GIF for animation and SVG for logos or icons when possible.', 'wp-superpowers' ) }</li>
					</ul>
				</div>
			) }
			<NoticeBanner notice={ notice } onRemove={ () => setNotice( null ) } />
			<TabPanel
				className="wps-tabs"
				activeClass="is-active"
				initialTabName={ source }
				onSelect={ setSource }
				tabs={ [
					{ name: 'local', title: __( 'Local Files', 'wp-superpowers' ) },
					{ name: 'media', title: __( 'Media Library', 'wp-superpowers' ) },
				] }
			>
				{ ( selectedTab ) => (
					<div className="wps-tab-content">
						{ 'local' === selectedTab.name && (
							<>
								<div
									className={ `wps-optimizer__dropzone${ dragging ? ' is-dragging' : '' }` }
									onDragEnter={ ( event ) => {
										event.preventDefault();
										setDragging( true );
									} }
									onDragOver={ ( event ) => event.preventDefault() }
									onDragLeave={ () => setDragging( false ) }
									onDrop={ ( event ) => {
										event.preventDefault();
										setDragging( false );
										addFiles( event.dataTransfer.files );
									} }
								>
									<strong>{ __( 'Drop images here', 'wp-superpowers' ) }</strong>
									<span>{ __( 'or choose files from your computer', 'wp-superpowers' ) }</span>
									<Button variant="secondary" onClick={ () => fileInput.current?.click() }>
										{ __( 'Choose images', 'wp-superpowers' ) }
									</Button>
									<input
										ref={ fileInput }
										type="file"
										accept={ 'compress' === operation ? COMPRESSOR_ACCEPT : CONVERTER_ACCEPT }
										multiple
										onChange={ ( event ) => {
											addFiles( event.target.files );
											event.target.value = '';
										} }
									/>
								</div>
								{ ! localItems.length && (
									<div className="wps-empty-state">
										<p>
											{ 'compress' === operation
												? __( 'Add JPEG, PNG, WebP, GIF, or SVG images.', 'wp-superpowers' )
												: __( 'Add HEIC, JPG, PNG, WebP, GIF, BMP, TIFF, AVIF, ICO, or SVG images.', 'wp-superpowers' ) }
										</p>
									</div>
								) }
								{ renderResults( localItems, 'local' ) }
							</>
						) }
						{ 'media' === selectedTab.name && (
							<>
								<div className="wps-tab-toolbar">
									<TextControl
										label={ __( 'Search images', 'wp-superpowers' ) }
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
								{ loadingMedia ? <div className="wps-loading-inline"><Spinner /></div> : renderResults( mediaItems, 'media' ) }
								{ ! loadingMedia && ! mediaItems.length && (
									<div className="wps-empty-state">
										<p>{ __( 'No supported images found.', 'wp-superpowers' ) }</p>
									</div>
								) }
								<div className="wps-optimizer__pagination">
									<Button variant="secondary" disabled={ 1 >= page || loadingMedia } onClick={ () => setPage( page - 1 ) }>
										{ __( 'Previous', 'wp-superpowers' ) }
									</Button>
									<span>{ sprintf( __( 'Page %1$d of %2$d', 'wp-superpowers' ), page, pages ) }</span>
									<Button variant="secondary" disabled={ page >= pages || loadingMedia } onClick={ () => setPage( page + 1 ) }>
										{ __( 'Next', 'wp-superpowers' ) }
									</Button>
								</div>
							</>
						) }
					</div>
				) }
			</TabPanel>

			{ selectedItems.length > 0 && (
				<div className="wps-optimizer__controls">
					{ 'convert' === operation && (
						<div className="wps-optimizer__choice">
							<span>{ __( 'Convert to', 'wp-superpowers' ) }</span>
							{ OUTPUTS.map( ( format ) => (
								<Button key={ format } isPressed={ output === format } onClick={ () => setOutput( format ) }>
									{ format.toUpperCase() }
								</Button>
							) ) }
						</div>
					) }
					{ 'media' === source && (
						<RadioControl
							label={ __( 'Save result', 'wp-superpowers' ) }
							selected={ saveMode }
							options={ [
								{ label: __( 'Save as copy', 'wp-superpowers' ), value: 'copy' },
								{ label: __( 'Replace in place', 'wp-superpowers' ), value: 'replace' },
							] }
							onChange={ setSaveMode }
						/>
					) }
					{ 'media' === source && 'replace' === saveMode && 'convert' === operation && (
						<p className="wps-optimizer__warning">
							{ __( 'Changing format changes the attachment file URL and may affect hard-coded links.', 'wp-superpowers' ) }
						</p>
					) }
					{ 'convert' === operation && hasGifSelection && (
						<p className="wps-optimizer__warning">
							{ __( 'Animated GIF conversion uses the first frame. GIF compression preserves animation.', 'wp-superpowers' ) }
						</p>
					) }
				</div>
			) }

			{ selectedItems.length > 0 && (
				<StickyFooter className="wps-actions wps-panel__footer wps-optimizer__footer">
					{ 'local' === source && downloadable.length > 1 && (
						<Button variant="secondary" onClick={ () => downloadResultsZip( downloadable ) } disabled={ busy }>
							{ __( 'Download All ZIP', 'wp-superpowers' ) }
						</Button>
					) }
					<Button variant="primary" onClick={ processSelected } isBusy={ busy } disabled={ busy }>
						{ actionLabel }
					</Button>
				</StickyFooter>
			) }
		</div>
	);
}
