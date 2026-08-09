/**
 * Grid/list attachment drag-and-drop behavior.
 */
export function initDragDrop( { assign, getSelectedIds, isListMode } ) {
	let internalDrag = false;
	let guardBound = false;

	const hideUploader = () =>
		document.querySelectorAll( '.uploader-window' ).forEach( ( element ) => {
			element.style.setProperty( 'display', 'none', 'important' );
			element.style.setProperty( 'opacity', '0', 'important' );
		} );

	const isFileDrag = ( event ) => {
		const types = event?.dataTransfer?.types;
		return !! types && Array.from( types ).includes( 'Files' );
	};

	const patchUploader = () => {
		const uploader = window.wp?.media?.frames?.browse?.uploader;
		if ( ! uploader || uploader._wpsMoShowPatched ) {
			return;
		}
		const show = uploader.show;
		uploader.show = function () {
			return internalDrag ? uploader : show.apply( this, arguments );
		};
		uploader._wpsMoShowPatched = true;
	};

	const bindGuard = () => {
		if ( guardBound ) {
			return;
		}
		guardBound = true;
		document.addEventListener( 'dragover', ( event ) => {
			if ( internalDrag && ! isFileDrag( event ) ) {
				hideUploader();
			}
		}, true );
		if ( window.jQuery ) {
			const body = window.jQuery( document.body );
			if ( ! body.data( 'wpsMoDropzonePatched' ) ) {
				body.on( 'dropzone:enter.wpsMo', ( event ) => {
					if ( internalDrag ) {
						event.stopImmediatePropagation();
						hideUploader();
						return false;
					}
				} );
				body.data( 'wpsMoDropzonePatched', true );
			}
		}
	};

	const begin = () => {
		internalDrag = true;
		hideUploader();
		patchUploader();
	};
	const end = () => {
		internalDrag = false;
		hideUploader();
		document.querySelectorAll( '.wps-mo-item.is-drop-target' ).forEach( ( item ) => item.classList.remove( 'is-drop-target' ) );
	};

	const dragData = ( event, id ) => {
		let ids = getSelectedIds();
		if ( ! ids.includes( id ) ) {
			ids = [ id ];
		}
		event.dataTransfer.setData( 'application/json', JSON.stringify( { ids } ) );
		event.dataTransfer.setData( 'text/plain', String( id ) );
		event.dataTransfer.effectAllowed = 'move';
		begin();
	};

	const makeDraggable = ( root, selector, canDrag ) => {
		root?.querySelectorAll( selector ).forEach( ( element ) => {
			if ( ! element.hasAttribute( 'draggable' ) && canDrag( element ) ) {
				element.setAttribute( 'draggable', 'true' );
			}
		} );
	};

	const observe = ( root, selector, canDrag ) => {
		if ( ! root ) {
			return;
		}
		makeDraggable( root, selector, canDrag );
		new MutationObserver( () => makeDraggable( root, selector, canDrag ) )
			.observe( root, { childList: true, subtree: true } );
	};

	const bindGrid = () => {
		const browser = document.querySelector( '.attachments-browser' ) || document.querySelector( '#wp-media-grid' ) || document.querySelector( '.media-frame-content' );
		if ( ! browser || browser._wpsMoDragBound ) {
			return false;
		}
		browser._wpsMoDragBound = true;
		const attachObserver = () => {
			const root = browser.querySelector( '.attachments' );
			if ( ! root ) {
				return false;
			}
			observe( root, '.attachment', () => true );
			return true;
		};
		if ( ! attachObserver() ) {
			let tries = 0;
			const retry = () => {
				if ( attachObserver() || ++tries > 40 ) {
					return;
				}
				window.setTimeout( retry, 200 );
			};
			retry();
		}
		browser.addEventListener( 'dragstart', ( event ) => {
			const item = event.target.closest( '.attachment' );
			const id = Number.parseInt( item?.dataset.id, 10 ) || 0;
			if ( item && id && event.dataTransfer ) {
				dragData( event, id );
				item.classList.add( 'wps-mo-dragging' );
			}
		} );
		browser.addEventListener( 'dragend', ( event ) => {
			event.target.closest( '.attachment' )?.classList.remove( 'wps-mo-dragging' );
			end();
		} );
		return true;
	};

	const bindList = () => {
		const list = document.getElementById( 'the-list' );
		if ( ! list || list._wpsMoDragBound ) {
			return false;
		}
		list._wpsMoDragBound = true;
		observe( list, 'tr', ( row ) => !! row.querySelector( 'input[name="media[]"]' ) );
		list.addEventListener( 'dragstart', ( event ) => {
			const row = event.target.closest( 'tr' );
			const id = Number.parseInt( row?.querySelector( 'input[name="media[]"]' )?.value, 10 ) || 0;
			if ( row && id && event.dataTransfer ) {
				dragData( event, id );
				row.classList.add( 'wps-mo-dragging' );
			}
		} );
		list.addEventListener( 'dragend', ( event ) => {
			event.target.closest( 'tr' )?.classList.remove( 'wps-mo-dragging' );
			end();
		} );
		return true;
	};

	const bindTargets = ( sidebar ) => {
		const tree = sidebar?.querySelector( '#wps-mo-tree' );
		if ( ! tree || tree._wpsMoDropBound ) {
			return;
		}
		tree._wpsMoDropBound = true;
		tree.addEventListener( 'dragover', ( event ) => {
			const item = event.target.closest( '.wps-mo-item[data-folder-id]' );
			if ( ! item || ! item.dataset.folderId || 'all' === item.dataset.folderId ) {
				return;
			}
			event.preventDefault();
			event.dataTransfer.dropEffect = 'move';
			tree.querySelectorAll( '.wps-mo-item.is-drop-target' ).forEach( ( current ) => {
				if ( current !== item ) {
					current.classList.remove( 'is-drop-target' );
				}
			} );
			item.classList.add( 'is-drop-target' );
		} );
		tree.addEventListener( 'dragleave', ( event ) => {
			const item = event.target.closest( '.wps-mo-item' );
			if ( item && ! item.contains( event.relatedTarget ) ) {
				item.classList.remove( 'is-drop-target' );
			}
		} );
		tree.addEventListener( 'drop', ( event ) => {
			const item = event.target.closest( '.wps-mo-item[data-folder-id]' );
			const folderId = item?.dataset.folderId;
			if ( ! item || ! folderId || 'all' === folderId ) {
				return;
			}
			event.preventDefault();
			item.classList.remove( 'is-drop-target' );
			let ids = [];
			try {
				ids = JSON.parse( event.dataTransfer.getData( 'application/json' ) || '{}' ).ids || [];
			} catch ( error ) {
				ids = [];
			}
			ids = ids.map( ( value ) => Number.parseInt( value, 10 ) ).filter( ( value ) => value > 0 );
			if ( ! ids.length ) {
				const id = Number.parseInt( event.dataTransfer.getData( 'text/plain' ), 10 );
				ids = id ? [ id ] : [];
			}
			if ( ids.length ) {
				assign( ids, folderId ).catch( ( error ) => window.alert( error.message ) );
			}
		} );
	};

	bindGuard();
	return {
		bind( sidebar ) {
			bindTargets( sidebar );
			return isListMode() ? bindList() : bindGrid();
		},
		patchUploader,
	};
}
