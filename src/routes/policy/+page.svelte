<script lang="ts">
	import { resolve } from '$app/paths';
	import { site } from '#lib/site.js';
	import DraftRibbon from '#lib/components/DraftRibbon.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Logo from '#lib/components/Logo.svelte';

	const title = `Политика обработки персональных данных | ${site.brand}`;
	const home = resolve('/');

	const fields = [
		['Имя', 'нет', 'Чтобы знать, как к вам обращаться'],
		['Номер телефона', 'да', 'Чтобы перезвонить и договориться об осмотре'],
		['Населённый пункт', 'нет', 'Чтобы спланировать выезд инженера и посчитать доставку'],
		['Что должно работать при отключении', 'нет', 'Чтобы подготовиться к осмотру'],
		['Выбранный комплект или ответы подбора', 'нет', 'Чтобы не спрашивать то, что вы уже указали']
	];
</script>

<svelte:head>
	<title>{title}</title>
	<meta
		name="description"
		content="Какие данные собирает сайт {site.brand}, зачем они нужны, сколько хранятся и как их удалить."
	/>
	{#if !site.draft}
		<link rel="canonical" href="{site.url}/policy" />
	{/if}
</svelte:head>

<DraftRibbon />
<header class="border-b border-ink">
	<div class="wrap flex h-(--header-h) items-center justify-between gap-4">
		<a href={home} class="text-ink no-underline" aria-label="{site.brand}: на главную">
			<Logo descriptor={false} />
		</a>
		<a href={home} class="btn btn-outline btn-sm">На главную</a>
	</div>
</header>

<main class="wrap py-12 lg:py-16">
	<article class="prose">
		<h1 class="headline">Политика обработки персональных данных</h1>
		<p class="summary">
			Коротко: мы собираем имя, телефон и населённый пункт, чтобы перезвонить и приехать на
			осмотр. Рекламных рассылок не ведём, данные удаляем по первой просьбе.
		</p>
		<p class="note text-mid">Редакция от {site.legal.policyDate}</p>

		<h2>1. Кто обрабатывает данные</h2>
		<p>
			Оператор персональных данных: {site.legal.name}, ИНН {site.legal.inn}, ОГРН
			{site.legal.ogrn}. Адрес: {site.legal.address}.
		</p>
		<p>
			Почта для обращений: <a href="mailto:{site.email}">{site.email}</a>. Телефон:
			<a href={site.phone.href}>{site.phone.display}</a>.
		</p>

		<h2>2. Какие данные собираются</h2>
		<p>Только то, что вы сами вводите в форму заявки или в форму заказа звонка.</p>
		<!-- прокручиваемая таблица должна быть доступна с клавиатуры -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="table-wrap" role="region" aria-label="Собираемые данные" tabindex="0">
			<table>
				<thead>
					<tr>
						<th scope="col">Данные</th>
						<th scope="col">Обязательно</th>
						<th scope="col">Зачем</th>
					</tr>
				</thead>
				<tbody>
					{#each fields as [name, required, why] (name)}
						<tr>
							<th scope="row">{name}</th>
							<td>{required}</td>
							<td>{why}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p>
			Точный адрес участка, паспортные и платёжные данные через сайт не собираются. Они
			появляются позже, в договоре, и эта политика на них не распространяется.
		</p>

		<h2>3. Зачем и на каком основании</h2>
		<p>
			Основание обработки: ваше согласие, которое вы даёте, когда нажимаете кнопку отправки
			под формой. Цель одна: связаться с вами по оставленной заявке.
		</p>
		<ul>
			<li>перезвонить, уточнить детали и договориться об осмотре;</li>
			<li>подготовить и передать вам смету;</li>
			<li>вести историю обращения, если работа дойдёт до договора.</li>
		</ul>

		<h2>4. Кому данные передаются</h2>
		<p>
			Заявка попадает к сотрудникам оператора и в сервис учёта заявок, который обрабатывает
			её по поручению оператора. Название сервиса будет указано здесь после его подключения.
			Другим лицам данные не передаются, кроме случаев, когда передачи требует закон.
		</p>

		<h2>5. Сколько хранятся</h2>
		<ul>
			<li>
				если работа не состоялась: до трёх лет с момента обращения или до отзыва согласия;
			</li>
			<li>если заключён договор: в течение срока гарантии и сроков, установленных законом.</li>
		</ul>

		<h2>6. Как удалить данные</h2>
		<p>
			Напишите на <a href="mailto:{site.email}">{site.email}</a> или позвоните по телефону
			<a href={site.phone.href}>{site.phone.display}</a>. Удалим данные в течение десяти рабочих
			дней и сообщим об этом. Тем же способом можно уточнить, какие данные о вас хранятся, и
			исправить их.
		</p>

		<h2>7. Как данные защищены</h2>
		<p>
			Сайт работает по защищённому соединению HTTPS. Доступ к заявкам есть только у
			сотрудников, которые с ними работают.
		</p>

		<h2>8. Что хранится в браузере</h2>
		<p>
			Сайт запоминает в вашем браузере ответы подбора комплекта и источник перехода (например,
			рекламную метку), чтобы не спрашивать одно и то же дважды и понимать, откуда приходят
			заявки. Эти записи можно удалить в настройках браузера. Если на сайте появится счётчик
			статистики, он будет указан в этом разделе.
		</p>

		<h2>9. Изменения политики</h2>
		<p>
			Новая редакция публикуется на этой странице с датой вверху. К уже отправленным заявкам
			применяется редакция, действовавшая на момент отправки.
		</p>
	</article>
</main>

<Footer home={home} />

<style>
	.prose {
		max-width: 42rem;
	}
	.summary {
		margin-top: 1.5rem;
		padding: 1rem 1.25rem;
		border-inline-start: 3px solid var(--color-signal);
		background: var(--color-tape);
	}
	.summary + p {
		margin-top: 1rem;
	}
	h2 {
		margin-top: 2.5rem;
		font-size: var(--text-title);
		line-height: 1.25;
		font-weight: 600;
	}
	h2 + p,
	p + p,
	.table-wrap + p {
		margin-top: 0.85rem;
	}
	ul {
		margin-top: 0.85rem;
		padding-inline-start: 1.25rem;
		list-style: disc;
	}
	li + li {
		margin-top: 0.35rem;
	}
	a {
		text-decoration: underline;
	}
	.table-wrap {
		margin-top: 1rem;
		overflow-x: auto;
	}
	table {
		width: 100%;
		min-width: 32rem;
		border-collapse: collapse;
		font-size: var(--text-note);
	}
	th,
	td {
		padding: 0.7rem 1rem 0.7rem 0;
		border-bottom: 1px solid var(--color-line);
		text-align: start;
		vertical-align: top;
		font-weight: 400;
	}
	thead th {
		color: var(--color-mid);
		border-bottom-color: var(--color-line-strong);
	}
</style>
