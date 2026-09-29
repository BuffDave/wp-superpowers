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

function getFieldValue( key, schema, settings ) {
	const field = schema[ key ];
	if ( ! field ) {
		return undefined;
	}
	if ( Object.prototype.hasOwnProperty.call( settings, key ) ) {
		return settings[ key ];
	}
	return field.default;
}

function matchesCondition( condition, schema, settings ) {
	if ( ! condition || 'object' !== typeof condition ) {
		return true;
	}

	if ( Array.isArray( condition.any ) ) {
		return condition.any.some( ( item ) => matchesCondition( item, schema, settings ) );
	}

	const { field, value } = condition;
	if ( ! field ) {
		return true;
	}

	const current = getFieldValue( field, schema, settings );

	if ( Array.isArray( value ) ) {
		return value.includes( current );
	}

	return current === value;
}

function isVisible( field, schema, settings ) {
	if ( ! field.show_if ) {
		return true;
	}
	return matchesCondition( field.show_if, schema, settings );
}

function normalizeOptions( options ) {
	if ( ! options ) {
		return [];
	}

	if ( Array.isArray( options ) ) {
		return options.map( ( option ) => ( {
			label: String( option ),
			value: option,
		} ) );
	}

	return Object.entries( options ).map( ( [ value, label ] ) => ( {
		label: String( label ),
		value,
	} ) );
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

function ColorControl( { field, value, onChange } ) {
	const current = value ?? field.default ?? '';

	return (
		<div className="wps-color-field">
			<label className="components-base-control__label">{ field.label }</label>
			<div className="wps-color-field__row">
				<input
					type="color"
					className="wps-color-field__swatch"
					value={ current || '#000000' }
					onChange={ ( event ) => onChange( event.target.value ) }
				/>
				<TextControl
					value={ current }
					help={ field.description }
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					onChange={ onChange }
				/>
			</div>
		</div>
	);
}

export default function SettingsFields( { schema, settings, onChange } ) {
	if ( ! schema || ! Object.keys( schema ).length ) {
		return null;
	}

	return (
		<div className="wps-settings">
			{ Object.entries( schema )
				.filter( ( [ , field ] ) => isVisible( field, schema, settings ) )
				.map( ( [ key, field ] ) => {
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
					} else if ( 'color' === field.type ) {
						control = (
							<ColorControl
								field={ field }
								value={ value }
								onChange={ ( next ) => onChange( key, next ) }
							/>
						);
					} else if ( 'password' === field.type ) {
						control = (
							<TextControl
								{ ...common }
								type="password"
								autoComplete="new-password"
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
								options={ normalizeOptions( field.options ) }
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
