<template>
	<view class="detail-page">
		<!-- 顶部导航 -->
		<view class="detail-topbar">
			<button class="topbar-back press-feedback" @click="goBack">
				<text class="back-arrow">‹</text>
			</button>
			<text class="topbar-title">工艺详情</text>
			<button class="topbar-share press-feedback" @click="share">
				<text class="share-icon">↗</text>
			</button>
		</view>

		<scroll-view scroll-y class="detail-scroll">
			<!-- 顶栏英雄卡 -->
			<view class="hero-card">
				<view class="hero-bg-circle"></view>
				<view class="hero-content">
					<text class="hero-name">{{ process.partName }}</text>
					<text class="hero-number">{{ process.partNumber }}</text>
					<view class="hero-tags">
						<text class="hero-tag" :style="{ background: domain.color }" style="background: rgba(255,255,255,0.2)">
							{{ domain.label }}
						</text>
						<text v-if="process.material" class="hero-tag material-tag">{{ process.material }}</text>
						<text class="hero-tag status-tag" :style="{ background: status.bg, color: status.color }">
							{{ status.label }}
						</text>
					</view>
				</view>
			</view>

			<!-- 基本信息 -->
			<view class="info-card">
				<text class="info-title">基本信息</text>
				<view class="info-rows">
					<view class="info-row" v-for="info in basicInfo" :key="info.label">
						<text class="info-label">{{ info.label }}</text>
						<text class="info-value">{{ info.value }}</text>
					</view>
				</view>
				<view v-if="process.techRequirements" class="tech-req-section">
					<text class="tech-req-label">技术要求</text>
					<view class="tech-req-content">
						<text>{{ process.techRequirements }}</text>
					</view>
				</view>
			</view>

			<!-- 生成工序 -->
			<view class="steps-card">
				<view class="steps-header">
					<text class="steps-title">生成工序</text>
					<text class="steps-count">共 {{ process.steps.length }} 道工序</text>
				</view>

				<view
					v-for="(step, i) in process.steps"
					:key="step.id"
					class="step-item fade-in-up"
					:style="{ animationDelay: i * 60 + 'ms' }"
				>
					<view class="step-timeline">
						<view class="step-dot">{{ step.id }}</view>
						<view v-if="i < process.steps.length - 1" class="step-line"></view>
					</view>
					<view class="step-content">
						<view class="step-header">
							<text class="step-name">{{ step.name }}</text>
							<text class="step-badge">已生成</text>
						</view>
						<view class="step-desc">{{ step.description }}</view>
					</view>
				</view>
			</view>
		</scroll-view>

		<!-- 底部操作栏 -->
		<view class="action-bar">
			<button class="action-btn action-outline" @click="onToast('正在重新生成…')">重新生成</button>
			<button class="action-btn action-primary" @click="onToast('PDF导出功能开发中')">导出 PDF</button>
			<button :class="['action-icon-btn', saving ? 'action-icon-saving' : '']" @click="handleSave">
				<text>{{ saving ? '✓' : '📚' }}</text>
			</button>
		</view>
	</view>
</template>

