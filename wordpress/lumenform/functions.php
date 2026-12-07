<?php
defined('ABSPATH') || exit;

function lf_products() {
    return array('led-strip'=>'LED Strip','cob-led-strip'=>'COB LED Strip','led-neon-flex'=>'LED Neon Flex','led-sheet'=>'LED Sheet');
}
add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('html5', array('search-form','gallery','caption','style','script'));
    register_nav_menus(array('primary'=>'Primary navigation'));
});
function lf_page_url($slug) {
    $page = get_page_by_path($slug);
    return $page ? get_permalink($page) : home_url('/' . $slug . '/');
}
function lf_resolve_content($html) {
    $html=str_replace('{{LF_HOME}}?product=','{{LF_HOME}}?lf_product=',$html);
    return str_replace(array('{{LF_HOME}}','{{LF_ASSET}}'),array(esc_url(home_url('/')),esc_url(get_template_directory_uri().'/assets/')),$html);
}
add_filter('the_content','lf_resolve_content', 9);

function lf_seed_content($slug) {
    $allowed=array_merge(array('home'),array_keys(lf_products()));
    if(!in_array($slug,$allowed,true)){return '';}
    return "<!-- wp:html -->\n".file_get_contents(get_template_directory().'/content/'.$slug.'.html')."\n<!-- /wp:html -->";
}
// Only bundled, trusted theme content uses this helper. Preserve form/canvas tags
// when Hostinger activates the theme without an authenticated WordPress user.
function lf_save_bundled_page($data) {
    $priority=has_filter('content_save_pre','wp_filter_post_kses');
    if($priority!==false){remove_filter('content_save_pre','wp_filter_post_kses',$priority);}
    try { return isset($data['ID']) ? wp_update_post(wp_slash($data),true) : wp_insert_post(wp_slash($data),true); }
    finally {if($priority!==false){add_filter('content_save_pre','wp_filter_post_kses',$priority);}}
}
// Repair only untouched pages created by the initial 1.0.0 import.
add_action('init',function(){
    if(get_option('lf_seed_revision')==='3'){return;}
    $pages=get_posts(array('post_type'=>'any','post_status'=>'any','numberposts'=>20,'meta_key'=>'_lf_layout'));
    foreach($pages as $page){
        $slug=get_post_meta($page->ID,'_lf_layout',true);
        if(!in_array($slug,array_merge(array('home'),array_keys(lf_products())),true)){continue;}
        $version=get_post_meta($page->ID,'_lf_seed_version',true);
        if($version==='2' || (!$version && $page->post_modified_gmt===$page->post_date_gmt)){
            $titles=array_merge(array('home'=>'Home'),lf_products());
            $result=lf_save_bundled_page(array('ID'=>$page->ID,'post_type'=>'page','post_status'=>'publish','post_title'=>$titles[$slug],'post_name'=>$slug,'post_content'=>lf_seed_content($slug)));
            if(!is_wp_error($result)){update_post_meta($page->ID,'_lf_seed_version','3');}
        }
    }
    update_option('lf_seed_revision','3');
},20);

// Seed only missing pages on activation; never overwrite existing content.
add_action('after_switch_theme', function () {
    if (str_contains(get_option('blogname',''), '.hostingersite.com') || get_option('blogname') === 'My WordPress') {
        update_option('blogname','LUMEWOVEN');
        update_option('blogdescription','Flexible LED lighting for architectural projects');
    }
    $pages = array_merge(array('home'=>'Home'),lf_products());
    foreach ($pages as $slug=>$title) {
        $existing = get_page_by_path($slug);
        if ($existing) { continue; }
        $id = lf_save_bundled_page(array('post_type'=>'page','post_status'=>'publish','post_title'=>$title,'post_name'=>$slug,'post_content'=>lf_seed_content($slug)));
        if (!is_wp_error($id) && $id) { update_post_meta($id,'_lf_layout',$slug);update_post_meta($id,'_lf_seed_version','3'); }
    }
    $home = get_page_by_path('home');
    if ($home && get_post_meta($home->ID,'_lf_layout',true)==='home') {
        update_option('show_on_front','page');
        update_option('page_on_front',$home->ID);
    }
    flush_rewrite_rules();
});
add_action('wp_enqueue_scripts', function () {
    $base=get_template_directory_uri().'/assets/';
    $home=is_front_page();
    $layout=get_post_meta(get_queried_object_id(),'_lf_layout',true);
    $css=$home?'styles.css':($layout==='led-sheet'?'led-sheet.css':'product-page.css');
    wp_enqueue_style('lf-layout',$base.$css,array(),'1.0.3');
    wp_enqueue_style('lf-theme',get_stylesheet_uri(),array('lf-layout'),'1.0.3');
    if ($home) {
        wp_enqueue_script('lf-interactions',$base.'interactions.js',array(),'1.0.3',true);
        $links=array(); foreach(lf_products() as $slug=>$title){$links[$title]=lf_page_url($slug);}
        wp_localize_script('lf-interactions','Lumewoven',array('pages'=>$links));
    }
});
add_action('admin_notices',function(){
    if(!current_user_can('edit_theme_options')){return;}
    echo '<div class="notice notice-info"><p>LumeWoven: edit Home and the four product pages under Pages. Content is stored in Custom HTML blocks; preserve class names and IDs when editing. Project enquiries are saved under Project enquiries, with email notification handled by the active LumeWoven child theme.</p></div>';
});

// Keep the WordPress title in sync with the renamed brand without changing custom titles.
add_action('init',function(){
    if(get_option('blogname')==='LUMENFORM'){update_option('blogname','LUMEWOVEN');}
},5);
add_action('wp_head',function(){
    echo '<link rel="icon" type="image/svg+xml" href="'.esc_url(get_template_directory_uri().'/assets/assets/brand/lumewoven-mark.svg').'">' . "\n";
},99);
