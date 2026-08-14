/**
 * Code snippets editor with PHP / CSS / JS tabs.
 */
import { useState } from '@wordpress/element';
import { Button, SelectControl, Spinner, TabPanel, TextareaControl, TextControl, ToggleControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { fetchSnippets, saveSnippets } from '../../api/modules';
import useBusyAction from '../../hooks/useBusyAction';
import useEditableList from '../../hooks/useEditableList';
import useNotice from '../../hooks/useNotice';
import NoticeBanner from '../NoticeBanner';
import StickyFooter from '../StickyFooter';

const TYPES = [
	{ name: 'php', title: __( 'PHP', 'wp-superpowers' ) },
	{ name: 'css', title: __( 'CSS', 'wp-superpowers' ) },
	{ name: 'js', title: __( 'JS', 'wp-superpowers' ) },
];

export default function SnippetsPanel() {
	const [ tab, setTab ] = useState( 'php' );
	const { items: snippets, setItems, updateItem, removeItem, loading, error } =
		useEditableList( fetchSnippets, 'snippets', [] );
	const { notice, dismissNotice, showError, showSuccess } = useNotice();
	const { busy, run } = useBusyAction( ( caught ) =>
		showError( caught, __( 'Could not save snippets.', 'wp-superpowers' ) )
	);

	const add = () => setItems( [
		...snippets,
		{
			id: `snippet-${ Date.now() }`,
			title: '',
			code: '',
			type: tab,
			active: false,
			run: 'everywhere',
		},
	] );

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
			<TabPanel
				className="wps-tabs"
				activeClass="is-active"
				initialTabName={ tab }
				onSelect={ setTab }
				tabs={ TYPES }
			>
				{ ( selectedTab ) => {
					const visible = snippets
						.map( ( snippet, index ) => ( { snippet, index } ) )
						.filter( ( { snippet } ) => ( snippet.type || 'php' ) === selectedTab.name );

					return (
						<div className="wps-tab-content">
							{ visible.map( ( { snippet, index } ) => (
								<div className="wps-snippet" key={ snippet.id || index }>
									<div className="wps-row">
										<TextControl
											label={ __( 'Title', 'wp-superpowers' ) }
											value={ snippet.title || '' }
											onChange={ ( value ) => updateItem( index, 'title', value ) }
											__nextHasNoMarginBottom
											__next40pxDefaultSize
										/>
										<SelectControl
											label={ __( 'Run on', 'wp-superpowers' ) }
											value={ snippet.run }
											options={ [
												{ label: __( 'Everywhere', 'wp-superpowers' ), value: 'everywhere' },
												{ label: __( 'Frontend', 'wp-superpowers' ), value: 'frontend' },
												{ label: __( 'Admin', 'wp-superpowers' ), value: 'admin' },
											] }
											onChange={ ( value ) => updateItem( index, 'run', value ) }
											__nextHasNoMarginBottom
											__next40pxDefaultSize
										/>
										<ToggleControl
											label={ __( 'Active', 'wp-superpowers' ) }
											checked={ !! snippet.active }
											onChange={ ( value ) => updateItem( index, 'active', value ) }
											__nextHasNoMarginBottom
										/>
									</div>
									<TextareaControl
										label={ __( 'Code', 'wp-superpowers' ) }
										value={ snippet.code || '' }
										onChange={ ( value ) => updateItem( index, 'code', value ) }
										rows={ 6 }
										__nextHasNoMarginBottom
									/>
									<Button isDestructive variant="tertiary" onClick={ () => removeItem( index ) }>
										{ __( 'Remove snippet', 'wp-superpowers' ) }
									</Button>
								</div>
							) ) }
							{ ! visible.length && (
								<p className="wps-muted">
									{ __( 'No snippets in this tab yet.', 'wp-superpowers' ) }
								</p>
							) }
						</div>
					);
				} }
			</TabPanel>
			<StickyFooter className="wps-actions wps-panel__footer">
				<Button variant="secondary" onClick={ add }>{ __( 'Add snippet', 'wp-superpowers' ) }</Button>
				<Button variant="primary" onClick={ save } isBusy={ busy } disabled={ busy }>{ __( 'Save snippets', 'wp-superpowers' ) }</Button>
			</StickyFooter>
			<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
		</div>
	);
}
