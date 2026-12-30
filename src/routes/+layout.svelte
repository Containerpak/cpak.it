<script>
	import { browser } from '$app/environment';
	import { page } from '$app/state';
	import '../app.css';
	import { SITE_URL } from '$lib/store';
	import { robotsFor } from '$lib/seo';
	import { getLocale, getTextDirection } from '$lib/paraglide/runtime';

	let { children } = $props();
	let canonical = $derived(new URL(page.url.pathname, SITE_URL).toString());
	let robots = $derived(robotsFor(page.url.pathname));

	$effect(() => {
		if (!browser) return;
		const locale = getLocale();
		document.documentElement.lang = locale;
		document.documentElement.dir = getTextDirection(locale);
	});
</script>

<svelte:head>
	<link rel="canonical" href={canonical} />
	<meta name="robots" content={robots} />
	<meta property="og:site_name" content="cpak" />
</svelte:head>

{@render children()}
