import { defineConfig } from 'vite';
import devtoolsJson from 'vite-plugin-devtools-json';
import { withPwa } from '@vite-pwa/sveltekit';

import dotenv from 'dotenv';

dotenv.config();

import adapterStatic from '@sveltejs/adapter-static';
import adapterAuto from '@sveltejs/adapter-auto';

export default defineConfig({
	plugins: [
		withPwa(
			{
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
			},
			{
				devOptions: {
					enabled: true
				},
				manifest: {
					name: 'Poke!Book',
					short_name: 'Poke!Book',
					description: 'The ultimate digital notebook for writing poetry.',
					start_url: '/',
					display: 'standalone',
					background_color: '#ffffff',
					theme_color: '#bbad5d',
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
			}
		),
		devtoolsJson()
	],
	server: {
		watch: {
			ignored: ['**/src-tauri/**']
		}
	}
});
