import { useState } from '@wordpress/element';
import { Spinner, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { fetchRestRoutes } from '../../api/modules';
import useAsyncResource from '../../hooks/useAsyncResource';
import NoticeBanner from '../NoticeBanner';

export default function RestRoutesPanel() {
	const [ filter, setFilter ] = useState( '' );
	const { data, error, loading } = useAsyncResource( fetchRestRoutes, [] );
	if ( loading ) {
		return <Spinner />;
	}
	if ( error ) {
		return <NoticeBanner notice={ error } />;
	}
	const filtered = ( data?.routes || [] ).filter( ( route ) =>
		route.route.toLowerCase().includes( filter.toLowerCase() )
	);
	return (
		<div className="wps-panel">
			<TextControl label={ __( 'Filter routes', 'wp-superpowers' ) } value={ filter } onChange={ setFilter } __nextHasNoMarginBottom />
			<div className="wps-table-wrap"><table className="wps-table">
				<thead><tr><th>{ __( 'Route', 'wp-superpowers' ) }</th><th>{ __( 'Methods', 'wp-superpowers' ) }</th></tr></thead>
				<tbody>{ filtered.slice( 0, 100 ).map( ( route ) => <tr key={ route.route }><td><code>{ route.route }</code></td><td>{ ( route.methods || [] ).join( ', ' ) }</td></tr> ) }</tbody>
			</table></div>
		</div>
	);
}
