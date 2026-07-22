<template>
	<view class="history-page">
		<!-- 顶部 -->
		<view class="history-header">
			<view class="history-header-inner">
				<text class="history-title">历史记录</text>
				<view class="search-bar">
					<view class="search-input-wrap">
						<text class="search-icon">🔍</text>
						<input
							class="search-input"
							v-model="search"
							placeholder="搜索零件名称或图号"
							confirm-type="search"
						/>
						<text v-if="search" class="search-clear" @click="search = ''">×</text>
					</view>
					<button
						:class="['filter-btn', showFilter ? 'filter-active' : '']"
						@click="showFilter = !showFilter"
					>
						<text class="filter-icon">⋮⋮</text>
						筛选
					</button>
				</view>
			</view>

			<!-- 筛选面板 -->
			<view v-if="showFilter" class="filter-panel slide-down">
				<view class="filter-group" v-for="group in filterGroups" :key="group.label">
					<text class="filter-group-label">{{ group.label }}</text>
					<scroll-view scroll-x class="filter-options-scroll">
						<view class="filter-options">
							<view
								v-for="opt in group.options"
								:key="opt.id"
								:class="['filter-option', group.value === opt.id ? 'filter-option-active' : '']"
								@click="group.value = opt.id"
							>
								<text>{{ opt.label }}</text>
							</view>
						</view>
					</scroll-view>
				</view>
				<view class="filter-actions">
					<button class="filter-reset" @click="resetFilters">重置</button>
					<button class="filter-confirm" @click="showFilter = false">确认</button>
				</view>
			</view>
		</view>

		<!-- 列表 -->
		<scroll-view scroll-y class="history-list" refresher-enabled @refresherrefresh="onRefresh">
			<view v-if="filteredList.length === 0" class="empty-state">
				<text class="empty-icon">📋</text>
				<text class="empty-title">暂无历史记录</text>
				<text class="empty-desc">去首页生成第一条工艺吧</text>
				<button class="empty-btn" @click="goHome">去生成</button>
			</view>

			<view v-for="group in groupedList" :key="group.key" class="group-section">
				<text class="group-label">{{ group.label }}</text>
				<view class="group-items">
					<view
						v-for="(item, i) in group.items"
						:key="item.id"
						class="process-card press-feedback fade-in-up"
						:style="{ animationDelay: i * 40 + 'ms' }"
						@click="goDetail(item.id)"
					>
						<view class="p-color-bar" :style="{ background: getDomain(item.domain).color }"></view>
						<view class="p-content">
							<view class="p-top">
								<view class="p-top-left">
									<text class="p-name">{{ item.partName }}</text>
									<text class="p-tag" :style="{ background: getDomain(item.domain).bg, color: getDomain(item.domain).color }">
										{{ getDomain(item.domain).label }}
									</text>
								</view>
								<view class="p-status-dot" :style="{ background: getStatus(item.status).color }"></view>
							</view>
							<view class="p-preview">工序预览：{{ getStepPreview(item) }}</view>
							<view class="p-bottom">
								<text class="p-time">{{ item.createdAt }}</text>
								<text class="p-count">共 {{ item.steps.length }} 道工序</text>
							</view>
						</view>
					</view>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import { ref, computed, reactive } from 'vue'
	import { MOCK_PROCESSES, DOMAIN_CONFIG, STATUS_MAP } from '@/common/data.js'

	const GROUP_CONFIG = [
		{ key: 'today', label: '今天', ids: ['1', '2'] },
		{ key: 'yesterday', label: '昨天', ids: ['3', '4'] },
		{ key: 'earlier', label: '更早', ids: ['5', '6'] },
	]

	export default {
		setup() {
			const search = ref('')
			const showFilter = ref(false)

			const filterGroups = reactive([
				{
					label: '领域',
					value: ref('all'),
					options: [
						{ id: 'all', label: '全部' }, { id: 'sheet', label: '钣金' },
						{ id: 'machining', label: '机加' }, { id: 'avionics', label: '航电' }, { id: 'ewis', label: 'EWIS' },
					],
				},
				{
					label: '时间',
					value: ref('all'),
					options: [
						{ id: 'all', label: '全部' }, { id: 'week', label: '近一周' },
						{ id: 'month', label: '近一月' }, { id: 'quarter', label: '近三月' },
					],
				},
				{
					label: '状态',
					value: ref('all'),
					options: [
						{ id: 'all', label: '全部' }, { id: 'completed', label: '已完成' },
						{ id: 'reviewing', label: '待审核' }, { id: 'archived', label: '已归档' },
					],
				},
			])

			// Extract refs from reactive for reactivity
			const filterDomain = ref('all')
			const filterStatus = ref('all')

			filterGroups[0].value = filterDomain
			filterGroups[2].value = filterStatus

			const filteredList = computed(() => {
				return MOCK_PROCESSES.filter(p => {
					const matchSearch = !search.value ||
						p.partName.includes(search.value) ||
						p.partNumber.toLowerCase().includes(search.value.toLowerCase())
					const matchDomain = filterDomain.value === 'all' || p.domain === filterDomain.value
					const matchStatus = filterStatus.value === 'all' || p.status === filterStatus.value
					return matchSearch && matchDomain && matchStatus
				})
			})

			const groupedList = computed(() => {
				return GROUP_CONFIG
					.map(group => ({
						...group,
						items: filteredList.value.filter(p => group.ids.includes(p.id)),
					}))
					.filter(g => g.items.length > 0)
			})

			function getDomain(domain) {
				return DOMAIN_CONFIG[domain] || {}
			}

			function getStatus(status) {
				return STATUS_MAP[status] || {}
			}

			function getStepPreview(item) {
				const names = item.steps.slice(0, 3).map(s => s.name)
				return names.join('、') + (item.steps.length > 3 ? '…' : '')
			}

			function goDetail(id) {
				uni.navigateTo({ url: '/pages/detail/detail?id=' + id })
			}

			function goHome() {
				uni.switchTab({ url: '/pages/index/index' })
			}

			function resetFilters() {
				filterDomain.value = 'all'
				filterStatus.value = 'all'
			}

			function onRefresh() {
				setTimeout(() => {
					uni.stopPullDownRefresh()
				}, 500)
			}

			return {
				search,
				showFilter,
				filterGroups,
				filteredList,
				groupedList,
				getDomain,
				getStatus,
				getStepPreview,
				goDetail,
				goHome,
				resetFilters,
				onRefresh,
			}
		}
	}
