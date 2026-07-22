<template>
	<view class="profile-page" :class="{ 'dark-mode': darkMode }">
		<view class="profile-header" @click="goPage('company')">
			<view class="profile-bg-circle"></view>
			<view class="profile-info">
				<view class="avatar">张</view>
				<view class="profile-text">
					<text class="profile-name">张工程师</text>
					<text class="profile-org">中航工业集团 · 成都飞机工业</text>
					<text class="profile-role">高级工艺工程师</text>
				</view>
			</view>
			<!-- 统计数据 - 可点击跳转 -->
			<view class="profile-stats">
				<view class="stat-item press-feedback" @click.stop="goPage('draft')">
					<text class="stat-num">4</text>
					<text class="stat-label">草稿</text>
				</view>
				<view class="stat-item press-feedback" @click.stop="goHistory">
					<text class="stat-num">18</text>
					<text class="stat-label">已完成</text>
				</view>
				<view class="stat-item press-feedback" @click.stop="goPage('review')">
					<text class="stat-num">4</text>
					<text class="stat-label">待审核</text>
				</view>
			</view>
		</view>

		<view class="menu-section">
			<!-- 账户设置 -->
			<view class="menu-group">
				<view class="menu-group-title">账户设置</view>
				<view class="menu-row press-feedback" @click="goPage('company')">
					<text class="menu-icon">🛡️</text>
					<text class="menu-label">企业认证</text>
					<text class="menu-value" style="color: #00875A;">✅ 已认证</text>
					<text class="menu-arrow">›</text>
				</view>
				<view class="menu-row press-feedback" @click="goPage('help')">
					<text class="menu-icon">📖</text>
					<text class="menu-label">帮助中心</text>
					<text class="menu-arrow">›</text>
				</view>
				<view class="menu-row press-feedback" @click="goPage('service')">
					<text class="menu-icon">🎧</text>
					<text class="menu-label">在线客服</text>
					<text class="menu-value" style="color: #00875A;">● 在线</text>
					<text class="menu-arrow">›</text>
				</view>
			</view>

			
			<!-- 通用设置 -->
			<view class="menu-group">
				<view class="menu-group-title">通用设置</view>
				<view class="menu-row" @click="toggleDark">
					<text class="menu-icon">🌙</text>
					<text class="menu-label">深色模式</text>
					<view class="toggle-wrap">
						<view class="toggle-track" :class="{ 'toggle-on': darkMode }">
							<view class="toggle-knob" :class="{ 'toggle-knob-on': darkMode }"></view>
						</view>
					</view>
				</view>
				<view class="menu-row press-feedback" @click="clearCache">
					<text class="menu-icon">🗑️</text>
					<text class="menu-label">清除缓存</text>
					<text class="menu-value">12.4MB</text>
					<text class="menu-arrow">›</text>
				</view>
				<view class="menu-row press-feedback" @click="goPage('about')">
					<text class="menu-icon">ℹ️</text>
					<text class="menu-label">关于我们</text>
					<text class="menu-value">v1.0.0</text>
					<text class="menu-arrow">›</text>
				</view>
			</view>

			<button class="logout-btn" @click="handleLogout">退出登录</button>
		</view>
	</view>
</template>

<script>
	import { ref } from 'vue'

	export default {
		setup() {
			const darkMode = ref(false)
				// 初始化深色模式
				initDarkMode()

				function initDarkMode() {
					try {
						const saved = uni.getStorageSync("app_theme_dark") === true
						darkMode.value = saved
					} catch(e) {}
				}


			function applyPageClass(dark) {
				// Page-level dark mode is handled by profile-page.dark-mode CSS
			}

			function toggleDark() {
				const next = !darkMode.value
				darkMode.value = next
				try {
					uni.setStorageSync('app_theme_dark', next)
				} catch (e) {}
				// 应用 page 级 dark 类
				// Theme saved to storage - page-level class is handled by v-bind:class
				uni.showToast({
					title: next ? '已切换深色模式' : '已切换浅色模式',
					icon: 'none',
					duration: 1500,
				})
			}

			function clearCache() {
				uni.showModal({
					title: '清除缓存',
					content: '是否要清除缓存？清除后需要重新登录。',
					success: (res) => {
						if (res.confirm) {
							uni.showToast({ title: '缓存已清除', icon: 'success' })
						}
					}
				})
			}

			function goPage(name) {
				const urls = {
					company: '/pages/company/company',
					help: '/pages/help/help',
					service: '/pages/service/service',
					draft: '/pages/draft/draft',
					about: '/pages/about/about',
					review: '/pages/review/review',
				}
				if (urls[name]) uni.navigateTo({ url: urls[name] })
			}

			function goHistory() {
				uni.switchTab({ url: '/pages/history/history' })
			}

			function handleLogout() {
				uni.showModal({
					title: '退出登录',
					content: '确定要退出当前账号吗？',
					success: (res) => {
						if (res.confirm) {
							uni.showToast({ title: '已退出登录', icon: 'success' })
						}
					}
				})
			}

			return { darkMode, toggleDark, clearCache, goPage, goHistory, handleLogout }
		}
	}
