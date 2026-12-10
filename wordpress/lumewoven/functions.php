<?php
defined('ABSPATH') || exit;

add_action('init',function(){
    if(get_option('blogname')==='LUMENFORM'){update_option('blogname','LUMEWOVEN');}
},5);
add_action('wp_head',function(){
    echo '<link rel="icon" type="image/svg+xml" href="'.esc_url(get_stylesheet_directory_uri().'/assets/lumewoven-mark.svg?v=4').'">' . "\n";
},99);
add_filter('the_content',function($content){
    if(!is_front_page()){
        return str_replace(array('PRODUCT & APPLICATION CONCEPT','STUDIO CONCEPT',' STRIP CONCEPT',' FLEX CONCEPT',' SHEET CONCEPT'),array('PRODUCT & APPLICATIONS','PRODUCT VIEW',' STRIP',' FLEX',' SHEET'),$content);
    }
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
    $content=preg_replace('~<a\b[^>]*class="[^"]*hero-text-link[^"]*"[^>]*>.*?</a>~is','',$content,1);
    $content=str_replace('Preview form: no message will be sent.','Your enquiry will be recorded for our team.',$content);
    $enhancements=file_get_contents(get_stylesheet_directory().'/home-enhancements.html');
    if($enhancements){
        $enhancements=str_replace('{{LF_ASSET}}assets/light-lab-',esc_url(get_stylesheet_directory_uri().'/assets/light-lab-'),$enhancements);
        $enhancements=str_replace('{{LF_ASSET}}',esc_url(get_template_directory_uri().'/assets/'),$enhancements);
        preg_match('~<section class="section lw-light-lab"[\s\S]*?</section>~',$enhancements,$lab);
        preg_match('~<section class="section lw-finder"[\s\S]*?</section>~',$enhancements,$finder);
        preg_match('~<section class="section lw-planning"[\s\S]*?</section>~',$enhancements,$planning);
        // Use the stored section when available so existing content edits survive.
        preg_match('~<section class="section lw-light-lab"[\s\S]*?</section>~',$content,$existingLab);
        $labMarkup=!empty($existingLab[0])?$existingLab[0]:($lab[0]??'');
        if($labMarkup && str_contains($content,'<section class="d-application-stage"')){
            $content=preg_replace('~<section class="section lw-light-lab"[\s\S]*?</section>~','',$content,1);
            $content=str_replace('<section class="d-application-stage"',$labMarkup."\n".'<section class="d-application-stage"',$content);
        }
        if(!str_contains($content,'id="product-finder"') && !empty($finder[0])){$content=str_replace('<section class="section d-process"',$finder[0]."\n".'<section class="section d-process"',$content);}
        if(!str_contains($content,'id="planning"') && !empty($planning[0])){$content=str_replace('<section class="d-enquiry"',$planning[0]."\n".'<section class="d-enquiry"',$content);}
    }
    return str_replace('href="cob-led-strip.html"','href="'.esc_url(lf_page_url('cob-led-strip')).'"',$content);
},12);
add_action('wp_enqueue_scripts',function(){
    wp_dequeue_style('lf-theme');
    wp_deregister_style('lf-theme');
    wp_enqueue_style('lw-refinements',get_stylesheet_uri(),array('lf-layout'),'1.3.1');
    wp_enqueue_style('lw-ui',get_stylesheet_directory_uri().'/assets/ui.css',array('lw-refinements'),'1.4.2');
    if(is_front_page()){wp_enqueue_style('lw-enhancements',get_stylesheet_directory_uri().'/assets/enhancements.css',array('lw-ui'),'1.0.0');}
    wp_enqueue_script('lw-ui',get_stylesheet_directory_uri().'/assets/ui.js',is_front_page()?array('lf-interactions'):array(),'1.4.1',true);
    if(is_front_page()){
        wp_localize_script('lw-ui','LumewovenUI',array('imageBase'=>get_template_directory_uri().'/assets/assets/','ajaxUrl'=>admin_url('admin-ajax.php'),'nonce'=>wp_create_nonce('lw_enquiry')));
    }
},30);
add_action('wp_enqueue_scripts',function(){
    if(!is_front_page()){return;}
    wp_add_inline_script('lf-interactions',"const enquiryForm=document.querySelector('#d-enquiry-form');if(enquiryForm&&!enquiryForm.querySelector('.d-direct-email')){const direct=document.createElement('p');direct.className='d-direct-email';direct.innerHTML='Prefer email? <a href=\"mailto:sales1@lumewoven.com\">sales1@lumewoven.com</a>';enquiryForm.append(direct);}",'after');
},20);

add_action('init',function(){
    register_post_type('lw_enquiry',array('labels'=>array('name'=>'Project enquiries','singular_name'=>'Project enquiry'),'public'=>false,'show_ui'=>true,'show_in_menu'=>true,'menu_icon'=>'dashicons-email-alt','supports'=>array('title','editor'),'capability_type'=>'post'));
});

