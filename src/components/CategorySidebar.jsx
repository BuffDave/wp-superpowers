/**
 * Category sidebar navigation.
 */
import { __ } from '@wordpress/i18n';

export default function CategorySidebar( { categories, active, counts, enabledCounts, onChange } ) {
	const entries = Object.entries( categories || {} );

	return (
		<nav className="wps-nav" aria-label={ __( 'Module categories', 'wp-superpowers' ) }>
			<button
				type="button"
				className={ `wps-nav__item${ 'all' === active ? ' is-active' : '' }` }
				onClick={ () => onChange( 'all' ) }
				aria-current={ 'all' === active ? 'page' : undefined }
			>
				<span className="wps-nav__icon dashicons dashicons-admin-home" aria-hidden="true" />
				<span className="wps-nav__label">{ __( 'All modules', 'wp-superpowers' ) }</span>
				<span className="wps-nav__count">
					{ enabledCounts.all ?? 0 }/{ counts.all ?? 0 }
				</span>
			</button>
			{ entries.map( ( [ id, meta ] ) => (
				<button
					key={ id }
					type="button"
					className={ `wps-nav__item${ active === id ? ' is-active' : '' }` }
					onClick={ () => onChange( id ) }
					aria-current={ active === id ? 'page' : undefined }
				>
					<span
						className={ `wps-nav__icon dashicons dashicons-${ meta.icon || 'admin-generic' }` }
						aria-hidden="true"
					/>
					<span className="wps-nav__label">{ meta.label }</span>
					<span className="wps-nav__count">
						{ enabledCounts[ id ] ?? 0 }/{ counts[ id ] ?? 0 }
					</span>
				</button>
			) ) }
		</nav>
	);
}
