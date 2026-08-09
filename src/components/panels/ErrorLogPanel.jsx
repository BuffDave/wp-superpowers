import { Spinner } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { fetchErrorLog } from '../../api/modules';
import useAsyncResource from '../../hooks/useAsyncResource';
import NoticeBanner from '../NoticeBanner';

export default function ErrorLogPanel() {
	const { data, error, loading } = useAsyncResource( fetchErrorLog, [] );
	if ( loading ) {
		return <Spinner />;
	}
	if ( error ) {
		return <NoticeBanner notice={ error } />;
	}
	return (
		<div className="wps-panel">
			<p className="wps-muted">
				{ data?.path
					? `${ __( 'Log file:', 'wp-superpowers' ) } ${ data.path }`
					: __( 'No error log path configured (ini error_log).', 'wp-superpowers' ) }
			</p>
			<pre className="wps-code">{ ( data?.lines || [] ).join( '\n' ) || __( 'Log is empty.', 'wp-superpowers' ) }</pre>
		</div>
	);
}
