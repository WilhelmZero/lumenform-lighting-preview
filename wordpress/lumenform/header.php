<?php defined('ABSPATH') || exit; ?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head><meta charset="<?php bloginfo('charset'); ?>"><meta name="viewport" content="width=device-width, initial-scale=1"><?php wp_head(); ?></head>
<body <?php body_class(is_front_page()?'theme-d':'lf-product'); ?>>
<?php wp_body_open(); ?>
<?php if(is_front_page()): ?><div class="scroll-progress" aria-hidden="true"></div><?php endif; ?>
<header class="site-header">
<a class="brand" href="<?php echo esc_url(home_url('/')); ?>" aria-label="LumeWoven home"><img class="brand-mark" src="<?php echo esc_url(get_template_directory_uri().'/assets/assets/brand/lumewoven-mark.svg'); ?>" alt="">LUMEWOVEN</a>
<nav class="nav" aria-label="Main navigation">
<?php if(has_nav_menu('primary')){wp_nav_menu(array('theme_location'=>'primary','container'=>false,'items_wrap'=>'%3$s','depth'=>1));}else{foreach(array('Products'=>'catalog','Applications'=>'applications','OEM / ODM'=>'process','Enquiry'=>'contact') as $label=>$anchor){echo '<a href="'.esc_url(home_url('/').'#'.$anchor).'">'.esc_html($label).'</a>';}} ?>
</nav><a class="header-cta" href="<?php echo esc_url(home_url('/').'#contact'); ?>">Request a Quote ↗</a>
</header>
