import { useState } from '@wordpress/element';
import { Button, SelectControl, Spinner } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { fetchMenuEditor, saveMenuEditor } from '../../api/modules';
import useAsyncResource from '../../hooks/useAsyncResource';
import useBusyAction from '../../hooks/useBusyAction';
import useNotice from '../../hooks/useNotice';
import NoticeBanner from '../NoticeBanner';

export default function MenuEditorPanel() {
	const { data, error, loading, setData } = useAsyncResource( fetchMenuEditor, [] );
	const [ role, setRole ] = useState( 'editor' );
	const { notice, dismissNotice, showError, showSuccess } = useNotice();
	const { busy, run } = useBusyAction( ( caught ) =>
		showError( caught, __( 'Could not save menu visibility.', 'wp-superpowers' ) )
	);
	const items = data?.items || [];
	const config = data?.config || {};
	const hidden = config[ role ] || [];
	const setConfig = ( next ) => setData( { ...( data || {} ), config: next } );
	const toggle = ( slug ) => {
		const next = new Set( hidden );
		next.has( slug ) ? next.delete( slug ) : next.add( slug );
		setConfig( { ...config, [ role ]: Array.from( next ) } );
	};
	const save = () => run( async () => {
		const next = await saveMenuEditor( config );
		setConfig( next.config || {} );
		showSuccess( __( 'Menu visibility saved.', 'wp-superpowers' ) );
	} );
	if ( loading ) {
		return <Spinner />;
	}
	if ( error ) {
		return <NoticeBanner notice={ error } />;
	}
	return (
		<div className="wps-panel">
			<SelectControl label={ __( 'Role', 'wp-superpowers' ) } value={ role } options={ [
				{ label: __( 'Editor', 'wp-superpowers' ), value: 'editor' },
				{ label: __( 'Author', 'wp-superpowers' ), value: 'author' },
				{ label: __( 'Contributor', 'wp-superpowers' ), value: 'contributor' },
				{ label: __( 'Subscriber', 'wp-superpowers' ), value: 'subscriber' },
				{ label: __( 'Administrator', 'wp-superpowers' ), value: 'administrator' },
			] } onChange={ setRole } __nextHasNoMarginBottom />
			<p className="wps-muted">{ __( 'Check menu items to hide for the selected role.', 'wp-superpowers' ) }</p>
			<ul className="wps-checklist">{ items.map( ( item ) => <li key={ item.slug }><label><input type="checkbox" checked={ hidden.includes( item.slug ) } onChange={ () => toggle( item.slug ) } /> { item.title || item.slug } <code className="wps-slug">{ item.slug }</code></label></li> ) }</ul>
			<Button variant="primary" onClick={ save } isBusy={ busy } disabled={ busy }>{ __( 'Save menu visibility', 'wp-superpowers' ) }</Button>
			<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
		</div>
	);
}
