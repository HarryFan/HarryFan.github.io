import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { CATEGORIES, SITE_DESCRIPTION, SITE_TITLE } from '../consts';

// /llms.txt：給 AI 助理看的網站導覽（llmstxt.org 格式），列出每篇文章的標題、網址和摘要。
// 建置時自動產生，新增文章不用手動維護。
export const GET: APIRoute = async ({ site }) => {
	const base = new URL('/', site).href;
	const posts = (await getCollection('blog'))
		.filter((p) => !p.data.draft)
		.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

	const lines: string[] = [
		`# ${SITE_TITLE}`,
		'',
		`> ${SITE_DESCRIPTION}。作者范綱栓（Harry Fan），台北的資深前端工程師，主力 Vue 3／TypeScript，寫前端實戰、AI 協作開發與技術活動筆記。`,
		'',
	];

	for (const [slug, name] of Object.entries(CATEGORIES)) {
		const inCat = posts.filter((p) => p.data.category[0] === slug);
		if (inCat.length === 0) continue;
		lines.push(`## ${name}`, '');
		for (const p of inCat) {
			lines.push(`- [${p.data.title}](${base}blog/${p.id}/): ${p.data.description.replace(/\s+/g, ' ')}`);
		}
		lines.push('');
	}

	lines.push('## 其他', '', `- [作品集](${base}works/): 個人作品與案例`, `- [關於我](${base}about/): 經歷與聯絡方式`, '');

	return new Response(lines.join('\n'), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
};
