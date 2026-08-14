import { Button, Spinner, TextControl, ToggleControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { fetchCpts, saveCpts } from '../../api/modules';
import useBusyAction from '../../hooks/useBusyAction';
import useEditableList from '../../hooks/useEditableList';
import useNotice from '../../hooks/useNotice';
import NoticeBanner from '../NoticeBanner';
import StickyFooter from '../StickyFooter';

export default function CptPanel() {
	const { items: cpts, setItems, updateItem, removeItem, loading, error } =
		useEditableList( fetchCpts, 'cpts', [] );
	const { notice, dismissNotice, showError, showSuccess } = useNotice();
	const { busy, run } = useBusyAction( ( caught ) =>
		showError( caught, __( 'Could not save post types.', 'wp-superpowers' ) )
	);
	const add = () => setItems( [ ...cpts, { slug: '', label: '', singular: '', public: true, has_archive: false, show_in_rest: true, menu_icon: 'dashicons-admin-post', supports: [ 'title', 'editor' ], taxonomies: [] } ] );
	const save = () => run( async () => {
		const data = await saveCpts( cpts );
		setItems( data.cpts || [] );
		showSuccess( __( 'Post types saved. You may need to visit Permalinks once.', 'wp-superpowers' ) );
	} );
	if ( loading ) {
		return <Spinner />;
	}
	if ( error ) {
		return <NoticeBanner notice={ error } />;
	}
	return (
		<div className="wps-panel">
			{ cpts.map( ( cpt, index ) => <div className="wps-snippet" key={ cpt.slug || index }>
				<div className="wps-row">
					<TextControl label={ __( 'Slug', 'wp-superpowers' ) } value={ cpt.slug || '' } onChange={ ( value ) => updateItem( index, 'slug', value ) } __nextHasNoMarginBottom __next40pxDefaultSize />
					<TextControl label={ __( 'Plural label', 'wp-superpowers' ) } value={ cpt.label || '' } onChange={ ( value ) => updateItem( index, 'label', value ) } __nextHasNoMarginBottom __next40pxDefaultSize />
					<TextControl label={ __( 'Singular label', 'wp-superpowers' ) } value={ cpt.singular || '' } onChange={ ( value ) => updateItem( index, 'singular', value ) } __nextHasNoMarginBottom __next40pxDefaultSize />
				</div>
				<div className="wps-row">
					<ToggleControl label={ __( 'Public', 'wp-superpowers' ) } checked={ !! cpt.public } onChange={ ( value ) => updateItem( index, 'public', value ) } __nextHasNoMarginBottom />
					<ToggleControl label={ __( 'Has archive', 'wp-superpowers' ) } checked={ !! cpt.has_archive } onChange={ ( value ) => updateItem( index, 'has_archive', value ) } __nextHasNoMarginBottom />
					<ToggleControl label={ __( 'Show in REST', 'wp-superpowers' ) } checked={ !! cpt.show_in_rest } onChange={ ( value ) => updateItem( index, 'show_in_rest', value ) } __nextHasNoMarginBottom />
				</div>
				<TextControl label={ __( 'Menu icon (dashicon)', 'wp-superpowers' ) } value={ cpt.menu_icon || '' } onChange={ ( value ) => updateItem( index, 'menu_icon', value ) } __nextHasNoMarginBottom __next40pxDefaultSize />
				<Button isDestructive variant="tertiary" onClick={ () => removeItem( index ) }>{ __( 'Remove', 'wp-superpowers' ) }</Button>
			</div> ) }
			<StickyFooter className="wps-actions wps-panel__footer">
				<Button variant="secondary" onClick={ add }>{ __( 'Add post type', 'wp-superpowers' ) }</Button>
				<Button variant="primary" onClick={ save } isBusy={ busy } disabled={ busy }>{ __( 'Save post types', 'wp-superpowers' ) }</Button>
			</StickyFooter>
			<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
		</div>
	);
}
