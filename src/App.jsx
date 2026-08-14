/**
 * Main Superpowers dashboard app — sidebar + main panel layout.
 */
import { useEffect, useLayoutEffect, useMemo, useState } from '@wordpress/element';
import { Spinner, Notice, TextControl } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { fetchModules } from './api/modules';
import CategorySidebar from './components/CategorySidebar';
import ModuleCard from './components/ModuleCard';
import { getViewState, setViewState } from './utils/viewState';

const config = window.wpSuperpowers || {};

export default function App() {
	const initialView = useMemo( () => getViewState(), [] );
	const [ modules, setModules ] = useState( [] );
	const [ categories, setCategories ] = useState( config.categories || {} );
	const [ active, setActive ] = useState( initialView.active );
	const [ search, setSearch ] = useState( initialView.search );
	const [ loading, setLoading ] = useState( true );
	const [ error, setError ] = useState( null );

	useEffect( () => {
		fetchModules()
			.then( ( data ) => {
				setModules( data.modules || [] );
				if ( data.categories ) {
					setCategories( data.categories );
				}
			} )
			.catch( ( e ) => {
				setError( e.message || __( 'Failed to load modules.', 'wp-superpowers' ) );
			} )
			.finally( () => setLoading( false ) );
	}, [] );

	useLayoutEffect( () => {
		if ( loading ) {
			return;
		}

		const y = initialView.scrollY;
		if ( typeof y === 'number' && y > 0 ) {
			window.scrollTo( 0, y );
			setViewState( { scrollY: null } );
		}
	}, [ loading, initialView.scrollY ] );

	const onUpdated = ( updated ) => {
		setModules( ( prev ) =>
			prev.map( ( m ) => ( m.id === updated.id ? { ...m, ...updated } : m ) )
		);
	};

	const changeCategory = ( next ) => {
		setActive( next );
		setViewState( { active: next } );
	};

	const changeSearch = ( next ) => {
		setSearch( next );
		setViewState( { search: next } );
	};

	const { counts, enabledCounts } = useMemo( () => {
		const totals = { all: modules.length };
		const enabled = { all: 0 };
		Object.keys( categories ).forEach( ( id ) => {
			totals[ id ] = 0;
			enabled[ id ] = 0;
		} );
		modules.forEach( ( module ) => {
			if ( module.enabled ) {
				enabled.all += 1;
			}
			if ( Object.prototype.hasOwnProperty.call( totals, module.category ) ) {
				totals[ module.category ] += 1;
				if ( module.enabled ) {
					enabled[ module.category ] += 1;
				}
			}
		} );
		return { counts: totals, enabledCounts: enabled };
	}, [ modules, categories ] );

	const searchQuery = search.trim().toLowerCase();
	const isSearching = searchQuery.length > 0;

	const filtered = useMemo( () => {
		if ( isSearching ) {
			return modules.filter( ( m ) => {
				const name = ( m.name || '' ).toLowerCase();
				const desc = ( m.description || '' ).toLowerCase();
				return name.includes( searchQuery ) || desc.includes( searchQuery );
			} );
		}
		if ( active !== 'all' ) {
			return modules.filter( ( m ) => m.category === active );
		}
		return modules;
	}, [ modules, active, searchQuery, isSearching ] );

	const groups = useMemo( () => {
		const shouldGroup = isSearching || active === 'all';
		if ( ! shouldGroup ) {
			return [ { id: active, label: null, modules: filtered } ];
		}

		const order = Object.keys( categories );
		const byCat = {};
		filtered.forEach( ( m ) => {
			if ( ! byCat[ m.category ] ) {
				byCat[ m.category ] = [];
			}
			byCat[ m.category ].push( m );
		} );

		return order
			.filter( ( id ) => byCat[ id ] && byCat[ id ].length )
			.map( ( id ) => ( {
				id,
				label: categories[ id ]?.label || id,
				modules: byCat[ id ],
			} ) );
	}, [ filtered, isSearching, active, categories ] );

	const activeMeta =
		active === 'all'
			? {
					label: __( 'All modules', 'wp-superpowers' ),
					description: __( 'Browse every module across all categories.', 'wp-superpowers' ),
			  }
			: categories[ active ] || { label: active, description: '' };

	const toolbarTitle = isSearching
		? __( 'Search results', 'wp-superpowers' )
		: activeMeta.label;
	const toolbarDescription = isSearching
		? sprintf(
				/* translators: %s: search query */
				__( 'Showing modules matching “%s”.', 'wp-superpowers' ),
				search.trim()
		  )
		: activeMeta.description;

	const enabledCount = enabledCounts.all || 0;

	return (
		<div className="wps-app">
			{ loading && (
				<div className="wps-loading">
					<Spinner />
				</div>
			) }

			{ error && (
				<Notice status="error" isDismissible={ false }>
					{ error }
				</Notice>
			) }

			{ ! loading && ! error && (
				<div className="wps-shell">
					<aside className="wps-sidebar">
						<div className="wps-brand">
							<div className="wps-brand__badge">{ __( 'WP Superpowers', 'wp-superpowers' ) }</div>
							<h1 className="wps-brand__title">{ __( 'WP Superpowers', 'wp-superpowers' ) }</h1>
							<p className="wps-brand__meta">
								{ sprintf(
									/* translators: 1: enabled count, 2: total, 3: version */
									__( '%1$d of %2$d enabled · v%3$s', 'wp-superpowers' ),
									enabledCount,
									modules.length,
									config.version || '1.0.0'
								) }
							</p>
						</div>
						<CategorySidebar
							categories={ categories }
							active={ active }
							counts={ counts }
							enabledCounts={ enabledCounts }
							onChange={ changeCategory }
						/>
					</aside>

					<main className="wps-main">
						<div className="wps-main-toolbar">
							<div className="wps-main-toolbar__intro">
								<h2 className="wps-main-toolbar__title">{ toolbarTitle }</h2>
								{ toolbarDescription && (
									<p className="wps-main-toolbar__desc">{ toolbarDescription }</p>
								) }
							</div>
							<div className="wps-main-toolbar__controls">
								<TextControl
									type="search"
									label={ __( 'Search modules', 'wp-superpowers' ) }
									hideLabelFromVision
									placeholder={ __( 'Search modules…', 'wp-superpowers' ) }
									value={ search }
									onChange={ changeSearch }
									__nextHasNoMarginBottom
									__next40pxDefaultSize
								/>
							</div>
						</div>

						{ filtered.length === 0 ? (
							<p className="wps-empty">
								{ isSearching
									? __( 'No modules match your search.', 'wp-superpowers' )
									: __( 'No modules in this category.', 'wp-superpowers' ) }
							</p>
						) : (
							groups.map( ( group ) => (
								<section key={ group.id } className="wps-group">
									{ group.label && (
										<h3 className="wps-group-heading">{ group.label }</h3>
									) }
									<div className="wps-grid">
										{ group.modules.map( ( module ) => (
											<ModuleCard
												key={ module.id }
												module={ module }
												initialOpen={ module.id === initialView.openModuleId }
												onUpdated={ onUpdated }
											/>
										) ) }
									</div>
								</section>
							) )
						) }
					</main>
				</div>
			) }
		</div>
	);
}
