/**
 * Persist the dashboard location across reloads.
 */
const STORAGE_KEY = 'wp_superpowers_view';
const DEFAULT_STATE = {
	active: 'all',
	openModuleId: null,
};

export function getViewState() {
	try {
		const saved = window.localStorage.getItem( STORAGE_KEY );
		if ( ! saved ) {
			return { ...DEFAULT_STATE };
		}

		const parsed = JSON.parse( saved );
		return {
			active: typeof parsed.active === 'string' ? parsed.active : DEFAULT_STATE.active,
			openModuleId:
				typeof parsed.openModuleId === 'string'
					? parsed.openModuleId
					: DEFAULT_STATE.openModuleId,
		};
	} catch ( error ) {
		return { ...DEFAULT_STATE };
	}
}

export function setViewState( partial ) {
	const next = {
		...getViewState(),
		...partial,
	};

	try {
		window.localStorage.setItem( STORAGE_KEY, JSON.stringify( next ) );
	} catch ( error ) {
		// Storage can be unavailable in private browsing or restricted contexts.
	}

	return next;
}