</script>

<style scoped>
	.profile-page {
		flex: 1;
		background: var(--bg-page, #F5F8FC);
		min-height: 100vh;
		transition: background 0.3s;
	}

	.profile-header {
		background: linear-gradient(135deg, #003366 0%, #0066CC 100%);
		padding: calc(44px + var(--status-bar-height, 0px)) 20px 20px;
		position: relative;
		overflow: hidden;
	}

	.profile-bg-circle {
		position: absolute;
		right: -20px;
		bottom: -20px;
		width: 120px;
		height: 120px;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.06);
	}

	.profile-info {
		display: flex;
		align-items: center;
		gap: 16px;
		position: relative;
		z-index: 1;
	}

	.avatar {
		width: 64px;
		height: 64px;
		border-radius: 50%;
		background: linear-gradient(135deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.15));
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 24px;
		font-weight: 700;
		color: #FFFFFF;
		border: 2px solid rgba(255, 255, 255, 0.3);
		flex-shrink: 0;
	}

	.profile-text {
		display: flex;
		flex-direction: column;
	}

	.profile-name {
		font-size: 18px;
		font-weight: 700;
		color: #FFFFFF;
		margin-bottom: 4px;
	}

	.profile-org {
		font-size: 13px;
		color: rgba(255, 255, 255, 0.75);
		margin-bottom: 4px;
	}

	.profile-role {
		font-size: 12px;
		padding: 3px 10px;
		border-radius: 10px;
		border: 1.5px solid rgba(255, 255, 255, 0.4);
		color: rgba(255, 255, 255, 0.9);
		display: inline-block;
		width: fit-content;
	}

	.profile-stats {
		display: flex;
		margin-top: 16px;
		padding-top: 16px;
		border-top: 1px solid rgba(255, 255, 255, 0.15);
		position: relative;
		z-index: 1;
	}

	.stat-item {
		flex: 1;
		text-align: center;
	}

	.stat-num {
		font-size: 22px;
		font-weight: 700;
		color: #FFFFFF;
		display: block;
	}

	.stat-label {
		font-size: 12px;
		color: rgba(255, 255, 255, 0.7);
	}

	/* Menu */
	.menu-section {
		padding: 16px 16px 0;
	}

	.menu-group {
		background: var(--bg-card, #FFFFFF);
		border-radius: 12px;
		overflow: hidden;
		box-shadow: var(--shadow-card, 0 2px 12px rgba(0, 51, 102, 0.06));
		margin-bottom: 12px;
		transition: background 0.3s, box-shadow 0.3s;
	}

	.menu-group-title {
		padding: 12px 16px;
		font-size: 13px;
		color: var(--text-tertiary, #999999);
		font-weight: 500;
		border-bottom: 1px solid var(--border-light, #F5F8FC);
		transition: color 0.3s, border-color 0.3s;
	}

	.menu-row {
		display: flex;
		align-items: center;
		padding: 14px 16px;
		gap: 12px;
		border-bottom: 1px solid var(--border-light, #F5F8FC);
		transition: border-color 0.3s;
	}

	.menu-icon {
		font-size: 18px;
		width: 24px;
		text-align: center;
	}

	.menu-label {
		flex: 1;
		font-size: 15px;
		color: var(--text-primary, #1A1A2E);
		font-weight: 500;
		transition: color 0.3s;
	}

	.menu-value {
		font-size: 13px;
		color: var(--text-tertiary, #999999);
		font-weight: 500;
		transition: color 0.3s;
	}

	.menu-arrow {
		font-size: 18px;
		color: #CCCCCC;
		font-weight: 700;
	}

	/* Toggle Switch */
	.toggle-wrap {
		padding: 0;
	}

	.toggle-track {
		width: 48px;
		height: 28px;
		border-radius: 14px;
		background: #E0E6ED;
		position: relative;
		transition: background 0.25s;
		cursor: pointer;
	}

	.toggle-on {
		background: #003366;
	}

	.toggle-knob {
		position: absolute;
		top: 3px;
		left: 3px;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: #FFFFFF;
		box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
		transition: left 0.25s;
	}

	.toggle-knob-on {
		left: 23px;
	}

	/* Logout */
	.logout-btn {
		width: 100%;
		padding: 14px;
		background: var(--bg-card, #FFFFFF);
		border: none;
		border-radius: 12px;
		font-size: 15px;
		color: var(--danger, #B40000);
		font-weight: 600;
		box-shadow: var(--shadow-card, 0 2px 12px rgba(0, 51, 102, 0.06));
		margin-bottom: 24px;
		line-height: 1.6;
		transition: background 0.3s;
	}

	.logout-btn::after { border: none; }
</style>
