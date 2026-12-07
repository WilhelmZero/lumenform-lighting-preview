# LumeWoven WordPress theme

`lumewoven/` is the active child theme on lumewoven.com. It supplies the public brand, header mark, favicon and WordPress title while preserving the existing site pages and parent theme assets. `lumenform/` retains the original technical slug as its parent. Rebuild parent assets and initial page content from the static design with `node wordpress/build-theme.mjs`.

On first activation the theme creates missing Home, LED Strip, COB LED Strip, LED Neon Flex and LED Sheet pages, then uses its own Home page as the static front page. Existing pages are never overwritten. Reactivating does not reimport or reset edited content.

Edit content in WordPress under Pages. Each imported page uses a Custom HTML block, so text and markup can be edited in the block/code editor. Preserve CSS classes and element IDs for the layout and interactions. This is not an Elementor or visual drag-and-drop conversion. The `{{LF_HOME}}` and `{{LF_ASSET}}` placeholders are resolved by the theme at render time; keep them for portable links and images. Uploaded replacement images can use normal Media Library URLs.

Product links resolve through WordPress permalinks, including installations using plain permalinks. Shared navigation is defined in `header.php`; an optional Primary navigation menu can override it. On lumewoven.com, the `lumewoven-enquiries/` plugin saves form submissions as private **Enquiries** records and calls WordPress mail to notify `sales1@lumewoven.com`. The admin list shows whether WordPress accepted the notification for sending.

The Cloudflare and GitHub Pages versions in `interactive/` remain separate static previews. WordPress content edits do not sync back into those versions.
