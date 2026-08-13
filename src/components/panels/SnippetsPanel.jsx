import { Button, SelectControl, Spinner, TextareaControl, TextControl, ToggleControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { fetchSnippets, saveSnippets } from '../../api/modules';
import useBusyAction from '../../hooks/useBusyAction';
import useEditableList from '../../hooks/useEditableList';
import useNotice from '../../hooks/useNotice';
import NoticeBanner from '../NoticeBanner';
import StickyFooter from '../StickyFooter';

export default function SnippetsPanel() {
	const { items: snippets, setItems, updateItem, removeItem, loading, error } =
		useEditableList( fetchSnippets, 'snippets', [] );
	const { notice, dismissNotice, showError, showSuccess } = useNotice();
	const { busy, run } = useBusyAction( ( caught ) =>
		showError( caught, __( 'Could not save snippets.', 'wp-superpowers' ) )
	);
	const add = () => setItems( [ ...snippets, { id: `snippet-${ Date.now() }`, title: '', code: '', type: 'php', active: false, run: 'everywhere' } ] );
	const save = () => run( async () => {
		const data = await saveSnippets( snippets );
		setItems( data.snippets || [] );
		showSuccess( __( 'Snippets saved.', 'wp-superpowers' ) );
	} );
	if ( loading ) {
		return <Spinner />;
	}
	if ( error ) {
		return <NoticeBanner notice={ error } />;
	}
	return (
		<div className="wps-panel">
			{ snippets.map( ( snippet, index ) => <div className="wps-snippet" key={ snippet.id || index }>
				<TextControl label={ __( 'Title', 'wp-superpowers' ) } value={ snippet.title || '' } onChange={ ( value ) => updateItem( index, 'title', value ) } __nextHasNoMarginBottom />
				<div className="wps-row">
					<SelectControl label={ __( 'Type', 'wp-superpowers' ) } value={ snippet.type } options={ [ { label: __( 'PHP', 'wp-superpowers' ), value: 'php' }, { label: __( 'CSS', 'wp-superpowers' ), value: 'css' }, { label: __( 'JS', 'wp-superpowers' ), value: 'js' } ] } onChange={ ( value ) => updateItem( index, 'type', value ) } __nextHasNoMarginBottom />
					<SelectControl label={ __( 'Run on', 'wp-superpowers' ) } value={ snippet.run } options={ [ { label: __( 'Everywhere', 'wp-superpowers' ), value: 'everywhere' }, { label: __( 'Frontend', 'wp-superpowers' ), value: 'frontend' }, { label: __( 'Admin', 'wp-superpowers' ), value: 'admin' } ] } onChange={ ( value ) => updateItem( index, 'run', value ) } __nextHasNoMarginBottom />
					<ToggleControl label={ __( 'Active', 'wp-superpowers' ) } checked={ !! snippet.active } onChange={ ( value ) => updateItem( index, 'active', value ) } __nextHasNoMarginBottom />
				</div>
				<TextareaControl label={ __( 'Code', 'wp-superpowers' ) } value={ snippet.code || '' } onChange={ ( value ) => updateItem( index, 'code', value ) } rows={ 6 } __nextHasNoMarginBottom />
				<Button isDestructive variant="tertiary" onClick={ () => removeItem( index ) }>{ __( 'Remove snippet', 'wp-superpowers' ) }</Button>
			</div> ) }
			<StickyFooter className="wps-actions wps-panel__footer">
				<Button variant="secondary" onClick={ add }>{ __( 'Add snippet', 'wp-superpowers' ) }</Button>
				<Button variant="primary" onClick={ save } isBusy={ busy } disabled={ busy }>{ __( 'Save snippets', 'wp-superpowers' ) }</Button>
			</StickyFooter>
			<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
		</div>
	);
}
