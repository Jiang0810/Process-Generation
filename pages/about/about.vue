<template>
	<view class="about-page">
		<view class="about-topbar">
			<button class="topbar-back press-feedback" @click="goBack">
				<text class="back-arrow">‹</text>
			</button>
			<text class="topbar-title">关于我们</text>
			<view class="topbar-right"></view>
		</view>

		<scroll-view scroll-y class="about-scroll">
			<!-- Logo 与名称 -->
			<view class="about-hero">
				<view class="about-logo">⚙️</view>
				<text class="about-appname">智能工艺生成</text>
				<text class="about-version">v1.0.0</text>
				<text class="about-desc">基于 AI 的航空制造工艺智能生成平台</text>
			</view>

			<!-- 应用介绍 -->
			<view class="about-card">
				<text class="about-card-title">应用简介</text>
				<text class="about-card-text" user-select>
					智能工艺生成是一款面向航空制造领域的 AI 辅助工具，专注于钣金成形、精密机加、航电装配和 EWIS 敷设四大核心工艺领域。系统基于海量历史工艺数据与先进的大语言模型，能够根据零件信息智能推理并生成标准化的加工工艺步骤，显著提升工艺设计效率。
				</text>
			</view>

			<!-- 核心功能 -->
			<view class="about-card">
				<text class="about-card-title">核心功能</text>
				<view class="feature-list">
					<view class="feature-item" v-for="f in features" :key="f.icon">
						<text class="feature-icon">{{ f.icon }}</text>
						<view class="feature-text">
							<text class="feature-name">{{ f.name }}</text>
							<text class="feature-desc">{{ f.desc }}</text>
						</view>
					</view>
				</view>
			</view>

			<!-- 技术栈 -->
			<view class="about-card">
				<text class="about-card-title">技术架构</text>
				<view class="tech-stack">
					<view class="tech-item" v-for="t in techStack" :key="t.name">
						<text class="tech-name">{{ t.name }}</text>
						<text class="tech-value">{{ t.value }}</text>
					</view>
				</view>
			</view>

			<!-- 团队与联系 -->
			<view class="about-card">
				<text class="about-card-title">联系我们</text>
				<view class="contact-item" @click="copyText('support@craftai.com')">
					<text class="contact-icon">📧</text>
					<text class="contact-label">技术支持</text>
					<text class="contact-value">support@craftai.com</text>
				</view>
				<view class="contact-item" @click="copyText('400-888-0001')">
					<text class="contact-icon">📞</text>
					<text class="contact-label">服务热线</text>
					<text class="contact-value">400-888-0001</text>
				</view>
				<view class="contact-item">
					<text class="contact-icon">🏢</text>
					<text class="contact-label">公司地址</text>
					<text class="contact-value" style="font-size: 12px;">四川省成都市青羊区黄田坝</text>
				</view>
			</view>

			<text class="about-footer" user-select>© 2024-2026 成都飞机工业（集团）有限责任公司 版权所有</text>
		</scroll-view>
	</view>
</template>

<script>
	const features = [
		{ icon: '🔧', name: 'AI 工艺生成', desc: '输入零件信息，自动推理生成标准加工工艺步骤' },
		{ icon: '📋', name: '历史记录管理', desc: '搜索、筛选、分组查看所有生成的工艺记录' },
		{ icon: '📤', name: '提交审核', desc: '将工艺推送给相关人员审批，支持工号/手机号' },
		{ icon: '🌓', name: '深色模式', desc: '支持浅色/深色主题切换，夜间使用更舒适' },
		{ icon: '📱', name: '多端适配', desc: '支持微信小程序和 App 多平台使用' },
	]
	const techStack = [
		{ name: '前端框架', value: 'uni-app (Vue 3)' },
		{ name: 'AI 模型', value: 'Qwen-Plus / Qwen-Max / DeepSeek-V3' },
		{ name: '检索策略', value: '向量检索 / 字符串匹配 / 精确匹配' },
		{ name: '目标平台', value: '微信小程序 / App' },
	]

	export default {
		setup() {
			function goBack() { uni.navigateBack() }

			function copyText(text) {
				uni.setClipboardData({
					data: text,
					success: () => uni.showToast({ title: '已复制', icon: 'success' })
				})
			}

			return { features, techStack, goBack, copyText }
		}
	}
</script>

<style scoped>
	.about-page { flex: 1; display: flex; flex-direction: column; background: #F5F8FC; height: 100vh; }

	.about-topbar {
		height: calc(44px + var(--status-bar-height, 0px));
		background: #FFFFFF; border-bottom: 1px solid #E8ECF2;
		display: flex; align-items: center; padding: 0 16px;
		padding-top: var(--status-bar-height, 0px); flex-shrink: 0;
	}
	.topbar-back { background: none; border: none; padding: 4px 8px 4px 0; color: #1A1A2E; }
	.topbar-back::after { border: none; }
	.back-arrow { font-size: 24px; font-weight: 300; }
	.topbar-title { flex: 1; font-size: 17px; font-weight: 600; color: #1A1A2E; text-align: center; margin-right: 28px; }
	.topbar-right { width: 28px; }

	.about-scroll { flex: 1; padding: 16px 16px 24px; }

	.about-hero { display: flex; flex-direction: column; align-items: center; padding: 24px 0; }
	.about-logo { width: 72px; height: 72px; border-radius: 20px; background: linear-gradient(135deg, #003366, #0066CC); display: flex; align-items: center; justify-content: center; font-size: 36px; margin-bottom: 12px; }
	.about-appname { font-size: 22px; font-weight: 700; color: #1A1A2E; margin-bottom: 4px; }
	.about-version { font-size: 14px; color: #999999; margin-bottom: 8px; }
	.about-desc { font-size: 13px; color: #666666; text-align: center; line-height: 1.5; padding: 0 20px; }

	.about-card { background: #FFFFFF; border-radius: 12px; padding: 16px; box-shadow: 0 2px 12px rgba(0,51,102,0.06); margin-bottom: 12px; }
	.about-card-title { font-size: 15px; font-weight: 600; color: #1A1A2E; margin-bottom: 10px; display: block; }
	.about-card-text { font-size: 14px; color: #666666; line-height: 1.7; }

	.feature-list { display: flex; flex-direction: column; gap: 12px; }
	.feature-item { display: flex; gap: 10px; align-items: flex-start; }
	.feature-icon { font-size: 20px; width: 28px; text-align: center; flex-shrink: 0; margin-top: 2px; }
	.feature-text { flex: 1; }
	.feature-name { font-size: 14px; font-weight: 600; color: #1A1A2E; display: block; margin-bottom: 2px; }
	.feature-desc { font-size: 12px; color: #999999; line-height: 1.5; }

	.tech-stack { display: flex; flex-direction: column; gap: 8px; }
	.tech-item { display: flex; justify-content: space-between; align-items: center; padding: 6px 0; border-bottom: 1px solid #F5F8FC; }
	.tech-name { font-size: 13px; color: #666666; }
	.tech-value { font-size: 13px; color: #1A1A2E; font-weight: 500; text-align: right; max-width: 60%; }

	.contact-item { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid #F5F8FC; }
	.contact-icon { font-size: 16px; width: 24px; text-align: center; }
	.contact-label { font-size: 14px; color: #666666; width: 70px; flex-shrink: 0; }
	.contact-value { font-size: 13px; color: #0066CC; font-weight: 500; flex: 1; text-align: right; }

	.about-footer { display: block; text-align: center; font-size: 12px; color: #BBBBBB; padding: 20px 0 40px; }
</style>
