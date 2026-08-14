import { Button, SelectControl, Spinner, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { fetchRedirects, saveRedirects } from '../../api/modules';
import useAsyncResource from '../../hooks/useAsyncResource';
import useBusyAction from '../../hooks/useBusyAction';
import useNotice from '../../hooks/useNotice';
import NoticeBanner from '../NoticeBanner';
import StickyFooter from '../StickyFooter';

export default function RedirectsPanel() {
	const { data, error, loading, setData } = useAsyncResource( fetchRedirects, [] );
	const { notice, dismissNotice, showError, showSuccess } = useNotice();
	const { busy, run } = useBusyAction( ( caught ) =>
		showError( caught, __( 'Could not save redirects.', 'wp-superpowers' ) )
	);
	const rows = data?.redirects || [];
	const setRows = ( redirects ) => setData( { ...( data || {} ), redirects } );
	const updateRow = ( index, key, value ) =>
		setRows( rows.map( ( row, rowIndex ) => rowIndex === index ? { ...row, [ key ]: value } : row ) );
	const save = () => {
		dismissNotice();
		run( async () => {
			const next = await saveRedirects( rows );
			setRows( next.redirects || [] );
			showSuccess( __( 'Redirects saved.', 'wp-superpowers' ) );
		} );
	};
	if ( loading ) {
		return <Spinner />;
	}
	if ( error ) {
		return <NoticeBanner notice={ error } />;
	}
	return (
		<div className="wps-panel">
			{ rows.map( ( row, index ) => <div className="wps-row" key={ index }>
				<TextControl label={ __( 'From path', 'wp-superpowers' ) } value={ row.from || '' } onChange={ ( value ) => updateRow( index, 'from', value ) } placeholder="/old-page" __nextHasNoMarginBottom __next40pxDefaultSize />
				<TextControl label={ __( 'To URL', 'wp-superpowers' ) } value={ row.to || '' } onChange={ ( value ) => updateRow( index, 'to', value ) } placeholder="https://example.com/new" __nextHasNoMarginBottom __next40pxDefaultSize />
				<SelectControl label={ __( 'Status', 'wp-superpowers' ) } value={ String( row.status || 301 ) } options={ [ 301, 302, 307, 308 ].map( ( status ) => ( { label: String( status ), value: String( status ) } ) ) } onChange={ ( value ) => updateRow( index, 'status', Number.parseInt( value, 10 ) ) } __nextHasNoMarginBottom __next40pxDefaultSize />
				<Button isDestructive variant="tertiary" onClick={ () => setRows( rows.filter( ( _, rowIndex ) => rowIndex !== index ) ) }>{ __( 'Remove', 'wp-superpowers' ) }</Button>
			</div> ) }
			<StickyFooter className="wps-actions wps-panel__footer">
				<Button variant="secondary" onClick={ () => setRows( [ ...rows, { from: '', to: '', status: 301 } ] ) }>{ __( 'Add redirect', 'wp-superpowers' ) }</Button>
				<Button variant="primary" onClick={ save } isBusy={ busy } disabled={ busy }>{ __( 'Save redirects', 'wp-superpowers' ) }</Button>
			</StickyFooter>
			<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
		</div>
	);
}
