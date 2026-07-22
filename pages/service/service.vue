<template>
	<view class="service-page">
		<!-- 头部 -->
		<view class="service-header">
			<view class="service-topbar">
				<button class="topbar-back press-feedback" @click="goBack">
					<text class="back-arrow">‹</text>
				</button>
				<text class="topbar-title">在线客服</text>
				<view class="topbar-right"></view>
			</view>
			<view class="agent-banner">
				<view class="agent-avatar">🤖</view>
				<view class="agent-info">
					<text class="agent-name">工艺助手</text>
					<view class="agent-status">
						<view class="status-dot"></view>
						<text>在线</text>
					</view>
				</view>
			</view>
		</view>

		<!-- 消息列表 -->
		<scroll-view scroll-y class="message-list" :scroll-top="scrollTop">
			<view
				v-for="msg in messages"
				:key="msg.id"
				:class="['message-item', msg.from === 'user' ? 'message-user' : 'message-agent', 'fade-in-up']"
			>
				<view v-if="msg.from === 'agent'" class="msg-avatar agent-avatar-sm">🤖</view>
				<view class="msg-bubble-wrap">
					<view :class="['msg-bubble', msg.from === 'user' ? 'bubble-user' : 'bubble-agent']">
						<text>{{ msg.text }}</text>
					</view>
					<text class="msg-time">{{ msg.time }}</text>
				</view>
				<view v-if="msg.from === 'user'" class="msg-avatar user-avatar-sm">张</view>
			</view>

			<!-- 输入中 -->
			<view v-if="typing" class="message-item message-agent">
				<view class="msg-avatar agent-avatar-sm">🤖</view>
				<view class="typing-indicator">
					<view class="typing-dot" v-for="i in 3" :key="i" :style="{ animationDelay: (i - 1) * 0.2 + 's' }"></view>
				</view>
			</view>
		</scroll-view>

		<!-- 快捷问题 -->
		<scroll-view scroll-x class="quick-questions" v-if="messages.length <= 2">
			<view class="qq-row">
				<button
					v-for="q in quickQuestions"
					:key="q"
					class="qq-btn"
					@click="sendMessage(q)"
				>{{ q }}</button>
			</view>
		</scroll-view>

		<!-- 输入框 -->
		<view class="input-bar">
			<input
				class="msg-input"
				v-model="inputText"
				placeholder="输入问题..."
				:confirm-type="'send'"
				@confirm="sendMessage(inputText)"
			/>
			<button
				:class="['send-btn', inputText.trim() ? 'send-btn-active' : '']"
				:disabled="!inputText.trim()"
				@click="sendMessage(inputText)"
			>
				<text>➤</text>
			</button>
		</view>
	</view>
</template>

<script>
	import { ref } from 'vue'
	import { AUTO_REPLIES } from '@/common/data.js'

	const QUICK_QUESTIONS = ['如何选择检索策略？', '支持哪些加工领域？', '如何导出工艺文件？', '生成失败怎么办？']

	function getTime() {
		const d = new Date()
		return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
	}

	export default {
		setup() {
			const messages = ref([
				{
					id: 1, from: 'agent', time: getTime(),
					text: '您好！我是工艺智能助手，很高兴为您服务。请问有什么可以帮助您的？',
				},
			])
			const inputText = ref('')
			const typing = ref(false)
			const scrollTop = ref(0)
			const quickQuestions = QUICK_QUESTIONS

			let nextId = 2

			function sendMessage(text) {
				if (!text.trim()) return
				const userMsg = { id: nextId++, from: 'user', text: text.trim(), time: getTime() }
				messages.value.push(userMsg)
				inputText.value = ''
				typing.value = true

				const replyText = AUTO_REPLIES[text.trim()] || '感谢您的提问！您的问题已记录，工艺专家将在工作时间（周一至周五 9:00-18:00）为您详细解答。如需紧急支持，请拨打服务热线：400-888-0001。'

				setTimeout(() => {
					typing.value = false
					messages.value.push({ id: nextId++, from: 'agent', text: replyText, time: getTime() })
				}, 1200)
			}

			function goBack() {
				uni.navigateBack()
			}

			return { messages, inputText, typing, scrollTop, quickQuestions, sendMessage, goBack }
		}
	}
</script>

