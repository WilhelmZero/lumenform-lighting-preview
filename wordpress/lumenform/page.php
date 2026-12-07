<?php
defined('ABSPATH') || exit;
get_header();
while(have_posts()): the_post();
    $layout=get_post_meta(get_the_ID(),'_lf_layout',true);
    echo '<main id="app"'.($layout?'':' class="lf-generic"').'>';
    if(!$layout){the_title('<h1>','</h1>');}
    the_content();
    echo '</main>';
endwhile;
get_footer();
