<?php
defined('ABSPATH') || exit;

add_action('init',function(){
    if(get_option('blogname')==='LUMENFORM'){update_option('blogname','LUMEWOVEN');}
},5);
add_action('wp_head',function(){
    echo '<link rel="icon" type="image/svg+xml" href="'.esc_url(get_stylesheet_directory_uri().'/assets/lumewoven-mark.svg').'">' . "\n";
},99);
add_action('wp_enqueue_scripts',function(){
    if(!is_front_page()){return;}
    wp_add_inline_script('lf-interactions',"const enquiryForm=document.querySelector('#d-enquiry-form');if(enquiryForm){const direct=document.createElement('p');direct.className='d-direct-email';direct.innerHTML='Prefer email? <a href=\"mailto:sales1@lumewoven.com\">sales1@lumewoven.com</a>';enquiryForm.append(direct);}",'after');
},20);
