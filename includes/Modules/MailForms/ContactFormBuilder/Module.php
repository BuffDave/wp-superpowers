<?php
/**
 * Contact Form Builder module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\MailForms\ContactFormBuilder;

use WP_Superpowers\Core\AbstractModule;

defined( 'ABSPATH' ) || exit;

/**
 * Simple contact forms via shortcode.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	const OPTION_FORMS        = 'wp_superpowers_contact_forms';
	const OPTION_SUBMISSIONS  = 'wp_superpowers_contact_submissions';

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'contact-form-builder';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Contact Form Builder', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Build simple contact forms, embed them with a shortcode, and review submissions in the dashboard.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'mail-forms';
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		add_shortcode( 'wp_superpowers_contact_form', array( $this, 'render_shortcode' ) );
		add_action( 'admin_post_nopriv_wp_superpowers_contact_submit', array( $this, 'handle_submit' ) );
		add_action( 'admin_post_wp_superpowers_contact_submit', array( $this, 'handle_submit' ) );
	}

	/**
	 * Get forms.
	 *
	 * @return array<int, array<string, mixed>>
	 * @since 1.0.0
	 */
	public static function get_forms(): array {
		$forms = get_option( self::OPTION_FORMS, array() );
		return is_array( $forms ) ? $forms : array();
	}

	/**
	 * Find form by id.
	 *
	 * @param string $id Form id.
	 * @return array<string, mixed>|null
	 * @since 1.0.0
	 */
	private function get_form( string $id ): ?array {
		foreach ( self::get_forms() as $form ) {
			if ( ( $form['id'] ?? '' ) === $id ) {
				return $form;
			}
		}
		return null;
	}

	/**
	 * Shortcode renderer.
	 *
	 * @param array<string, string> $atts Attributes.
	 * @return string
	 * @since 1.0.0
	 */
	public function render_shortcode( $atts ): string {
		$atts = shortcode_atts( array( 'id' => '' ), $atts, 'wp_superpowers_contact_form' );
		$form = $this->get_form( sanitize_key( $atts['id'] ) );
		if ( ! $form ) {
			return '<p>' . esc_html__( 'Contact form not found.', 'wp-superpowers' ) . '</p>';
		}

		$fields = is_array( $form['fields'] ?? null ) ? $form['fields'] : array();
		ob_start();

		$requested_form = isset( $_GET['wp_superpowers_form'] ) ? sanitize_text_field( wp_unslash( $_GET['wp_superpowers_form'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		if ( ! empty( $_GET['wp_superpowers_sent'] ) && $requested_form === $form['id'] ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			$msg = $form['success_message'] ?? __( 'Thank you! Your message has been sent.', 'wp-superpowers' );
			echo '<p class="wps-contact-success">' . esc_html( (string) $msg ) . '</p>';
			return (string) ob_get_clean();
		}
		?>
		<form class="wps-contact-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="wp_superpowers_contact_submit" />
			<input type="hidden" name="form_id" value="<?php echo esc_attr( $form['id'] ); ?>" />
			<?php wp_nonce_field( 'wp_superpowers_contact_' . $form['id'], 'wp_superpowers_contact_nonce' ); ?>
			<p class="wps-hp" style="position:absolute;left:-9999px;" aria-hidden="true">
				<label><?php esc_html_e( 'Leave blank', 'wp-superpowers' ); ?>
					<input type="text" name="wp_superpowers_hp" value="" tabindex="-1" autocomplete="off" />
				</label>
			</p>
			<?php
			foreach ( $fields as $field ) :
				$key   = sanitize_key( $field['key'] ?? '' );
				$label = sanitize_text_field( $field['label'] ?? $key );
				$type  = sanitize_key( $field['type'] ?? 'text' );
				$req   = ! empty( $field['required'] );
				if ( ! $key ) {
					continue;
				}
				?>
				<p>
					<label for="wp_superpowers_cf_<?php echo esc_attr( $key ); ?>">
						<?php echo esc_html( $label ); ?><?php echo $req ? ' *' : ''; ?>
					</label>
					<?php if ( 'textarea' === $type ) : ?>
						<textarea id="wp_superpowers_cf_<?php echo esc_attr( $key ); ?>" name="fields[<?php echo esc_attr( $key ); ?>]" rows="5" <?php echo $req ? 'required' : ''; ?>></textarea>
					<?php elseif ( 'email' === $type ) : ?>
						<input type="email" id="wp_superpowers_cf_<?php echo esc_attr( $key ); ?>" name="fields[<?php echo esc_attr( $key ); ?>]" <?php echo $req ? 'required' : ''; ?> />
					<?php else : ?>
						<input type="text" id="wp_superpowers_cf_<?php echo esc_attr( $key ); ?>" name="fields[<?php echo esc_attr( $key ); ?>]" <?php echo $req ? 'required' : ''; ?> />
					<?php endif; ?>
				</p>
			<?php endforeach; ?>
			<p><button type="submit"><?php echo esc_html( $form['button_label'] ?? __( 'Send', 'wp-superpowers' ) ); ?></button></p>
		</form>
		<?php
		return (string) ob_get_clean();
	}

	/**
	 * Handle form submission.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function handle_submit(): void {
		$form_id = isset( $_POST['form_id'] ) ? sanitize_key( wp_unslash( $_POST['form_id'] ) ) : '';
		$form    = $this->get_form( $form_id );
		if ( ! $form ) {
			wp_die( esc_html__( 'Invalid form.', 'wp-superpowers' ) );
		}

		check_admin_referer( 'wp_superpowers_contact_' . $form_id, 'wp_superpowers_contact_nonce' );

		// Honeypot.
		if ( ! empty( $_POST['wp_superpowers_hp'] ) ) {
			wp_safe_redirect( wp_get_referer() ? wp_get_referer() : home_url( '/' ) );
			exit;
		}

		$raw    = isset( $_POST['fields'] ) && is_array( $_POST['fields'] ) ? wp_unslash( $_POST['fields'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		$values = array();
		$lines  = array();
		foreach ( (array) ( $form['fields'] ?? array() ) as $field ) {
			$key = sanitize_key( $field['key'] ?? '' );
			if ( ! $key ) {
				continue;
			}
			$val = sanitize_textarea_field( (string) ( $raw[ $key ] ?? '' ) );
			if ( ! empty( $field['required'] ) && '' === $val ) {
				wp_die( esc_html__( 'Please fill in all required fields.', 'wp-superpowers' ) );
			}
			$values[ $key ] = $val;
			$lines[]        = ( $field['label'] ?? $key ) . ': ' . $val;
		}

		$to = sanitize_email( $form['recipient'] ?? get_option( 'admin_email' ) );
		/* translators: %s: form label or ID. */
		$subject = sanitize_text_field( $form['subject'] ?? sprintf( __( 'Contact form: %s', 'wp-superpowers' ), $form['label'] ?? $form_id ) );
		$body    = implode( "\n", $lines );
		$reply   = '';
		foreach ( (array) ( $form['fields'] ?? array() ) as $field ) {
			if ( 'email' === ( $field['type'] ?? '' ) && ! empty( $values[ $field['key'] ] ) ) {
				$reply = $values[ $field['key'] ];
				break;
			}
		}

		$headers = array( 'Content-Type: text/plain; charset=UTF-8' );
		if ( $reply && is_email( $reply ) ) {
			$headers[] = 'Reply-To: ' . $reply;
		}

		wp_mail( $to, $subject, $body, $headers );

		$subs   = get_option( self::OPTION_SUBMISSIONS, array() );
		$subs   = is_array( $subs ) ? $subs : array();
		$subs[] = array(
			'form_id'   => $form_id,
			'values'    => $values,
			'created'   => gmdate( 'c' ),
			'ip'        => isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '',
		);
		// Keep last 200.
		if ( count( $subs ) > 200 ) {
			$subs = array_slice( $subs, -200 );
		}
		update_option( self::OPTION_SUBMISSIONS, $subs, false );

		$ref = wp_get_referer() ? wp_get_referer() : home_url( '/' );
		wp_safe_redirect(
			add_query_arg(
				array(
					'wp_superpowers_sent' => '1',
					'wp_superpowers_form' => $form_id,
				),
				$ref
			)
		);
		exit;
	}
}