<style scoped>
	.service-page {
		flex: 1;
		display: flex;
		flex-direction: column;
		background: #F5F8FC;
		height: 100vh;
	}

	/* Header */
	.service-header {
		background: #FFFFFF;
		border-bottom: 1px solid #E8ECF2;
		flex-shrink: 0;
	}

	.service-topbar {
		height: calc(44px + var(--status-bar-height, 0px));
		display: flex;
		align-items: center;
		padding: 0 16px;
		padding-top: var(--status-bar-height, 0px);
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
	}

	.topbar-right { width: 28px; }

	.agent-banner {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 0 16px 14px;
	}

	.agent-avatar {
		width: 40px;
		height: 40px;
		border-radius: 50%;
		background: linear-gradient(135deg, #0066CC, #0099FF);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
	}

	.agent-info {
		display: flex;
		flex-direction: column;
	}

	.agent-name {
		font-size: 15px;
		font-weight: 600;
		color: #1A1A2E;
	}

	.agent-status {
		display: flex;
		align-items: center;
		gap: 4px;
		font-size: 12px;
		color: #00875A;
	}

	.status-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: #00875A;
	}

	/* Messages */
	.message-list {
		flex: 1;
		padding: 16px 16px 8px;
	}

	.message-item {
		display: flex;
		gap: 10px;
		margin-bottom: 16px;
	}

	.message-user {
		justify-content: flex-end;
	}

	.message-agent {
		justify-content: flex-start;
	}

	.msg-avatar {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 16px;
		flex-shrink: 0;
		margin-top: 4px;
	}

	.agent-avatar-sm {
		background: linear-gradient(135deg, #0066CC, #0099FF);
	}

	.user-avatar-sm {
		background: #003366;
		color: #FFFFFF;
		font-size: 14px;
		font-weight: 700;
	}

	.msg-bubble-wrap {
		max-width: 72%;
	}

	.msg-bubble {
		padding: 10px 14px;
		font-size: 14px;
		line-height: 1.6;
		box-shadow: 0 2px 8px rgba(0, 51, 102, 0.08);
		white-space: pre-wrap;
	}

	.bubble-user {
		border-radius: 16px 4px 16px 16px;
		background: linear-gradient(135deg, #0066CC, #0099FF);
		color: #FFFFFF;
	}

	.bubble-agent {
		border-radius: 4px 16px 16px 16px;
		background: #FFFFFF;
		color: #1A1A2E;
	}

	.msg-time {
		font-size: 11px;
		color: #BBBBBB;
		margin-top: 4px;
		display: block;
		text-align: right;
	}

	.message-user .msg-time {
		text-align: right;
	}

	/* Typing */
	.typing-indicator {
		padding: 10px 16px;
		background: #FFFFFF;
		border-radius: 4px 16px 16px 16px;
		box-shadow: 0 2px 8px rgba(0, 51, 102, 0.08);
		display: flex;
		gap: 4px;
		align-items: center;
		height: 16px;
	}

	.typing-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: #0066CC;
		opacity: 0.5;
		animation: shimmer 1.2s infinite;
	}

	/* Quick Questions */
	.quick-questions {
		padding: 8px 16px;
		flex-shrink: 0;
		white-space: nowrap;
	}

	.qq-row {
		display: flex;
		gap: 8px;
	}

	.qq-btn {
		padding: 6px 12px;
		border-radius: 16px;
		border: 1.5px solid #0066CC;
		background: #E8F4FF;
		color: #0066CC;
		font-size: 12px;
		font-weight: 500;
		flex-shrink: 0;
		white-space: nowrap;
		line-height: 1.6;
	}

	.qq-btn::after { border: none; }

	/* Input */
	.input-bar {
		padding: 10px 16px;
		padding-bottom: calc(12px + env(safe-area-inset-bottom, 0px));
		background: #FFFFFF;
		border-top: 1px solid #E8ECF2;
		display: flex;
		gap: 10px;
		flex-shrink: 0;
	}

	.msg-input {
		flex: 1;
		padding: 10px 14px;
		border: 1.5px solid #E8ECF2;
		border-radius: 20px;
		outline: none;
		font-size: 14px;
		color: #1A1A2E;
		background: #F5F8FC;
		min-height: 22px;
	}

	.send-btn {
		width: 42px;
		height: 42px;
		border-radius: 50%;
		border: none;
		background: #E8ECF2;
		color: #AAAAAA;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		line-height: 1;
		padding: 0;
		font-size: 18px;
	}

	.send-btn::after { border: none; }

	.send-btn-active {
		background: linear-gradient(135deg, #0066CC, #0099FF) !important;
		color: #FFFFFF !important;
	}
</style>
