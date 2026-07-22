<template>
	<view class="home-page">
		<!-- Hero Banner -->
		<view class="hero-banner">
			<view class="hero-bg-circles">
				<view class="hero-circle hero-circle-1"></view>
				<view class="hero-circle hero-circle-2"></view>
			</view>
			<view class="hero-content">
				<text class="hero-title">智能工艺生成</text>
				<view class="hero-steps">
				<view class="hero-steps-row">
					<text class="hero-step">1. 选择加工领域</text>
					<text class="hero-step">2. 填写零件信息</text>
				</view>
				<view class="hero-steps-row">
					<text class="hero-step">3. 生成工艺</text>
					<text class="hero-step">4. 提交审核（通过工号或者手机号）</text>
				</view>
			</view>
			</view>
		</view>

		<!-- 工艺领域卡片 -->
		<view class="section">
			<view class="section-header">
				<text class="section-title">工艺生成</text>
				<text class="section-more" @click="goTab('history')">更多 ›</text>
			</view>
			<view class="domain-grid">
				<view v-for="d in domains" :key="d.id" class="domain-card press-feedback" @click="goForm(d.id)">
					<view class="domain-icon" :style="{ background: d.cfg.bg }">
						<text>{{ d.icon }}</text>
					</view>
					<view class="domain-name">{{ d.name }}</view>
					<view class="domain-desc">{{ d.desc }}</view>
				</view>
			</view>
		</view>

		<!-- 行业资讯与案例 -->
		<view class="section">
			<view class="section-header">
				<text class="section-title">行业资讯</text>
				<text class="section-more" @click="goTab('history')">更多 ›</text>
			</view>
			<scroll-view scroll-x class="tab-scroll">
				<view class="tab-row">
					<view v-for="tab in newsDomainTabs" :key="tab.id"
						:class="['tab-item', activeNewsTab === tab.id ? 'tab-active' : '']"
						@click="activeNewsTab = tab.id">
						<text>{{ tab.label }}</text>
					</view>
				</view>
			</scroll-view>
			<view class="news-list">
				<view v-for="(item, index) in filteredNews" :key="item.id"
					class="news-card press-feedback fade-in-up"
					:style="{ animationDelay: index * 60 + 'ms' }">
					<view class="news-top">
						<text class="news-tag" :style="{ background: item.tagBg, color: item.tagColor }">{{ item.tag }}</text>
						<text class="news-domain-tag" :style="{ background: (getDomain(item.domain).bg||'#F0F0F0'), color: (getDomain(item.domain).color||'#888') }">
							{{ item.domain === 'all' ? '综合' : (getDomain(item.domain).label || '综合') }}
						</text>
					</view>
					<text class="news-title">{{ item.title }}</text>
					<text class="news-summary">{{ item.summary }}</text>
					<view class="news-bottom">
						<text class="news-date">{{ item.date }}</text>
						<text class="news-reads">阅读 {{ formatReadCount(item.readCount) }}</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { ref, computed } from 'vue'
	import { TECH_NEWS, DOMAIN_CONFIG } from '@/common/data.js'

	const newsDomainTabs = [
		{ id: 'all', label: '全部' },
		{ id: 'sheet', label: '钣金' },
		{ id: 'machining', label: '机加' },
		{ id: 'avionics', label: '航电' },
		{ id: 'ewis', label: 'EWIS' },
	]

	const domains = [
		{ id: 'sheet', name: '钣金工艺', desc: '钣金成形/弯曲/拉伸', icon: '🔧', cfg: DOMAIN_CONFIG.sheet },
		{ id: 'machining', name: '机加工艺', desc: '车铣钻磨/精密加工', icon: '⚙️', cfg: DOMAIN_CONFIG.machining },
		{ id: 'avionics', name: '航电装配', desc: '航电设备/系统集成', icon: '📡', cfg: DOMAIN_CONFIG.avionics },
		{ id: 'ewis', name: 'EWIS敷设', desc: '电缆路由/线束制造', icon: '🔌', cfg: DOMAIN_CONFIG.ewis },
	]

	export default {
		setup() {
			const activeNewsTab = ref('all')

			const filteredNews = computed(() => {
				if (activeNewsTab.value === 'all') return TECH_NEWS
				return TECH_NEWS.filter(n => n.domain === activeNewsTab.value || n.domain === 'all')
			})

			function getDomain(domain) { return DOMAIN_CONFIG[domain] || {} }
			function formatReadCount(c) { return c >= 10000 ? (c/10000).toFixed(1)+'万' : c }
			function goForm(d) { uni.navigateTo({ url: '/pages/form/form?domain=' + d }) }
			function goTab(p) { uni.switchTab({ url: '/pages/' + p + '/' + p }) }

			return { activeNewsTab, filteredNews, domains, newsDomainTabs, getDomain, formatReadCount, goForm, goTab }
		}
	}
