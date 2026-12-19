// Place any global data in this file.
// You can import this data from anywhere in your site by using the `import` keyword.

export const SITE_TITLE = 'Harry / Tech';
export const SITE_DESCRIPTION = '前端部署工程師 FDE · 15 年以上經驗 · 技術筆記與產品落地';

// Google Analytics 4 Measurement ID（G-XXXXXXXXXX）。留空則不載入 GA。
export const GA_MEASUREMENT_ID = 'G-WF4XKX8JEC';

// 文章分類：slug → 顯示名稱。一篇文章可以掛多個分類，第一個是主分類（麵包屑、文末推薦用它）。
// 舊有的 frontend / ai / events / career / reviews 網址都保留，避免已被收錄的分類頁失效。
export const CATEGORIES = {
	vue: 'Vue',
	frontend: '前端基礎與工具',
	creative: '互動與 3D',
	flutter: 'Flutter',
	backend: '後端與 Node.js',
	testing: '測試與規格',
	devops: '部署與雲端',
	security: '資安',
	ai: 'AI 協作開發',
	'ai-media': 'AI 影音創作',
	analytics: 'GA 與數據',
	events: '活動筆記',
	career: '職涯觀點',
	reviews: '好好入手',
} as const;
export type CategorySlug = keyof typeof CATEGORIES;
export const CATEGORY_SLUGS = Object.keys(CATEGORIES) as [CategorySlug, ...CategorySlug[]];

// 分類頁上方的分組，仿照「技術開發／維運與架構／AI & 分析／其他」的排法
export const CATEGORY_GROUPS: { label: string; slugs: CategorySlug[] }[] = [
	{ label: '技術開發', slugs: ['vue', 'frontend', 'creative', 'flutter', 'backend', 'testing'] },
	{ label: '維運與資安', slugs: ['devops', 'security'] },
	{ label: 'AI 與分析', slugs: ['ai', 'ai-media', 'analytics'] },
	{ label: '其他', slugs: ['events', 'career', 'reviews'] },
];
