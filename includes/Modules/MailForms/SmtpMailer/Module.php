<?php
/**
 * SMTP Mailer module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\MailForms\SmtpMailer;

use WP_Superpowers\Core\AbstractModule;
use WP_Superpowers\Core\PluginCompatibility;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Configure PHPMailer with SMTP credentials.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'smtp-mailer';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'SMTP Mailer', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Send WordPress email reliably through an SMTP server instead of PHP mail().', 'wp-superpowers' );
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
	public function settings_schema(): array {
		return array(
			'host'       => array(
				'type'    => 'string',
				'label'   => __( 'SMTP host', 'wp-superpowers' ),
				'default' => '',
			),
			'port'       => array(
				'type'    => 'integer',
				'label'   => __( 'Port', 'wp-superpowers' ),
				'default' => 587,
			),
			'encryption' => array(
				'type'    => 'string',
				'label'   => __( 'Encryption', 'wp-superpowers' ),
				'default' => 'tls',
				'options' => array(
					'none' => __( 'None', 'wp-superpowers' ),
					'ssl'  => __( 'SSL', 'wp-superpowers' ),
					'tls'  => __( 'TLS', 'wp-superpowers' ),
				),
			),
			'username'   => array(
				'type'    => 'string',
				'label'   => __( 'Username', 'wp-superpowers' ),
				'default' => '',
			),
			'password'   => array(
				'type'    => 'password',
				'label'   => __( 'Password', 'wp-superpowers' ),
				'default' => '',
			),
			'from_email' => array(
				'type'    => 'string',
				'label'   => __( 'From email', 'wp-superpowers' ),
				'default' => '',
			),
			'from_name'  => array(
				'type'    => 'string',
				'label'   => __( 'From name', 'wp-superpowers' ),
				'default' => '',
			),
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function compatibility_notices(): array {
		return PluginCompatibility::warning_if_any(
			array(
				'wp-mail-smtp/wp_mail_smtp.php',
				'fluent-smtp/fluent-smtp.php',
				'post-smtp/postman-smtp.php',
				'easy-wp-smtp/easy-wp-smtp.php',
			),
			__( 'Another SMTP plugin is active and may also configure mail delivery.', 'wp-superpowers' )
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		add_action( 'phpmailer_init', array( $this, 'configure' ) );
		$from_email = (string) $this->get_setting( 'from_email', '' );
		$from_name  = (string) $this->get_setting( 'from_name', '' );
		if ( is_email( $from_email ) ) {
			add_filter(
				'wp_mail_from',
				static function () use ( $from_email ) {
					return $from_email;
				}
			);
		}
		if ( $from_name ) {
			add_filter(
				'wp_mail_from_name',
				static function () use ( $from_name ) {
					return $from_name;
				}
			);
		}
	}

	/**
	 * Configure PHPMailer for SMTP.
	 *
	 * @param \PHPMailer\PHPMailer\PHPMailer $phpmailer Mailer.
	 * @return void
	 * @since 1.0.0
	 */
	public function configure( $phpmailer ): void {
		$host = (string) $this->get_setting( 'host', '' );
		if ( ! $host ) {
			return;
		}

		$phpmailer->isSMTP();
		// phpcs:disable WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase -- PHPMailer's public API uses mixed-case property names; not under our control.
		$phpmailer->Host       = $host;
		$phpmailer->Port       = max( 1, (int) $this->get_setting( 'port', 587 ) );
		$phpmailer->SMTPAuth   = true;
		$phpmailer->Username   = (string) $this->get_setting( 'username', '' );
		$phpmailer->Password   = (string) $this->get_setting( 'password', '' );
		$enc                   = (string) $this->get_setting( 'encryption', 'tls' );
		$phpmailer->SMTPSecure = ( 'none' === $enc ) ? '' : $enc;
		// phpcs:enable WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
	}
}
