import { useState } from '@wordpress/element';
import { Button, TextControl } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { sendSmtpTest } from '../../api/modules';
import useBusyAction from '../../hooks/useBusyAction';
import useNotice from '../../hooks/useNotice';
import NoticeBanner from '../NoticeBanner';

export default function SmtpTestPanel() {
	const [ to, setTo ] = useState( '' );
	const { notice, dismissNotice, showError, setNotice } = useNotice();
	const { busy, run } = useBusyAction( ( caught ) =>
		showError( caught, __( 'Could not send the test email.', 'wp-superpowers' ) )
	);
	const send = () => {
		dismissNotice();
		run( async () => {
			const data = await sendSmtpTest( to || undefined );
			setNotice( {
				status: data.sent ? 'success' : 'error',
				text: data.sent
					? sprintf( __( 'Test email sent to %s.', 'wp-superpowers' ), data.to )
					: __( 'Failed to send test email. Check SMTP settings.', 'wp-superpowers' ),
			} );
		} );
	};
	return (
		<div className="wps-panel">
			<p className="wps-muted">{ __( 'Save SMTP settings above, then send a test email.', 'wp-superpowers' ) }</p>
			<TextControl label={ __( 'Test recipient (optional)', 'wp-superpowers' ) } value={ to } onChange={ setTo } placeholder={ __( 'Defaults to admin email', 'wp-superpowers' ) } __nextHasNoMarginBottom />
			<Button variant="primary" onClick={ send } isBusy={ busy } disabled={ busy }>{ __( 'Send test email', 'wp-superpowers' ) }</Button>
			<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
		</div>
	);
}
