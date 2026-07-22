<template>
	<view class="form-page">
		<!-- 自定义顶部导航 -->
		<view class="form-topbar">
			<button class="topbar-back press-feedback" @click="goBack">
				<text class="back-arrow">‹</text>
			</button>
			<text class="topbar-title">{{ domainConfig.label }}工艺生成</text>
			<view class="topbar-right"></view>
		</view>

		<scroll-view scroll-y class="form-scroll">
			<!-- 常规模式：钣金/机加 -->
			<template v-if="!isElectrical">
				<view class="form-card">
					<view class="card-title">零件信息</view>
					<view class="card-body">
						<view class="form-item">
							<text class="form-label"><text class="required">*</text> 零件图号</text>
							<input class="form-input" v-model="partNumber" placeholder="请输入零件图号" />
						</view>
						<view class="form-item">
							<text class="form-label"><text class="required">*</text> 零件名称</text>
							<view class="input-with-search">
								<input class="form-input" v-model="partName" placeholder="请输入零件名称"
									@input="onSearchInput" @blur="onSearchBlur" @focus="onSearchFocus" />
								<text class="search-indicator">🔍</text>
							</view>
							<view v-if="showSuggestions && filteredSuggestions.length > 0" class="suggestions">
								<view v-for="s in filteredSuggestions" :key="s.number" class="suggestion-item"
									@click="selectSuggestion(s)" @touchstart.stop="selectSuggestion(s)">
									<text class="sug-name">{{ s.name }}</text>
									<text class="sug-number">{{ s.number }}</text>
								</view>
							</view>
						</view>
					</view>
				</view>

				<view class="form-card">
					<view class="card-title">材料信息</view>
					<view class="card-body">
						<view class="form-item">
							<text class="form-label">材料名称</text>
							<picker :range="materialOptions" @change="e => material = materialOptions[e.detail.value]">
								<view class="form-picker">
									<text :class="['picker-text', !material ? 'picker-placeholder' : '']">{{ material || '请选择材料名称' }}</text>
									<text class="picker-arrow">▼</text>
								</view>
							</picker>
						</view>
						<view class="form-item">
							<text class="form-label">材料状态</text>
							<picker :range="materialStateOptions" @change="e => materialState = materialStateOptions[e.detail.value]">
								<view class="form-picker">
									<text :class="['picker-text', !materialState ? 'picker-placeholder' : '']">{{ materialState || '请选择材料状态' }}</text>
									<text class="picker-arrow">▼</text>
								</view>
							</picker>
						</view>
						<view class="form-item">
							<text class="form-label">材料规格</text>
							<input class="form-input" v-model="materialSpec" placeholder="如 0.063in" />
						</view>
						<view class="form-item">
							<text class="form-label">材料标准</text>
							<input class="form-input" v-model="materialStd" placeholder="如 AMS-QQ-A-250/5" />
						</view>
					</view>
				</view>

				<view class="form-card">
					<view class="card-title">技术要求</view>
					<view class="card-body">
						<textarea class="form-textarea" v-model="techReq"
							placeholder="请输入制造信息和技术要求，如表面粗糙度、公差等级、特殊工艺要求等" :maxlength="-1" />
					</view>
				</view>
			</template>

			<template v-else>
				<view class="form-card">
					<view class="card-title">工艺信息</view>
					<view class="card-body">
						<view class="form-item">
							<text class="form-label"><text class="required">*</text> 工艺名称</text>
							<input class="form-input" placeholder="请输入工艺名称" />
						</view>
					</view>
				</view>
				<view class="form-card">
					<view class="card-title">
						<text>零件清单</text>
						<button class="add-part-btn" @click="addPart">+ 添加</button>
					</view>
					<view class="card-body">
						<view v-for="(part, i) in parts" :key="i" class="part-row">
							<button class="part-remove" @click="removePart(i)">✕</button>
							<input class="part-input part-name" v-model="part.name" placeholder="零件名称" />
							<input class="part-input part-number" v-model="part.number" placeholder="图号" />
							<input class="part-input part-qty" v-model="part.qty" placeholder="数量" />
						</view>
					</view>
				</view>
			</template>

			<!-- 生成配置 -->
			<view class="form-card config-card">
				<button class="config-header" @click="configOpen = !configOpen">
					<text class="card-title" style="border: none; padding: 0;">生成配置</text>
					<text :class="['config-arrow', configOpen ? 'config-arrow-open' : '']">▼</text>
				</button>
				<view v-if="configOpen" class="config-body slide-down">
					<view class="config-section">
						<text class="config-label">AI 模型</text>
						<view class="config-options">
							<view v-for="m in aiModels" :key="m"
								:class="['config-option', aiModel === m ? 'config-option-active' : '']"
								@click="aiModel = m">{{ m }}</view>
						</view>
					</view>
					<view class="config-section">
						<text class="config-label">检索策略</text>
						<view class="config-options">
							<view v-for="s in searchStrategies" :key="s"
								:class="['config-option', searchStrategy === s ? 'config-option-active' : '']"
								@click="searchStrategy = s">{{ s }}</view>
						</view>
					</view>
					<view class="config-section">
						<text class="config-label">参考示例数</text>
						<view class="config-options">
							<view v-for="n in refOptions" :key="n"
								:class="['config-num-option', refCount === n ? 'config-num-active' : '']"
								@click="refCount = n">{{ n }}</view>
						</view>
					</view>
				</view>
			</view>

			<!-- 预估生成准确率 -->
			<view class="form-card accuracy-card">
				<view class="card-title">预估生成准确率</view>
				<view class="accuracy-body">
					<view class="accuracy-score-wrap">
						<view class="accuracy-circle" :style="{ borderColor: accuracyColor }">
							<text class="accuracy-pct" :style="{ color: accuracyColor }">{{ accuracyPercent }}%</text>
						</view>
					</view>
					<view class="accuracy-info-wrap">
						<view class="accuracy-bar-wrap">
							<view class="accuracy-bar-bg">
								<view class="accuracy-bar-fill" :style="{ width: accuracyPercent + '%', background: accuracyColor }"></view>
							</view>
						</view>
						<text class="accuracy-level" :style="{ color: accuracyColor }">{{ accuracyLevel }}</text>
						<view class="accuracy-details">
							<view v-for="(item, i) in accuracyItems" :key="i" class="accuracy-detail-row">
								<view class="accuracy-dot" :style="{ background: item.done ? '#00875A' : '#E0E6ED' }"></view>
								<text :class="['accuracy-detail-label', item.done ? '' : 'accuracy-detail-miss']">{{ item.label }}</text>
							</view>
						</view>
						<text v-if="accuracyTip" class="accuracy-tip">💡 {{ accuracyTip }}</text>
					</view>
				</view>
			</view>
		</scroll-view>

		<!-- 底部生成按钮 -->
		<view class="form-footer">
			<view class="footer-hint">{{ aiModel }} · {{ searchStrategy }} · {{ refCount }}条参考 · 预估 {{ accuracyPercent }}%</view>
			<button :class="['generate-btn press-feedback', loading ? 'generate-btn-disabled' : '']"
				:disabled="loading" @click="handleGenerate">
				<text v-if="loading" class="spin">⟳</text>
				<text v-if="loading"> 生成中...</text>
				<text v-else>🚀 生成工艺步骤</text>
			</button>
		</view>
	</view>
