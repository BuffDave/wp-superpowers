/**
 * Controls generated from a module settings schema.
 */
import {
	SelectControl,
	TextControl,
	ToggleControl,
} from '@wordpress/components';

export default function SettingsFields( { schema, settings, onChange } ) {
	if ( ! schema || ! Object.keys( schema ).length ) {
		return null;
	}

	return (
		<div className="wps-settings">
			{ Object.entries( schema ).map( ( [ key, field ] ) => {
				const value = settings[ key ] ?? field.default;
				const common = {
					key,
					label: field.label || key,
					help: field.description,
					__nextHasNoMarginBottom: true,
				};

				if ( 'boolean' === field.type ) {
					return (
						<ToggleControl
							{ ...common }
							checked={ !! value }
							onChange={ ( next ) => onChange( key, next ) }
						/>
					);
				}

				if ( field.options ) {
					return (
						<SelectControl
							{ ...common }
							value={ value }
							options={ field.options.map( ( option ) => ( {
								label: String( option ),
								value: option,
							} ) ) }
							onChange={ ( next ) => onChange( key, next ) }
						/>
					);
				}

				return (
					<TextControl
						{ ...common }
						type={ 'integer' === field.type ? 'number' : 'text' }
						value={ value ?? '' }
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
			} ) }
		</div>
	);
}
