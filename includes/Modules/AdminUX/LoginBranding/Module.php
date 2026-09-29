<?php
/**
 * Login Branding module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\AdminUX\LoginBranding;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Customize the WordPress login page.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'login-branding';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Login Branding', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Replace the WordPress logo, colors, and link on the login screen with your brand.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'admin-ux';
	}

	/**
	 * {@inheritdoc}
	 */
	public function default_enabled(): bool {
		return false;
	}

	/**
	 * {@inheritdoc}
	 */
	public function settings_schema(): array {
		return array(
			'logo_source'             => array(
				'type'    => 'string',
				'label'   => __( 'Logo source', 'wp-superpowers' ),
				'default' => 'custom',
				'options' => array(
					'custom'    => __( 'Custom URL', 'wp-superpowers' ),
					'site_logo' => __( 'Site logo from Customizer', 'wp-superpowers' ),
				),
			),
			'logo_url'                => array(
				'type'        => 'string',
				'label'       => __( 'Logo URL', 'wp-superpowers' ),
				'default'     => '',
				'description' => __( 'URL of the logo image shown on the login page.', 'wp-superpowers' ),
				'show_if'     => array(
					'field' => 'logo_source',
					'value' => 'custom',
				),
			),
			'background'              => array(
				'type'    => 'color',
				'label'   => __( 'Background color', 'wp-superpowers' ),
				'default' => '#f0f0f1',
			),
			'background_image_url'    => array(
				'type'        => 'string',
				'label'       => __( 'Background image URL', 'wp-superpowers' ),
				'default'     => '',
				'description' => __( 'Optional full-page background image.', 'wp-superpowers' ),
			),
			'button_color'            => array(
				'type'    => 'color',
				'label'   => __( 'Button color', 'wp-superpowers' ),
				'default' => '#2271b1',
			),
			'logo_link'               => array(
				'type'    => 'string',
				'label'   => __( 'Logo link URL', 'wp-superpowers' ),
				'default' => home_url( '/' ),
			),
			'logo_title'              => array(
				'type'    => 'string',
				'label'   => __( 'Logo title text', 'wp-superpowers' ),
				'default' => get_bloginfo( 'name' ),
			),
			'custom_message'          => array(
				'type'        => 'string',
				'label'       => __( 'Custom message', 'wp-superpowers' ),
				'default'     => '',
				'description' => __( 'Shown above the login form.', 'wp-superpowers' ),
				'width'       => 'full',
			),
			'show_register_link'      => array(
				'type'    => 'boolean',
				'label'   => __( 'Show register link', 'wp-superpowers' ),
				'default' => true,
			),
			'show_lost_password_link' => array(
				'type'    => 'boolean',
				'label'   => __( 'Show lost password link', 'wp-superpowers' ),
				'default' => true,
			),
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		add_action( 'login_enqueue_scripts', array( $this, 'styles' ) );
		add_filter( 'login_headerurl', array( $this, 'logo_url' ) );
		add_filter( 'login_headertext', array( $this, 'logo_title' ) );
		add_filter( 'login_message', array( $this, 'login_message' ) );
	}

	/**
	 * Output custom login CSS.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function styles(): void {
		$s    = $this->get_settings();
		$logo = '';
		if ( 'site_logo' === ( $s['logo_source'] ?? 'custom' ) ) {
			$logo_id = (int) get_theme_mod( 'custom_logo', 0 );
			if ( $logo_id ) {
				$logo = (string) wp_get_attachment_image_url( $logo_id, 'full' );
			}
		}
		if ( ! $logo ) {
			$logo = esc_url( $s['logo_url'] ?? '' );
		} else {
			$logo = esc_url( $logo );
		}
		$bg     = sanitize_hex_color( $s['background'] ?? '' );
		$bg     = $bg ? $bg : '#f0f0f1';
		$btn    = sanitize_hex_color( $s['button_color'] ?? '' );
		$btn    = $btn ? $btn : '#2271b1';
		$bg_img = esc_url( $s['background_image_url'] ?? '' );

		$css = "body.login{background:{$bg}}";
		if ( $bg_img ) {
			$css .= "body.login{background-image:url({$bg_img});background-size:cover;background-position:center}";
		}
		$css .= ".wp-core-ui .button-primary{background:{$btn};border-color:{$btn};box-shadow:none;text-shadow:none}";
		if ( $logo ) {
			$css .= ".login h1 a{background-image:url({$logo})!important;background-size:contain;width:200px;height:80px}";
		}
		if ( empty( $s['show_register_link'] ) ) {
			$css .= '#nav a[href*="action=register"]{display:none!important}';
		}
		if ( empty( $s['show_lost_password_link'] ) ) {
			$css .= '#nav a[href*="action=lostpassword"]{display:none!important}';
		}

		echo '<style id="wp-superpowers-login">' . $css . '</style>'; // phpcs:ignore WordPress.Security.EscapeOutput
	}

	/**
	 * Custom login message.
	 *
	 * @param string $message Existing message.
	 * @return string
	 * @since 1.0.0
	 */
	public function login_message( string $message ): string {
		$custom = trim( (string) $this->get_setting( 'custom_message', '' ) );
		if ( '' === $custom ) {
			return $message;
		}
		return $message . '<p class="message">' . esc_html( $custom ) . '</p>';
	}

	/**
	 * Filter login logo link.
	 *
	 * @return string
	 * @since 1.0.0
	 */
	public function logo_url(): string {
		$url = $this->get_setting( 'logo_link', home_url( '/' ) );
		return esc_url( (string) $url );
	}

	/**
	 * Filter login logo title.
	 *
	 * @return string
	 * @since 1.0.0
	 */
	public function logo_title(): string {
		return (string) $this->get_setting( 'logo_title', get_bloginfo( 'name' ) );
	}
}
