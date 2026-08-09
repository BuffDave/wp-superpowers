/**
 * Folder state, sidebar rendering, filtering, and assignment.
 */
const COLORS = [ '', '#d63638', '#00a32a', '#dba617', '#9b51e0', '#d54e21', '#00a3ad', '#c9356e' ];
const ICONS = [ 'category', 'open-folder', 'star-filled', 'heart', 'tag', 'images-alt2', 'archive', 'portfolio' ];

export function createFolders( { api, config, esc, getSelectedIds, isListMode, state } ) {
	const i18n = config.i18n || {};
	const taxonomy = config.taxonomy || 'wp_superpowers_media_folder';
	const filterKey = 'wp_superpowers_mo_folder';
	let refreshTimer = null;

	const folderOptions = ( currentId ) => {
		const selected = Number.parseInt( currentId, 10 ) || 0;
		return [
			`<option value="0"${ 0 === selected ? ' selected' : '' }>${ esc( i18n.uncategorized || 'Uncategorized' ) }</option>`,
			...state.folders.map( ( folder ) =>
				`<option value="${ folder.id }"${ selected === Number.parseInt( folder.id, 10 ) ? ' selected' : '' }>${ esc( folder.name ) }</option>`
			),
		].join( '' );
	};

	const refreshSelects = () => {
		document.querySelectorAll( '.wps-mo-folder-select' ).forEach( ( select ) => {
			const current = Number.parseInt( select.value, 10 ) || 0;
			select.innerHTML = folderOptions( current );
			select.value = String( current );
			if ( select.hasAttribute( 'data-classic-folder-select' ) ) {
				select.dataset.previousFolder = String( current );
			}
		} );
	};

	const closeMoveMenu = () =>
		document.getElementById( 'wps-mo-move-menu' )?.classList.remove( 'is-open' );

	const renderItem = ( folder ) => {
		const icon = folder.icon || 'category';
		const color = folder.color || '';
		const swatches = COLORS.map( ( value ) =>
			`<button type="button" class="wps-mo-swatch${ color === value ? ' is-selected' : '' }${ value ? '' : ' is-none' }" data-style-color="${ esc( value ) }" data-id="${ folder.id }" title="${ esc( value || i18n.defaultColor || 'Default' ) }"${ value ? ` style="background-color:${ esc( value ) }"` : '' }></button>`
		).join( '' );
		const icons = ICONS.map( ( value ) =>
			`<button type="button" class="wps-mo-icon-swatch${ icon === value ? ' is-selected' : '' }" data-style-icon="${ esc( value ) }" data-id="${ folder.id }" title="${ esc( value ) }"><span class="dashicons dashicons-${ esc( value ) }"></span></button>`
		).join( '' );
		return `<li class="wps-mo-item${ state.active === folder.slug ? ' is-active' : '' }" data-id="${ folder.id }" data-slug="${ esc( folder.slug ) }" data-folder-id="${ folder.id }">
			<div class="wps-mo-row"><button type="button" class="wps-mo-folder" data-select="${ esc( folder.slug ) }"><span class="wps-mo-icon dashicons dashicons-${ esc( icon ) }"${ color ? ` style="color:${ esc( color ) }"` : '' }></span><span class="wps-mo-name">${ esc( folder.name ) }</span><span class="wps-mo-count">${ folder.count || 0 }</span></button><button type="button" class="wps-mo-menu-btn" data-menu="${ folder.id }" aria-label="${ esc( i18n.folderActions || 'Folder actions' ) }">⋯</button></div>
			<div class="wps-mo-actions" data-actions="${ folder.id }" hidden><button type="button" data-act="rename" data-id="${ folder.id }" data-name="${ esc( folder.name ) }">${ esc( i18n.rename || 'Rename' ) }</button><button type="button" data-act="delete" data-id="${ folder.id }">${ esc( i18n.delete || 'Delete' ) }</button><div class="wps-mo-style-row"><span class="wps-mo-style-label">${ esc( i18n.color || 'Color' ) }</span><div class="wps-mo-swatches">${ swatches }</div></div><div class="wps-mo-style-row"><span class="wps-mo-style-label">${ esc( i18n.icon || 'Icon' ) }</span><div class="wps-mo-swatches">${ icons }</div></div></div>
		</li>`;
	};

	const render = () => {
		const root = document.getElementById( 'wps-mo-tree' );
		if ( ! root ) {
			return;
		}
		const term = state.filterTerm.toLowerCase().trim();
		const folders = term
			? state.folders.filter( ( folder ) => String( folder.name || '' ).toLowerCase().includes( term ) )
			: state.folders;
		root.innerHTML = `<li class="wps-mo-item${ state.active ? '' : ' is-active' }" data-folder-id="all"><div class="wps-mo-row"><button type="button" class="wps-mo-folder" data-select=""><span class="wps-mo-icon dashicons dashicons-admin-media"></span><span class="wps-mo-name">${ esc( i18n.allMedia || 'All media' ) }</span><span class="wps-mo-count">${ state.allCount }</span></button></div></li>
			<li class="wps-mo-item${ '__uncategorized__' === state.active ? ' is-active' : '' }" data-folder-id="0"><div class="wps-mo-row"><button type="button" class="wps-mo-folder" data-select="__uncategorized__"><span class="wps-mo-icon dashicons dashicons-category"></span><span class="wps-mo-name">${ esc( i18n.uncategorized || 'Uncategorized' ) }</span><span class="wps-mo-count">${ state.uncategorized }</span></button></div></li>
			${ folders.length ? folders.map( renderItem ).join( '' ) : `<li class="wps-mo-empty">${ esc( term ? i18n.noMatch || 'No folders match.' : i18n.noFolders || 'No folders yet.' ) }</li>` }`;
	};

	const applyPayload = ( data ) => {
		if ( ! data ) {
			return;
		}
		state.folders = data.folders || [];
		state.allCount = null != data.all_count ? data.all_count : state.allCount;
		state.uncategorized = null != data.uncategorized ? data.uncategorized : state.uncategorized;
		render();
		closeMoveMenu();
		refreshSelects();
	};

	const filterGrid = ( slug ) => {
		state.active = slug || '';
		render();
		try {
			const library = window.wp?.media?.frame?.state()?.get( 'library' );
			const props = library?.props;
			if ( ! props ) {
				return;
			}
			props.unset( taxonomy );
			props.unset( filterKey );
			if ( slug ) {
				props.set( filterKey, slug );
			}
		} catch ( error ) {
			// WordPress may still be constructing the media frame.
		}
	};

	const selectFolder = ( slug ) => {
		if ( isListMode() ) {
			const url = new URL( window.location.href );
			url.searchParams.delete( 'paged' );
			url.searchParams.delete( taxonomy );
			slug ? url.searchParams.set( filterKey, slug ) : url.searchParams.delete( filterKey );
			window.location.href = url.toString();
		} else {
			filterGrid( slug );
		}
	};

	const assign = ( ids, folderId, options = {} ) => {
		if ( ! ids?.length ) {
			return Promise.reject( new Error( i18n.selectFiles || 'Select one or more files first.' ) );
		}
		return api( '/actions/media-folders/assign', 'POST', {
			ids,
			folder_id: Number.parseInt( folderId, 10 ) || 0,
		} ).then( ( data ) => {
			applyPayload( data );
			if ( ! options.skipGridRefresh ) {
				isListMode() ? window.location.reload() : filterGrid( state.active );
			}
			return data;
		} );
	};

	const mutate = ( payload ) =>
		api( '/actions/media-folders', 'POST', payload )
			.then( applyPayload )
			.catch( ( error ) => window.alert( error.message ) );

	const openMoveMenu = () => {
		const ids = getSelectedIds();
		if ( ! ids.length ) {
			window.alert( i18n.selectFiles || 'Select one or more files first.' );
			return;
		}
		const menu = document.getElementById( 'wps-mo-move-menu' );
		if ( menu ) {
			menu.innerHTML = [
				`<li><button type="button" data-move-to="0">${ esc( i18n.uncategorized || 'Uncategorized' ) }</button></li>`,
				...state.folders.map( ( folder ) => `<li><button type="button" data-move-to="${ folder.id }">${ esc( folder.name ) }</button></li>` ),
			].join( '' );
			menu.classList.add( 'is-open' );
		}
	};

	const bindEvents = ( sidebar ) => {
		sidebar.querySelector( '#wps-mo-search' )?.addEventListener( 'input', ( event ) => {
			state.filterTerm = event.target.value || '';
			render();
		} );
		sidebar.addEventListener( 'click', ( event ) => {
			const target = event.target.closest( '[data-move-to], [data-style-color], [data-style-icon], [data-select], [data-menu], [data-act], #wps-mo-add-root, #wps-mo-move-btn' );
			if ( ! target ) {
				return;
			}
			event.preventDefault();
			if ( target.dataset.moveTo ) {
				assign( getSelectedIds(), target.dataset.moveTo ).catch( ( error ) => window.alert( error.message ) );
			} else if ( target.hasAttribute( 'data-style-color' ) ) {
				mutate( { op: 'style', id: Number.parseInt( target.dataset.id, 10 ), color: target.dataset.styleColor || '' } );
			} else if ( target.dataset.styleIcon ) {
				mutate( { op: 'style', id: Number.parseInt( target.dataset.id, 10 ), icon: target.dataset.styleIcon } );
			} else if ( 'wps-mo-add-root' === target.id ) {
				const name = window.prompt( i18n.folderName || 'Folder name' );
				if ( name?.trim() ) {
					mutate( { op: 'create', name: name.trim() } );
				}
			} else if ( 'wps-mo-move-btn' === target.id ) {
				const menu = document.getElementById( 'wps-mo-move-menu' );
				menu?.classList.contains( 'is-open' ) ? closeMoveMenu() : openMoveMenu();
			} else if ( target.hasAttribute( 'data-select' ) ) {
				closeMoveMenu();
				selectFolder( target.dataset.select );
			} else if ( target.dataset.menu ) {
				closeMoveMenu();
				const panel = sidebar.querySelector( `[data-actions="${ target.dataset.menu }"]` );
				const open = panel?.hasAttribute( 'hidden' );
				sidebar.querySelectorAll( '[data-actions]' ).forEach( ( item ) => item.setAttribute( 'hidden', '' ) );
				if ( open ) {
					panel.removeAttribute( 'hidden' );
				}
			} else if ( target.dataset.act ) {
				const id = Number.parseInt( target.dataset.id, 10 );
				if ( 'rename' === target.dataset.act ) {
					const name = window.prompt( i18n.folderName || 'Folder name', target.dataset.name || '' );
					if ( name?.trim() ) {
						mutate( { op: 'rename', id, name: name.trim() } );
					}
				} else if ( window.confirm( i18n.confirmDelete || 'Delete this folder?' ) ) {
					mutate( { op: 'delete', id } );
				}
			}
		} );
		document.addEventListener( 'click', ( event ) => {
			if ( ! event.target.closest( '#wps-mo-sidebar' ) ) {
				closeMoveMenu();
			}
		} );
	};

	const mount = () => {
		if ( document.getElementById( 'wps-mo-sidebar' ) ) {
			return true;
		}
		const target = isListMode()
			? document.querySelector( 'form#posts-filter' )
			: document.getElementById( 'wp-media-grid' ) || document.querySelector( '.wrap .media-frame' ) || document.querySelector( '.wrap .wp-filter' );
		if ( ! target?.parentNode ) {
			return false;
		}
		document.body.classList.add( 'wps-mo-active' );
		const sidebar = document.createElement( 'aside' );
		sidebar.id = 'wps-mo-sidebar';
		sidebar.className = 'wps-mo-sidebar';
		sidebar.innerHTML = `<div class="wps-mo-header"><strong>${ esc( i18n.folders || 'Folders' ) }</strong><div class="wps-mo-header-actions"><button type="button" class="button button-small" id="wps-mo-move-btn">${ esc( i18n.moveTo || 'Move to' ) }</button><button type="button" class="button button-small" id="wps-mo-add-root" title="${ esc( i18n.newFolder || 'New folder' ) }">+</button><ul id="wps-mo-move-menu" class="wps-mo-move-menu"></ul></div></div><div class="wps-mo-search-wrap"><label class="screen-reader-text" for="wps-mo-search">${ esc( i18n.searchFolders || 'Search folders' ) }</label><input type="search" id="wps-mo-search" class="wps-mo-search" placeholder="${ esc( i18n.searchFolders || 'Search folders…' ) }" autocomplete="off" /></div><ul id="wps-mo-tree" class="wps-mo-tree"></ul>`;
		target.parentNode.insertBefore( sidebar, target );
		render();
		bindEvents( sidebar );
		return true;
	};

	const refreshCounts = () => {
		window.clearTimeout( refreshTimer );
		refreshTimer = window.setTimeout( () => {
			api( '/actions/media-folders' ).then( applyPayload ).catch( () => {} );
		}, 300 );
	};

	return { applyPayload, assign, filterGrid, folderOptions, mount, refreshCounts, render };
}
