import { Button, SelectControl, Spinner, TextareaControl, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { fetchFieldGroups, saveFieldGroups } from '../../api/modules';
import useBusyAction from '../../hooks/useBusyAction';
import useEditableList from '../../hooks/useEditableList';
import useNotice from '../../hooks/useNotice';
import NoticeBanner from '../NoticeBanner';
import StickyFooter from '../StickyFooter';

export default function FieldGroupsPanel() {
	const { items: groups, setItems, loading, error } =
		useEditableList( fetchFieldGroups, 'groups', [] );
	const { notice, dismissNotice, showError, showSuccess } = useNotice();
	const { busy, run } = useBusyAction( ( caught ) =>
		showError( caught, __( 'Could not save field groups.', 'wp-superpowers' ) )
	);
	const updateGroup = ( groupIndex, key, value ) =>
		setItems( groups.map( ( group, index ) => index === groupIndex ? { ...group, [ key ]: value } : group ) );
	const updateField = ( groupIndex, fieldIndex, key, value ) =>
		updateGroup( groupIndex, 'fields', ( groups[ groupIndex ].fields || [] ).map( ( field, index ) =>
			index === fieldIndex ? { ...field, [ key ]: value } : field
		) );
	const addGroup = () => setItems( [ ...groups, { id: `group-${ Date.now() }`, label: __( 'Custom Fields', 'wp-superpowers' ), post_types: [ 'post' ], fields: [ { key: 'field_1', label: __( 'Field 1', 'wp-superpowers' ), type: 'text', options: '' } ] } ] );
	const save = () => run( async () => {
		const data = await saveFieldGroups( groups );
		setItems( data.groups || [] );
		showSuccess( __( 'Field groups saved.', 'wp-superpowers' ) );
	} );
	if ( loading ) {
		return <Spinner />;
	}
	if ( error ) {
		return <NoticeBanner notice={ error } />;
	}
	return (
		<div className="wps-panel">
			{ groups.map( ( group, groupIndex ) => <div className="wps-snippet" key={ group.id || groupIndex }>
				<div className="wps-row">
					<TextControl label={ __( 'Group label', 'wp-superpowers' ) } value={ group.label || '' } onChange={ ( value ) => updateGroup( groupIndex, 'label', value ) } __nextHasNoMarginBottom __next40pxDefaultSize />
					<TextControl label={ __( 'Post types (comma-separated)', 'wp-superpowers' ) } value={ ( group.post_types || [] ).join( ',' ) } onChange={ ( value ) => updateGroup( groupIndex, 'post_types', value.split( ',' ).map( ( item ) => item.trim() ).filter( Boolean ) ) } __nextHasNoMarginBottom __next40pxDefaultSize />
				</div>
				{ ( group.fields || [] ).map( ( field, fieldIndex ) => (
					<div key={ field.key || fieldIndex }>
						<div className="wps-row">
							<TextControl label={ __( 'Key', 'wp-superpowers' ) } value={ field.key || '' } onChange={ ( value ) => updateField( groupIndex, fieldIndex, 'key', value ) } __nextHasNoMarginBottom __next40pxDefaultSize />
							<TextControl label={ __( 'Label', 'wp-superpowers' ) } value={ field.label || '' } onChange={ ( value ) => updateField( groupIndex, fieldIndex, 'label', value ) } __nextHasNoMarginBottom __next40pxDefaultSize />
							<SelectControl label={ __( 'Type', 'wp-superpowers' ) } value={ field.type } options={ [
								{ label: __( 'Text', 'wp-superpowers' ), value: 'text' },
								{ label: __( 'Textarea', 'wp-superpowers' ), value: 'textarea' },
								{ label: __( 'Number', 'wp-superpowers' ), value: 'number' },
								{ label: __( 'URL', 'wp-superpowers' ), value: 'url' },
								{ label: __( 'Image URL', 'wp-superpowers' ), value: 'image' },
								{ label: __( 'True/False', 'wp-superpowers' ), value: 'true_false' },
								{ label: __( 'Select', 'wp-superpowers' ), value: 'select' },
							] } onChange={ ( value ) => updateField( groupIndex, fieldIndex, 'type', value ) } __nextHasNoMarginBottom __next40pxDefaultSize />
						</div>
						{ 'select' === field.type && (
							<TextareaControl
								className="wps-span-full"
								label={ __( 'Options (one per line)', 'wp-superpowers' ) }
								value={ field.options || '' }
								onChange={ ( value ) => updateField( groupIndex, fieldIndex, 'options', value ) }
								__nextHasNoMarginBottom
							/>
						) }
					</div>
				) ) }
				<div className="wps-actions">
					<Button variant="secondary" onClick={ () => updateGroup( groupIndex, 'fields', [ ...( group.fields || [] ), { key: `field_${ Date.now() }`, label: __( 'New field', 'wp-superpowers' ), type: 'text', options: '' } ] ) }>{ __( 'Add field', 'wp-superpowers' ) }</Button>
					<Button isDestructive variant="tertiary" onClick={ () => setItems( groups.filter( ( _, index ) => index !== groupIndex ) ) }>{ __( 'Remove group', 'wp-superpowers' ) }</Button>
				</div>
			</div> ) }
			<StickyFooter className="wps-actions wps-panel__footer">
				<Button variant="secondary" onClick={ addGroup }>{ __( 'Add group', 'wp-superpowers' ) }</Button>
				<Button variant="primary" onClick={ save } isBusy={ busy } disabled={ busy }>{ __( 'Save field groups', 'wp-superpowers' ) }</Button>
			</StickyFooter>
			<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
		</div>
	);
}
