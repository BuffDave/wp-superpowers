/**
 * Module card with toggle, settings, and action panels.
 */
import { useEffect, useState } from '@wordpress/element';
import {
	Button,
	Card,
	CardBody,
	CardHeader,
	Modal,
	Notice,
	ToggleControl,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { resetModuleSettings, updateModule } from '../api/modules';
import { getErrorMessage } from '../hooks/errors';
import { setViewState } from '../utils/viewState';
import NoticeBanner from './NoticeBanner';
import SettingsFields from './SettingsFields';
import StickyFooter from './StickyFooter';
import { ACTION_PANELS } from './panels';

export default function ModuleCard( { module, initialOpen = false, onUpdated } ) {
	const [ enabled, setEnabled ] = useState( module.enabled );
	const [ settings, setSettings ] = useState( module.settings || {} );
	const [ open, setOpen ] = useState( initialOpen );
	const [ busy, setBusy ] = useState( false );
	const [ error, setError ] = useState( null );

	useEffect( () => {
		setEnabled( module.enabled );
		setSettings( module.settings || {} );
	}, [ module.enabled, module.settings ] );

	const hasSchema = !! module.schema && Object.keys( module.schema ).length > 0;
	const ActionPanel = ACTION_PANELS[ module.id ];
	const hasExtras = hasSchema || !! ActionPanel;

	const toggle = async ( next ) => {
		const previous = enabled;
		setBusy( true );
		setError( null );
		setEnabled( next );
		try {
			const updated = await updateModule( module.id, { enabled: next } );
			onUpdated( updated );
			setViewState( { scrollY: window.scrollY } );
			window.location.reload();
		} catch ( caught ) {
			setEnabled( previous );
			setError( getErrorMessage( caught, __( 'Could not update module.', 'wp-superpowers' ) ) );
		} finally {
			setBusy( false );
		}
	};

	const saveSettings = async () => {
		setBusy( true );
		setError( null );
		try {
			const updated = await updateModule( module.id, { settings } );
			setSettings( updated.settings || settings );
			onUpdated( updated );
		} catch ( caught ) {
			setError( getErrorMessage( caught, __( 'Could not save settings.', 'wp-superpowers' ) ) );
		} finally {
			setBusy( false );
		}
	};

	const resetSettings = async () => {
		if ( ! window.confirm( __( 'Reset this module’s settings to defaults? The On/Off toggle will not change.', 'wp-superpowers' ) ) ) {
			return;
		}
		setBusy( true );
		setError( null );
		try {
			const updated = await resetModuleSettings( module.id );
			setSettings( updated.settings || {} );
			onUpdated( updated );
		} catch ( caught ) {
			setError( getErrorMessage( caught, __( 'Could not reset settings.', 'wp-superpowers' ) ) );
		} finally {
			setBusy( false );
		}
	};

	const openSettings = () => {
		setError( null );
		setOpen( true );
		setViewState( { openModuleId: module.id } );
	};

	const closeSettings = () => {
		setOpen( false );
		setViewState( { openModuleId: null } );
	};

	return (
		<>
			<Card className={ `wps-card ${ enabled ? 'is-enabled' : '' }` }>
				<CardHeader>
					<div className="wps-card__header">
						<div>
							<h3 className="wps-card__title">{ module.name }</h3>
							<p className="wps-card__desc">{ module.description }</p>
						</div>
						<div className="wps-card__toggle">
							<ToggleControl label={ enabled ? __( 'On', 'wp-superpowers' ) : __( 'Off', 'wp-superpowers' ) } checked={ enabled } onChange={ toggle } disabled={ busy } __nextHasNoMarginBottom />
							{ ! open && <NoticeBanner notice={ error } /> }
						</div>
					</div>
				</CardHeader>
				{ hasExtras && (
					<CardBody>
						<Button
							variant="link"
							isSmall
							onClick={ openSettings }
							className="wps-card__toggle-settings"
							aria-haspopup="dialog"
						>
							{ __( 'Configure', 'wp-superpowers' ) }
						</Button>
					</CardBody>
				) }
			</Card>
			{ open && (
				<Modal
					title={
						<>
							{ module.name }
							<span className={ `wps-modal__status ${ enabled ? 'is-on' : 'is-off' }` }>
								<span className="wps-modal__status-badge">{ enabled ? __( 'On', 'wp-superpowers' ) : __( 'Off', 'wp-superpowers' ) }</span>
							</span>
						</>
					}
					onRequestClose={ closeSettings }
					className="wps-modal"
				>
					<div className="wps-modal__body">
						{ module.description && <p className="wps-modal__desc">{ module.description }</p> }
						{ module.compatibility?.map( ( notice, index ) => (
							<Notice
								key={ index }
								status={ notice.type || 'warning' }
								isDismissible={ false }
								className="wps-modal__compat"
							>
								{ notice.message }
							</Notice>
						) ) }
						{ hasSchema && (
							<section className="wps-modal-section">
								{ ActionPanel && <h3 className="wps-modal-section__title">{ __( 'Settings', 'wp-superpowers' ) }</h3> }
								<SettingsFields
									schema={ module.schema }
									settings={ settings }
									onChange={ ( key, value ) => setSettings( ( current ) => ( { ...current, [ key ]: value } ) ) }
								/>
								<StickyFooter className="wps-modal__footer">
									<Button variant="primary" onClick={ saveSettings } isBusy={ busy } disabled={ busy }>{ __( 'Save settings', 'wp-superpowers' ) }</Button>
									<Button variant="secondary" onClick={ resetSettings } disabled={ busy }>{ __( 'Reset to default', 'wp-superpowers' ) }</Button>
								</StickyFooter>
							</section>
						) }
						{ ActionPanel && (
							<section className="wps-modal-section">
								{ hasSchema && <h3 className="wps-modal-section__title">{ __( 'Tools', 'wp-superpowers' ) }</h3> }
								{ enabled ? <ActionPanel /> : <p className="wps-muted">{ __( 'Enable this module to use its tools.', 'wp-superpowers' ) }</p> }
							</section>
						) }
						<NoticeBanner notice={ error } />
					</div>
				</Modal>
			) }
		</>
	);
}
