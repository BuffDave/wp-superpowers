<?php
/**
 * Media Library Organizer module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\MediaLibrary\Organizer;

use WP_Superpowers\Core\AbstractModule;

defined( 'ABSPATH' ) || exit;

/**
 * In-screen folder sidebar for the Media Library (List + Grid).
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	const TAXONOMY = 'wp_superpowers_media_folder';

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'media-library-organizer';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Media Library Organizer', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Organize Media Library files into flat folders (List & Grid), plus alt-text, unused media, and replace-in-place tools.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'media-library';
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		add_action( 'init', array( $this, 'register_taxonomy' ) );
		add_action( 'pre_get_posts', array( $this, 'filter_by_folder' ) );
		add_filter( 'ajax_query_attachments_args', array( $this, 'filter_ajax_attachments' ) );
		add_filter( 'bulk_actions-upload', array( $this, 'register_bulk_actions' ) );
		add_filter( 'handle_bulk_actions-upload', array( $this, 'handle_bulk_actions' ), 10, 3 );
		add_filter( 'wp_prepare_attachment_for_js', array( $this, 'prepare_attachment_for_js' ), 10, 2 );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_sidebar' ) );
		add_action( 'attachment_submitbox_misc_actions', array( $this, 'render_attachment_panel' ), 20 );
		add_action( 'admin_init', array( $this, 'handle_replace' ) );
		add_action( 'admin_init', array( $this, 'handle_rename' ) );
		add_action( 'admin_init', array( $this, 'handle_regenerate' ) );
		add_action( 'admin_notices', array( $this, 'replace_notice' ) );
	}

	/**
	 * Register media folder taxonomy.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function register_taxonomy(): void {
		register_taxonomy(
			self::TAXONOMY,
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
				'query_var'             => self::TAXONOMY,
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
	public static function update_term_count( $terms, $taxonomy ): void {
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
	 * Build flat folder list for the sidebar.
	 *
	 * @return array{folders: array, all_count: int, uncategorized: int}
	 * @since 1.0.0
	 */
	public static function get_tree_payload(): array {
		$terms = get_terms(
			array(
				'taxonomy'   => self::TAXONOMY,
				'hide_empty' => false,
				'orderby'    => 'name',
				'order'      => 'ASC',
			)
		);

		$counts        = wp_count_posts( 'attachment' );
		$all           = isset( $counts->inherit ) ? (int) $counts->inherit : 0;
		$uncategorized = self::count_uncategorized();
		$term_counts   = self::count_attachments_by_term();

		$folders = array();
		if ( ! is_wp_error( $terms ) && ! empty( $terms ) ) {
			foreach ( $terms as $term ) {
				$tid   = (int) $term->term_id;
				$color = (string) get_term_meta( $tid, 'wp_superpowers_color', true );
				$icon  = (string) get_term_meta( $tid, 'wp_superpowers_icon', true );
				if ( ! $icon ) {
					$icon = 'category';
				}
				$folders[] = array(
					'id'    => $tid,
					'name'  => $term->name,
					'slug'  => $term->slug,
					'count' => isset( $term_counts[ $tid ] ) ? (int) $term_counts[ $tid ] : 0,
					'color' => $color,
					'icon'  => $icon,
				);
			}
		}

		return array(
			'folders'       => $folders,
			'all_count'     => $all,
			'uncategorized' => $uncategorized,
		);
	}

	/**
	 * Batched attachment counts keyed by term_id.
	 *
	 * @return array<int, int>
	 * @since 1.0.0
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

		$out = array();
		if ( is_array( $rows ) ) {
			foreach ( $rows as $row ) {
				$out[ (int) $row['term_id'] ] = (int) $row['cnt'];
			}
		}
		return $out;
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
	 * Attachment IDs that belong to any media folder.
	 *
	 * @return array<int, int>
	 * @since 1.0.0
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

		if ( ! is_array( $ids ) ) {
			return array();
		}

		return array_values( array_filter( array_map( 'intval', $ids ) ) );
	}

	/**
	 * Count attachments with no folder.
	 *
	 * @return int
	 * @since 1.0.0
	 */
	private static function count_uncategorized(): int {
		$counts = wp_count_posts( 'attachment' );
		$all    = isset( $counts->inherit ) ? (int) $counts->inherit : 0;
		return max( 0, $all - count( self::get_categorized_attachment_ids() ) );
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
	private function apply_uncategorized_args( array $args ): array {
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
	private function requested_folder_slug( array $args ): string {
		if ( isset( $_REQUEST['query']['wp_superpowers_mo_folder'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			return sanitize_text_field( wp_unslash( $_REQUEST['query']['wp_superpowers_mo_folder'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended,WordPress.Security.ValidatedSanitizedInput
		}
		if ( isset( $_REQUEST['query'][ self::TAXONOMY ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			return sanitize_text_field( wp_unslash( $_REQUEST['query'][ self::TAXONOMY ] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended,WordPress.Security.ValidatedSanitizedInput
		}
		if ( isset( $_GET['wp_superpowers_mo_folder'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			return sanitize_text_field( wp_unslash( $_GET['wp_superpowers_mo_folder'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		}
		if ( isset( $_GET[ self::TAXONOMY ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			return sanitize_text_field( wp_unslash( $_GET[ self::TAXONOMY ] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		}
		if ( isset( $args['wp_superpowers_mo_folder'] ) ) {
			return sanitize_text_field( (string) $args['wp_superpowers_mo_folder'] );
		}
		if ( isset( $args[ self::TAXONOMY ] ) ) {
			return sanitize_text_field( (string) $args[ self::TAXONOMY ] );
		}
		return '';
	}

	/**
	 * Enqueue organizer assets on the Media Library and attachment edit screen.
	 *
	 * @param string $hook Current admin page hook.
	 * @return void
	 * @since 1.0.0
	 */
	public function enqueue_sidebar( string $hook ): void {
		if ( ! current_user_can( 'upload_files' ) ) {
			return;
		}

		$screen             = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		$is_upload          = ( 'upload.php' === $hook );
		$is_attachment_edit = false;

		if ( 'post.php' === $hook ) {
			$post_id = isset( $_GET['post'] ) ? absint( $_GET['post'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			if ( $post_id && 'attachment' === get_post_type( $post_id ) ) {
				$is_attachment_edit = true;
			}
		} elseif ( $screen && 'attachment' === $screen->post_type && 'post' === $screen->base ) {
			$is_attachment_edit = true;
		}

		if ( ! $is_upload && ! $is_attachment_edit ) {
			return;
		}

		$script = WP_SUPERPOWERS_PATH . 'build/media-organizer.js';
		$style  = WP_SUPERPOWERS_PATH . 'build/media-organizer.css';
		$ver    = WP_SUPERPOWERS_VERSION;

		if ( file_exists( $script ) ) {
			$deps = array( 'jquery', 'wp-api-fetch' );
			$mode = 'grid';

			if ( $is_upload ) {
				$deps[] = 'media-views';
				$mode   = isset( $_GET['mode'] ) ? sanitize_key( wp_unslash( $_GET['mode'] ) ) : get_user_option( 'media_library_mode', get_current_user_id() ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
				$mode   = in_array( $mode, array( 'grid', 'list' ), true ) ? $mode : 'grid';
				if ( 'grid' === $mode ) {
					$deps[] = 'media-grid';
				}
			}

			wp_enqueue_script(
				'wp-superpowers-media-organizer',
				WP_SUPERPOWERS_URL . 'build/media-organizer.js',
				$deps,
				$ver . '.' . (string) filemtime( $script ),
				true
			);

			$active = '';
			if ( $is_upload && isset( $_GET['wp_superpowers_mo_folder'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
				$active = sanitize_text_field( wp_unslash( $_GET['wp_superpowers_mo_folder'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			} elseif ( $is_upload && isset( $_GET[ self::TAXONOMY ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
				$active = sanitize_text_field( wp_unslash( $_GET[ self::TAXONOMY ] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			}

			$payload = array(
				'folders'       => array(),
				'all_count'     => 0,
				'uncategorized' => 0,
			);
			try {
				$payload = self::get_tree_payload();
			} catch ( \Throwable $e ) {
				$payload = array(
					'folders'       => array(),
					'all_count'     => 0,
					'uncategorized' => 0,
				);
			}

			wp_localize_script(
				'wp-superpowers-media-organizer',
				'wpSuperpowersMedia',
				array(
					'restUrl'       => esc_url_raw( rest_url( 'wp-superpowers/v1' ) ),
					'restNamespace' => 'wp-superpowers/v1',
					'nonce'         => wp_create_nonce( 'wp_rest' ),
					'taxonomy'      => self::TAXONOMY,
					'mode'          => $mode,
					'active'        => $active,
					'context'       => $is_attachment_edit ? 'attachment-edit' : 'library',
					'folders'       => $payload['folders'],
					'allCount'      => $payload['all_count'],
					'uncategorized' => $payload['uncategorized'],
					'i18n'          => $this->get_media_organizer_i18n(),
				)
			);

			if ( $is_attachment_edit ) {
				wp_add_inline_script(
					'wp-api-fetch',
					'window.wpApiSettings = window.wpApiSettings || ' . wp_json_encode(
						array(
							'root'  => esc_url_raw( rest_url() ),
							'nonce' => wp_create_nonce( 'wp_rest' ),
						)
					) . ';',
					'before'
				);
			}
		}

		if ( file_exists( $style ) ) {
			wp_enqueue_style(
				'wp-superpowers-media-organizer',
				WP_SUPERPOWERS_URL . 'build/media-organizer.css',
				array(),
				$ver . '.' . (string) filemtime( $style )
			);
		}
	}

	/**
	 * Translated strings for the media organizer script.
	 *
	 * @return array<string, string>
	 * @since 1.0.0
	 */
	private function get_media_organizer_i18n(): array {
		return array(
			'folders'              => __( 'Folders', 'wp-superpowers' ),
			'allMedia'             => __( 'All media', 'wp-superpowers' ),
			'uncategorized'        => __( 'Uncategorized', 'wp-superpowers' ),
			'newFolder'            => __( 'New folder', 'wp-superpowers' ),
			'moveTo'               => __( 'Move to', 'wp-superpowers' ),
			'folder'               => __( 'Folder', 'wp-superpowers' ),
			'rename'               => __( 'Rename', 'wp-superpowers' ),
			'delete'               => __( 'Delete', 'wp-superpowers' ),
			'folderName'           => __( 'Folder name', 'wp-superpowers' ),
			'confirmDelete'        => __( 'Delete this folder? Files stay in the library.', 'wp-superpowers' ),
			'selectFiles'          => __( 'Select one or more files first.', 'wp-superpowers' ),
			'noFolders'            => __( 'No folders yet. Create one above.', 'wp-superpowers' ),
			'searchFolders'        => __( 'Search folders…', 'wp-superpowers' ),
			'noMatch'              => __( 'No folders match.', 'wp-superpowers' ),
			'color'                => __( 'Color', 'wp-superpowers' ),
			'icon'                 => __( 'Icon', 'wp-superpowers' ),
			'defaultColor'         => __( 'Default', 'wp-superpowers' ),
			'fileTools'            => __( 'File tools', 'wp-superpowers' ),
			'replaceFile'          => __( 'Replace file', 'wp-superpowers' ),
			'renameFile'           => __( 'New filename', 'wp-superpowers' ),
			'regenerateThumbnails' => __( 'Regenerate thumbnails', 'wp-superpowers' ),
			'panelTitle'           => __( 'WP Superpowers', 'wp-superpowers' ),
		);
	}

	/**
	 * Expose current folder id on attachment models for Attachment details UI.
	 *
	 * @param array    $response   Attachment data for JS.
	 * @param \WP_Post $attachment Attachment post.
	 * @return array
	 * @since 1.0.0
	 */
	public function prepare_attachment_for_js( $response, $attachment ): array {
		if ( ! $attachment instanceof \WP_Post ) {
			return $response;
		}
		$terms                                = wp_get_object_terms( (int) $attachment->ID, self::TAXONOMY, array( 'fields' => 'ids' ) );
		$response['wp_superpowers_folder_id'] = ( ! is_wp_error( $terms ) && ! empty( $terms ) ) ? (int) $terms[0] : 0;
		return $response;
	}

	/**
	 * Apply folder filter to Media Library list query.
	 *
	 * @param \WP_Query $query Query.
	 * @return void
	 * @since 1.0.0
	 */
	public function filter_by_folder( $query ): void {
		if ( ! is_admin() || ! $query->is_main_query() ) {
			return;
		}

		global $pagenow;
		$screen    = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		$is_upload = ( $screen && 'upload' === $screen->base ) || ( isset( $pagenow ) && 'upload.php' === $pagenow );
		if ( ! $is_upload ) {
			return;
		}

		$slug = $this->requested_folder_slug( array() );
		if ( '' === $slug || '0' === $slug ) {
			return;
		}

		// Prevent core from resolving our filter value as a real term slug.
		$query->set( self::TAXONOMY, null );

		if ( self::is_uncategorized_slug( $slug ) ) {
			$args = $this->apply_uncategorized_args( array() );
			if ( ! empty( $args['post__not_in'] ) ) {
				$query->set( 'post__not_in', $args['post__not_in'] );
			}
			return;
		}

		$query->set(
			'tax_query',
			array(
				array(
					'taxonomy'         => self::TAXONOMY,
					'field'            => 'slug',
					'terms'            => $slug,
					'include_children' => false,
				),
			)
		);
	}

	/**
	 * Filter Grid view AJAX attachment queries.
	 *
	 * @param array<string, mixed> $args Query args.
	 * @return array<string, mixed>
	 * @since 1.0.0
	 */
	public function filter_ajax_attachments( array $args ): array {
		$slug = $this->requested_folder_slug( $args );

		// Always strip raw taxonomy/filter props so WP does not treat
		// __uncategorized__ as a missing term slug (which yields 0 results).
		unset( $args[ self::TAXONOMY ], $args['wp_superpowers_mo_folder'] );

		if ( '' === $slug || '0' === $slug ) {
			return $args;
		}

		if ( self::is_uncategorized_slug( $slug ) ) {
			return $this->apply_uncategorized_args( $args );
		}

		$tax_query         = isset( $args['tax_query'] ) && is_array( $args['tax_query'] ) ? $args['tax_query'] : array();
		$tax_query[]       = array(
			'taxonomy'         => self::TAXONOMY,
			'field'            => 'slug',
			'terms'            => $slug,
			'include_children' => false,
		);
		$args['tax_query'] = $tax_query; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
		return $args;
	}

	/**
	 * Register bulk actions for moving to folders.
	 *
	 * @param array<string, string> $actions Actions.
	 * @return array<string, string>
	 * @since 1.0.0
	 */
	public function register_bulk_actions( array $actions ): array {
		$actions['wp_superpowers_regenerate_sizes'] = __( 'Regenerate thumbnails', 'wp-superpowers' );

		$terms = get_terms(
			array(
				'taxonomy'   => self::TAXONOMY,
				'hide_empty' => false,
			)
		);
		if ( is_wp_error( $terms ) || empty( $terms ) ) {
			return $actions;
		}
		foreach ( $terms as $term ) {
			$actions[ 'wp_superpowers_move_folder_' . $term->term_id ] = sprintf(
				/* translators: %s: folder name */
				__( 'Move to folder: %s', 'wp-superpowers' ),
				$term->name
			);
		}
		$actions['wp_superpowers_remove_folder'] = __( 'Remove from folders', 'wp-superpowers' );
		return $actions;
	}

	/**
	 * Handle bulk move/remove folder.
	 *
	 * @param string                 $redirect Redirect URL.
	 * @param string                 $action   Action slug.
	 * @param array<int, int|string> $ids      Attachment IDs.
	 * @return string
	 * @since 1.0.0
	 */
	public function handle_bulk_actions( string $redirect, string $action, array $ids ): string {
		if ( 'wp_superpowers_regenerate_sizes' === $action ) {
			foreach ( $ids as $id ) {
				$id = (int) $id;
				if ( ! current_user_can( 'edit_post', $id ) ) {
					continue;
				}
				self::regenerate_attachment_sizes( $id );
			}
			return $redirect;
		}

		if ( 'wp_superpowers_remove_folder' === $action ) {
			foreach ( $ids as $id ) {
				$id = (int) $id;
				if ( ! current_user_can( 'edit_post', $id ) ) {
					continue;
				}
				wp_set_object_terms( $id, array(), self::TAXONOMY, false );
			}
			return $redirect;
		}

		if ( 0 !== strpos( $action, 'wp_superpowers_move_folder_' ) ) {
			return $redirect;
		}

		$term_id = (int) substr( $action, strlen( 'wp_superpowers_move_folder_' ) );
		if ( $term_id <= 0 ) {
			return $redirect;
		}

		foreach ( $ids as $id ) {
			$id = (int) $id;
			if ( ! current_user_can( 'edit_post', $id ) ) {
				continue;
			}
			wp_set_object_terms( $id, array( $term_id ), self::TAXONOMY, false );
		}

		return $redirect;
	}

	/**
	 * Branded attachment panel on the classic attachment edit screen (list view flow).
	 *
	 * Folder + file tools in one card; uses REST + JS — no nested forms.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function render_attachment_panel(): void {
		global $post;
		if ( ! $post || 'attachment' !== $post->post_type ) {
			return;
		}

		$terms   = wp_get_object_terms( (int) $post->ID, self::TAXONOMY, array( 'fields' => 'ids' ) );
		$current = ( ! is_wp_error( $terms ) && ! empty( $terms ) ) ? (int) $terms[0] : 0;

		$folders = get_terms(
			array(
				'taxonomy'   => self::TAXONOMY,
				'hide_empty' => false,
				'orderby'    => 'name',
				'order'      => 'ASC',
			)
		);

		$file     = get_attached_file( $post->ID );
		$basename = $file ? pathinfo( wp_basename( $file ), PATHINFO_FILENAME ) : '';
		?>
		<div class="misc-pub-section wps-mo-classic-panel-wrap">
		<div
			class="wps-mo-classic-file-tools wps-mo-attachment-panel"
			data-attachment-id="<?php echo esc_attr( (string) $post->ID ); ?>"
			data-is-image="<?php echo wp_attachment_is_image( $post->ID ) ? '1' : '0'; ?>"
			data-filename="<?php echo esc_attr( $basename ); ?>"
		>
			<div class="wps-mo-panel-header">
				<span class="wps-mo-panel-title dashicons dashicons-superhero" aria-hidden="true"></span>
				<span class="wps-mo-panel-title-text"><?php esc_html_e( 'WP Superpowers', 'wp-superpowers' ); ?></span>
			</div>
			<div class="wps-mo-panel-body">
				<div class="wps-mo-panel-row wps-mo-attachment-folder">
					<label class="wps-mo-panel-label" for="wps-mo-classic-folder-<?php echo esc_attr( (string) $post->ID ); ?>">
						<?php esc_html_e( 'Folder', 'wp-superpowers' ); ?>
					</label>
					<select
						id="wps-mo-classic-folder-<?php echo esc_attr( (string) $post->ID ); ?>"
						class="wps-mo-folder-select"
						data-classic-folder-select="1"
						data-previous-folder="<?php echo esc_attr( (string) $current ); ?>"
					>
						<option value="0" <?php selected( $current, 0 ); ?>><?php esc_html_e( 'Uncategorized', 'wp-superpowers' ); ?></option>
						<?php if ( ! is_wp_error( $folders ) ) : ?>
							<?php foreach ( $folders as $folder ) : ?>
								<option value="<?php echo esc_attr( (string) $folder->term_id ); ?>" <?php selected( $current, (int) $folder->term_id ); ?>>
									<?php echo esc_html( $folder->name ); ?>
								</option>
							<?php endforeach; ?>
						<?php endif; ?>
					</select>
				</div>
				<div
					class="wps-mo-panel-row wps-mo-attachment-file-tools"
					data-attachment-id="<?php echo esc_attr( (string) $post->ID ); ?>"
					data-filename="<?php echo esc_attr( $basename ); ?>"
				>
					<span class="wps-mo-panel-label"><?php esc_html_e( 'File tools', 'wp-superpowers' ); ?></span>
					<div class="wps-mo-file-tools-btns">
						<button type="button" class="button button-secondary wps-mo-replace-btn">
							<span class="dashicons dashicons-upload" aria-hidden="true"></span>
							<?php esc_html_e( 'Replace file', 'wp-superpowers' ); ?>
						</button>
						<button type="button" class="button button-secondary wps-mo-rename-btn">
							<span class="dashicons dashicons-edit" aria-hidden="true"></span>
							<?php esc_html_e( 'Rename', 'wp-superpowers' ); ?>
						</button>
						<?php if ( wp_attachment_is_image( $post->ID ) ) : ?>
							<button type="button" class="button button-secondary wps-mo-regenerate-btn">
								<span class="dashicons dashicons-image-rotate" aria-hidden="true"></span>
								<?php esc_html_e( 'Regenerate thumbnails', 'wp-superpowers' ); ?>
							</button>
						<?php endif; ?>
						<input type="file" class="wps-mo-replace-input" hidden />
					</div>
				</div>
				<p class="description wps-mo-panel-description">
					<?php esc_html_e( 'Replace keeps the same attachment ID. Renaming changes the file URL.', 'wp-superpowers' ); ?>
				</p>
			</div>
		</div>
		</div>
		<?php
	}

	/**
	 * Handle replace upload (legacy form POST fallback).
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function handle_replace(): void {
		if ( empty( $_POST['wp_superpowers_replace_submit'] ) || empty( $_POST['wp_superpowers_replace_attachment_id'] ) ) {
			return;
		}

		$id = (int) $_POST['wp_superpowers_replace_attachment_id'];
		if ( ! current_user_can( 'edit_post', $id ) ) {
			return;
		}

		check_admin_referer( 'wp_superpowers_replace_media_' . $id, 'wp_superpowers_replace_nonce' );

		if ( empty( $_FILES['wp_superpowers_replace_file']['name'] ) ) {
			return;
		}

		$result = self::do_replace_file( $id, $_FILES['wp_superpowers_replace_file'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		if ( is_wp_error( $result ) ) {
			set_transient( 'wp_superpowers_replace_notice_' . get_current_user_id(), $result->get_error_message(), 60 );
			return;
		}

		set_transient(
			'wp_superpowers_replace_notice_' . get_current_user_id(),
			'success',
			60
		);

		wp_safe_redirect( get_edit_post_link( $id, 'raw' ) );
		exit;
	}

	/**
	 * Replace an attachment file on disk (keeps ID and URL path).
	 *
	 * @param int                  $id   Attachment ID.
	 * @param array<string, mixed> $file $_FILES-shaped upload array.
	 * @return true|\WP_Error
	 * @since 1.0.0
	 */
	public static function do_replace_file( int $id, array $file ) {
		if ( empty( $file['name'] ) ) {
			return new \WP_Error( 'invalid', __( 'File required.', 'wp-superpowers' ) );
		}

		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';

		$upload = wp_handle_upload(
			$file,
			array(
				'test_form' => false,
			)
		);

		if ( isset( $upload['error'] ) ) {
			return new \WP_Error( 'upload_error', (string) $upload['error'] );
		}

		$original_mime = get_post_mime_type( $id );
		$new_mime      = isset( $upload['type'] ) ? (string) $upload['type'] : '';
		if ( $original_mime && $new_mime && $original_mime !== $new_mime ) {
			if ( ! empty( $upload['file'] ) && file_exists( $upload['file'] ) ) {
				wp_delete_file( $upload['file'] );
			}
			return new \WP_Error(
				'mime_mismatch',
				__( 'Replacement file must match the original MIME type.', 'wp-superpowers' )
			);
		}

		$old_file = get_attached_file( $id );
		if ( $old_file && file_exists( $old_file ) ) {
			$meta = wp_get_attachment_metadata( $id );
			if ( ! empty( $meta['sizes'] ) && is_array( $meta['sizes'] ) ) {
				$dir = trailingslashit( dirname( $old_file ) );
				foreach ( $meta['sizes'] as $size ) {
					if ( ! empty( $size['file'] ) && file_exists( $dir . $size['file'] ) ) {
						wp_delete_file( $dir . $size['file'] );
					}
				}
			}
			wp_delete_file( $old_file );
		}

		update_attached_file( $id, $upload['file'] );
		wp_update_post(
			array(
				'ID'             => $id,
				'post_mime_type' => $upload['type'],
				'guid'           => $upload['url'],
			)
		);

		$metadata = wp_generate_attachment_metadata( $id, $upload['file'] );
		wp_update_attachment_metadata( $id, $metadata );

		return true;
	}

	/**
	 * Show replace/rename/regenerate success/error notice.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function replace_notice(): void {
		$notice = get_transient( 'wp_superpowers_replace_notice_' . get_current_user_id() );
		if ( ! $notice ) {
			return;
		}
		delete_transient( 'wp_superpowers_replace_notice_' . get_current_user_id() );

		if ( 'success' === $notice ) {
			echo '<div class="notice notice-success is-dismissible"><p>' . esc_html__( 'Media file replaced successfully.', 'wp-superpowers' ) . '</p></div>';
			return;
		}
		if ( 'rename_success' === $notice ) {
			echo '<div class="notice notice-success is-dismissible"><p>' . esc_html__( 'Media file renamed successfully.', 'wp-superpowers' ) . '</p></div>';
			return;
		}
		if ( 'regenerate_success' === $notice ) {
			echo '<div class="notice notice-success is-dismissible"><p>' . esc_html__( 'Thumbnails regenerated successfully.', 'wp-superpowers' ) . '</p></div>';
			return;
		}

		echo '<div class="notice notice-error is-dismissible"><p>' . esc_html( (string) $notice ) . '</p></div>';
	}

	/**
	 * Handle rename on disk (legacy form POST fallback).
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function handle_rename(): void {
		if ( empty( $_POST['wp_superpowers_rename_submit'] ) || empty( $_POST['wp_superpowers_rename_attachment_id'] ) ) {
			return;
		}

		$id = (int) $_POST['wp_superpowers_rename_attachment_id'];
		if ( ! current_user_can( 'edit_post', $id ) ) {
			return;
		}

		check_admin_referer( 'wp_superpowers_rename_media_' . $id, 'wp_superpowers_rename_nonce' );

		$raw_base = isset( $_POST['wp_superpowers_rename_basename'] ) ? sanitize_text_field( wp_unslash( $_POST['wp_superpowers_rename_basename'] ) ) : '';
		$result   = self::do_rename_file( $id, $raw_base );
		if ( is_wp_error( $result ) ) {
			set_transient( 'wp_superpowers_replace_notice_' . get_current_user_id(), $result->get_error_message(), 60 );
			return;
		}

		set_transient(
			'wp_superpowers_replace_notice_' . get_current_user_id(),
			'rename_success',
			60
		);

		wp_safe_redirect( get_edit_post_link( $id, 'raw' ) );
		exit;
	}

	/**
	 * Rename an attachment file on disk.
	 *
	 * @param int    $id        Attachment ID.
	 * @param string $raw_base  New basename without extension.
	 * @return true|\WP_Error
	 * @since 1.0.0
	 */
	public static function do_rename_file( int $id, string $raw_base ) {
		$old_file = get_attached_file( $id );
		if ( ! $old_file || ! file_exists( $old_file ) ) {
			return new \WP_Error( 'not_found', __( 'Original file not found.', 'wp-superpowers' ) );
		}

		$raw_base  = sanitize_file_name( $raw_base );
		$extension = pathinfo( $old_file, PATHINFO_EXTENSION );
		if ( '' === $raw_base ) {
			return new \WP_Error( 'invalid', __( 'Filename required.', 'wp-superpowers' ) );
		}

		$new_basename = $extension ? $raw_base . '.' . $extension : $raw_base;
		$dir          = trailingslashit( dirname( $old_file ) );
		$unique       = wp_unique_filename( $dir, $new_basename );
		$new_file     = $dir . $unique;

		if ( $new_file === $old_file ) {
			return new \WP_Error( 'unchanged', __( 'Filename is unchanged.', 'wp-superpowers' ) );
		}

		// phpcs:ignore WordPress.WP.AlternativeFunctions.rename_rename,WordPress.PHP.NoSilencedErrors -- intentional filesystem rename; failure is handled via the return-value check below.
		if ( ! @rename( $old_file, $new_file ) ) {
			return new \WP_Error( 'rename_failed', __( 'Could not rename the file on disk.', 'wp-superpowers' ) );
		}

		$meta = wp_get_attachment_metadata( $id );
		if ( ! empty( $meta['sizes'] ) && is_array( $meta['sizes'] ) ) {
			$old_base = pathinfo( $old_file, PATHINFO_FILENAME );
			$new_base = pathinfo( $new_file, PATHINFO_FILENAME );
			foreach ( $meta['sizes'] as $size => $info ) {
				if ( empty( $info['file'] ) ) {
					continue;
				}
				$old_size_path = $dir . $info['file'];
				$new_size_name = $info['file'];
				if ( 0 === strpos( $info['file'], $old_base ) ) {
					$new_size_name = $new_base . substr( $info['file'], strlen( $old_base ) );
				}
				$new_size_path = $dir . $new_size_name;
				if ( file_exists( $old_size_path ) && $old_size_path !== $new_size_path ) {
					// phpcs:ignore WordPress.WP.AlternativeFunctions.rename_rename,WordPress.PHP.NoSilencedErrors -- best-effort resize-file rename; primary file rename above is what matters.
					@rename( $old_size_path, $new_size_path );
				}
				$meta['sizes'][ $size ]['file'] = $new_size_name;
			}
		}

		if ( is_array( $meta ) ) {
			$meta['file'] = _wp_relative_upload_path( $new_file );
			wp_update_attachment_metadata( $id, $meta );
		}

		update_attached_file( $id, $new_file );

		$uploads = wp_get_upload_dir();
		$rel     = _wp_relative_upload_path( $new_file );
		$new_url = trailingslashit( $uploads['baseurl'] ) . ltrim( (string) $rel, '/' );

		wp_update_post(
			array(
				'ID'   => $id,
				'guid' => $new_url,
			)
		);

		return true;
	}

	/**
	 * Handle single-attachment thumbnail regeneration (legacy form POST fallback).
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function handle_regenerate(): void {
		if ( empty( $_POST['wp_superpowers_regenerate_submit'] ) || empty( $_POST['wp_superpowers_regenerate_attachment_id'] ) ) {
			return;
		}

		$id = (int) $_POST['wp_superpowers_regenerate_attachment_id'];
		if ( ! current_user_can( 'edit_post', $id ) ) {
			return;
		}

		check_admin_referer( 'wp_superpowers_regenerate_media_' . $id, 'wp_superpowers_regenerate_nonce' );

		if ( ! self::regenerate_attachment_sizes( $id ) ) {
			set_transient(
				'wp_superpowers_replace_notice_' . get_current_user_id(),
				__( 'Could not regenerate thumbnails for this attachment.', 'wp-superpowers' ),
				60
			);
			return;
		}

		set_transient(
			'wp_superpowers_replace_notice_' . get_current_user_id(),
			'regenerate_success',
			60
		);

		wp_safe_redirect( get_edit_post_link( $id, 'raw' ) );
		exit;
	}

	/**
	 * Delete intermediate sizes and regenerate metadata for an image attachment.
	 *
	 * @param int $id Attachment ID.
	 * @return bool
	 * @since 1.0.0
	 */
	public static function regenerate_attachment_sizes( int $id ): bool {
		if ( ! wp_attachment_is_image( $id ) ) {
			return false;
		}

		$file = get_attached_file( $id );
		if ( ! $file || ! file_exists( $file ) ) {
			return false;
		}

		require_once ABSPATH . 'wp-admin/includes/image.php';

		$meta = wp_get_attachment_metadata( $id );
		if ( ! empty( $meta['sizes'] ) && is_array( $meta['sizes'] ) ) {
			$dir = trailingslashit( dirname( $file ) );
			foreach ( $meta['sizes'] as $size ) {
				if ( ! empty( $size['file'] ) && file_exists( $dir . $size['file'] ) ) {
					wp_delete_file( $dir . $size['file'] );
				}
			}
		}

		$metadata = wp_generate_attachment_metadata( $id, $file );
		if ( ! is_array( $metadata ) || empty( $metadata ) ) {
			return false;
		}

		wp_update_attachment_metadata( $id, $metadata );
		return true;
	}
}
