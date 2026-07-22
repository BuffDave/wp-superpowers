/**
 * WP Superpowers admin entry.
 */
import { createRoot, render } from '@wordpress/element';
import App from './App';

const rootEl = document.getElementById( 'wp-superpowers-root' );

if ( rootEl ) {
	if ( typeof createRoot === 'function' ) {
		createRoot( rootEl ).render( <App /> );
	} else {
		render( <App />, rootEl );
	}
}
