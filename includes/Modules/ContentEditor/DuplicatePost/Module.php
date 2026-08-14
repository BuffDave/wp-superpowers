<?php
/**
 * Duplicate Post module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\ContentEditor\DuplicatePost;

use WP_Superpowers\Core\AbstractModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Clone posts/pages into drafts.
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'duplicate-post';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Duplicate Post', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Clone any post, page, or custom post type into a new draft with one click.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'content-editor';
	}

	/**
	 * {@inheritdoc}
	 */
	public function settings_schema(): array {
		return array(
			'post_types' => array(
				'type'        => 'string',
				'label'       => __( 'Post types (comma-separated)', 'wp-superpowers' ),
				'default'     => 'post,page',
				'description' => __( 'Leave blank for all public types. Example: post,page,product', 'wp-superpowers' ),
				'width'       => 'full',
			),
		);
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		add_action( 'admin_init', array( $this, 'register_row_actions' ) );
		add_action( 'admin_action_wp_superpowers_duplicate', array( $this, 'handle_duplicate' ) );
	}

	/**
	 * Post types that get the Duplicate action.
	 *
	 * @return array<int, string>
	 * @since 1.0.0
	 */
	private function types(): array {
		$raw = (string) $this->get_setting( 'post_types', 'post,page' );
		$raw = trim( $raw );
		if ( '' === $raw ) {
			$types = get_post_types( array( 'public' => true ), 'names' );
			return array_values( array_diff( $types, array( 'attachment' ) ) );
		}
		return array_filter( array_map( 'sanitize_key', array_map( 'trim', explode( ',', $raw ) ) ) );
	}

	/**
	 * Hook row actions for each type.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function register_row_actions(): void {
		foreach ( $this->types() as $type ) {
			add_filter( "{$type}_row_actions", array( $this, 'row_action' ), 10, 2 );
		}
	}

	/**
	 * Add Duplicate link.
	 *
	 * @param array    $actions Actions.
	 * @param \WP_Post $post    Post.
	 * @return array
	 * @since 1.0.0
	 */
	public function row_action( $actions, $post ) {
		if ( ! current_user_can( 'edit_post', $post->ID ) ) {
			return $actions;
		}
		$url = wp_nonce_url(
			admin_url( 'admin.php?action=wp_superpowers_duplicate&post=' . $post->ID ),
			'wp_superpowers_duplicate_' . $post->ID
		);

		$actions['wp_superpowers_duplicate'] = '<a href="' . esc_url( $url ) . '">' . esc_html__( 'Duplicate', 'wp-superpowers' ) . '</a>';
		return $actions;
	}

	/**
	 * Clone the post.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function handle_duplicate(): void {
		$id = isset( $_GET['post'] ) ? (int) $_GET['post'] : 0; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		if ( ! $id || ! current_user_can( 'edit_post', $id ) ) {
			wp_die( esc_html__( 'You cannot duplicate this post.', 'wp-superpowers' ) );
		}
		check_admin_referer( 'wp_superpowers_duplicate_' . $id );

		$post = get_post( $id );
		if ( ! $post ) {
			wp_die( esc_html__( 'Post not found.', 'wp-superpowers' ) );
		}

		$new_id = wp_insert_post(
			array(
				'post_title'     => $post->post_title . ' ' . __( '(Copy)', 'wp-superpowers' ),
				'post_content'   => $post->post_content,
				'post_excerpt'   => $post->post_excerpt,
				'post_status'    => 'draft',
				'post_type'      => $post->post_type,
				'post_author'    => get_current_user_id(),
				'comment_status' => $post->comment_status,
				'ping_status'    => $post->ping_status,
				'post_parent'    => $post->post_parent,
				'menu_order'     => $post->menu_order,
			),
			true
		);

		if ( is_wp_error( $new_id ) ) {
			wp_die( esc_html( $new_id->get_error_message() ) );
		}

		$taxonomies = get_object_taxonomies( $post->post_type );
		foreach ( $taxonomies as $tax ) {
			$terms = wp_get_object_terms( $id, $tax, array( 'fields' => 'ids' ) );
			if ( ! is_wp_error( $terms ) ) {
				wp_set_object_terms( $new_id, $terms, $tax );
			}
		}

		$meta = get_post_meta( $id );
		foreach ( $meta as $key => $values ) {
			if ( '_edit_lock' === $key || '_edit_last' === $key ) {
				continue;
			}
			foreach ( $values as $value ) {
				add_post_meta( $new_id, $key, maybe_unserialize( $value ) );
			}
		}

		wp_safe_redirect( get_edit_post_link( $new_id, 'raw' ) );
		exit;
	}
}
