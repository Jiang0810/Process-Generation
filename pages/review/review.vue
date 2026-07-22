<template>
	<view class="review-page">
		<view class="review-topbar">
			<button class="topbar-back press-feedback" @click="goBack">
				<text class="back-arrow">‹</text>
			</button>
			<text class="topbar-title">提交审核</text>
			<view class="topbar-right"></view>
		</view>

		<scroll-view scroll-y class="review-scroll">
			<!-- 说明 -->
			<view class="review-hint">
				<text class="review-hint-icon">🔍</text>
				<view>
					<text class="review-hint-title">提交工艺审核</text>
					<text class="review-hint-desc">选择需要审核的工艺，推送给相关人员进行审批</text>
				</view>
			</view>

			<!-- 选择工艺 -->
			<view class="review-card">
				<view class="card-title">选择工艺</view>
				<view class="card-body">
					<view
						v-for="item in pendingList"
						:key="item.id"
						:class="['review-item press-feedback', selectedId === item.id ? 'review-item-selected' : '']"
						@click="selectedId = item.id"
					>
						<view :class="['review-radio', selectedId === item.id ? 'review-radio-checked' : '']">
							<view v-if="selectedId === item.id" class="review-radio-dot"></view>
						</view>
						<view class="review-item-content">
							<view class="review-item-top">
								<text class="review-item-name">{{ item.partName }}</text>
								<text class="review-item-tag" :style="{ background: getDomain(item.domain).bg, color: getDomain(item.domain).color }">
									{{ getDomain(item.domain).label }}
								</text>
							</view>
							<text class="review-item-no">{{ item.partNumber }}</text>
							<text class="review-item-date">{{ item.createdAt }}</text>
						</view>
					</view>
				</view>
			</view>

			<!-- 审批人信息 -->
			<view class="review-card" v-if="selectedId">
				<view class="card-title">审批人信息</view>
				<view class="card-body">
					<view class="field">
						<text class="field-label">推送方式</text>
						<view class="push-options">
							<view
								:class="['push-option', pushMethod === '工号' ? 'push-option-active' : '']"
								@click="pushMethod = '工号'"
							>工号</view>
							<view
								:class="['push-option', pushMethod === '手机号' ? 'push-option-active' : '']"
								@click="pushMethod = '手机号'"
							>手机号</view>
						</view>
					</view>
					<view class="field">
						<text class="field-label">{{ pushMethod === '工号' ? '审批人工号' : '审批人手机号' }}</text>
						<input class="field-input" v-model="reviewerId" :placeholder="pushMethod === '工号' ? '请输入审批人工号' : '请输入审批人手机号'"
							:maxlength="pushMethod === '手机号' ? 11 : 20" :type="pushMethod === '手机号' ? 'number' : 'text'" />
					</view>
					<view class="field">
						<text class="field-label">审批人姓名</text>
						<input class="field-input" v-model="reviewerName" placeholder="请输入审批人姓名（选填）" />
					</view>
					<view class="field">
						<text class="field-label">审核备注</text>
						<textarea class="field-textarea" v-model="reviewNote" placeholder="请输入审核备注或特殊要求（选填）" :maxlength="-1" />
					</view>
				</view>
			</view>

			<!-- 提交 -->
			<view v-if="selectedId" class="review-summary">
				<text class="review-summary-text">
					将 <text style="color: #0066CC; font-weight: 600;">{{ getSelectedPartName }}</text> 的工艺推送给
					<text style="color: #0066CC; font-weight: 600;">{{ pushMethod === '工号' ? reviewerId || '(未填)' : reviewerId || '(未填)' }}</text>
				</text>
				<button
					:class="['submit-btn press-feedback', submitting ? 'submit-btn-disabled' : '']"
					:disabled="submitting || !reviewerId.trim()"
					@click="handleSubmit"
				>
					{{ submitting ? '提交中...' : '📤 提交审核' }}
				</button>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import { ref, computed } from 'vue'
	import { MOCK_PROCESSES, DOMAIN_CONFIG } from '@/common/data.js'

	export default {
		setup() {
			const selectedId = ref(null)
			const pushMethod = ref('工号')
			const reviewerId = ref('')
			const reviewerName = ref('')
			const reviewNote = ref('')
			const submitting = ref(false)

			// 待审核列表（status === 'reviewing' + 一些示例）
			const pendingList = computed(() => {
				return MOCK_PROCESSES.filter(p => p.status === 'reviewing' || p.status === 'completed')
					.slice(0, 3)
			})

			const getSelectedPartName = computed(() => {
				const item = MOCK_PROCESSES.find(p => p.id === selectedId.value)
				return item ? item.partName : ''
			})

			function getDomain(domain) {
				return DOMAIN_CONFIG[domain] || { color: '#999', bg: '#F0F0F0', label: '未知' }
			}

			function handleSubmit() {
				if (!selectedId.value || !reviewerId.value.trim()) {
					uni.showToast({ title: '请选择工艺并填写审批人信息', icon: 'none' })
					return
				}
				if (pushMethod.value === '手机号' && !/^1\d{10}$/.test(reviewerId.value.trim())) {
					uni.showToast({ title: '请输入正确的手机号', icon: 'none' })
					return
				}
				submitting.value = true
				setTimeout(() => {
					submitting.value = false
					uni.showToast({ title: '已提交审核，等待审批人确认', icon: 'success' })
					setTimeout(() => uni.navigateBack(), 1000)
				}, 1500)
			}

			function goBack() { uni.navigateBack() }

			return {
				selectedId, pushMethod, reviewerId, reviewerName, reviewNote, submitting,
				pendingList, getSelectedPartName, getDomain, handleSubmit, goBack,
			}
		}
	}
