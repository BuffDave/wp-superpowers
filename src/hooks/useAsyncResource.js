import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import { getErrorMessage } from './errors';

export default function useAsyncResource( loader, dependencies = [] ) {
	const mounted = useRef( false );
	const [ data, setData ] = useState( null );
	const [ loading, setLoading ] = useState( true );
	const [ error, setError ] = useState( null );

	useEffect( () => {
		mounted.current = true;
		return () => {
			mounted.current = false;
		};
	}, [] );

	const reload = useCallback( async () => {
		setLoading( true );
		setError( null );
		try {
			const next = await loader();
			if ( mounted.current ) {
				setData( next );
			}
			return next;
		} catch ( caught ) {
			if ( mounted.current ) {
				setError( getErrorMessage( caught ) );
			}
			return null;
		} finally {
			if ( mounted.current ) {
				setLoading( false );
			}
		}
	// The caller defines which loader changes should trigger a reload.
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, dependencies );

	useEffect( () => {
		reload();
	}, [ reload ] );

	return { data, error, loading, reload, setData, setError };
}
