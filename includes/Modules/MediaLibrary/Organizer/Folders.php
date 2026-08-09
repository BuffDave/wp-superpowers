<?php
/**
 * Media folder taxonomy queries.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\MediaLibrary\Organizer;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Builds folder payloads and attachment membership data.
 *
 * @since 1.1.0
 */
class Folders {

	/**
	 * Build the folder list payload.
	 *
	 * @return array{folders: array, all_count: int, uncategorized: int}
	 */
	public static function get_tree_payload(): array {
		$terms = get_terms(
			array(
				'taxonomy'   => Module::TAXONOMY,
				'hide_empty' => false,
				'orderby'    => 'name',
				'order'      => 'ASC',
			)
		);

		$counts      = wp_count_posts( 'attachment' );
		$all         = isset( $counts->inherit ) ? (int) $counts->inherit : 0;
		$term_counts = self::count_attachments_by_term();
		$folders     = array();

		if ( ! is_wp_error( $terms ) ) {
			foreach ( $terms as $term ) {
				$term_id   = (int) $term->term_id;
				$icon      = (string) get_term_meta( $term_id, 'wp_superpowers_icon', true );
				$folders[] = array(
					'id'    => $term_id,
					'name'  => $term->name,
					'slug'  => $term->slug,
					'count' => $term_counts[ $term_id ] ?? 0,
					'color' => (string) get_term_meta( $term_id, 'wp_superpowers_color', true ),
					'icon'  => $icon ? $icon : 'category',
				);
			}
		}

		return array(
			'folders'       => $folders,
			'all_count'     => $all,
			'uncategorized' => max( 0, $all - count( self::get_categorized_attachment_ids() ) ),
		);
	}

	/**
	 * Return attachment IDs assigned to a media folder.
	 *
	 * @return array<int, int>
	 */
	public static function get_categorized_attachment_ids(): array {
		global $wpdb;

		$ids = $wpdb->get_col( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			"SELECT DISTINCT p.ID
			FROM {$wpdb->posts} p
			INNER JOIN {$wpdb->term_relationships} tr ON tr.object_id = p.ID
			INNER JOIN {$wpdb->term_taxonomy} tt ON tt.term_taxonomy_id = tr.term_taxonomy_id
			WHERE tt.taxonomy = 'wp_superpowers_media_folder'
			AND p.post_type = 'attachment'
			AND p.post_status = 'inherit'"
		);

		return is_array( $ids ) ? array_values( array_filter( array_map( 'intval', $ids ) ) ) : array();
	}

	/**
	 * Return attachment counts keyed by term ID.
	 *
	 * @return array<int, int>
	 */
	private static function count_attachments_by_term(): array {
		global $wpdb;

		$rows = $wpdb->get_results( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			"SELECT tt.term_id, COUNT(p.ID) AS cnt
			FROM {$wpdb->term_taxonomy} tt
			LEFT JOIN {$wpdb->term_relationships} tr ON tr.term_taxonomy_id = tt.term_taxonomy_id
			LEFT JOIN {$wpdb->posts} p ON p.ID = tr.object_id AND p.post_type = 'attachment' AND p.post_status = 'inherit'
			WHERE tt.taxonomy = 'wp_superpowers_media_folder'
			GROUP BY tt.term_id",
			ARRAY_A
		);

		$counts = array();
		foreach ( is_array( $rows ) ? $rows : array() as $row ) {
			$counts[ (int) $row['term_id'] ] = (int) $row['cnt'];
		}
		return $counts;
	}
	/**
	 * Register media folder taxonomy.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public static function register_taxonomy(): void {
		register_taxonomy(
			Module::TAXONOMY,
			'attachment',
			array(
				'labels'                => array(
					'name'          => __( 'Media Folders', 'wp-superpowers' ),
					'singular_name' => __( 'Media Folder', 'wp-superpowers' ),
					'search_items'  => __( 'Search Folders', 'wp-superpowers' ),
					'all_items'     => __( 'All Folders', 'wp-superpowers' ),
					'edit_item'     => __( 'Edit Folder', 'wp-superpowers' ),
					'update_item'   => __( 'Update Folder', 'wp-superpowers' ),
					'add_new_item'  => __( 'Add New Folder', 'wp-superpowers' ),
					'new_item_name' => __( 'New Folder Name', 'wp-superpowers' ),
					'menu_name'     => __( 'Folders', 'wp-superpowers' ),
				),
				'hierarchical'          => false,
				'public'                => false,
				'show_ui'               => false,
				'show_admin_column'     => true,
				'show_in_rest'          => true,
				'query_var'             => Module::TAXONOMY,
				'rewrite'               => false,
				'update_count_callback' => array( __CLASS__, 'update_term_count' ),
			)
		);
	}

	/**
	 * Count inherit attachments for each term (core default often stays at 0).
	 *
	 * @param array<int, int> $terms    Term IDs.
	 * @param string          $taxonomy Taxonomy.
	 * @return void
	 * @since 1.0.0
	 */
	public static function update_term_count( $terms, $taxonomy ): void { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed
		global $wpdb;

		foreach ( (array) $terms as $term ) {
			$term  = (int) $term;
			$count = (int) $wpdb->get_var( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				$wpdb->prepare(
					"SELECT COUNT(*) FROM {$wpdb->term_relationships} tr
					INNER JOIN {$wpdb->posts} p ON p.ID = tr.object_id
					WHERE tr.term_taxonomy_id = %d
					AND p.post_type = 'attachment'
					AND p.post_status = 'inherit'",
					$term
				)
			);
			$wpdb->update( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				$wpdb->term_taxonomy,
				array( 'count' => $count ),
				array( 'term_taxonomy_id' => $term )
			);
		}

		// Callback receives term_taxonomy_ids — pass empty taxonomy like core helpers do.
		clean_term_cache( $terms, '', false );
	}

