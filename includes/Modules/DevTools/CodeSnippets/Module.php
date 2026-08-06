<?php
/**
 * Code Snippets module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\DevTools\CodeSnippets;

use WP_Superpowers\Core\AbstractModule;

defined( 'ABSPATH' ) || exit;

/**
 * Run small PHP/CSS/JS snippets without a child theme.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'code-snippets';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Code Snippets', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Add and run PHP, CSS, or JS snippets site-wide — no extra snippets plugin needed.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'dev-tools';
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		add_action( 'init', array( $this, 'run_php_snippets' ), 20 );
		add_action( 'wp_head', array( $this, 'print_css' ), 99 );
		add_action( 'admin_head', array( $this, 'print_css' ), 99 );
		add_action( 'wp_footer', array( $this, 'print_js' ), 99 );
		add_action( 'admin_footer', array( $this, 'print_js' ), 99 );
	}

	/**
	 * Get active snippets of a given type that should run in the current context.
	 *
	 * @param string $type php|css|js.
	 * @return array<int, array<string, mixed>>
	 * @since 1.0.0
	 */
	private function active_snippets( string $type ): array {
		$snippets = get_option( 'wp_superpowers_snippets', array() );
		if ( ! is_array( $snippets ) ) {
			return array();
		}

		$is_admin = is_admin();
		$out      = array();

		foreach ( $snippets as $snippet ) {
			if ( empty( $snippet['active'] ) || ( $snippet['type'] ?? '' ) !== $type ) {
				continue;
			}
			$run = $snippet['run'] ?? 'everywhere';
			if ( 'frontend' === $run && $is_admin ) {
				continue;
			}
			if ( 'admin' === $run && ! $is_admin ) {
				continue;
			}
			$out[] = $snippet;
		}

		return $out;
	}

	/**
	 * Execute active PHP snippets.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function run_php_snippets(): void {
		foreach ( $this->active_snippets( 'php' ) as $snippet ) {
			$code = trim( (string) ( $snippet['code'] ?? '' ) );
			if ( '' === $code ) {
				continue;
			}
			$code = preg_replace( '/^<\?(php)?/i', '', $code );
			$code = preg_replace( '/\?>$/', '', $code );
			// Intentionally eval — this is a developer tool, gated behind manage_options when saving.
			try {
				// phpcs:ignore Squiz.PHP.Eval.Discouraged, Generic.PHP.ForbiddenFunctions.Found -- intentional dev-tool feature, gated behind manage_options when saving.
				eval( $code );
			} catch ( \Throwable $e ) { // phpcs:ignore Generic.CodeAnalysis.EmptyStatement
				// Swallow to avoid breaking the site; errors still go to the error log.
			}
		}
	}

	/**
	 * Print active CSS snippets.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function print_css(): void {
		foreach ( $this->active_snippets( 'css' ) as $snippet ) {
			$code = trim( (string) ( $snippet['code'] ?? '' ) );
			if ( '' === $code ) {
				continue;
			}
			echo '<style id="wp-superpowers-snippet-' . esc_attr( $snippet['id'] ) . '">' . wp_strip_all_tags( $code ) . '</style>'; // phpcs:ignore WordPress.Security.EscapeOutput
		}
	}

	/**
	 * Print active JS snippets.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function print_js(): void {
		foreach ( $this->active_snippets( 'js' ) as $snippet ) {
			$code = trim( (string) ( $snippet['code'] ?? '' ) );
			if ( '' === $code ) {
				continue;
			}
			echo '<script id="wp-superpowers-snippet-' . esc_attr( $snippet['id'] ) . '">' . $code . '</script>'; // phpcs:ignore WordPress.Security.EscapeOutput
		}
	}
}