<script>
	import { ref, computed } from 'vue'
	import { MOCK_PROCESSES, DOMAIN_CONFIG, STATUS_MAP } from '@/common/data.js'

	export default {
		setup() {
			const processId = ref('1')
			const saving = ref(false)

			// 从路由参数获取ID
			function init() {
				const pages = getCurrentPages()
				const currentPage = pages[pages.length - 1]
				if (currentPage && currentPage.$page && currentPage.$page.options) {
					const id = currentPage.$page.options.id
					if (id) processId.value = id
				}
			}
			init()

			const process = computed(() => {
				return MOCK_PROCESSES.find(p => p.id === processId.value) || MOCK_PROCESSES[0]
			})

			const domain = computed(() => DOMAIN_CONFIG[process.value.domain] || {})
			const status = computed(() => STATUS_MAP[process.value.status] || {})

			const basicInfo = computed(() => [
				{ label: '材料名称', value: process.value.material || '—' },
				{ label: '材料状态', value: process.value.materialStatus || '—' },
				{ label: '材料规格', value: process.value.materialSpec || '—' },
				{ label: '材料标准', value: process.value.materialStd || '—' },
				{ label: '生成时间', value: process.value.createdAt },
			])

			function goBack() {
				uni.navigateBack()
			}

			function share() {
				uni.showToast({ title: '分享链接已复制', icon: 'none' })
			}

			function onToast(msg) {
				uni.showToast({ title: msg, icon: 'none' })
			}

			function handleSave() {
				saving.value = true
				setTimeout(() => {
					saving.value = false
					uni.showToast({ title: '已保存到知识库', icon: 'success' })
				}, 800)
			}

			return {
				processId, process, domain, status, basicInfo, saving,
				goBack, share, onToast, handleSave,
			}
		}
	}
</script>

