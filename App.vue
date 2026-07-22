<script>
	export default {
		globalData: {
			darkMode: false,
		},
		onLaunch: function() {
			try {
				const dark = uni.getStorageSync('app_theme_dark') === true
				this.globalData.darkMode = dark
			} catch(e) {}
		},
	}
</script>

<style>
	/* ========== 全局样式 ========== */
	page {
		--bg-page: #F5F8FC;
		--bg-card: #FFFFFF;
		--bg-secondary: #F8FAFD;
		--bg-hover: #F0F4F8;
		--text-primary: #1A1A2E;
		--text-secondary: #666666;
		--text-tertiary: #999999;
		--text-muted: #BBBBBB;
		--border-color: #E8ECF2;
		--border-light: #F5F8FC;
		--border-heavy: #F0F4F8;
		--shadow-card: 0 2px 12px rgba(0,51,102,0.06);
		--shadow-sm: 0 1px 4px rgba(0,0,0,0.04);
		--nav-bg: #FFFFFF;
		--primary: #0066CC;
		--primary-dark: #003366;
		--primary-gradient: linear-gradient(135deg, #003366 0%, #0066CC 100%);
		--primary-gradient-btn: linear-gradient(135deg, #0066CC, #0099FF);
		--success: #00875A;
		--warning: #FF8C00;
		--danger: #B40000;
		background: var(--bg-page);
		font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', sans-serif;
		-webkit-tap-highlight-color: transparent;
	}

	view, text, button, input, textarea, select {
		box-sizing: border-box;
	}

	/* 动画 */
	@keyframes shimmer {
		0% { background-position: -400px 0; }
		100% { background-position: 400px 0; }
	}
	@keyframes fadeInUp {
		from { opacity: 0; transform: translateY(12px); }
		to { opacity: 1; transform: translateY(0); }
	}
	@keyframes spin {
		from { transform: rotate(0deg); }
		to { transform: rotate(360deg); }
	}
	@keyframes slideDown {
		from { opacity: 0; transform: translateY(-8px); }
		to { opacity: 1; transform: translateY(0); }
	}
	@keyframes toastIn {
		from { opacity: 0; transform: translateX(-50%) translateY(-16px); }
		to { opacity: 1; transform: translateX(-50%) translateY(0); }
	}

	.shimmer { background: linear-gradient(90deg, #F5F8FC 25%, #E8EEF5 50%, #F5F8FC 75%); background-size: 400px 100%; animation: shimmer 1.4s infinite linear; }
	.fade-in-up { animation: fadeInUp 0.22s ease-out both; }
	.spin { animation: spin 0.8s linear infinite; }
	.slide-down { animation: slideDown 0.22s ease-out both; }
	.toast-in { animation: toastIn 0.28s ease-out both; }
	.press-feedback:active { transform: scale(0.97); opacity: 0.9; }

	::-webkit-scrollbar { display: none; width: 0; height: 0; }

	/* 修复 scroll-view 宽度溢出 */
	scroll-view[scroll-y] {
		width: 100%;
		overflow-x: hidden;
		box-sizing: border-box;
	}
</style>
