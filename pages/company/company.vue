<template>
	<view class="company-page">
		<view class="company-topbar">
			<button class="topbar-back press-feedback" @click="goBack">
				<text class="back-arrow">‹</text>
			</button>
			<text class="topbar-title">企业认证</text>
			<view class="topbar-right"></view>
		</view>

		<scroll-view scroll-y class="company-scroll">
			<!-- 已认证标识 -->
			<view class="cert-badge">
				<view class="cert-icon">🛡️</view>
				<view class="cert-info">
					<text class="cert-title">企业实名认证</text>
					<text class="cert-desc">已认证 · 审核通过时间：2024-01-10</text>
				</view>
				<text class="cert-check">✅</text>
			</view>

			<!-- 企业信息表单 -->
			<view class="company-form">
				<text class="form-section-title">企业信息</text>
				<view class="field" v-for="field in fields" :key="field.label">
					<text class="field-label">{{ field.label }}</text>
					<input
						class="field-input"
						v-model="field.value"
						:placeholder="field.placeholder"
					/>
				</view>
			</view>
		</scroll-view>

		<!-- 底部保存按钮 -->
		<view class="save-bar">
			<button
				:class="['save-btn press-feedback', saving ? 'save-btn-disabled' : '']"
				:disabled="saving"
				@click="handleSave"
			>
				{{ saving ? '保存中...' : '保存信息' }}
			</button>
		</view>
	</view>
</template>

<script>
	import { ref, reactive } from 'vue'

	export default {
		setup() {
			const saving = ref(false)

			const fields = reactive([
				{ label: '企业名称', value: '中航工业集团成都飞机工业（集团）有限责任公司', placeholder: '请输入企业全称' },
				{ label: '统一社会信用代码', value: '91510100MA62XXXXXX', placeholder: '18位统一社会信用代码' },
				{ label: '所属行业', value: '航空航天制造', placeholder: '如：航空航天制造' },
				{ label: '企业地址', value: '四川省成都市武侯区双流大道XXX号', placeholder: '详细地址' },
			])

			function handleSave() {
				saving.value = true
				setTimeout(() => {
					saving.value = false
					uni.showToast({ title: '企业信息已保存', icon: 'success' })
				}, 900)
			}

			function goBack() {
				uni.navigateBack()
			}

			return { saving, fields, handleSave, goBack }
		}
	}
</script>

<style scoped>
	.company-page {
		flex: 1;
		display: flex;
		flex-direction: column;
		background: #F5F8FC;
		height: 100vh;
	}

	.company-topbar {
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
		color: #1A1A2E;
	}

	.topbar-back::after { border: none; }
	.back-arrow { font-size: 24px; font-weight: 300; }

	.topbar-title {
		flex: 1;
		font-size: 17px;
		font-weight: 600;
		color: #1A1A2E;
		text-align: center;
		margin-right: 28px;
	}

	.topbar-right { width: 28px; }

	.company-scroll {
		flex: 1;
		padding: 16px 16px 100px;
	}

	/* Cert Badge */
	.cert-badge {
		background: linear-gradient(135deg, #003366, #0066CC);
		border-radius: 12px;
		padding: 16px;
		margin-bottom: 16px;
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.cert-icon {
		width: 44px;
		height: 44px;
		border-radius: 10px;
		background: rgba(255, 255, 255, 0.2);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 22px;
		flex-shrink: 0;
	}

	.cert-info {
		flex: 1;
	}

	.cert-title {
		font-size: 15px;
		font-weight: 700;
		color: #FFFFFF;
		margin-bottom: 2px;
		display: block;
	}

	.cert-desc {
		font-size: 12px;
		color: rgba(255, 255, 255, 0.75);
		display: block;
	}

	.cert-check {
		font-size: 20px;
	}

	/* Form */
	.company-form {
		background: #FFFFFF;
		border-radius: 12px;
		overflow: hidden;
		box-shadow: 0 2px 12px rgba(0, 51, 102, 0.06);
	}

	.form-section-title {
		padding: 12px 16px;
		font-size: 15px;
		font-weight: 600;
		color: #1A1A2E;
		border-bottom: 1px solid #F5F8FC;
		display: block;
	}

	.field {
		padding: 12px 16px;
		border-bottom: 1px solid #F5F8FC;
	}

	.field-label {
		font-size: 12px;
		color: #999999;
		margin-bottom: 6px;
		display: block;
	}

	.field-input {
		width: 100%;
		border: none;
		outline: none;
		font-size: 14px;
		color: #1A1A2E;
		background: transparent;
		min-height: 22px;
	}

	/* Save Bar */
	.save-bar {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		padding: 10px 16px;
		padding-bottom: calc(12px + env(safe-area-inset-bottom, 0px));
		background: rgba(245, 248, 252, 0.96);
		border-top: 1px solid #E8ECF2;
	}

	.save-btn {
		width: 100%;
		padding: 14px;
		border-radius: 24px;
		border: none;
		background: linear-gradient(135deg, #0066CC, #0099FF);
		color: #FFFFFF;
		font-size: 16px;
		font-weight: 700;
		box-shadow: 0 4px 16px rgba(0, 102, 204, 0.35);
		line-height: 1.4;
		text-align: center;
	}

	.save-btn::after { border: none; }

	.save-btn-disabled {
		background: #CCCCCC !important;
		box-shadow: none !important;
	}
</style>
