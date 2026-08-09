/**
 * REST transport for the Media Organizer.
 */
let config = {};

export function apiErrorMessage( error ) {
	if ( ! error ) {
		return 'Request failed.';
	}
	return error.message || error.data?.message || error.code || 'Request failed.';
}

export function configureApi( nextConfig ) {
	config = nextConfig || {};
	const apiFetch = window.wp?.apiFetch;
	if ( ! apiFetch || configureApi.done ) {
		return;
	}
	configureApi.done = true;
	if ( config.nonce && apiFetch.createNonceMiddleware ) {
		apiFetch.use( apiFetch.createNonceMiddleware( config.nonce ) );
	}
	if ( config.restUrl && apiFetch.createRootURLMiddleware ) {
		const root = String( config.restUrl ).replace( /wp-superpowers\/v1\/?$/, '' );
		if ( root ) {
			apiFetch.use( apiFetch.createRootURLMiddleware( root ) );
		}
	}
}

export function api( path, method = 'GET', body ) {
	const isFormData = 'undefined' !== typeof FormData && body instanceof FormData;
	if ( window.wp?.apiFetch ) {
		const options = {
			path: `wp-superpowers/v1${ path }`,
			method,
		};
		if ( isFormData ) {
			options.body = body;
		} else if ( body ) {
			options.data = body;
		}
		return window.wp.apiFetch( options ).catch( ( error ) => {
			throw new Error( apiErrorMessage( error ) );
		} );
	}

	const headers = { 'X-WP-Nonce': config.nonce };
	if ( ! isFormData ) {
		headers[ 'Content-Type' ] = 'application/json';
	}
	return fetch( `${ String( config.restUrl || '' ).replace( /\/$/, '' ) }${ path }`, {
		method,
		headers,
		credentials: 'same-origin',
		body: body ? ( isFormData ? body : JSON.stringify( body ) ) : undefined,
	} ).then( async ( response ) => {
		const type = ( response.headers.get( 'content-type' ) || '' ).toLowerCase();
		if ( ! type.includes( 'application/json' ) ) {
			throw new Error(
				response.ok
					? 'Unexpected response from server.'
					: `Server error (HTTP ${ response.status }). Check wp-content/debug.log.`
			);
		}
		const data = await response.json();
		if ( ! response.ok ) {
			throw new Error( data?.message || response.statusText );
		}
		return data;
	} );
}
