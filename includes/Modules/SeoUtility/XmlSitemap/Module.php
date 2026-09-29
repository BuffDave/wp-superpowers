<?php
/**
 * XML Sitemap module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\SeoUtility\XmlSitemap;

use WP_Superpowers\Core\AbstractModule;
use WP_Superpowers\Core\PluginCompatibility;
use WP_Superpowers\Core\Settings;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Generate a simple XML sitemap or defer to WordPress core.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'xml-sitemap';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'XML Sitemap', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Use WordPress core sitemaps or publish a lightweight flat sitemap at /superpowers-sitemap.xml.', 'wp-superpowers' );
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
	public function default_enabled(): bool {
		return false;
	}

	/**
	 * {@inheritdoc}
	 */
	public function settings_schema(): array {
		return array(
			'sitemap_source' => array(
				'type'        => 'string',
				'label'       => __( 'Sitemap source', 'wp-superpowers' ),
				'default'     => 'core',
				'options'     => array(
					'core'        => __( 'WordPress core', 'wp-superpowers' ),
					'superpowers' => __( 'Superpowers', 'wp-superpowers' ),
				),
				'description' => __( 'Core uses /wp-sitemap.xml. Superpowers publishes a flat file and disables core sitemaps.', 'wp-superpowers' ),
			),
			'post_types'     => array(
				'type'        => 'string',
				'label'       => __( 'Post types (comma-separated)', 'wp-superpowers' ),
				'default'     => 'post,page',
				'description' => __( 'Example: post,page,product', 'wp-superpowers' ),
				'width'       => 'full',
				'show_if'     => array(
					'field' => 'sitemap_source',
					'value' => 'superpowers',
				),
			),
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function compatibility_notices(): array {
		return PluginCompatibility::warning_if_any(
			array(
				'wordpress-seo/wp-seo.php',
				'seo-by-rank-math/rank-math.php',
			),
			__( 'Another SEO plugin may already publish a sitemap. Avoid duplicate sitemap URLs in Search Console.', 'wp-superpowers' )
		);
	}

	/**
	 * Resolve sitemap source, migrating legacy disable_core setting.
	 *
	 * @return string core|superpowers
	 */
	private function source(): string {
		$settings = Settings::get_module_settings( $this->id() );
		if ( ! empty( $settings['sitemap_source'] ) && in_array( $settings['sitemap_source'], array( 'core', 'superpowers' ), true ) ) {
			return $settings['sitemap_source'];
		}
		if ( ! empty( $settings['disable_core'] ) ) {
			return 'superpowers';
		}
		return 'core';
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		if ( 'superpowers' !== $this->source() ) {
			return;
		}

		add_action( 'init', array( $this, 'add_rewrite' ) );
		add_action( 'template_redirect', array( $this, 'maybe_output' ) );
		add_filter( 'wp_sitemaps_enabled', '__return_false' );
	}

	/**
	 * Register rewrite.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function add_rewrite(): void {
		add_rewrite_rule( '^superpowers-sitemap\.xml$', 'index.php?wp_superpowers_sitemap=1', 'top' );
		add_rewrite_tag( '%wp_superpowers_sitemap%', '1' );
	}

	/**
	 * Output sitemap XML.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function maybe_output(): void {
		$serve = (bool) get_query_var( 'wp_superpowers_sitemap' );
		if ( ! $serve ) {
			$request_uri = isset( $_SERVER['REQUEST_URI'] ) ? (string) wp_unslash( $_SERVER['REQUEST_URI'] ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
			$path        = (string) wp_parse_url( $request_uri, PHP_URL_PATH );
			if ( ! preg_match( '#/superpowers-sitemap\.xml/?$#', $path ) ) {
				return;
			}
		}

		$types = array_filter( array_map( 'sanitize_key', array_map( 'trim', explode( ',', (string) $this->get_setting( 'post_types', 'post,page' ) ) ) ) );
		if ( empty( $types ) ) {
			$types = array( 'post', 'page' );
		}

		$posts = get_posts(
			array(
				'post_type'      => $types,
				'post_status'    => 'publish',
				'posts_per_page' => 2000, // phpcs:ignore WordPress.WP.PostsPerPage -- sitemap intentionally lists more than the default guidance cap.
				'orderby'        => 'modified',
				'order'          => 'DESC',
				'fields'         => 'ids',
			)
		);

		header( 'Content-Type: application/xml; charset=UTF-8' );
		echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
		echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
		echo '  <url><loc>' . esc_url( home_url( '/' ) ) . '</loc></url>' . "\n";
		foreach ( $posts as $pid ) {
			$link = get_permalink( $pid );
			$mod  = get_post_modified_time( 'c', true, $pid );
			if ( ! $link ) {
				continue;
			}
			echo '  <url>';
			echo '<loc>' . esc_url( $link ) . '</loc>';
			if ( $mod ) {
				echo '<lastmod>' . esc_html( $mod ) . '</lastmod>';
			}
			echo '</url>' . "\n";
		}
		echo '</urlset>';
		exit;
	}
}