</script>

<style scoped>
	.home-page { flex: 1; background: #F5F8FC; min-height: 100vh; }

	.hero-banner {
		background: linear-gradient(135deg, #003366 0%, #0066CC 100%);
		border-bottom-left-radius: 20px; border-bottom-right-radius: 20px;
		padding: calc(44px + var(--status-bar-height, 0px)) 20px 20px;
		position: relative; overflow: hidden;
	}
	.hero-bg-circles { position: absolute; top: 0; left: 0; right: 0; bottom: 0; pointer-events: none; }
	.hero-circle-1 {
		position: absolute; right: -20px; top: -20px; width: 130px; height: 130px;
		border-radius: 50%; background: rgba(255,255,255,0.06);
	}
	.hero-circle-2 {
		position: absolute; right: 20px; top: 30px; width: 80px; height: 80px;
		border-radius: 50%; background: rgba(255,255,255,0.05);
	}
	.hero-content { position: relative; z-index: 1; }

	.hero-title {
		font-size: 20px; font-weight: 700; color: #FFFFFF;
		margin-bottom: 10px; display: block; letter-spacing: 0.5px;
	}
	.hero-steps { display: flex; flex-direction: column; gap: 2px; }
	.hero-steps-row { display: flex; gap: 8px; flex-wrap: wrap; }
	.hero-step {
		font-size: 13px; color: rgba(255,255,255,0.8);
		line-height: 1.7; padding-left: 2px;
	}

	/* Section */
	.section { padding: 20px 16px 0; }
	.section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
	.section-title { font-size: 17px; font-weight: 700; color: #1A1A2E; }
	.section-more { font-size: 13px; color: #0066CC; }

	.domain-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
	.domain-card { background: #FFFFFF; border-radius: 12px; padding: 16px 14px; box-shadow: 0 2px 12px rgba(0,51,102,0.06); }
	.domain-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 24px; margin-bottom: 10px; }
	.domain-name { font-size: 15px; font-weight: 700; color: #1A1A2E; margin-bottom: 4px; }
	.domain-desc { font-size: 11px; color: #999999; line-height: 1.4; }

	.tab-scroll { margin-bottom: 12px; white-space: nowrap; }
	.tab-row { display: flex; gap: 8px; padding-bottom: 2px; }
	.tab-item { padding: 6px 14px; border-radius: 20px; font-size: 13px; background: #FFFFFF; color: #666666; box-shadow: 0 1px 4px rgba(0,0,0,0.04); flex-shrink: 0; }
	.tab-active { background: #003366 !important; color: #FFFFFF !important; font-weight: 600; box-shadow: 0 2px 8px rgba(0,51,102,0.25); }

	.news-list { display: flex; flex-direction: column; gap: 12px; padding-bottom: 24px; }
	.news-card { background: #FFFFFF; border-radius: 12px; padding: 16px; box-shadow: 0 2px 12px rgba(0,51,102,0.06); }
	.news-top { display: flex; gap: 6px; margin-bottom: 10px; }
	.news-tag, .news-domain-tag { font-size: 11px; padding: 2px 8px; border-radius: 8px; font-weight: 500; }
	.news-title {
		font-size: 16px; font-weight: 600; color: #1A1A2E; line-height: 1.5; margin-bottom: 8px;
		display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; line-clamp: 2; overflow: hidden; text-overflow: ellipsis;
	}
	.news-summary {
		font-size: 13px; color: #666666; line-height: 1.6; margin-bottom: 12px;
		display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; line-clamp: 2; overflow: hidden; text-overflow: ellipsis;
	}
	.news-bottom { display: flex; justify-content: space-between; align-items: center; }
	.news-date { font-size: 12px; color: #BBBBBB; }
	.news-reads { font-size: 12px; color: #999999; }
</style>
