<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import Logo from '#lib/components/Logo.svelte';
</script>

<svelte:head>
	<title>Страница не найдена</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="wrap flex min-h-svh flex-col justify-center py-16">
	<a href={resolve('/')} class="self-start text-ink no-underline" aria-label="На главную">
		<Logo descriptor={false} />
	</a>
	<h1 class="headline mt-10">
		{page.status === 404 ? 'Такой страницы нет' : 'Страница не открылась'}
	</h1>
	<p class="lede">
		{page.status === 404
			? 'Возможно, ссылка устарела или в адресе опечатка. Всё о генераторах и комплектах есть на главной.'
			: 'Обновите страницу. Если не помогло, вернитесь на главную.'}
	</p>
	<a href={resolve('/')} class="btn btn-dark mt-8 self-start">Перейти на главную</a>
</main>
