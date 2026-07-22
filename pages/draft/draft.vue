<template>
	<view class="draft-page">
		<view class="draft-topbar">
			<button class="topbar-back press-feedback" @click="goBack">
				<text class="back-arrow">‹</text>
			</button>
			<text class="topbar-title">草稿箱</text>
			<view class="topbar-right"></view>
		</view>

		<scroll-view scroll-y class="draft-scroll">
			<view class="draft-hint">
				<text class="draft-hint-icon">📝</text>
				<text class="draft-hint-text">已填写信息但未生成的工艺草稿，点击继续编辑</text>
			</view>

			<view v-for="(item, i) in draftList" :key="item.id"
				class="draft-card press-feedback fade-in-up"
				:style="{ animationDelay: i * 50 + 'ms' }"
				@click="continueDraft(item)"
			>
				<view class="draft-color-bar" :style="{ background: getDomain(item.domain).color }"></view>
				<view class="draft-content">
					<view class="draft-top">
						<view class="draft-top-left">
							<text class="draft-partname">{{ item.partName || '未命名零件' }}</text>
							<text class="draft-tag" :style="{ background: getDomain(item.domain).bg, color: getDomain(item.domain).color }">
								{{ getDomain(item.domain).label }}
							</text>
						</view>
						<text class="draft-date">{{ item.createdAt }}</text>
					</view>
					<view class="draft-info">
						<text class="draft-partno">{{ item.partNumber || '图号未填' }}</text>
						<text v-if="item.material" class="draft-material">{{ item.material }}</text>
						<text v-else class="draft-material draft-material-empty">材料未填</text>
					</view>
					<view v-if="item.techReq" class="draft-tech">📋 {{ item.techReq }}</view>
					<view class="draft-actions">
						<button class="draft-btn draft-btn-primary" @click.stop="continueDraft(item)">继续编辑</button>
						<button class="draft-btn draft-btn-delete" @click.stop="deleteDraft(item.id)">删除</button>
					</view>
				</view>
			</view>

			<view v-if="draftList.length === 0" class="draft-empty">
				<text class="empty-icon">📋</text>
				<text class="empty-title">草稿箱为空</text>
				<text class="empty-desc">去首页填写工艺信息，未生成时会自动保存为草稿</text>
				<button class="empty-btn" @click="goHome">去首页</button>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import { ref } from 'vue'
	import { MOCK_DRAFTS, DOMAIN_CONFIG } from '@/common/data.js'

	export default {
		setup() {
			const draftList = ref([...MOCK_DRAFTS])

			function getDomain(domain) {
				return DOMAIN_CONFIG[domain] || { color: '#999', bg: '#F0F0F0', label: '未知' }
			}

			function continueDraft(item) {
				uni.navigateTo({ url: '/pages/form/form?domain=' + item.domain })
			}

			function deleteDraft(id) {
				uni.showModal({
					title: '删除草稿',
					content: '确定要删除该草稿吗？',
					success: (res) => {
						if (res.confirm) {
							draftList.value = draftList.value.filter(d => d.id !== id)
							uni.showToast({ title: '已删除', icon: 'success' })
						}
					}
				})
			}

			function goBack() { uni.navigateBack() }
			function goHome() { uni.switchTab({ url: '/pages/index/index' }) }

			return { draftList, getDomain, continueDraft, deleteDraft, goBack, goHome }
		}
	}
</script>

<style scoped>
	.draft-page { flex: 1; display: flex; flex-direction: column; background: #F5F8FC; height: 100vh; }

	.draft-topbar {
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

	.draft-scroll { flex: 1; padding: 16px 16px 24px; }

	.draft-hint {
		background: #FFF8E1; border-radius: 10px; padding: 12px 14px; margin-bottom: 16px;
		display: flex; align-items: center; gap: 8px;
	}
	.draft-hint-icon { font-size: 16px; }
	.draft-hint-text { font-size: 13px; color: #B8860B; line-height: 1.5; flex: 1; }

	.draft-card {
		background: #FFFFFF; border-radius: 12px; overflow: hidden;
		box-shadow: 0 2px 12px rgba(0, 51, 102, 0.06); display: flex; margin-bottom: 12px;
	}
	.draft-color-bar { width: 4px; flex-shrink: 0; }
	.draft-content { flex: 1; min-width: 0; padding: 14px; }
	.draft-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 6px; }
	.draft-top-left { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0; }
	.draft-partname { font-size: 15px; font-weight: 600; color: #1A1A2E; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 60%; }
	.draft-tag { font-size: 11px; padding: 2px 8px; border-radius: 8px; font-weight: 500; flex-shrink: 0; }
	.draft-date { font-size: 11px; color: #BBBBBB; flex-shrink: 0; }
	.draft-info { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
	.draft-partno { font-size: 13px; color: #999999; }
	.draft-material { font-size: 11px; padding: 1px 8px; border-radius: 8px; background: #E8F0FE; color: #0066CC; font-weight: 500; }
	.draft-material-empty { background: #F5F5F5; color: #CCCCCC; }
	.draft-tech { font-size: 12px; color: #666666; line-height: 1.5; margin-bottom: 10px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

	.draft-actions { display: flex; gap: 8px; }
	.draft-btn { padding: 6px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; line-height: 1.6; }
	.draft-btn::after { border: none; }
	.draft-btn-primary { background: #E8F4FF; border: none; color: #0066CC; }
	.draft-btn-delete { background: #FFF0F0; border: none; color: #B40000; }

	.draft-empty { display: flex; flex-direction: column; align-items: center; padding-top: 80px; }
	.empty-icon { font-size: 60px; margin-bottom: 16px; }
	.empty-title { font-size: 16px; font-weight: 600; color: #1A1A2E; margin-bottom: 8px; }
	.empty-desc { font-size: 13px; color: #999999; margin-bottom: 24px; text-align: center; line-height: 1.5; padding: 0 20px; }
	.empty-btn { padding: 10px 28px; border-radius: 24px; border: none; background: linear-gradient(135deg, #0066CC, #0099FF); color: #FFFFFF; font-size: 14px; font-weight: 600; line-height: 1.6; }
	.empty-btn::after { border: none; }
</style>