</script>

<style scoped>
	.history-page {
		flex: 1;
		display: flex;
		flex-direction: column;
		background: #F5F8FC;
		height: 100vh;
	}

	.history-header {
		background: #FFFFFF;
		padding: calc(44px + var(--status-bar-height, 0px)) 16px 12px;
		border-bottom: 1px solid #E8ECF2;
		flex-shrink: 0;
	}

	.history-title {
		font-size: 20px;
		font-weight: 700;
		color: #1A1A2E;
		margin-bottom: 12px;
		display: block;
	}

	.search-bar {
		display: flex;
		gap: 10px;
		width: 100%;
		max-width: 100%;
	}

	.search-input-wrap {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 8px;
		background: #F5F8FC;
		border-radius: 10px;
		padding: 0 12px;
		border: 1px solid #E8ECF2;
		overflow: hidden;
	}

	.search-icon {
		font-size: 16px;
		flex-shrink: 0;
	}

	.search-input {
		flex: 1;
		min-width: 0;
		width: 100%;
		border: none;
		outline: none;
		background: transparent;
		font-size: 14px;
		padding: 8px 0;
		color: #1A1A2E;
		height: 36px;
		line-height: 36px;
	}

	.search-clear {
		font-size: 18px;
		color: #999;
		padding: 4px;
		flex-shrink: 0;
	}

	.filter-btn {
		background: #FFFFFF;
		border: 1px solid #E8ECF2;
		border-radius: 10px;
		padding: 8px 14px;
		font-size: 13px;
		color: #666666;
		font-weight: 500;
		display: flex;
		align-items: center;
		gap: 6px;
		line-height: 1.6;
		white-space: nowrap;
		flex-shrink: 0;
	}

	.filter-btn::after {
		border: none;
	}

	.filter-active {
		background: #003366 !important;
		color: #FFFFFF !important;
		border-color: #003366 !important;
	}

	.filter-icon {
		font-size: 14px;
		letter-spacing: -2px;
	}

	/* Filter Panel */
	.filter-panel {
		margin-top: 12px;
		background: #F5F8FC;
		border-radius: 10px;
		padding: 14px;
	}

	.filter-group {
		margin-bottom: 10px;
	}

	.filter-group-label {
		font-size: 12px;
		color: #999999;
		margin-bottom: 6px;
		font-weight: 500;
		display: block;
	}

	.filter-options-scroll {
		white-space: nowrap;
	}

	.filter-options {
		display: flex;
		gap: 6px;
	}

	.filter-option {
		padding: 5px 12px;
		border-radius: 16px;
		border: 1.5px solid #E0E6ED;
		background: #FFFFFF;
		color: #666666;
		font-size: 12px;
		flex-shrink: 0;
	}

	.filter-option-active {
		background: #003366 !important;
		border-color: #003366 !important;
		color: #FFFFFF !important;
		font-weight: 600;
	}

	.filter-actions {
		display: flex;
		gap: 10px;
		margin-top: 12px;
	}

	.filter-reset {
		flex: 1;
		padding: 10px;
		border-radius: 8px;
		border: 1.5px solid #E8ECF2;
		background: transparent;
		font-size: 14px;
		color: #666;
		line-height: 1.4;
		text-align: center;
	}

	.filter-reset::after {
		border: none;
	}

	.filter-confirm {
		flex: 2;
		padding: 10px;
		border-radius: 8px;
		border: none;
		background: linear-gradient(135deg, #0066CC, #0099FF);
		font-size: 14px;
		font-weight: 600;
		color: #FFFFFF;
		line-height: 1.4;
		text-align: center;
	}

	.filter-confirm::after {
		border: none;
	}

	/* List */
	.history-list {
		flex: 1;
		padding: 12px 16px 24px;
		width: 100%;
		box-sizing: border-box;
	}

	.group-section {
		margin-bottom: 8px;
		width: 100%;
		max-width: 100%;
	}

	.group-label {
		font-size: 13px;
		color: #999999;
		font-weight: 500;
		margin-bottom: 8px;
		padding-left: 2px;
		display: block;
	}

	.group-items {
		display: flex;
		flex-direction: column;
		gap: 8px;
		width: 100%;
		max-width: 100%;
	}

	.process-card {
		background: #FFFFFF;
		border-radius: 12px;
		overflow: hidden;
		box-shadow: 0 2px 12px rgba(0, 51, 102, 0.06);
		display: flex;
		width: 100%;
		max-width: 100%;
		box-sizing: border-box;
	}

	.p-color-bar {
		width: 4px;
		flex-shrink: 0;
	}

	.p-content {
		flex: 1;
		min-width: 0;
		padding: 12px 14px;
		overflow: hidden;
	}

	.p-top {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 6px;
		width: 100%;
	}

	.p-top-left {
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
		flex: 1;
		overflow: hidden;
	}

	.p-name {
		font-size: 15px;
		font-weight: 600;
		color: #1A1A2E;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		max-width: 55%;
		flex-shrink: 1;
	}

	.p-tag {
		font-size: 11px;
		padding: 2px 8px;
		border-radius: 8px;
		font-weight: 500;
		flex-shrink: 0;
	}

	.p-status-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		flex-shrink: 0;
		margin-top: 4px;
	}

	.p-preview {
		font-size: 12px;
		color: #999999;
		margin-bottom: 8px;
		line-height: 1.4;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.p-bottom {
		display: flex;
		justify-content: space-between;
		align-items: center;
		width: 100%;
	}

	.p-time {
		font-size: 12px;
		color: #BBBBBB;
		flex-shrink: 0;
	}

	.p-count {
		font-size: 12px;
		color: #0066CC;
		font-weight: 500;
		flex-shrink: 0;
		margin-left: 8px;
	}

	/* Empty State */
	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding-top: 80px;
		width: 100%;
	}

	.empty-icon {
		font-size: 60px;
		margin-bottom: 16px;
	}

	.empty-title {
		font-size: 16px;
		font-weight: 600;
		color: #1A1A2E;
		margin-bottom: 8px;
	}

	.empty-desc {
		font-size: 13px;
		color: #999999;
		margin-bottom: 24px;
	}

	.empty-btn {
		padding: 10px 28px;
		border-radius: 24px;
		border: none;
		background: linear-gradient(135deg, #0066CC, #0099FF);
		color: #FFFFFF;
		font-size: 14px;
		font-weight: 600;
		line-height: 1.6;
	}

	.empty-btn::after {
		border: none;
	}
</style>
