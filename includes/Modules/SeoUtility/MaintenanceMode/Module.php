<?php
/**
 * Maintenance Mode module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\SeoUtility\MaintenanceMode;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Show a coming-soon / maintenance page to visitors.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'maintenance-mode';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Maintenance Mode', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Show a coming-soon or maintenance page to visitors while you work.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'seo-utility';
	}

	/**
	 * {@inheritdoc}
	 */
	public function settings_schema(): array {
		return array(
			'enabled'      => array(
				'type'        => 'boolean',
				'label'       => __( 'Enable maintenance page', 'wp-superpowers' ),
				'default'     => false,
				'description' => __( 'Logged-in administrators always bypass the page.', 'wp-superpowers' ),
			),
			'page_source'  => array(
				'type'    => 'string',
				'label'   => __( 'Page source', 'wp-superpowers' ),
				'default' => 'builtin',
				'options' => array(
					'builtin' => __( 'Built-in page', 'wp-superpowers' ),
					'page'    => __( 'Existing WordPress page', 'wp-superpowers' ),
					'url'     => __( 'External URL', 'wp-superpowers' ),
				),
			),
			'page_id'      => array(
				'type'    => 'page',
				'label'   => __( 'Maintenance page', 'wp-superpowers' ),
				'default' => 0,
				'show_if' => array(
					'field' => 'page_source',
					'value' => 'page',
				),
			),
			'external_url' => array(
				'type'    => 'url',
				'label'   => __( 'External URL', 'wp-superpowers' ),
				'default' => '',
				'show_if' => array(
					'field' => 'page_source',
					'value' => 'url',
				),
			),
			'title'        => array(
				'type'    => 'string',
				'label'   => __( 'Page title', 'wp-superpowers' ),
				'default' => __( 'Coming Soon', 'wp-superpowers' ),
				'show_if' => array(
					'field' => 'page_source',
					'value' => 'builtin',
				),
			),
			'message'      => array(
				'type'    => 'string',
				'label'   => __( 'Message', 'wp-superpowers' ),
				'default' => __( 'We are polishing something great. Please check back soon.', 'wp-superpowers' ),
				'width'   => 'full',
				'show_if' => array(
					'field' => 'page_source',
					'value' => 'builtin',
				),
			),
			'bg_color'     => array(
				'type'    => 'color',
				'label'   => __( 'Background color', 'wp-superpowers' ),
				'default' => '#0f172a',
				'show_if' => array(
					'field' => 'page_source',
					'value' => 'builtin',
				),
			),
			'text_color'   => array(
				'type'    => 'color',
				'label'   => __( 'Text color', 'wp-superpowers' ),
				'default' => '#f8fafc',
				'show_if' => array(
					'field' => 'page_source',
					'value' => 'builtin',
				),
			),
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		add_action( 'template_redirect', array( $this, 'maybe_show' ), 1 );
	}

	/**
	 * Render maintenance page when enabled.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function maybe_show(): void {
		$s = $this->get_settings();
		if ( empty( $s['enabled'] ) ) {
			return;
		}

		$bypass = is_user_logged_in() && current_user_can( 'manage_options' );
		$bypass = (bool) apply_filters( 'wp_superpowers_maintenance_mode_bypass', $bypass );
		if ( $bypass ) {
			return;
		}
		if ( is_admin() ) {
			return;
		}

		nocache_headers();
		status_header( 503 );
		header( 'Retry-After: 3600' );

		$source = sanitize_key( (string) ( $s['page_source'] ?? 'builtin' ) );

		if ( 'url' === $source ) {
			$url = esc_url_raw( (string) ( $s['external_url'] ?? '' ) );
			if ( $url ) {
				wp_safe_redirect( $url, 302 );
				exit;
			}
		}

		if ( 'page' === $source ) {
			$page_id = absint( $s['page_id'] ?? 0 );
			$post    = $page_id ? get_post( $page_id ) : null;
			if ( $post && 'publish' === $post->post_status && in_array( $post->post_type, array( 'page', 'post' ), true ) ) {
				$this->render_page( $post );
				exit;
			}
		}

		$this->render_builtin( $s );
		exit;
	}

	/**
	 * Output the built-in maintenance template.
	 *
	 * @param array<string, mixed> $settings Module settings.
	 * @return void
	 */
	private function render_builtin( array $settings ): void {
		$title_raw   = (string) ( $settings['title'] ?? __( 'Coming Soon', 'wp-superpowers' ) );
		$message_raw = (string) ( $settings['message'] ?? '' );
		$bg          = sanitize_hex_color( $settings['bg_color'] ?? '' );
		$bg          = $bg ? $bg : '#0f172a';
		$fg          = sanitize_hex_color( $settings['text_color'] ?? '' );
		$fg          = $fg ? $fg : '#f8fafc';

		$css = '*,*::before,*::after{box-sizing:border-box}'
			. 'html,body{margin:0;padding:0;height:100%;overflow:hidden}'
			. 'body{min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:1.5rem;font-family:system-ui,-apple-system,sans-serif;background:' . esc_attr( $bg ) . ';color:' . esc_attr( $fg ) . ';text-align:center;-webkit-text-size-adjust:100%}'
			. '.wps-maintenance{width:100%;max-width:36rem;margin:0 auto}'
			. 'h1{font-size:clamp(1.75rem,6vw,3.5rem);line-height:1.15;margin:0 0 1rem;word-wrap:break-word;overflow-wrap:anywhere}'
			. 'p{font-size:clamp(1rem,2.8vw,1.125rem);line-height:1.5;opacity:.85;margin:0;word-wrap:break-word;overflow-wrap:anywhere}';

		echo '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">';
		echo '<meta name="robots" content="noindex,nofollow"><title>' . esc_html( $title_raw ) . '</title>';
		echo '<style>' . $css . '</style>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- colors escaped via esc_attr above.
		echo '</head><body><div class="wps-maintenance"><h1>' . esc_html( $title_raw ) . '</h1><p>' . esc_html( $message_raw ) . '</p></div></body></html>';
	}

	/**
	 * Output a WordPress page as the maintenance screen.
	 *
	 * @param \WP_Post $post Published page or post.
	 * @return void
	 */
	private function render_page( $post ): void {
		$title = get_the_title( $post );
		setup_postdata( $post );
		// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- intentional use of core the_content filter.
		$content = apply_filters( 'the_content', $post->post_content );
		wp_reset_postdata();

		echo '<!DOCTYPE html><html ' . get_language_attributes() . '><head>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_language_attributes() is escaped by WordPress core.
		echo '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">';
		echo '<meta name="robots" content="noindex,nofollow">';
		echo '<title>' . esc_html( $title ) . '</title>';
		wp_head();
		echo '</head><body class="wps-maintenance-page">';
		echo '<div class="wps-maintenance-page__content">' . $content . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- filtered through the_content.
		wp_footer();
		echo '</body></html>';
	}
}
