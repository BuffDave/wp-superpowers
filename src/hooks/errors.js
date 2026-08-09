import { __ } from '@wordpress/i18n';

export function getErrorMessage( error, fallback ) {
	return (
		( error && typeof error.message === 'string' && error.message ) ||
		fallback ||
		__( 'Something went wrong.', 'wp-superpowers' )
	);
}
