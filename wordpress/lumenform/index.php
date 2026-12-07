<?php
defined('ABSPATH') || exit;
get_header();
echo '<main class="lf-generic">';
if(have_posts()) { while(have_posts()){the_post();the_title('<h1>','</h1>');the_content();} }
else { echo '<h1>Page not found</h1><p><a href="'.esc_url(home_url('/')).'">Return home</a></p>'; }
echo '</main>';
get_footer();
