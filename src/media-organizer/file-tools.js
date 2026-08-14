/**
 * Attachment detail folder selector.
 */
export function initFileTools( { assign, config, esc, folderOptions, state } ) {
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
		target.append( `<div class="wps-mo-attachment-panel"><div class="wps-mo-panel-header"><span class="wps-mo-panel-title dashicons dashicons-superhero" aria-hidden="true"></span><span class="wps-mo-panel-title-text">${ esc( i18n.panelTitle || 'WP Superpowers' ) }</span></div><div class="wps-mo-panel-body"><div class="wps-mo-panel-row wps-mo-attachment-folder"><label class="wps-mo-panel-label" for="wps-mo-folder-${ view.cid }">${ esc( i18n.folder || 'Folder' ) }</label><select id="wps-mo-folder-${ view.cid }" class="wps-mo-folder-select">${ folderOptions( view.model.get( 'wp_superpowers_folder_id' ) ) }</select></div></div></div>` );
	};

	const rootFor = ( element ) =>
		element?.closest( '.wps-mo-classic-file-tools, .wps-mo-attachment-file-tools, .wps-mo-attachment-panel, .wps-mo-classic-panel-wrap' );
	const attachmentId = ( root ) =>
		Number.parseInt( root?.dataset.attachmentId || root?._wpsMoView?.model?.get( 'id' ), 10 ) || 0;

	const bindDelegation = () => {
		if ( ! document.body || document.body._wpsMoFileToolsDelegation ) {
			return;
		}
		document.body._wpsMoFileToolsDelegation = true;
		document.body.addEventListener( 'change', ( event ) => {
			const select = event.target.closest( '.wps-mo-folder-select[data-classic-folder-select]' );
			if ( ! select ) {
				return;
			}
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
