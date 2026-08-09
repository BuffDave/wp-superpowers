/**
 * Attachment detail folder selector and file actions.
 */
import { apiErrorMessage } from './api';

export function initFileTools( { api, assign, config, esc, folderOptions, state } ) {
	const i18n = config.i18n || {};

	const injectPanel = ( view ) => {
		if ( ! view?.$el || ! view.model ) {
			return;
		}
		view.$el.find( '.wps-mo-attachment-panel' ).remove();
		const target = view.$el.find( '.settings' ).first().length
			? view.$el.find( '.settings' ).first()
			: view.$el.find( '.attachment-info' ).first();
		if ( ! target.length ) {
			return;
		}
		const id = view.model.get( 'id' );
		const filename = String( view.model.get( 'filename' ) || '' ).replace( /\.[^.]+$/, '' );
		const image = 'image' === view.model.get( 'type' );
		target.append( `<div class="wps-mo-attachment-panel"><div class="wps-mo-panel-header"><span class="wps-mo-panel-title dashicons dashicons-superhero" aria-hidden="true"></span><span class="wps-mo-panel-title-text">${ esc( i18n.panelTitle || 'WP Superpowers' ) }</span></div><div class="wps-mo-panel-body"><div class="wps-mo-panel-row wps-mo-attachment-folder"><label class="wps-mo-panel-label" for="wps-mo-folder-${ view.cid }">${ esc( i18n.folder || 'Folder' ) }</label><select id="wps-mo-folder-${ view.cid }" class="wps-mo-folder-select">${ folderOptions( view.model.get( 'wp_superpowers_folder_id' ) ) }</select></div><div class="wps-mo-panel-row wps-mo-attachment-file-tools" data-attachment-id="${ id }" data-filename="${ esc( filename ) }"><span class="wps-mo-panel-label">${ esc( i18n.fileTools || 'File tools' ) }</span><div class="wps-mo-file-tools-btns"><button type="button" class="button wps-mo-replace-btn"><span class="dashicons dashicons-upload" aria-hidden="true"></span>${ esc( i18n.replaceFile || 'Replace file' ) }</button><button type="button" class="button wps-mo-rename-btn"><span class="dashicons dashicons-edit" aria-hidden="true"></span>${ esc( i18n.rename || 'Rename' ) }</button>${ image ? `<button type="button" class="button wps-mo-regenerate-btn"><span class="dashicons dashicons-image-rotate" aria-hidden="true"></span>${ esc( i18n.regenerateThumbnails || 'Regenerate thumbnails' ) }</button>` : '' }<input type="file" class="wps-mo-replace-input" hidden /></div></div></div></div>` );
		const root = target.find( '.wps-mo-attachment-file-tools' ).last().get( 0 );
		if ( root ) {
			root._wpsMoView = view;
		}
	};

	const refreshView = ( view, attachment ) => {
		if ( ! view || ! attachment ) {
			return;
		}
		view.model.set( attachment );
		view.render?.();
		injectPanel( view );
		const stamp = Date.now();
		const preview = attachment.sizes?.full?.url || attachment.sizes?.large?.url || attachment.url || attachment.icon;
		const thumb = attachment.sizes?.thumbnail?.url || preview;
		if ( preview ) {
			view.$el?.find( 'img.details-image' ).attr( 'src', `${ preview }${ preview.includes( '?' ) ? '&' : '?' }_wpsv=${ stamp }` );
		}
		if ( attachment.id && thumb ) {
			document.querySelectorAll( `.attachments .attachment[data-id="${ attachment.id }"] img, li.attachment[data-id="${ attachment.id }"] img` ).forEach( ( image ) => {
				image.src = `${ thumb }${ thumb.includes( '?' ) ? '&' : '?' }_wpsv=${ stamp }`;
			} );
		}
	};

	const refreshClassic = ( attachment ) => {
		if ( ! attachment?.id ) {
			return;
		}
		const preview = attachment.sizes?.full?.url || attachment.sizes?.large?.url || attachment.url || attachment.icon;
		const stamp = Date.now();
		if ( preview ) {
			document.querySelectorAll( `#media-head-${ attachment.id } img.thumbnail, #thumbnail-head-${ attachment.id } img, .wp_attachment_image img.thumbnail` ).forEach( ( image ) => {
				image.src = `${ preview }${ preview.includes( '?' ) ? '&' : '?' }_wpsv=${ stamp }`;
			} );
		}
		if ( attachment.url ) {
			const input = document.getElementById( 'attachment_url' );
			if ( input ) {
				input.value = attachment.url;
			}
			const link = document.querySelector( '.misc-pub-download a' );
			if ( link ) {
				link.href = attachment.url;
			}
		}
		if ( attachment.filename ) {
			document.querySelector( '.misc-pub-filename strong' )?.replaceChildren( attachment.filename );
			const basename = String( attachment.filename ).replace( /\.[^.]+$/, '' );
			document.querySelectorAll( `[data-attachment-id="${ attachment.id }"]` ).forEach( ( root ) => root.dataset.filename = basename );
		}
	};

	const rootFor = ( element ) =>
		element?.closest( '.wps-mo-classic-file-tools, .wps-mo-attachment-file-tools, .wps-mo-attachment-panel, .wps-mo-classic-panel-wrap' );
	const attachmentId = ( root ) =>
		Number.parseInt( root?.dataset.attachmentId || root?._wpsMoView?.model?.get( 'id' ), 10 ) || 0;
	const disable = ( root, disabled ) =>
		root?.querySelectorAll( '.wps-mo-file-tools-btns button' ).forEach( ( button ) => button.disabled = disabled );
	const perform = ( root, payload, body = payload ) =>
		api( '/actions/media-file', 'POST', body ).then( ( data ) => {
			if ( root._wpsMoView && data?.attachment ) {
				refreshView( root._wpsMoView, data.attachment );
			} else if ( data?.attachment && ( 'attachment-edit' === config.context || root.closest( '.wps-mo-classic-panel-wrap, .wps-mo-classic-file-tools' ) ) ) {
				refreshClassic( data.attachment );
			}
			return data;
		} );

	const bindDelegation = () => {
		if ( ! document.body || document.body._wpsMoFileToolsDelegation ) {
			return;
		}
		document.body._wpsMoFileToolsDelegation = true;
		document.body.addEventListener( 'click', ( event ) => {
			const button = event.target.closest( '.wps-mo-replace-btn, .wps-mo-rename-btn, .wps-mo-regenerate-btn' );
			if ( ! button ) {
				return;
			}
			const root = rootFor( button );
			const id = attachmentId( root );
			if ( ! root || ! id ) {
				return;
			}
			event.preventDefault();
			if ( button.matches( '.wps-mo-replace-btn' ) ) {
				root.querySelector( '.wps-mo-replace-input' )?.click();
				return;
			}
			let payload;
			if ( button.matches( '.wps-mo-rename-btn' ) ) {
				const current = root.dataset.filename || String( root._wpsMoView?.model?.get( 'filename' ) || '' ).replace( /\.[^.]+$/, '' );
				const name = window.prompt( i18n.renameFile || 'New filename', current );
				if ( ! name?.trim() ) {
					return;
				}
				payload = { op: 'rename', id, basename: name.trim() };
			} else {
				payload = { op: 'regenerate', id };
			}
			disable( root, true );
			perform( root, payload ).catch( ( error ) => window.alert( apiErrorMessage( error ) ) ).finally( () => disable( root, false ) );
		} );
		document.body.addEventListener( 'change', ( event ) => {
			const select = event.target.closest( '.wps-mo-folder-select[data-classic-folder-select]' );
			if ( select ) {
				const root = rootFor( select );
				const id = attachmentId( root );
				const next = Number.parseInt( select.value, 10 ) || 0;
				const previous = Number.parseInt( select.dataset.previousFolder, 10 ) || 0;
				if ( ! id || next === previous ) {
					return;
				}
				select.disabled = true;
				assign( [ id ], next, { skipGridRefresh: true } )
					.then( () => select.dataset.previousFolder = String( next ) )
					.catch( ( error ) => {
						select.value = String( previous );
						window.alert( error.message || 'Could not move attachment.' );
					} )
					.finally( () => select.disabled = false );
				return;
			}
			if ( ! event.target.matches( '.wps-mo-replace-input' ) ) {
				return;
			}
			const root = rootFor( event.target );
			const id = attachmentId( root );
			const file = event.target.files?.[ 0 ];
			event.target.value = '';
			if ( ! root || ! id || ! file ) {
				return;
			}
			const formData = new FormData();
			formData.append( 'op', 'replace' );
			formData.append( 'id', String( id ) );
			formData.append( 'file', file );
			disable( root, true );
			perform( root, null, formData ).catch( ( error ) => window.alert( apiErrorMessage( error ) ) ).finally( () => disable( root, false ) );
		} );
		document.querySelectorAll( '.wps-mo-folder-select[data-classic-folder-select]' ).forEach( ( select ) => {
			select.dataset.previousFolder ||= select.value || '0';
			if ( ! select._wpsMoFocusBound ) {
				select._wpsMoFocusBound = true;
				select.addEventListener( 'focus', () => select.dataset.previousFolder = select.value || '0' );
			}
		} );
	};

	const patchViews = () => {
		const Details = window.wp?.media?.view?.Attachment?.Details;
		if ( ! Details ) {
			return false;
		}
		const extend = ( View ) => {
			if ( ! View || View.prototype._wpsMoFolderPatched ) {
				return View;
			}
			const events = 'function' === typeof View.prototype.events ? View.prototype.events() : View.prototype.events || {};
			return View.extend( {
				_wpsMoFolderPatched: true,
				events: { ...events, 'change .wps-mo-folder-select': 'wpsMoOnFolderChange' },
				render() {
					View.prototype.render.apply( this, arguments );
					injectPanel( this );
					return this;
				},
				wpsMoOnFolderChange( event ) {
					const select = event.currentTarget || event.target;
					const next = Number.parseInt( select.value, 10 ) || 0;
					const previous = Number.parseInt( this.model.get( 'wp_superpowers_folder_id' ), 10 ) || 0;
					if ( next === previous ) {
						return;
					}
					select.disabled = true;
					assign( [ this.model.get( 'id' ) ], next, { skipGridRefresh: true } )
						.then( () => {
							this.model.set( 'wp_superpowers_folder_id', next );
							if ( state.active ) {
								const folder = state.folders.find( ( item ) => item.slug === state.active );
								if ( ! ( '__uncategorized__' === state.active && 0 === next ) && Number.parseInt( folder?.id, 10 ) !== next ) {
									this.model.collection?.props?.set( 'wp_superpowers_mo_folder', state.active );
								}
							}
						} )
						.catch( ( error ) => {
							select.value = String( previous );
							window.alert( error.message || 'Could not move attachment.' );
						} )
						.finally( () => select.disabled = false );
				},
			} );
		};
		const TwoColumn = Details.TwoColumn;
		window.wp.media.view.Attachment.Details = extend( Details );
		if ( TwoColumn ) {
			window.wp.media.view.Attachment.Details.TwoColumn = extend( TwoColumn );
		}
		return true;
	};

	bindDelegation();
	return { patchViews };
}
