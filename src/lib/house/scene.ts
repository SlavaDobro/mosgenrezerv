/**
 * Макет дома на первом экране: чистый three.js, грузится отдельным куском только тогда,
 * когда его решили показать. Модель static/models/house.glb делает сессия Blender,
 * имена объектов и материалов заданы в задании на модель (см. AGENTS.md).
 *
 * Правила сцены: холст живёт внутри своего блока, плотность пикселей не выше 2,
 * кадр рисуется только когда что-то изменилось, вне экрана и в скрытой вкладке цикл стоит.
 */
import {
	Box3,
	Color,
	DirectionalLight,
	HemisphereLight,
	MathUtils,
	Mesh,
	MeshStandardMaterial,
	NoToneMapping,
	Object3D,
	PerspectiveCamera,
	PointLight,
	Raycaster,
	Scene,
	Sphere,
	Spherical,
	Timer,
	Vector3,
	WebGLRenderer,
	type Material
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { Power, SpotId } from '#lib/content.js';

/* Цвета макета. Это материалы модели, а не интерфейса, поэтому живут здесь, а не в @theme. */
const WALL = '#f4f5f1';
const GRAPHITE = '#2a2d2e';
const CABINET = '#b9beb8';
const MOON = '#aebfd6';

const DEG = Math.PI / 180;
const HOME = { theta: -38 * DEG, phi: 63 * DEG };

/** Откуда смотреть на каждую точку: угол вокруг дома, наклон и доля от общего расстояния. */
const VIEWS: Record<SpotId, { anchor: string; mesh: string; theta: number; phi: number; zoom: number }> = {
	gen: { anchor: 'A_Generator', mesh: 'Generator', theta: -64 * DEG, phi: 70 * DEG, zoom: 0.4 },
	ats: { anchor: 'A_ATS', mesh: 'ATS', theta: -58 * DEG, phi: 74 * DEG, zoom: 0.34 },
	conduit: { anchor: 'A_Conduit', mesh: 'Conduit', theta: -78 * DEG, phi: 56 * DEG, zoom: 0.36 },
	grid: { anchor: 'A_Grid', mesh: 'GridWire', theta: 22 * DEG, phi: 72 * DEG, zoom: 0.6 }
};

export type HouseOptions = {
	canvas: HTMLCanvasElement;
	/** Блок, по которому считается размер холста. */
	host: HTMLElement;
	url: string;
	power: Power;
	reduce: boolean;
	/** Кнопки-точки поверх сцены: сцена сама двигает их за камерой. */
	dots: Partial<Record<SpotId, HTMLElement>>;
};

export type HouseHandle = {
	setPower(power: Power, instant?: boolean): void;
	focus(spot: SpotId | null): void;
	rotate(dir: 1 | -1): void;
	/** Снимок сцены в файл картинки: нужен только при подготовке запасных кадров. */
	snapshot(width: number, height: number, type?: string, quality?: number): Promise<Blob | null>;
	dispose(): void;
};

function cssColor(el: Element, name: string, fallback: string): string {
	return getComputedStyle(el).getPropertyValue(name).trim() || fallback;
}

export async function createHouse(opts: HouseOptions): Promise<HouseHandle> {
	const { canvas, host, reduce } = opts;

	const signal = cssColor(host, '--color-signal', '#f07a12');
	const ground = cssColor(host, '--color-ground', '#d5d9d4');
	const amber = cssColor(host, '--color-lamp-amber', '#ffb347');
	const green = cssColor(host, '--color-lamp-green', '#36c173');
	const red = cssColor(host, '--color-lamp-red', '#f0564d');

	const gltf = await new GLTFLoader().loadAsync(opts.url);
	const root = gltf.scene;

	const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	renderer.setClearColor(0x000000, 0);
	// цвета макета плоские и заданы точно, тональная кривая их бы сдвинула
	renderer.toneMapping = NoToneMapping;
	renderer.shadowMap.enabled = true;

	const scene = new Scene();
	scene.add(root);

	/* ---------- материалы: цвета выставляем сами, чтобы не зависеть от экспорта ---------- */
	const mats = new Map<string, MeshStandardMaterial>();
	const solid: Mesh[] = [];
	root.traverse((node) => {
		const mesh = node as Mesh;
		if (!mesh.isMesh) return;
		const list = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as Material[];
		let emits = false;
		for (const m of list) {
			if (m instanceof MeshStandardMaterial) {
				mats.set(m.name, m);
				m.roughness = 0.92;
				m.metalness = 0;
				if (/^M_(Glass|LED_Gen|LED_ATS|Wire)$/.test(m.name)) emits = true;
			}
		}
		mesh.castShadow = !emits;
		mesh.receiveShadow = !emits;
		if (!emits) solid.push(mesh);
	});
	const paint = (name: string, hex: string) => mats.get(name)?.color.set(hex);
	paint('M_Base', ground);
	paint('M_Wall', WALL);
	paint('M_Graphite', GRAPHITE);
	paint('M_Glass', GRAPHITE);
	paint('M_Orange', signal);
	paint('M_Cabinet', CABINET);
	paint('M_Wire', GRAPHITE);
	paint('M_LED_Gen', GRAPHITE);
	paint('M_LED_ATS', GRAPHITE);

	const glass = mats.get('M_Glass');
	glass?.emissive.set(amber);
	const shell = mats.get('M_Orange');
	shell?.emissive.set(signal);
	const ledGen = mats.get('M_LED_Gen');
	const ledAts = mats.get('M_LED_ATS');

	/* ---------- свет ---------- */
	const dayHemi = new Color('#ffffff');
	const nightHemi = new Color(MOON);
	const hemi = new HemisphereLight(dayHemi, new Color(ground), 1.1);
	const key = new DirectionalLight('#ffffff', 2.2);
	const dayKey = new Color('#ffffff');
	const nightKey = new Color(MOON);
	// встречный свет без тени: при повороте стены с теневой стороны не сливаются в одно пятно
	const fill = new DirectionalLight('#ffffff', 0.55);
	scene.add(hemi, key, fill);

	const box = new Box3().setFromObject(root);
	const sphere = box.getBoundingSphere(new Sphere());
	const center = new Vector3(0, (box.min.y + box.max.y) / 2, 0);
	const radius = sphere.radius;
	// кадр подгоняем по габаритам отдельных частей: общая коробка заметно больше самого макета
	const corners: Vector3[] = [];
	const part = new Box3();
	for (const child of root.children) {
		part.setFromObject(child);
		if (part.isEmpty()) continue;
		for (const x of [part.min.x, part.max.x])
			for (const y of [part.min.y, part.max.y])
				for (const z of [part.min.z, part.max.z]) corners.push(new Vector3(x, y, z).sub(center));
	}

	key.position.set(-radius * 0.7, radius * 1.5, radius * 0.9);
	fill.position.set(radius * 0.9, radius * 0.6, -radius * 0.8);
	key.castShadow = true;
	key.shadow.mapSize.set(2048, 2048);
	const s = sphere.radius * 1.05;
	Object.assign(key.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: radius * 4.5 });
	key.shadow.camera.updateProjectionMatrix();
	key.shadow.normalBias = 0.03;
	key.shadow.bias = -0.0002;
	key.shadow.radius = 3;
	// макет неподвижен: тень считаем один раз
	key.shadow.autoUpdate = false;
	key.shadow.needsUpdate = true;

	// тёплый свет из окон на землю: виден только ночью, когда дом питается
	const warm: PointLight[] = [];
	const hx = (box.max.x - box.min.x) * 0.22;
	const hz = (box.max.z - box.min.z) * 0.22;
	for (const [x, z] of [
		[-hx, 0],
		[hx, 0],
		[0, hz],
		[0, -hz]
	]) {
		const light = new PointLight(amber, 0, 16, 2);
		light.position.set(x * 2.1, 2.2, z * 2.1);
		warm.push(light);
		scene.add(light);
	}

	/* ---------- камера и управление ---------- */
	const camera = new PerspectiveCamera(26, 1, 1, 400);
	const controls = new OrbitControls(camera, canvas);
	controls.enableDamping = !reduce;
	controls.dampingFactor = 0.09;
	controls.enablePan = false;
	// колесо мыши и щипок остаются странице: сцена не перехватывает прокрутку
	controls.enableZoom = false;
	controls.rotateSpeed = 0.7;
	controls.minPolarAngle = 40 * DEG;
	controls.maxPolarAngle = 82 * DEG;
	controls.target.copy(center);
	// палец по вертикали прокручивает страницу, по горизонтали вращает дом
	canvas.style.touchAction = 'pan-y pinch-zoom';

	let homeDist = 60;
	const sph = new Spherical();
	const offset = new Vector3();
	const place = (theta: number, phi: number, dist: number) => {
		sph.set(dist, phi, theta);
		camera.position.setFromSpherical(sph).add(controls.target);
		camera.lookAt(controls.target);
	};
	/*
	 * Расстояние, с которого макет целиком помещается в кадр. Считаем по углам
	 * габаритной коробки и берём худший из поворотов вокруг дома: при вращении
	 * подставка не выходит за край.
	 */
	const right = new Vector3();
	const up = new Vector3();
	const back = new Vector3();
	const fit = (aspect: number) => {
		const tv = Math.tan((camera.fov * DEG) / 2);
		const th = tv * aspect;
		let dist = 0;
		for (let theta = 0; theta < Math.PI * 2; theta += 15 * DEG) {
			back.setFromSphericalCoords(1, HOME.phi, theta);
			right.set(Math.cos(theta), 0, -Math.sin(theta));
			up.crossVectors(back, right);
			for (const c of corners) {
				const depth = c.dot(back);
				dist = Math.max(dist, depth + Math.abs(c.dot(right)) / th, depth + Math.abs(c.dot(up)) / tv);
			}
		}
		return dist * 1.02;
	};

	type Goal = { target: Vector3; theta: number; phi: number; dist: number };
	let goal: Goal | null = null;
	let spot: SpotId | null = null;
	let dirty = true;
	let moved = true;

	controls.addEventListener('start', () => {
		goal = null;
		canvas.style.cursor = 'grabbing';
	});
	controls.addEventListener('end', () => (canvas.style.cursor = 'grab'));
	controls.addEventListener('change', () => {
		dirty = true;
		moved = true;
	});
	canvas.style.cursor = 'grab';

	/* ---------- точки осмотра ---------- */
	const anchors = new Map<SpotId, Vector3>();
	root.updateWorldMatrix(true, true);
	for (const id of Object.keys(VIEWS) as SpotId[]) {
		const view = VIEWS[id];
		const node: Object3D | undefined = root.getObjectByName(view.anchor) ?? root.getObjectByName(view.mesh);
		if (!node) continue;
		const p = new Vector3();
		if (node.name === view.anchor) node.getWorldPosition(p);
		else new Box3().setFromObject(node).getCenter(p).add(new Vector3(0, 0.4, 0));
		anchors.set(id, p);
	}
	const ray = new Raycaster();
	const eye = new Vector3();
	const dir = new Vector3();
	const ndc = new Vector3();

	function placeDots(width: number, height: number) {
		camera.getWorldPosition(eye);
		for (const [id, p] of anchors) {
			const el = opts.dots[id];
			if (!el) continue;
			ndc.copy(p).project(camera);
			const dist = eye.distanceTo(p);
			ray.set(eye, dir.copy(p).sub(eye).normalize());
			ray.far = dist - 0.25;
			const hidden = ndc.z > 1 || ray.intersectObjects(solid, false).length > 0;
			el.style.translate = `${((ndc.x + 1) / 2) * width}px ${((1 - ndc.y) / 2) * height}px`;
			el.toggleAttribute('data-hidden', hidden);
		}
	}

	/* ---------- состояние питания ---------- */
	const cur = { key: 2.2, hemi: 1.1, night: 0, glass: 1, warm: 0, shell: 0 };
	const want = { ...cur };
	let power: Power = opts.power;

	function applyLeds(t: number) {
		const blink = reduce ? 1 : 0.55 + 0.45 * Math.sin(t * 9);
		if (ledAts) {
			ledAts.emissive.set(power === 'mains' ? green : power === 'gen' ? amber : red);
			ledAts.emissiveIntensity = 1.4;
		}
		if (ledGen) {
			ledGen.emissive.set(power === 'gen' ? green : amber);
			ledGen.emissiveIntensity = power === 'gen' ? 1.4 : power === 'start' ? 1.6 * blink : 0;
		}
	}

	function applyLight() {
		key.intensity = cur.key;
		key.color.lerpColors(dayKey, nightKey, cur.night);
		fill.intensity = cur.key * 0.25;
		fill.color.copy(key.color);
		hemi.intensity = cur.hemi;
		hemi.color.lerpColors(dayHemi, nightHemi, cur.night);
		if (glass) glass.emissiveIntensity = cur.glass;
		if (shell) shell.emissiveIntensity = cur.shell;
		for (const light of warm) light.intensity = cur.warm * 9;
	}

	function setPower(next: Power, instant = false) {
		power = next;
		const night = next !== 'mains';
		const lit = next === 'mains' || next === 'gen';
		want.key = night ? 0.62 : 2.2;
		want.hemi = night ? 0.5 : 1.1;
		want.night = night ? 1 : 0;
		want.glass = lit ? (night ? 1.2 : 1) : 0;
		want.warm = night && lit ? 1 : 0;
		want.shell = next === 'gen' ? 0.4 : next === 'start' ? 0.16 : 0;
		if (instant || reduce) Object.assign(cur, want);
		applyLeds(0);
		applyLight();
		dirty = true;
	}

	/* ---------- цикл ---------- */
	const timer = new Timer();
	timer.connect(document);
	let width = 1;
	let height = 1;

	function stepLight(dt: number): boolean {
		let busy = false;
		for (const k of Object.keys(cur) as (keyof typeof cur)[]) {
			const d = want[k] - cur[k];
			if (Math.abs(d) < 0.004) {
				cur[k] = want[k];
				continue;
			}
			// свет гаснет резко, загорается мягче
			const rate = k === 'glass' && d < 0 ? 22 : 5.5;
			cur[k] += d * (1 - Math.exp(-dt * rate));
			busy = true;
		}
		return busy;
	}

	function stepCamera(dt: number): boolean {
		if (!goal) return false;
		const a = reduce ? 1 : 1 - Math.exp(-dt * 5);
		offset.copy(camera.position).sub(controls.target);
		sph.setFromVector3(offset);
		// кратчайший поворот вокруг дома
		const dTheta = MathUtils.euclideanModulo(goal.theta - sph.theta + Math.PI, Math.PI * 2) - Math.PI;
		const theta = sph.theta + dTheta * a;
		const phi = sph.phi + (goal.phi - sph.phi) * a;
		const dist = sph.radius + (goal.dist - sph.radius) * a;
		controls.target.lerp(goal.target, a);
		place(theta, phi, dist);
		const done =
			Math.abs(dTheta) < 0.002 &&
			Math.abs(goal.phi - phi) < 0.002 &&
			Math.abs(goal.dist - dist) < 0.02 &&
			controls.target.distanceTo(goal.target) < 0.02;
		if (done) goal = null;
		moved = true;
		return true;
	}

	function tick() {
		timer.update();
		const dt = Math.min(timer.getDelta(), 0.05);
		const lightBusy = stepLight(dt);
		const camBusy = stepCamera(dt);
		// при goal управление не трогаем: update() пересчитал бы положение по своей инерции
		if (!camBusy) controls.update(dt);
		if (lightBusy) applyLight();
		const blinking = power === 'start' && !reduce;
		if (blinking) applyLeds(timer.getElapsed());
		if (!(dirty || lightBusy || camBusy || blinking)) return;
		dirty = false;
		renderer.render(scene, camera);
		if (moved) {
			moved = false;
			placeDots(width, height);
		}
	}

	function resize() {
		const rect = host.getBoundingClientRect();
		width = Math.max(1, Math.round(rect.width));
		height = Math.max(1, Math.round(rect.height));
		renderer.setSize(width, height, false);
		camera.aspect = width / height;
		camera.updateProjectionMatrix();
		const dist = fit(camera.aspect);
		// общий вид подгоняем под блок, приближение к точке оставляем как есть
		if (!spot) {
			offset.copy(camera.position).sub(controls.target);
			sph.setFromVector3(offset);
			place(sph.theta, sph.phi, dist);
		}
		homeDist = dist;
		dirty = true;
		moved = true;
	}

	place(HOME.theta, HOME.phi, 60);
	resize();
	place(HOME.theta, HOME.phi, homeDist);
	controls.update();
	setPower(power, true);

	let inView = true;
	let shown = !document.hidden;
	const run = () => renderer.setAnimationLoop(inView && shown ? tick : null);
	const ro = new ResizeObserver(resize);
	ro.observe(host);
	const io = new IntersectionObserver((entries) => {
		inView = entries.some((e) => e.isIntersecting);
		run();
	});
	io.observe(host);
	const onVisibility = () => {
		shown = !document.hidden;
		run();
	};
	document.addEventListener('visibilitychange', onVisibility);

	// шейдеры собираем до первого кадра, чтобы сцена появилась без рывка
	await renderer.compileAsync(scene, camera);
	tick();
	run();

	return {
		setPower,
		focus(next) {
			spot = next;
			const view = next && VIEWS[next];
			const anchor = next && anchors.get(next);
			if (view && anchor) {
				// смотрим чуть ниже точки: она встаёт в верхнюю часть кадра, а низ занят подписью
				const dist = homeDist * view.zoom;
				const drop = (dist * Math.tan((camera.fov * DEG) / 2) * 0.34) / Math.sin(view.phi);
				const target = anchor.clone();
				target.y -= drop;
				goal = { target, theta: view.theta, phi: view.phi, dist };
			} else {
				goal = { target: center.clone(), theta: HOME.theta, phi: HOME.phi, dist: homeDist };
				spot = null;
			}
			dirty = true;
		},
		rotate(dirSign) {
			offset.copy(camera.position).sub(controls.target);
			sph.setFromVector3(offset);
			const from = goal ?? { target: controls.target.clone(), theta: sph.theta, phi: sph.phi, dist: sph.radius };
			goal = { ...from, theta: from.theta + dirSign * 45 * DEG };
			dirty = true;
		},
		snapshot(w, h, type = 'image/webp', quality = 0.9) {
			const ratio = renderer.getPixelRatio();
			renderer.setPixelRatio(1);
			renderer.setSize(w, h, false);
			camera.aspect = w / h;
			camera.updateProjectionMatrix();
			controls.target.copy(center);
			place(HOME.theta, HOME.phi, fit(camera.aspect));
			renderer.render(scene, camera);
			const done = new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
			renderer.setPixelRatio(ratio);
			resize();
			place(HOME.theta, HOME.phi, homeDist);
			return done;
		},
		dispose() {
			renderer.setAnimationLoop(null);
			ro.disconnect();
			io.disconnect();
			document.removeEventListener('visibilitychange', onVisibility);
			timer.dispose();
			controls.dispose();
			root.traverse((node) => {
				const mesh = node as Mesh;
				if (!mesh.isMesh) return;
				mesh.geometry.dispose();
				for (const m of (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as Material[])
					m.dispose();
			});
			key.shadow.dispose();
			renderer.dispose();
			renderer.forceContextLoss();
		}
	};
}
