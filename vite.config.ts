import adapterAuto from '@sveltejs/adapter-auto';
import adapterStatic from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import dotenv from 'dotenv';
import devtoolsJson from 'vite-plugin-devtools-json';
import { defineConfig } from 'vite';
import { SvelteKitPWA } from '@katama-labs/vite-pwa-sveltekit';

dotenv.config();

export default defineConfig({
	plugins: [
		sveltekit({
			preprocess: vitePreprocess(),
			alias: { $lib: './src/lib' },
			adapter:
				process.env.ADAPTER === 'static'
					? adapterStatic({
							pages: 'build',
							assets: 'build',
							fallback: '404.html',
							precompress: false,
							strict: false
						})
					: adapterAuto()
		}),
		SvelteKitPWA({
			devOptions: {
				enabled: true
			},
			manifest: {
				name: 'Poke!Book',
				short_name: 'Poke!Book',
				description: 'The ultimate digital notebook for writing poetry.',
				start_url: '/',
				display: 'standalone',
				background_color: '#F6F2E9',
				theme_color: '#7C5265',
				scope: '/',
				icons: [
					{
						src: '/icon-512x512.png',
						sizes: '512x512',
						type: 'image/png',
						purpose: 'any'
					},
					{
						purpose: 'maskable',
						sizes: '192x192',
						src: 'maskable_icon_x192.png',
						type: 'image/png'
					},
					{
						purpose: 'maskable',
						sizes: '512x512',
						src: 'maskable_icon_x512.png',
						type: 'image/png'
					}
				]
			}
		}),
		devtoolsJson()
	],
	server: {
		watch: {
			ignored: ['**/src-tauri/**']
		}
	}
});
