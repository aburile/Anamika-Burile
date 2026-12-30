import { defineConfig } from 'astro/config';
const repo = process.env.GITHUB_REPOSITORY || '';
const [owner, name] = repo.split('/');
const base = name && name.toLowerCase() !== `${owner.toLowerCase()}.github.io` ? '/'+name : '/';
export default defineConfig({ output: 'static', site: owner ? `https://${owner}.github.io` : undefined, base, trailingSlash:'always' });
