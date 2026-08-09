<?php
/**
 * Two-Factor Authentication module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\Security\TwoFactorAuth;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Email-based 6-digit two-factor authentication.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	const TRANSIENT_PREFIX = 'wp_superpowers_2fa_';

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'two-factor-auth';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Two-Factor Authentication', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Email a one-time verification code after password login for an extra layer of security.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'security';
	}

	/**
	 * {@inheritdoc}
	 */
	public function settings_schema(): array {
		return array(
			'admins_only' => array(
				'type'        => 'boolean',
				'label'       => __( 'Administrators only', 'wp-superpowers' ),
				'default'     => true,
				'description' => __( 'When on, only users with the Administrator role need 2FA.', 'wp-superpowers' ),
			),
			'expiry'      => array(
				'type'    => 'integer',
				'label'   => __( 'Code expiry (minutes)', 'wp-superpowers' ),
				'default' => 10,
			),
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		add_filter( 'authenticate', array( $this, 'intercept_login' ), 40, 1 );
		add_action( 'login_form_wp_superpowers_2fa', array( $this, 'render_2fa_form' ) );
		add_action( 'login_form_wp_superpowers_2fa', array( $this, 'handle_2fa_submit' ) );
	}

	/**
	 * Whether the user needs 2FA.
	 *
	 * @param \WP_User $user User.
	 * @return bool
	 * @since 1.0.0
	 */
	private function user_needs_2fa( $user ): bool {
		if ( ! ( $user instanceof \WP_User ) ) {
			return false;
		}
		if ( $this->get_setting( 'admins_only', true ) ) {
			return in_array( 'administrator', (array) $user->roles, true );
		}
		return true;
	}

	/**
	 * After successful password auth, send code and force 2FA step.
	 *
	 * @param mixed $user User or error.
	 * @return mixed
	 * @since 1.0.0
	 */
	public function intercept_login( $user ) {
		if ( is_wp_error( $user ) || ! ( $user instanceof \WP_User ) ) {
			return $user;
		}

		// Already verifying 2FA.
		if ( isset( $_REQUEST['action'] ) && 'wp_superpowers_2fa' === $_REQUEST['action'] ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			return $user;
		}

		if ( ! $this->user_needs_2fa( $user ) ) {
			return $user;
		}

		$token = wp_generate_password( 32, false );
		$code  = (string) wp_rand( 100000, 999999 );
		$mins  = max( 1, (int) $this->get_setting( 'expiry', 10 ) );

		set_transient(
			self::TRANSIENT_PREFIX . $token,
			array(
				'user_id' => $user->ID,
				'code'    => $code,
			),
			$mins * MINUTE_IN_SECONDS
		);

		wp_mail(
			$user->user_email,
			sprintf(
				/* translators: %s: site name */
				__( 'Your login code for %s', 'wp-superpowers' ),
				wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES )
			),
			sprintf(
				/* translators: 1: code, 2: minutes */
				__( "Your verification code is: %1\$s\n\nIt expires in %2\$d minute(s).", 'wp-superpowers' ),
				$code,
				$mins
			)
		);

		$redirect = add_query_arg(
			array(
				'action'               => 'wp_superpowers_2fa',
				'wp_superpowers_token' => $token,
			),
			wp_login_url()
		);
		wp_safe_redirect( $redirect );
		exit;
	}

	/**
	 * Render 2FA form.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function render_2fa_form(): void {
		if ( ! empty( $_POST['wp_superpowers_2fa_code'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
			return;
		}

		$token = isset( $_GET['wp_superpowers_token'] ) ? sanitize_text_field( wp_unslash( $_GET['wp_superpowers_token'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		login_header( __( 'Two-Factor Authentication', 'wp-superpowers' ) );
		?>
		<form name="wp_superpowers_2fa" id="loginform" action="<?php echo esc_url( site_url( 'wp-login.php?action=wp_superpowers_2fa', 'login_post' ) ); ?>" method="post">
			<p>
				<label for="wp_superpowers_2fa_code"><?php esc_html_e( 'Verification code', 'wp-superpowers' ); ?></label>
				<input type="text" name="wp_superpowers_2fa_code" id="wp_superpowers_2fa_code" class="input" size="20" autocomplete="one-time-code" required />
			</p>
			<p class="description"><?php esc_html_e( 'Check your email for a 6-digit code.', 'wp-superpowers' ); ?></p>
			<input type="hidden" name="wp_superpowers_token" value="<?php echo esc_attr( $token ); ?>" />
			<?php wp_nonce_field( 'wp_superpowers_2fa_verify', 'wp_superpowers_2fa_nonce' ); ?>
			<p class="submit">
				<input type="submit" name="wp-submit" class="button button-primary button-large" value="<?php esc_attr_e( 'Verify', 'wp-superpowers' ); ?>" />
			</p>
		</form>
		<?php
		login_footer();
		exit;
	}

	/**
	 * Handle 2FA code submission.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function handle_2fa_submit(): void {
		if ( empty( $_POST['wp_superpowers_2fa_code'] ) || empty( $_POST['wp_superpowers_token'] ) ) {
			return;
		}

		check_admin_referer( 'wp_superpowers_2fa_verify', 'wp_superpowers_2fa_nonce' );

		$token = sanitize_text_field( wp_unslash( $_POST['wp_superpowers_token'] ) );
		$code  = sanitize_text_field( wp_unslash( $_POST['wp_superpowers_2fa_code'] ) );
		$data  = get_transient( self::TRANSIENT_PREFIX . $token );

		if ( ! is_array( $data ) || empty( $data['user_id'] ) || empty( $data['code'] ) ) {
			wp_die( esc_html__( 'Verification code expired. Please log in again.', 'wp-superpowers' ) );
		}

		if ( ! hash_equals( (string) $data['code'], $code ) ) {
			wp_die( esc_html__( 'Invalid verification code.', 'wp-superpowers' ) );
		}

		delete_transient( self::TRANSIENT_PREFIX . $token );
		wp_set_auth_cookie( (int) $data['user_id'], true );
		wp_safe_redirect( admin_url() );
		exit;
	}
}
