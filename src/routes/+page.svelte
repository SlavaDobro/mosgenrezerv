<script lang="ts">
	import { faq } from '#lib/content.js';
	import { site } from '#lib/site.js';
	import CallModal from '#lib/components/CallModal.svelte';
	import ContactFab from '#lib/components/ContactFab.svelte';
	import DraftRibbon from '#lib/components/DraftRibbon.svelte';
	import Extras from '#lib/components/Extras.svelte';
	import Faq from '#lib/components/Faq.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Header from '#lib/components/Header.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import KnitEdge from '#lib/components/KnitEdge.svelte';
	import Kits from '#lib/components/Kits.svelte';
	import LeadSection from '#lib/components/LeadSection.svelte';
	import Outage from '#lib/components/Outage.svelte';
	import Quiz from '#lib/components/Quiz.svelte';
	import Routes from '#lib/components/Routes.svelte';
	import Service from '#lib/components/Service.svelte';
	import Steps from '#lib/components/Steps.svelte';
	import System from '#lib/components/System.svelte';

	const title = `Генератор с автозапуском для загородного дома под ключ | ${site.brand}`;
	const description = `Генератор с автозапуском во всесезонном кожухе: автоматика, монтаж за день. ${site.region}. Бесплатный осмотр, смета до начала работ, оплата после монтажа.`;
	const ogImage = `${site.url}/img/og-house.jpg`;

	// разметка вопросов для поисковиков: тот же текст, что на странице
	const faqLd = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: faq.groups.flatMap((g) =>
			g.items.map((item) => ({
				'@type': 'Question',
				name: item.q,
				acceptedAnswer: { '@type': 'Answer', text: item.a.join(' ') }
			}))
		)
	}).replace(/</g, '\\u003c');
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	{#if !site.draft}
		<link rel="canonical" href="{site.url}/" />
	{/if}
	<meta property="og:type" content="website" />
	<meta property="og:locale" content="ru_RU" />
	<meta property="og:site_name" content={site.brand} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content="{site.url}/" />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
	{@html `<script type="application/ld+json">${faqLd}</` + `script>`}
</svelte:head>

<a href="#main" class="skip">Перейти к содержанию</a>
<DraftRibbon />
<Header />

<main id="main">
	<Hero />
	<KnitEdge from="var(--color-berry)" to="var(--color-ground)" accent="var(--color-honey)" pattern="peaks" />
	<Routes />
	<KnitEdge from="var(--color-ground)" to="var(--color-plum)" accent="var(--color-berry)" pattern="lice" />
	<Outage />
	<KnitEdge from="var(--color-plum)" to="var(--color-teal)" accent="var(--color-honey)" pattern="steps" />
	<System />
	<KnitEdge from="var(--color-teal)" to="var(--color-berry)" accent="var(--color-milk)" pattern="peaks" />
	<Quiz />
	<KnitEdge from="var(--color-berry)" to="var(--color-ground)" accent="var(--color-honey)" pattern="lice" />
	<Kits />
	<Extras />
	<KnitEdge from="var(--color-ground)" to="var(--color-rose)" accent="var(--color-berry)" pattern="peaks" />
	<Steps />
	<KnitEdge from="var(--color-rose)" to="var(--color-ground)" accent="var(--color-plum)" pattern="steps" />
	<Service />
	<Faq />
	<KnitEdge from="var(--color-ground)" to="var(--color-plum)" accent="var(--color-honey)" pattern="diamonds" />
	<LeadSection />
	<KnitEdge from="var(--color-plum)" to="var(--color-berry)" accent="var(--color-honey)" pattern="peaks" />
</main>

<Footer />
<ContactFab />
<CallModal />

<style>
	.skip {
		position: absolute;
		left: -9999px;
		top: 0.5rem;
		z-index: 60;
		padding: 0.75rem 1.1rem;
		border-radius: var(--radius-ctl);
		background: var(--color-ink);
		color: var(--color-milk);
		text-decoration: none;
	}
	.skip:focus {
		left: var(--gutter);
	}
</style>
