import { useState } from '@wordpress/element';
import { Button, SelectControl, Spinner, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { fetchRoles, saveRoles } from '../../api/modules';
import useAsyncResource from '../../hooks/useAsyncResource';
import useBusyAction from '../../hooks/useBusyAction';
import useNotice from '../../hooks/useNotice';
import NoticeBanner from '../NoticeBanner';

export default function RolesPanel() {
	const { data, error, loading, setData } = useAsyncResource( fetchRoles, [] );
	const [ selected, setSelected ] = useState( '' );
	const [ newSlug, setNewSlug ] = useState( '' );
	const [ newName, setNewName ] = useState( '' );
	const { notice, dismissNotice, showError, showSuccess } = useNotice();
	const { busy, run } = useBusyAction( ( caught ) =>
		showError( caught, __( 'Could not update roles.', 'wp-superpowers' ) )
	);
	const roles = data?.roles || [];
	const caps = data?.capabilities || [];
	const selectedSlug = selected || roles[ 0 ]?.slug || '';
	const role = roles.find( ( item ) => item.slug === selectedSlug );
	const roleCaps = new Set( role?.capabilities || [] );
	const apply = ( next ) => setData( { roles: next.roles || [], capabilities: next.capabilities || caps } );
	const save = ( payload, success ) => run( async () => {
		const next = await saveRoles( payload );
		apply( next );
		showSuccess( success );
		return next;
	} );
	const toggleCap = ( cap ) => {
		const next = new Set( roleCaps );
		next.has( cap ) ? next.delete( cap ) : next.add( cap );
		setData( { ...( data || {} ), roles: roles.map( ( item ) => item.slug === selectedSlug ? { ...item, capabilities: Array.from( next ) } : item ) } );
	};
	if ( loading ) {
		return <Spinner />;
	}
	if ( error ) {
		return <NoticeBanner notice={ error } />;
	}
	return (
		<div className="wps-panel">
			<div className="wps-row">
				<SelectControl label={ __( 'Role', 'wp-superpowers' ) } value={ selectedSlug } options={ roles.map( ( item ) => ( { label: item.name, value: item.slug } ) ) } onChange={ setSelected } __nextHasNoMarginBottom />
				<Button variant="primary" onClick={ () => save( { action: 'set_caps', slug: selectedSlug, capabilities: Array.from( roleCaps ) }, __( 'Capabilities saved.', 'wp-superpowers' ) ) } isBusy={ busy } disabled={ busy || ! selectedSlug }>{ __( 'Save capabilities', 'wp-superpowers' ) }</Button>
				<Button isDestructive variant="tertiary" disabled={ busy || ! selectedSlug } onClick={ async () => {
					if ( window.confirm( __( 'Remove this custom role?', 'wp-superpowers' ) ) ) {
						const next = await save( { action: 'remove_role', slug: selectedSlug }, __( 'Role removed.', 'wp-superpowers' ) );
						setSelected( next?.roles?.[ 0 ]?.slug || '' );
					}
				} }>{ __( 'Remove role', 'wp-superpowers' ) }</Button>
			</div>
			<ul className="wps-checklist" style={ { maxHeight: 240, overflow: 'auto' } }>{ caps.map( ( cap ) => <li key={ cap }><label><input type="checkbox" checked={ roleCaps.has( cap ) } onChange={ () => toggleCap( cap ) } /> <code>{ cap }</code></label></li> ) }</ul>
			<hr />
			<div className="wps-row">
				<TextControl label={ __( 'New role slug', 'wp-superpowers' ) } value={ newSlug } onChange={ setNewSlug } __nextHasNoMarginBottom />
				<TextControl label={ __( 'New role name', 'wp-superpowers' ) } value={ newName } onChange={ setNewName } __nextHasNoMarginBottom />
				<Button variant="secondary" disabled={ busy || ! newSlug || ! newName } onClick={ async () => {
					const next = await save( { action: 'add_role', slug: newSlug, name: newName }, __( 'Role added.', 'wp-superpowers' ) );
					if ( next ) {
						setSelected( newSlug );
						setNewSlug( '' );
						setNewName( '' );
					}
				} }>{ __( 'Add role', 'wp-superpowers' ) }</Button>
			</div>
			<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
		</div>
	);
}
