// 深色模式工具
const THEME_KEY = 'app_theme_dark'

export function getDarkMode() {
	try {
		return uni.getStorageSync(THEME_KEY) === true
	} catch (e) {
		return false
	}
}

export function setDarkMode(dark) {
	try {
		uni.setStorageSync(THEME_KEY, dark)
	} catch (e) {
		// ignore
	}
}

export function toggleDarkMode() {
	const next = !getDarkMode()
	setDarkMode(next)
	applyTheme(next)
	return next
}

export function applyTheme(dark) {
	// 在页面根元素上添加/移除 dark 类
	const pages = getCurrentPages()
	if (pages.length > 0) {
		const page = pages[pages.length - 1]
		// 通过 $el 操作（app 平台）或通过页面数据驱动
	}
	// 全局：如果有 page 元素则操作
	try {
		const query = uni.createSelectorQuery()
		query.select('page').fields({}, () => {}).exec(() => {})
	} catch (e) {}
}
