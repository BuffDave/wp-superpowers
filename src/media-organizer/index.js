/**
 * Media Library organizer bootstrap.
 */
import { api, configureApi } from './api';
import { initDragDrop } from './drag-drop';
import { initFileTools } from './file-tools';
import { createFolders } from './folders';

const config = window.wpSuperpowersMedia || null;

if ( config ) {
	configureApi( config );

	const state = {
		folders: config.folders || config.tree || [],
		allCount: config.allCount || 0,
		uncategorized: config.uncategorized || 0,
		active: config.active || '',
		mode: config.mode || 'grid',
		filterTerm: '',
	};

	const esc = ( value ) => {
		const element = document.createElement( 'div' );
		element.textContent = null == value ? '' : String( value );
		return element.innerHTML;
	};

	const isListMode = () =>
		document.body.classList.contains( 'mode-list' ) || 'list' === state.mode;

	const getSelectedIds = () => {
		if ( isListMode() ) {
			return Array.from( document.querySelectorAll( '#the-list input[name="media[]"]:checked' ) )
				.map( ( element ) => Number.parseInt( element.value, 10 ) )
				.filter( ( id ) => id > 0 );
		}
		try {
			const selection = window.wp?.media?.frame?.state()?.get( 'selection' );
			if ( selection?.length ) {
				return selection.map( ( model ) => model.get( 'id' ) );
			}
			return Array.from( document.querySelectorAll( '.attachments .attachment.selected, .attachments-browser .attachment.selected' ) )
				.map( ( element ) => Number.parseInt( element.dataset.id, 10 ) )
				.filter( ( id ) => id > 0 );
		} catch ( error ) {
			return [];
		}
	};

	const folders = createFolders( {
		api,
		config,
		esc,
		getSelectedIds,
		isListMode,
		state,
	} );

	const fileTools = initFileTools( {
		api,
		assign: folders.assign,
		config,
		esc,
		folderOptions: folders.folderOptions,
		state,
	} );

	const dragDrop = initDragDrop( {
		assign: folders.assign,
		getSelectedIds,
		isListMode,
	} );

	const bindLibraryLifecycle = () => {
		if ( isListMode() ) {
			return false;
		}
		const library = window.wp?.media?.frame?.state?.()?.get( 'library' );
		if ( ! library || library._wpsMoLifecycleBound ) {
			return !! library;
		}
		library._wpsMoLifecycleBound = true;
		const queue = window.wp?.Uploader?.queue;
		queue?.on?.( 'add', () => {
			if ( state.active ) {
				folders.filterGrid( '' );
			}
		} );
		queue?.on?.( 'reset', folders.refreshCounts );
		library.on( 'remove', folders.refreshCounts );
		return true;
	};

	const patchGrid = () => {
		let detailTries = 0;
		const patchDetails = () => {
			if ( fileTools.patchViews() || ++detailTries >= 40 ) {
				return;
			}
			window.setTimeout( patchDetails, 100 );
		};
		patchDetails();

		let tries = 25;
		const waitForLibrary = () => {
			if ( window.wp?.media?.frame?.state?.()?.get( 'library' ) ) {
				bindLibraryLifecycle();
				dragDrop.bind( document.getElementById( 'wps-mo-sidebar' ) );
				dragDrop.patchUploader();
				if ( config.active ) {
					folders.filterGrid( config.active );
				}
				return;
			}
			if ( --tries > 0 ) {
				window.setTimeout( waitForLibrary, 200 );
			}
		};
		waitForLibrary();
	};

	const init = () => {
		if ( 'attachment-edit' === config.context ) {
			return;
		}
		let tries = 0;
		const attempt = () => {
			if ( folders.mount() ) {
				const sidebar = document.getElementById( 'wps-mo-sidebar' );
				if ( isListMode() ) {
					dragDrop.bind( sidebar );
				} else {
					patchGrid();
				}
				return;
			}
			if ( ++tries < 40 ) {
				window.setTimeout( attempt, 100 );
			}
		};
		attempt();
	};

	if ( 'loading' === document.readyState ) {
		document.addEventListener( 'DOMContentLoaded', init );
	} else {
		init();
	}
}