<style scoped>
	.detail-page {
		flex: 1;
		display: flex;
		flex-direction: column;
		background: #F5F8FC;
		height: 100vh;
	}

	/* TopBar */
	.detail-topbar {
		height: calc(44px + var(--status-bar-height, 0px));
		background: #FFFFFF;
		border-bottom: 1px solid #E8ECF2;
		display: flex;
		align-items: center;
		padding: 0 16px;
		padding-top: var(--status-bar-height, 0px);
		flex-shrink: 0;
	}

	.topbar-back {
		background: none;
		border: none;
		padding: 4px 8px 4px 0;
		display: flex;
		align-items: center;
		color: #1A1A2E;
	}

	.topbar-back::after { border: none; }

	.back-arrow {
		font-size: 24px;
		font-weight: 300;
	}

	.topbar-title {
		flex: 1;
		font-size: 17px;
		font-weight: 600;
		color: #1A1A2E;
		text-align: center;
	}

	.topbar-share {
		background: none;
		border: none;
		padding: 4px;
		color: #666;
	}

	.topbar-share::after { border: none; }

	.share-icon {
		font-size: 22px;
		font-weight: 700;
	}

	/* Scroll */
	.detail-scroll {
		flex: 1;
		padding-bottom: 100px;
	}

	/* Hero Card */
	.hero-card {
		background: linear-gradient(135deg, #003366 0%, #0066CC 100%);
		padding: 20px 20px 24px;
		position: relative;
		overflow: hidden;
	}

	.hero-bg-circle {
		position: absolute;
		right: -16px;
		bottom: -16px;
		width: 100px;
		height: 100px;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.06);
	}

	.hero-content {
		position: relative;
		z-index: 1;
	}

	.hero-name {
		font-size: 22px;
		font-weight: 700;
		color: #FFFFFF;
		margin-bottom: 6px;
		display: block;
	}

	.hero-number {
		font-size: 13px;
		color: rgba(255, 255, 255, 0.75);
		margin-bottom: 12px;
		display: block;
	}

	.hero-tags {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
	}

	.hero-tag {
		padding: 4px 12px;
		border-radius: 10px;
		font-size: 12px;
		font-weight: 600;
		color: #FFFFFF;
		background: rgba(255, 255, 255, 0.2);
	}

	.material-tag {
		background: rgba(255, 255, 255, 0.15);
	}

	.status-tag {
		background: rgba(255, 255, 255, 0.15);
	}

	/* Info Card */
	.info-card {
		margin: 12px 16px 0;
		background: #FFFFFF;
		border-radius: 12px;
		padding: 16px;
		box-shadow: 0 2px 12px rgba(0, 51, 102, 0.06);
	}

	.info-title {
		font-size: 15px;
		font-weight: 600;
		color: #1A1A2E;
		margin-bottom: 12px;
		display: block;
	}

	.info-rows {
		margin-bottom: 8px;
	}

	.info-row {
		display: flex;
		justify-content: space-between;
		padding-bottom: 10px;
		margin-bottom: 10px;
		border-bottom: 1px solid #F5F8FC;
	}

	.info-label {
		font-size: 14px;
		color: #666666;
	}

	.info-value {
		font-size: 14px;
		color: #1A1A2E;
		font-weight: 500;
		max-width: 60%;
		text-align: right;
	}

	.tech-req-section {
		margin-top: 8px;
	}

	.tech-req-label {
		font-size: 14px;
		color: #666666;
		margin-bottom: 6px;
		display: block;
	}

	.tech-req-content {
		font-size: 14px;
		color: #1A1A2E;
		line-height: 1.6;
		background: #F5F8FC;
		border-radius: 8px;
		padding: 10px 12px;
	}

	/* Steps Card */
	.steps-card {
		margin: 12px 16px 0;
		background: #FFFFFF;
		border-radius: 12px;
		padding: 16px 16px 8px;
		box-shadow: 0 2px 12px rgba(0, 51, 102, 0.06);
	}

	.steps-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 16px;
	}

	.steps-title {
		font-size: 15px;
		font-weight: 600;
		color: #1A1A2E;
	}

	.steps-count {
		font-size: 12px;
		padding: 3px 10px;
		border-radius: 10px;
		background: #E8F0FE;
		color: #0066CC;
		font-weight: 600;
	}

	/* Step Item */
	.step-item {
		display: flex;
		gap: 14px;
		margin-bottom: 4px;
	}

	.step-timeline {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 32px;
		flex-shrink: 0;
	}

	.step-dot {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		background: linear-gradient(135deg, #0066CC, #0099FF);
		display: flex;
		align-items: center;
		justify-content: center;
		color: #FFFFFF;
		font-size: 13px;
		font-weight: 700;
		box-shadow: 0 2px 8px rgba(0, 102, 204, 0.3);
		flex-shrink: 0;
	}

	.step-line {
		width: 2px;
		flex: 1;
		min-height: 20px;
		background: linear-gradient(to bottom, rgba(0, 102, 204, 0.25), rgba(0, 153, 255, 0.12));
		margin: 4px 0;
	}

	.step-content {
		flex: 1;
		padding-bottom: 16px;
	}

	.step-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 6px;
	}

	.step-name {
		font-size: 15px;
		font-weight: 600;
		color: #1A1A2E;
	}

	.step-badge {
		font-size: 11px;
		padding: 2px 8px;
		border-radius: 8px;
		background: #E6F7F1;
		color: #00875A;
		font-weight: 500;
	}

	.step-desc {
		font-size: 13px;
		color: #666666;
		line-height: 1.6;
		background: #F8FAFD;
		border-radius: 8px;
		padding: 8px 10px;
	}

	/* Action Bar */
	.action-bar {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		background: rgba(255, 255, 255, 0.96);
		backdrop-filter: blur(8px);
		padding: 10px 16px;
		padding-bottom: calc(12px + env(safe-area-inset-bottom, 0px));
		border-top: 1px solid #E8ECF2;
		display: flex;
		gap: 10px;
	}

	.action-btn {
		flex: 1;
		padding: 12px;
		border-radius: 10px;
		font-size: 14px;
		font-weight: 600;
		line-height: 1.4;
		text-align: center;
	}

	.action-btn::after { border: none; }

	.action-outline {
		border: 1.5px solid #0066CC;
		background: transparent;
		color: #0066CC;
	}

	.action-primary {
		border: none;
		background: linear-gradient(135deg, #0066CC, #0099FF);
		color: #FFFFFF;
		box-shadow: 0 3px 12px rgba(0, 102, 204, 0.3);
	}

	.action-icon-btn {
		width: 44px;
		height: 44px;
		border-radius: 10px;
		border: 1.5px solid #E8ECF2;
		background: #FFFFFF;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 18px;
		flex-shrink: 0;
		line-height: 1;
		padding: 0;
	}

	.action-icon-btn::after { border: none; }

	.action-icon-saving {
		background: #E8F4FF;
	}
</style>