	/**
	 * Whether a folder slug means Uncategorized.
	 *
	 * @param string $slug Slug.
	 * @return bool
	 * @since 1.0.0
	 */
	public static function is_uncategorized_slug( string $slug ): bool {
		return in_array( $slug, array( '__uncategorized__', 'uncategorized' ), true );
	}

	/**
	 * Apply Uncategorized filter args (attachments with no folder term).
	 *
	 * Uses post__not_in instead of tax_query NOT EXISTS — more reliable for
	 * Media Library AJAX / list queries when a fake slug like __uncategorized__
	 * would otherwise be resolved as a missing term (0 results).
	 *
	 * @param array<string, mixed> $args Query args.
	 * @return array<string, mixed>
	 * @since 1.0.0
	 */
	public static function apply_uncategorized_args( array $args ): array {
		$categorized = self::get_categorized_attachment_ids();
		if ( empty( $categorized ) ) {
			return $args;
		}

		$existing = isset( $args['post__not_in'] ) ? array_map( 'intval', (array) $args['post__not_in'] ) : array();
		// phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_post__not_in -- see rationale above; reliable filtering for a synthetic "uncategorized" bucket.
		$args['post__not_in'] = array_values( array_unique( array_merge( $existing, $categorized ) ) );
		return $args;
	}

	/**
	 * Read requested folder slug from request / query args.
	 *
	 * @param array<string, mixed> $args Query args.
	 * @return string
	 * @since 1.0.0
	 */
	public static function requested_folder_slug( array $args ): string {
		if ( isset( $_REQUEST['query']['wp_superpowers_mo_folder'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			return sanitize_text_field( wp_unslash( $_REQUEST['query']['wp_superpowers_mo_folder'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended,WordPress.Security.ValidatedSanitizedInput
		}
		if ( isset( $_REQUEST['query'][ Module::TAXONOMY ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			return sanitize_text_field( wp_unslash( $_REQUEST['query'][ Module::TAXONOMY ] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended,WordPress.Security.ValidatedSanitizedInput
		}
		if ( isset( $_GET['wp_superpowers_mo_folder'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			return sanitize_text_field( wp_unslash( $_GET['wp_superpowers_mo_folder'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		}
		if ( isset( $_GET[ Module::TAXONOMY ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			return sanitize_text_field( wp_unslash( $_GET[ Module::TAXONOMY ] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		}
		if ( isset( $args['wp_superpowers_mo_folder'] ) ) {
			return sanitize_text_field( (string) $args['wp_superpowers_mo_folder'] );
		}
		if ( isset( $args[ Module::TAXONOMY ] ) ) {
			return sanitize_text_field( (string) $args[ Module::TAXONOMY ] );
		}
		return '';
	}
}