</template>

<script>
	import { ref, computed } from 'vue'
	import { DOMAIN_CONFIG, MOCK_PROCESSES, MATERIALS, MATERIAL_STATES, AI_MODELS, SEARCH_STRATEGIES } from '@/common/data.js'

	export default {
		setup() {
			const domain = ref('sheet')
			const partNumber = ref('')
			const partName = ref('')
			const showSuggestions = ref(false)
			const material = ref('')
			const materialState = ref('')
			const materialSpec = ref('')
			const materialStd = ref('')
			const techReq = ref('')
			const aiModel = ref('Qwen-Plus')
			const searchStrategy = ref('向量检索')
			const refCount = ref(3)
			const configOpen = ref(true)
			const loading = ref(false)
			const parts = ref([{ name: '', number: '', qty: '1' }])

			const materialOptions = MATERIALS
			const materialStateOptions = MATERIAL_STATES
			const aiModels = AI_MODELS
			const searchStrategies = SEARCH_STRATEGIES
			const refOptions = [1, 3, 5]

			const suggestions = computed(() => MOCK_PROCESSES.map(p => ({ name: p.partName, number: p.partNumber })))

			const filteredSuggestions = computed(() => {
				if (!partName.value) return []
				return suggestions.value.filter(s =>
					s.name.toLowerCase().includes(partName.value.toLowerCase()))
			})

			const isElectrical = computed(() => domain.value === 'avionics' || domain.value === 'ewis')
			const domainConfig = computed(() => DOMAIN_CONFIG[domain.value] || { label: '工艺' })

			// ---- 预估准确率计算 ----
			const accuracyItems = computed(() => [
				{ label: '零件图号', done: !!partNumber.value, weight: 20 },
				{ label: '零件名称', done: !!partName.value, weight: 20 },
				{ label: '材料名称', done: !!material.value, weight: 15 },
				{ label: '材料状态', done: !!materialState.value, weight: 10 },
				{ label: '材料规格', done: !!materialSpec.value, weight: 10 },
				{ label: '材料标准', done: !!materialStd.value, weight: 5 },
				{ label: '技术要求', done: techReq.value.length >= 5, weight: 10 },
				{ label: 'AI模型', done: aiModel.value === 'Qwen-Max' || aiModel.value === 'DeepSeek-V3', weight: 5 },
				{ label: '参考示例', done: refCount.value >= 3, weight: 5 },
			])

			const accuracyPercent = computed(() => {
				const total = accuracyItems.value.reduce((s, i) => s + i.weight, 0)
				const earned = accuracyItems.value.reduce((s, i) => s + (i.done ? i.weight : 0), 0)
				return Math.round((earned / total) * 100)
			})

			const accuracyColor = computed(() => {
				const p = accuracyPercent.value
				if (p >= 80) return '#00875A'
				if (p >= 60) return '#0066CC'
				if (p >= 40) return '#FF8C00'
				return '#B40000'
			})

			const accuracyLevel = computed(() => {
				const p = accuracyPercent.value
				if (p >= 90) return '优秀'
				if (p >= 80) return '良好'
				if (p >= 60) return '一般'
				if (p >= 40) return '较低'
				return '不足'
			})

			const accuracyTip = computed(() => {
				const missed = accuracyItems.value.filter(i => !i.done)
				if (missed.length === 0) return ''
				if (missed.length <= 2) return '补充 ' + missed.map(m => m.label).join('、') + ' 可进一步提高准确率'
				return '填写更多零件和材料信息可有效提高生成准确率'
			})

			function initDomain() {
				const pages = getCurrentPages()
				const cp = pages[pages.length - 1]
				if (cp && cp.$page && cp.$page.options) {
					const d = cp.$page.options.domain
					if (d && DOMAIN_CONFIG[d]) domain.value = d
				}
			}
			initDomain()

			function onSearchInput() { showSuggestions.value = true }
			function onSearchFocus() {
				if (filteredSuggestions.value.length > 0) showSuggestions.value = true
			}
			function onSearchBlur() { setTimeout(() => { showSuggestions.value = false }, 300) }
			function selectSuggestion(s) { partName.value = s.name; partNumber.value = s.number; showSuggestions.value = false }
			function addPart() { parts.value.push({ name: '', number: '', qty: '1' }) }
			function removePart(i) { parts.value = parts.value.filter((_, j) => j !== i) }

			function handleGenerate() {
				if (!isElectrical.value && (!partNumber.value || !partName.value)) {
					uni.showToast({ title: '请填写零件图号和零件名称', icon: 'none' })
					return
				}
				loading.value = true
				setTimeout(() => {
					loading.value = false
					const mp = MOCK_PROCESSES.find(p => p.domain === domain.value) || MOCK_PROCESSES[0]
					uni.showToast({ title: `生成成功！预估准确率 ${accuracyPercent.value}%，共${mp.steps.length}道工序`, icon: 'success' })
					setTimeout(() => uni.navigateTo({ url: '/pages/detail/detail?id=' + mp.id }), 800)
				}, 2200)
			}

			function goBack() { uni.navigateBack() }

			return {
				domain, partNumber, partName, showSuggestions,
				material, materialState, materialSpec, materialStd, techReq,
				aiModel, searchStrategy, refCount, configOpen, loading, parts,
				materialOptions, materialStateOptions, aiModels, searchStrategies, refOptions,
				filteredSuggestions, isElectrical, domainConfig,
				accuracyPercent, accuracyColor, accuracyLevel, accuracyItems, accuracyTip,
				onSearchInput, onSearchFocus, onSearchBlur, selectSuggestion,
				addPart, removePart, handleGenerate, goBack,
			}
		}
	}
