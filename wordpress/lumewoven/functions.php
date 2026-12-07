<?php
defined('ABSPATH') || exit;

add_action('init',function(){
    if(get_option('blogname')==='LUMENFORM'){update_option('blogname','LUMEWOVEN');}
},5);
add_action('wp_head',function(){
    echo '<link rel="icon" type="image/svg+xml" href="'.esc_url(get_stylesheet_directory_uri().'/assets/lumewoven-mark.svg?v=4').'">' . "\n";
},99);
add_filter('the_content',function($content){
    if(!is_front_page()){return $content;}
    $content=str_replace(
        array(
            'Flexible lines for general and decorative applications.',
            'Continuous-looking illumination for clean details.',
            'Visible, bendable luminous forms.',
            'Broad, even lighting for backlit surfaces.',
            'From idea to<br>the right product.',
            'Give your team a clear path from visual inspiration to a useful technical conversation.',
            'Find the right family.',
            'Browse lighting formats by effect and application.',
            'Share your requirements.',
            'Tell us about the environment, quantity and customization needs.',
            'Compare options.',
            'Review suitable product data and samples before ordering.',
            'Let’s make your<br>next project shine.',
            'Tell us what you are designing or sourcing. A clear brief helps identify suitable LED lighting options.'
        ),
        array(
            'Flexible lighting for coves, joinery and shelves.',
            'Continuous-looking light for close-view architectural details.',
            'A luminous line for facades, signage and curves.',
            'Even illumination behind stone, panels and lightboxes.',
            'From lighting intent<br>to product shortlist.',
            'Tell us where the light goes and what it needs to achieve. We can narrow the options together.',
            'Choose the effect.',
            'Browse formats by appearance and application.',
            'Share the brief.',
            'Include the environment, quantity and any custom requirements.',
            'Compare the fit.',
            'Review product information and samples for your project.',
            'Share your<br>lighting brief.',
            'Share the application, quantity and timeline. We’ll help you identify a suitable LED lighting direction.'
        ),
        $content
    );
    return preg_replace('~<a\b[^>]*class="[^"]*hero-text-link[^"]*"[^>]*>.*?</a>~is','',$content,1);
},12);
add_action('wp_enqueue_scripts',function(){
    wp_dequeue_style('lf-theme');
    wp_deregister_style('lf-theme');
    wp_enqueue_style('lw-refinements',get_stylesheet_uri(),array('lf-layout'),'1.3.1');
    wp_enqueue_style('lw-ui',get_stylesheet_directory_uri().'/assets/ui.css',array('lw-refinements'),'1.2.0');
    wp_enqueue_script('lw-ui',get_stylesheet_directory_uri().'/assets/ui.js',is_front_page()?array('lf-interactions'):array(),'1.2.0',true);
},30);
add_action('wp_enqueue_scripts',function(){
    if(!is_front_page()){return;}
    wp_add_inline_script('lf-interactions',"const enquiryForm=document.querySelector('#d-enquiry-form');if(enquiryForm){const direct=document.createElement('p');direct.className='d-direct-email';direct.innerHTML='Prefer email? <a href=\"mailto:sales1@lumewoven.com\">sales1@lumewoven.com</a>';enquiryForm.append(direct);}",'after');
},20);