function lw_send_enquiry(){
    $nonce=isset($_POST['nonce'])?sanitize_text_field(wp_unslash($_POST['nonce'])):'';
    if(!wp_verify_nonce($nonce,'lw_enquiry')){wp_send_json_error(array('message'=>'Please refresh the page and try again.'),403);}
    if(!empty($_POST['website'])){wp_send_json_success(array('message'=>'Received.'));}
    $name=isset($_POST['name'])?sanitize_text_field(wp_unslash($_POST['name'])):'';
    $email=isset($_POST['email'])?sanitize_email(wp_unslash($_POST['email'])):'';
    $company=isset($_POST['company'])?sanitize_text_field(wp_unslash($_POST['company'])):'';
    $product=isset($_POST['product'])?sanitize_text_field(wp_unslash($_POST['product'])):'Not sure yet';
    $quantity=isset($_POST['quantity'])?sanitize_text_field(wp_unslash($_POST['quantity'])):'';
    $details=isset($_POST['details'])?sanitize_textarea_field(wp_unslash($_POST['details'])):'';
    $allowed=array('Not sure yet','LED Strip','COB LED Strip','LED Neon Flex','LED Sheet');
    if(!in_array($product,$allowed,true)){$product='Not sure yet';}
    if(!$name||!is_email($email)||!$company||!$details||strlen($details)>5000){wp_send_json_error(array('message'=>'Please complete the required fields.'),400);}
    $limit_key='lw_form_'.md5($_SERVER['REMOTE_ADDR']??'unknown');
    if(get_transient($limit_key)){wp_send_json_error(array('message'=>'Please wait a moment before sending another enquiry.'),429);}
    $body="Name: $name\nEmail: $email\nCompany: $company\nProduct: $product\nQuantity / project size: $quantity\n\nProject details:\n$details";
    $entry=wp_insert_post(array('post_type'=>'lw_enquiry','post_status'=>'private','post_title'=>wp_trim_words($company.' — '.$product,12,''),'post_content'=>$body),true);
    if(is_wp_error($entry)||!$entry){wp_send_json_error(array('message'=>'We could not save your enquiry. Please email us directly.'),500);}
    update_post_meta($entry,'_lw_email',$email);
    update_post_meta($entry,'_lw_product',$product);
    set_transient($limit_key,1,MINUTE_IN_SECONDS);
    $sent=wp_mail('sales1@lumewoven.com','LumeWoven enquiry — '.$company,$body,array('Reply-To: '.$name.' <'.$email.'>'));
    update_post_meta($entry,'_lw_email_notification',$sent?'sent':'failed');
    wp_send_json_success(array('message'=>'Your enquiry has been received.'));
}
add_action('wp_ajax_nopriv_lw_send_enquiry','lw_send_enquiry');
add_action('wp_ajax_lw_send_enquiry','lw_send_enquiry');

function lw_search_page_meta(){
    if(is_front_page())return array('title'=>'Architectural LED Lighting for Projects | LumeWoven','description'=>'Explore LED strip, COB LED strip, neon flex and LED sheet lighting for architectural projects. Compare applications and send your lighting brief to LumeWoven.','image'=>'hero-d.png');
    $pages=array(
        'led-strip'=>array('title'=>'LED Strip for Architectural Details | LumeWoven','description'=>'Explore flexible LED strip for coves, joinery, shelves and decorative lines. See application imagery and discuss your project requirements.','image'=>'assets/led-strip/hero.webp'),
        'cob-led-strip'=>array('title'=>'COB LED Strip for Seamless Details | LumeWoven','description'=>'Explore continuous-looking COB LED strip for close-view coves, joinery and display details. Review applications and request product information.','image'=>'assets/cob-led-strip/hero.webp'),
        'led-neon-flex'=>array('title'=>'LED Neon Flex for Visible Light Lines | LumeWoven','description'=>'Explore LED neon flex for luminous curves, signage, façades and architectural outlines. Share your application and sourcing brief.','image'=>'assets/led-neon-flex/hero.webp'),
        'led-sheet'=>array('title'=>'LED Sheet for Backlit Surfaces | LumeWoven','description'=>'Explore LED sheet lighting for backlit stone, panels and lightboxes. See architectural applications and send your project brief.','image'=>'assets/led-sheet/application-hotel-onyx.webp')
    );
    foreach($pages as $slug=>$meta){if(is_page($slug))return $meta;}
    return null;
}
add_filter('pre_get_document_title',function($title){$meta=lw_search_page_meta();return $meta?$meta['title']:$title;},20);
add_action('wp_head',function(){
    $meta=lw_search_page_meta();
    if(!$meta)return;
    $url=is_front_page()?home_url('/'):get_permalink();
    $image=get_template_directory_uri().'/assets/'.$meta['image'];
    echo '<meta name="description" content="'.esc_attr($meta['description']).'">' . "\n";
    echo '<meta property="og:type" content="website"><meta property="og:site_name" content="LumeWoven">' . "\n";
    echo '<meta property="og:title" content="'.esc_attr($meta['title']).'"><meta property="og:description" content="'.esc_attr($meta['description']).'">' . "\n";
    echo '<meta property="og:url" content="'.esc_url($url).'"><meta property="og:image" content="'.esc_url($image).'">' . "\n";
    echo '<meta name="twitter:card" content="summary_large_image">' . "\n";
    if(is_front_page()){
        $organization=array('@context'=>'https://schema.org','@type'=>'Organization','name'=>'LumeWoven','url'=>home_url('/'),'logo'=>get_stylesheet_directory_uri().'/assets/lumewoven-mark.svg','email'=>'sales1@lumewoven.com','contactPoint'=>array('@type'=>'ContactPoint','contactType'=>'sales','email'=>'sales1@lumewoven.com'));
        echo '<script type="application/ld+json">'.wp_json_encode($organization,JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE).'</script>' . "\n";
    }
},6);
