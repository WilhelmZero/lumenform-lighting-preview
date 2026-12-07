<?php
defined('ABSPATH') || exit;

add_action('init',function(){
    if(get_option('blogname')==='LUMENFORM'){update_option('blogname','LUMEWOVEN');}
},5);
add_action('wp_head',function(){
    echo '<link rel="icon" type="image/svg+xml" href="'.esc_url(get_stylesheet_directory_uri().'/assets/lumewoven-mark.svg').'">' . "\n";
},99);
