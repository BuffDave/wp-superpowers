import { Button, Spinner } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { clear404Log, fetch404Log } from '../../api/modules';
import useAsyncResource from '../../hooks/useAsyncResource';
import useBusyAction from '../../hooks/useBusyAction';
import useNotice from '../../hooks/useNotice';
import NoticeBanner from '../NoticeBanner';

export default function NotFoundPanel() {
	const { data, error, loading, reload, setData } = useAsyncResource( fetch404Log, [] );
	const { notice, dismissNotice, showError } = useNotice();
	const { busy, run } = useBusyAction( ( caught ) =>
		showError( caught, __( 'Could not clear the 404 log.', 'wp-superpowers' ) )
	);
	const clear = () => run( async () => {
		await clear404Log();
		setData( { ...( data || {} ), log: [] } );
	} );
	if ( loading ) {
		return <Spinner />;
	}
	if ( error ) {
		return <NoticeBanner notice={ error } />;
	}
	const log = data?.log || [];
	return (
		<div className="wps-panel">
			<div className="wps-actions">
				<Button variant="secondary" onClick={ reload }>{ __( 'Refresh', 'wp-superpowers' ) }</Button>
				<Button isDestructive variant="tertiary" onClick={ clear } disabled={ busy } isBusy={ busy }>{ __( 'Clear log', 'wp-superpowers' ) }</Button>
			</div>
			<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
			<div className="wps-table-wrap"><table className="wps-table">
				<thead><tr><th>{ __( 'URL', 'wp-superpowers' ) }</th><th>{ __( 'Hits', 'wp-superpowers' ) }</th><th>{ __( 'Last seen', 'wp-superpowers' ) }</th></tr></thead>
				<tbody>
					{ ! log.length && <tr><td colSpan="3">{ __( 'No 404s logged yet.', 'wp-superpowers' ) }</td></tr> }
					{ log.map( ( row ) => <tr key={ row.url }><td><code>{ row.url }</code></td><td>{ row.count }</td><td>{ row.last_seen }</td></tr> ) }
				</tbody>
			</table></div>
		</div>
	);
}
