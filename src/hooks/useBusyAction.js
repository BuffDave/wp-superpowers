import { useCallback, useState } from '@wordpress/element';

export default function useBusyAction( onError ) {
	const [ busy, setBusy ] = useState( false );
	const [ busyKey, setBusyKey ] = useState( null );

	const run = useCallback( async ( action, key = true, actionError = onError ) => {
		setBusy( true );
		setBusyKey( key );
		try {
			return await action();
		} catch ( error ) {
			if ( actionError ) {
				actionError( error );
				return null;
			}
			throw error;
		} finally {
			setBusy( false );
			setBusyKey( null );
		}
	}, [ onError ] );

	return { busy, busyKey, run };
}