</script>

<style scoped>
	.form-page { flex: 1; display: flex; flex-direction: column; background: #F5F8FC; height: 100vh; }

	.form-topbar {
		height: calc(44px + var(--status-bar-height, 0px));
		background: #FFFFFF; border-bottom: 1px solid #E8ECF2;
		display: flex; align-items: center; padding: 0 16px;
		padding-top: var(--status-bar-height, 0px); flex-shrink: 0; position: relative; z-index: 10;
	}
	.topbar-back { background: none; border: none; padding: 4px 8px 4px 0; color: #1A1A2E; line-height: 1; }
	.topbar-back::after { border: none; }
	.back-arrow { font-size: 24px; font-weight: 300; }
	.topbar-title { flex: 1; font-size: 17px; font-weight: 600; color: #1A1A2E; text-align: center; margin-right: 28px; }
	.topbar-right { width: 28px; }

	.form-scroll { flex: 1; padding: 16px 16px 140px; }

	.form-card { background: #FFFFFF; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,51,102,0.06); overflow: hidden; margin-bottom: 12px; }
	.card-title { padding: 12px 16px 10px; font-size: 15px; font-weight: 600; color: #1A1A2E; border-bottom: 1px solid #F0F4F8; display: flex; justify-content: space-between; align-items: center; }
	.card-body { padding: 8px 0; }

	.form-item { padding: 10px 16px; border-bottom: 1px solid #F5F8FC; }
	.form-label { font-size: 13px; color: #666666; margin-bottom: 6px; display: block; }
	.required { color: #B40000; }
	.form-input { width: 100%; border: none; outline: none; font-size: 15px; color: #1A1A2E; background: transparent; padding: 0; min-height: 22px; }
	.form-textarea { width: 100%; border: none; outline: none; font-size: 15px; color: #1A1A2E; background: transparent; padding: 10px 16px; min-height: 80px; line-height: 1.6; box-sizing: border-box; }

	.input-with-search { position: relative; }
	.search-indicator { position: absolute; right: 0; top: 50%; transform: translateY(-50%); color: #999; font-size: 16px; pointer-events: none; }

	.suggestions { position: absolute; top: 100%; left: 0; right: 0; z-index: 100; background: #FFFFFF; border-radius: 8px; margin-top: 4px; box-shadow: 0 4px 20px rgba(0,51,102,0.12); border: 1px solid #E8ECF2; }
	.suggestion-item { padding: 10px 14px; border-bottom: 1px solid #F0F4F8; }
	.sug-name { font-size: 14px; font-weight: 500; color: #1A1A2E; display: block; }
	.sug-number { font-size: 12px; color: #999999; }

	.form-picker { display: flex; align-items: center; justify-content: space-between; padding: 2px 0; }
	.picker-text { font-size: 15px; color: #1A1A2E; }
	.picker-placeholder { color: #C0C0C0; }
	.picker-arrow { font-size: 10px; color: #999; }

	.add-part-btn { background: #E8F0FE; border: none; border-radius: 6px; padding: 4px 12px; font-size: 13px; color: #0066CC; font-weight: 500; line-height: 1.6; }
	.add-part-btn::after { border: none; }
	.part-row { display: flex; gap: 8px; margin: 8px 16px; align-items: center; }
	.part-remove { background: #FFE5E5; border: none; border-radius: 6px; width: 28px; height: 28px; color: #B40000; font-size: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
	.part-remove::after { border: none; }
	.part-input { border: 1px solid #E8ECF2; border-radius: 6px; padding: 6px 8px; font-size: 14px; color: #1A1A2E; background: transparent; }
	.part-name { flex: 2; } .part-number { flex: 1.5; } .part-qty { flex: 0.8; }

	.config-card { margin-bottom: 12px; }
	.config-header { width: 100%; background: none; border: none; padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; line-height: 1.4; }
	.config-header::after { border: none; }
	.config-arrow { font-size: 12px; color: #999; transition: transform 0.2s; }
	.config-arrow-open { transform: rotate(180deg); }
	.config-body { padding: 0 16px 16px; border-top: 1px solid #F0F4F8; }
	.config-section { margin-top: 12px; }
	.config-label { font-size: 13px; color: #666666; margin-bottom: 8px; display: block; }
	.config-options { display: flex; gap: 8px; flex-wrap: wrap; }
	.config-option { padding: 6px 14px; border-radius: 8px; border: 1.5px solid #E8ECF2; font-size: 13px; color: #666666; }
	.config-option-active { background: #E8F4FF; border-color: #0066CC; color: #0066CC; font-weight: 600; }
	.config-num-option { width: 40px; height: 40px; border-radius: 10px; border: 1.5px solid #E8ECF2; display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 700; color: #666666; }
	.config-num-active { background: #0066CC; border-color: #0066CC; color: #FFFFFF; }

	/* 准确率 */
	.accuracy-card { margin-bottom: 12px; }
	.accuracy-body { padding: 16px; display: flex; align-items: center; gap: 16px; }
	.accuracy-score-wrap { flex-shrink: 0; }
	.accuracy-circle { width: 72px; height: 72px; border-radius: 50%; border: 4px solid #00875A; display: flex; align-items: center; justify-content: center; }
	.accuracy-pct { font-size: 20px; font-weight: 800; color: #00875A; }
	.accuracy-info-wrap { flex: 1; min-width: 0; }
	.accuracy-bar-wrap { margin-bottom: 6px; }
	.accuracy-bar-bg { height: 6px; border-radius: 3px; background: #E8ECF2; overflow: hidden; }
	.accuracy-bar-fill { height: 100%; border-radius: 3px; transition: width 0.4s ease; }
	.accuracy-level { font-size: 13px; font-weight: 600; margin-bottom: 10px; display: block; }
	.accuracy-details { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; }
	.accuracy-detail-row { display: flex; align-items: center; gap: 4px; }
	.accuracy-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
	.accuracy-detail-label { font-size: 11px; color: #333333; white-space: nowrap; }
	.accuracy-detail-miss { color: #BBBBBB; }
	.accuracy-tip { font-size: 12px; color: #FF8C00; line-height: 1.5; display: block; margin-top: 4px; }

	.form-footer { position: fixed; bottom: 0; left: 0; right: 0; background: rgba(245,248,252,0.96); backdrop-filter: blur(8px); padding: 10px 16px; padding-bottom: calc(12px + env(safe-area-inset-bottom,0px)); border-top: 1px solid #E8ECF2; }
	.footer-hint { font-size: 12px; color: #999999; margin-bottom: 8px; text-align: center; }
	.generate-btn { width: 100%; padding: 14px; border-radius: 24px; border: none; background: linear-gradient(135deg, #0066CC, #0099FF); color: #FFFFFF; font-size: 16px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 16px rgba(0,102,204,0.35); line-height: 1.4; }
	.generate-btn::after { border: none; }
	.generate-btn-disabled { background: #CCCCCC !important; box-shadow: none !important; }
</style>