</script>

<style scoped>
	.review-page { flex: 1; display: flex; flex-direction: column; background: #F5F8FC; height: 100vh; }

	.review-topbar {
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

	.review-scroll { flex: 1; padding: 16px 16px 140px; }

	.review-hint {
		background: #E8F4FF; border-radius: 12px; padding: 14px; margin-bottom: 16px;
		display: flex; align-items: flex-start; gap: 12px;
	}
	.review-hint-icon { font-size: 24px; flex-shrink: 0; }
	.review-hint-title { font-size: 15px; font-weight: 600; color: #003366; display: block; margin-bottom: 4px; }
	.review-hint-desc { font-size: 13px; color: #666666; line-height: 1.5; }

	.review-card { background: #FFFFFF; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,51,102,0.06); overflow: hidden; margin-bottom: 12px; }
	.card-title { padding: 12px 16px 10px; font-size: 15px; font-weight: 600; color: #1A1A2E; border-bottom: 1px solid #F0F4F8; }
	.card-body { padding: 8px 0; }

	.review-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-bottom: 1px solid #F5F8FC; }
	.review-item-selected { background: #F0F8FF; }

	.review-radio { width: 20px; height: 20px; border-radius: 50%; border: 2px solid #D0D0D0; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
	.review-radio-checked { border-color: #0066CC; }
	.review-radio-dot { width: 10px; height: 10px; border-radius: 50%; background: #0066CC; }

	.review-item-content { flex: 1; min-width: 0; }
	.review-item-top { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
	.review-item-name { font-size: 15px; font-weight: 600; color: #1A1A2E; }
	.review-item-tag { font-size: 11px; padding: 1px 8px; border-radius: 8px; font-weight: 500; }
	.review-item-no { font-size: 13px; color: #999999; display: block; margin-bottom: 2px; }
	.review-item-date { font-size: 12px; color: #BBBBBB; }

	/* Fields */
	.field { padding: 12px 16px; border-bottom: 1px solid #F5F8FC; }
	.field-label { font-size: 13px; color: #666666; margin-bottom: 6px; display: block; }
	.field-input { width: 100%; border: none; outline: none; font-size: 15px; color: #1A1A2E; background: transparent; padding: 0; min-height: 22px; }
	.field-textarea { width: 100%; border: none; outline: none; font-size: 15px; color: #1A1A2E; background: transparent; padding: 0; min-height: 60px; line-height: 1.6; }

	.push-options { display: flex; gap: 8px; }
	.push-option { padding: 6px 16px; border-radius: 8px; border: 1.5px solid #E8ECF2; font-size: 13px; color: #666666; }
	.push-option-active { background: #E8F4FF; border-color: #0066CC; color: #0066CC; font-weight: 600; }

	.review-summary { padding: 12px 0; }
	.review-summary-text { font-size: 13px; color: #666666; text-align: center; display: block; margin-bottom: 12px; line-height: 1.6; }
	.submit-btn { width: 100%; padding: 14px; border-radius: 24px; border: none; background: linear-gradient(135deg, #0066CC, #0099FF); color: #FFFFFF; font-size: 16px; font-weight: 700; box-shadow: 0 4px 16px rgba(0,102,204,0.35); line-height: 1.4; }
	.submit-btn::after { border: none; }
	.submit-btn-disabled { background: #CCCCCC !important; box-shadow: none !important; }
</style>
