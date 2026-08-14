/**
 * Controls generated from a module settings schema.
 */
import { useEffect, useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import {
	SelectControl,
	Spinner,
	TextControl,
	ToggleControl,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';

const FULL_WIDTH_KEYS = new Set( [ 'message', 'custom_message', 'footer_text', 'post_types' ] );

function isFullWidth( key, field ) {
	return 'boolean' === field.type
		|| 'full' === field.width
		|| FULL_WIDTH_KEYS.has( key );
}

function PageSelectControl( { field, value, onChange } ) {
	const [ pages, setPages ] = useState( [] );
	const [ loading, setLoading ] = useState( true );

	useEffect( () => {
		let active = true;
		apiFetch( {
			path: '/wp/v2/pages?per_page=100&status=publish&_fields=id,title&orderby=title&order=asc',
		} )
			.then( ( items ) => {
				if ( active ) {
					setPages( items || [] );
				}
			} )
			.catch( () => {
				if ( active ) {
					setPages( [] );
				}
			} )
			.finally( () => {
				if ( active ) {
					setLoading( false );
				}
			} );
		return () => {
			active = false;
		};
	}, [] );

	if ( loading ) {
		return <Spinner />;
	}

	const options = [
		{ label: __( '— Select a page —', 'wp-superpowers' ), value: '0' },
		...pages.map( ( page ) => ( {
			label: page.title?.rendered || `#${ page.id }`,
			value: String( page.id ),
		} ) ),
	];

	return (
		<SelectControl
			label={ field.label }
			help={ field.description }
			value={ String( value || 0 ) }
			options={ options }
			__nextHasNoMarginBottom
			__next40pxDefaultSize
			onChange={ ( next ) => onChange( Number.parseInt( next, 10 ) || 0 ) }
		/>
	);
}

export default function SettingsFields( { schema, settings, onChange } ) {
	if ( ! schema || ! Object.keys( schema ).length ) {
		return null;
	}

	return (
		<div className="wps-settings">
			{ Object.entries( schema ).map( ( [ key, field ] ) => {
				const value = settings[ key ] ?? field.default;
				const common = {
					label: field.label || key,
					help: field.description,
					__nextHasNoMarginBottom: true,
				};

				let control = (
					<TextControl
						{ ...common }
						type={ 'integer' === field.type ? 'number' : 'text' }
						value={ value ?? '' }
						__next40pxDefaultSize
						onChange={ ( next ) =>
							onChange(
								key,
								'integer' === field.type
									? Number.parseInt( next, 10 ) || 0
									: next
							)
						}
					/>
				);

				if ( 'boolean' === field.type ) {
					control = (
						<ToggleControl
							{ ...common }
							checked={ !! value }
							onChange={ ( next ) => onChange( key, next ) }
						/>
					);
				} else if ( 'page' === field.type ) {
					control = (
						<PageSelectControl
							field={ field }
							value={ value }
							onChange={ ( next ) => onChange( key, next ) }
						/>
					);
				} else if ( 'url' === field.type ) {
					control = (
						<TextControl
							{ ...common }
							type="url"
							value={ value ?? '' }
							__next40pxDefaultSize
							onChange={ ( next ) => onChange( key, next ) }
						/>
					);
				} else if ( field.options ) {
					control = (
						<SelectControl
							{ ...common }
							value={ value }
							options={ field.options.map( ( option ) => ( {
								label: String( option ),
								value: option,
							} ) ) }
							__next40pxDefaultSize
							onChange={ ( next ) => onChange( key, next ) }
						/>
					);
				}

				return (
					<div
						key={ key }
						className={ `wps-settings__field${ isFullWidth( key, field ) ? ' wps-settings__full' : '' }` }
					>
						{ control }
					</div>
				);
			} ) }
		</div>
	);
}
