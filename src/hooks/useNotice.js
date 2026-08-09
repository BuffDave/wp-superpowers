/**
 * Shared dismissible notice state.
 */
import { useCallback, useState } from '@wordpress/element';
import { getErrorMessage } from './errors';

export default function useNotice() {
	const [ notice, setNotice ] = useState( null );
	const dismissNotice = useCallback( () => setNotice( null ), [] );
	const showSuccess = useCallback(
		( text ) => setNotice( { status: 'success', text } ),
		[]
	);
	const showError = useCallback(
		( error, fallback ) =>
			setNotice( {
				status: 'error',
				text: getErrorMessage( error, fallback ),
			} ),
		[]
	);

	return { notice, setNotice, dismissNotice, showSuccess, showError };
}
