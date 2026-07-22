<template>
	<view class="help-page">
		<view class="help-topbar">
			<button class="topbar-back press-feedback" @click="goBack">
				<text class="back-arrow">‹</text>
			</button>
			<text class="topbar-title">帮助中心</text>
			<view class="topbar-right"></view>
		</view>

		<scroll-view scroll-y class="help-scroll">
			<view v-for="section in sections" :key="section.title" class="help-section">
				<view class="help-section-header">
					<text class="help-section-icon">{{ section.icon }}</text>
					<text class="help-section-title">{{ section.title }}</text>
				</view>
				<view v-for="(item, i) in section.items" :key="i" class="help-item">
					<button class="help-question" @click="toggleItem(section.title, i)">
						<text class="help-q-text">{{ item.q }}</text>
						<text :class="['help-arrow', isOpen(section.title, i) ? 'help-arrow-open' : '']">▼</text>
					</button>
					<view v-if="isOpen(section.title, i)" class="help-answer slide-down">
						<text>{{ item.a }}</text>
					</view>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import { ref } from 'vue'

	const SECTIONS = [
		{
			title: '使用指南', icon: '📘',
			items: [
				{ q: '如何开始生成工艺？', a: '在首页点击"开始生成"或选择领域卡片，填写零件图号、名称及材料信息，点击"生成工艺步骤"即可。' },
				{ q: '支持哪些加工领域？', a: '目前支持钣金工艺、机加工艺、航电装配和EWIS敷设四大领域，后续将持续扩展。' },
				{ q: '如何导出工艺文件？', a: '在工艺详情页点击"导出PDF"按钮，系统将自动生成标准格式的工艺规程PDF文档。' },
			],
		},
		{
			title: '常见问题', icon: '❓',
			items: [
				{ q: '生成的工艺准确性如何？', a: 'AI基于大量历史工艺数据训练，结合您输入的零件信息进行智能推理，准确率可达85%以上，建议工艺师审核后使用。' },
				{ q: '如何选择检索策略？', a: '向量检索适合描述性输入，语义相似度高；字符串匹配适合已知工艺库检索；精确匹配用于图号完全一致的查找。' },
				{ q: '生成失败怎么办？', a: '请检查网络连接，确认输入信息完整，尝试更换AI模型或检索策略后重试。如问题持续，请联系在线客服。' },
			],
		},
		{
			title: '工艺术语说明', icon: '📖',
			items: [
				{ q: '什么是材料状态代码？', a: 'T3/T6等为铝合金热处理状态，T3为固溶+自然时效，T6为固溶+人工时效。O状态为退火态，强度最低但延展性最好。' },
				{ q: 'AMS是什么标准？', a: 'AMS（Aerospace Material Specifications）是航空航天材料规范，由美国汽车工程师学会（SAE）发布，是航空制造业最重要的材料标准体系之一。' },
			],
		},
		{
			title: '更新日志', icon: '🔄',
			items: [
				{ q: 'v1.0.0（2024-01-15）', a: '正式发布版本：支持钣金、机加、航电、EWIS四大领域工艺生成，新增历史记录管理，支持Qwen-Plus/Max及DeepSeek-V3模型。' },
			],
		},
	]

	export default {
		setup() {
			const expanded = ref({})

			function toggleItem(sectionTitle, index) {
				const key = sectionTitle + '-' + index
				if (expanded.value[key]) {
					expanded.value[key] = false
				} else {
					expanded.value = { [key]: true }
				}
			}

			function isOpen(sectionTitle, index) {
				return expanded.value[sectionTitle + '-' + index] || false
			}

			function goBack() {
				uni.navigateBack()
			}

			return { sections: SECTIONS, toggleItem, isOpen, goBack }
		}
	}
</script>

<style scoped>
	.help-page {
		flex: 1;
		display: flex;
		flex-direction: column;
		background: #F5F8FC;
		height: 100vh;
	}

	.help-topbar {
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

	.help-scroll {
		flex: 1;
		padding: 16px 16px 24px;
	}

	.help-section {
		margin-bottom: 12px;
		background: #FFFFFF;
		border-radius: 12px;
		overflow: hidden;
		box-shadow: 0 2px 12px rgba(0, 51, 102, 0.06);
	}

	.help-section-header {
		padding: 12px 16px;
		display: flex;
		align-items: center;
		gap: 8px;
		border-bottom: 1px solid #F5F8FC;
	}

	.help-section-icon { font-size: 16px; }
	.help-section-title { font-size: 15px; font-weight: 600; color: #1A1A2E; }

	.help-item {
		border-bottom: 1px solid #F5F8FC;
	}

	.help-question {
		width: 100%;
		background: none;
		border: none;
		padding: 14px 16px;
		display: flex;
		justify-content: space-between;
		align-items: center;
		text-align: left;
		line-height: 1.4;
	}

	.help-question::after { border: none; }

	.help-q-text {
		font-size: 14px;
		font-weight: 500;
		color: #1A1A2E;
		flex: 1;
		padding-right: 12px;
	}

	.help-arrow {
		font-size: 12px;
		color: #999;
		transition: transform 0.2s;
	}

	.help-arrow-open {
		transform: rotate(180deg);
	}

	.help-answer {
		padding: 0 16px 14px;
		font-size: 13px;
		color: #666666;
		line-height: 1.7;
		background: #F8FAFD;
	}
</style>
