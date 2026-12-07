<?php
/*
Plugin Name: LumeWoven Enquiries
Description: Saves B2B enquiries privately in WordPress and emails the sales team.
Version: 1.0.1
Requires PHP: 8.0
*/
defined('ABSPATH') || exit;

add_action('wp_enqueue_scripts', function () {
    if (!is_front_page()) { return; }
    wp_enqueue_script('lw-enquiry', plugins_url('assets/enquiry.js', __FILE__), array('lf-interactions'), '1.0.0', true);
    wp_localize_script('lw-enquiry', 'LumeWovenEnquiry', array('endpoint' => rest_url('lumewoven/v1/enquiries')));
    wp_add_inline_style('lf-theme', '.lw-honeypot{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;opacity:0!important;pointer-events:none!important}.d-enquiry-form button:disabled{opacity:.65;cursor:wait}');
}, 20);

add_action('init', function () {
    register_post_type('lw_enquiry', array(
        'labels' => array('name' => 'Enquiries', 'singular_name' => 'Enquiry', 'menu_name' => 'Enquiries'),
        'public' => false,
        'publicly_queryable' => false,
        'show_ui' => true,
        'show_in_rest' => false,
        'exclude_from_search' => true,
        'menu_icon' => 'dashicons-email-alt',
        'supports' => array('title', 'editor'),
        'capability_type' => 'post',
    ));
});

add_action('rest_api_init', function () {
    register_rest_route('lumewoven/v1', '/enquiries', array(
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => 'lw_receive_enquiry',
    ));
});

function lw_receive_enquiry(WP_REST_Request $request) {
    $data = $request->get_json_params();
    if (!is_array($data)) {
        return new WP_Error('lw_invalid', 'Please check your enquiry and try again.', array('status' => 400));
    }
    // Hidden field: bots that fill every input get a generic response without a saved record.
    if (!empty($data['website'])) {
        return rest_ensure_response(array('received' => true));
    }

    $name = sanitize_text_field((string) ($data['name'] ?? ''));
    $email = sanitize_email((string) ($data['email'] ?? ''));
    $company = sanitize_text_field((string) ($data['company'] ?? ''));
    $product = sanitize_text_field((string) ($data['product'] ?? ''));
    $quantity = sanitize_text_field((string) ($data['quantity'] ?? ''));
    $details = sanitize_textarea_field((string) ($data['details'] ?? ''));
    $products = array('Not sure yet', 'LED Strip', 'COB LED Strip', 'LED Neon Flex', 'LED Sheet');
    if (!$name || !is_email($email) || !$company || !$details || !in_array($product, $products, true)
        || strlen($name) > 160 || strlen($email) > 254 || strlen($company) > 200
        || strlen($quantity) > 300 || strlen($details) > 6000) {
        return new WP_Error('lw_invalid', 'Please complete the required fields with valid details.', array('status' => 400));
    }

    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    $limit_key = 'lw_enquiry_' . substr(hash('sha256', wp_salt() . $ip), 0, 32);
    $count = (int) get_transient($limit_key);
    if ($count >= 8) {
        return new WP_Error('lw_limit', 'Too many enquiries from this connection. Please email sales1@lumewoven.com.', array('status' => 429));
    }

    $id = wp_insert_post(array(
        'post_type' => 'lw_enquiry',
        'post_status' => 'private',
        'post_title' => $company . ' — ' . $product,
        'post_content' => $details,
        'meta_input' => array(
            '_lw_name' => $name,
            '_lw_email' => $email,
            '_lw_company' => $company,
            '_lw_product' => $product,
            '_lw_quantity' => $quantity,
            '_lw_mail_status' => 'pending',
        ),
    ), true);
    if (is_wp_error($id) || !$id) {
        return new WP_Error('lw_save_failed', 'We could not save your enquiry. Please email sales1@lumewoven.com.', array('status' => 500));
    }
    set_transient($limit_key, $count + 1, HOUR_IN_SECONDS);

    $message = "New LumeWoven website enquiry #{$id}\n\n"
        . "Name: {$name}\nEmail: {$email}\nCompany: {$company}\nProduct: {$product}\n"
        . "Quantity / project size: {$quantity}\n\nProject details:\n{$details}\n\n"
        . "Open in WordPress: " . admin_url('post.php?post=' . $id . '&action=edit');
    $sent = wp_mail(
        'sales1@lumewoven.com',
        '[LumeWoven] New ' . $product . ' enquiry #' . $id,
        $message,
        array('Reply-To: ' . $email)
    );
    update_post_meta($id, '_lw_mail_status', $sent ? 'accepted' : 'failed');
    return new WP_REST_Response(array('received' => true, 'reference' => $id, 'notificationAccepted' => $sent), 201);
}

add_filter('manage_lw_enquiry_posts_columns', function ($columns) {
    return array('cb' => $columns['cb'], 'title' => 'Company / product', 'contact' => 'Contact', 'notification' => 'Email notification', 'date' => 'Date');
});
add_action('manage_lw_enquiry_posts_custom_column', function ($column, $post_id) {
    if ($column === 'contact') {
        echo esc_html(get_post_meta($post_id, '_lw_name', true)) . '<br>';
        $email = get_post_meta($post_id, '_lw_email', true);
        echo '<a href="mailto:' . esc_attr($email) . '">' . esc_html($email) . '</a>';
    } elseif ($column === 'notification') {
        $state = get_post_meta($post_id, '_lw_mail_status', true);
        echo esc_html($state === 'accepted' ? 'Accepted for sending' : ($state === 'failed' ? 'Failed — review record' : 'Pending'));
    }
}, 10, 2);
add_action('add_meta_boxes_lw_enquiry', function () {
    add_meta_box('lw_enquiry_details', 'Enquiry details', function ($post) {
        foreach (array('Name' => '_lw_name', 'Email' => '_lw_email', 'Company' => '_lw_company', 'Product' => '_lw_product', 'Quantity / project size' => '_lw_quantity', 'Email notification' => '_lw_mail_status') as $label => $key) {
            echo '<p><strong>' . esc_html($label) . ':</strong> ' . esc_html(get_post_meta($post->ID, $key, true)) . '</p>';
        }
    }, 'lw_enquiry', 'normal');
});
