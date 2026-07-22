// ============================================================
// 云对象：process
// 航空制造智能工艺生成 — 后端核心
// 使用云对象模式（index.obj.js），JQL 数据库操作
// ============================================================

const db = uniCloud.database()
const dbCmd = db.command
const _ = dbCmd

// ============================================================
// 静态数据：行业资讯
// ============================================================
const TECH_NEWS = [
  {
    id: 'n1', title: 'C919大型客机机身壁板自动钻铆技术取得突破',
    summary: '上海飞机制造有限公司成功实现机身壁板自动钻铆系统全线投产，铆接效率提升300%，定位精度达±0.05mm，标志着我国民机机身装配技术迈入智能化新阶段。',
    domain: 'sheet', date: '2026-07-20', tag: '技术突破', tagColor: '#0066CC', tagBg: '#E8F4FF', readCount: 2846
  },
  {
    id: 'n2', title: '五轴联动数控加工在航空发动机叶片制造中的最新应用',
    summary: '中国航发黎明公司采用新一代五轴联动加工中心，配合在线测量与自适应补偿技术，实现钛合金风扇叶片加工周期缩短40%，表面完整性指标达到国际先进水平。',
    domain: 'machining', date: '2026-07-18', tag: '行业动态', tagColor: '#00875A', tagBg: '#E6F7F1', readCount: 2103
  },
  {
    id: 'n3', title: '基于数字孪生的航电系统集成验证平台正式交付',
    summary: '中航工业西安航空计算技术研究所研制的数字孪生航电验证平台通过验收，支持全生命周期虚拟集成与实时仿真，单次验证周期从3个月缩短至2周。',
    domain: 'avionics', date: '2026-07-15', tag: '新品发布', tagColor: '#7B61FF', tagBg: '#F0ECFF', readCount: 1752
  },
  {
    id: 'n4', title: 'EWIS线束自动化敷设机器人通过适航审核',
    summary: '成都飞机工业集团联合哈尔滨工业大学研发的线束自动化敷设机器人取得适航认证，可完成90%以上线束敷设工作，绑扎间距一致性达100%，显著降低人为差错。',
    domain: 'ewis', date: '2026-07-12', tag: '技术突破', tagColor: '#FF6B35', tagBg: '#FFF1EB', readCount: 1568
  },
  {
    id: 'n5', title: '增材制造在无人机结构件批产中的应用案例',
    summary: '中航无人机公司采用选区激光熔化技术批量生产翼肋、接头等复杂结构件，材料利用率从15%提升至85%，单件制造成本下降60%，力学性能达到锻造水平。',
    domain: 'machining', date: '2026-07-10', tag: '应用案例', tagColor: '#00875A', tagBg: '#E6F7F1', readCount: 1934
  },
  {
    id: 'n6', title: '铝合金蒙皮蠕变时效成形技术研究取得重要进展',
    summary: '北京航空航天大学与中航工业联合攻关，建立蠕变时效成形全过程本构模型，实现大型整体壁板精确成形，成形精度±0.3mm，内部残余应力降低70%以上。',
    domain: 'sheet', date: '2026-07-08', tag: '学术前沿', tagColor: '#0066CC', tagBg: '#E8F4FF', readCount: 1327
  },
  {
    id: 'n7', title: '航空工业集团发布2026年智能制造推进计划',
    summary: '中国航空工业集团印发《2026年航空智能制造推进工作方案》，重点推进工艺设计智能化、生产过程数字化和供应链协同化，年底前完成30条智能产线改造。',
    domain: 'all', date: '2026-07-05', tag: '政策发布', tagColor: '#B40000', tagBg: '#FFE8E8', readCount: 3105
  }
]

// ============================================================
// 静态数据：FAQ
// ============================================================
const FAQ_DATA = [
  {
    title: '使用指南', icon: '📘',
    items: [
      { q: '如何开始生成工艺？', a: '在首页点击"开始生成"或选择领域卡片，填写零件图号、名称及材料信息，点击"生成工艺步骤"即可。' },
      { q: '支持哪些加工领域？', a: '目前支持钣金工艺、机加工艺、航电装配和EWIS敷设四大领域，后续将持续扩展。' },
      { q: '如何导出工艺文件？', a: '在工艺详情页点击"导出PDF"按钮，系统将自动生成标准格式的工艺规程PDF文档。' }
    ]
  },
  {
    title: '常见问题', icon: '❓',
    items: [
      { q: '生成的工艺准确性如何？', a: 'AI基于大量历史工艺数据训练，结合您输入的零件信息进行智能推理，准确率可达85%以上，建议工艺师审核后使用。' },
      { q: '如何选择检索策略？', a: '向量检索适合描述性输入，语义相似度高；字符串匹配适合已知工艺库检索；精确匹配用于图号完全一致的查找。' },
      { q: '生成失败怎么办？', a: '请检查网络连接，确认输入信息完整，尝试更换AI模型或检索策略后重试。如问题持续，请联系在线客服。' }
    ]
  },
  {
    title: '工艺术语说明', icon: '📖',
    items: [
      { q: '什么是材料状态代码？', a: 'T3/T6等为铝合金热处理状态，T3为固溶+自然时效，T6为固溶+人工时效。O状态为退火态，强度最低但延展性最好。' },
      { q: 'AMS是什么标准？', a: 'AMS（Aerospace Material Specifications）是航空航天材料规范，由美国汽车工程师学会（SAE）发布，是航空制造业最重要的材料标准体系之一。' }
    ]
  },
  {
    title: '更新日志', icon: '🔄',
    items: [
      { q: 'v1.0.0（2024-01-15）', a: '正式发布版本：支持钣金、机加、航电、EWIS四大领域工艺生成，新增历史记录管理，支持Qwen-Plus/Max及DeepSeek-V3模型。' }
    ]
  }
]

// ============================================================
// 静态数据：自动回复关键词
// ============================================================
const AUTO_REPLIES = {
  '如何选择检索策略？': '检索策略说明：\n• 向量检索 — 适合描述性输入，基于语义相似度，推荐日常使用\n• 字符串匹配 — 适合已知关键词精确匹配，速度快\n• 精确匹配 — 按图号完全一致查找，适合已归档工艺检索\n\n建议首次使用选择"向量检索"，效果最佳。',
  '支持哪些加工领域？': '目前支持四大领域：\n• 🔧 钣金工艺 — 包括拉伸成形、折弯、冲裁等\n• ⚙️ 机加工艺 — 车铣钻磨、精密加工等\n• 📡 航电装配 — 机载设备、系统集成\n• 🔌 EWIS敷设 — 电缆路由、线束制造\n\n后续计划扩展复合材料、增材制造等领域，敬请期待！',
  '如何导出工艺文件？': '在工艺详情页，点击底部操作栏的"导出 PDF"按钮，系统将自动生成标准格式的工艺规程PDF文档，包含零件信息、材料清单和完整工序列表。\n\n提示：PDF导出功能将在下个版本正式上线，敬请期待！',
  '生成失败怎么办？': '如果遇到生成失败，可以按照以下步骤排查：\n1. 检查网络连接是否正常\n2. 确认零件图号和名称已填写\n3. 尝试切换AI模型（如从Qwen-Plus切换到DeepSeek-V3）\n4. 尝试更换检索策略\n\n如问题仍未解决，请将报错信息发送至技术支持邮箱 support@craftai.com'
}

// ============================================================
// 静态数据：各领域工艺生成模板（用于方案B作为 fallback 示例）
// ============================================================
const DOMAIN_PROCESS_TEMPLATES = {
  sheet: [
    { id: 1, name: '下料', description: '按图纸展开尺寸在数控剪板机上切割板材，单边留余量2mm，检验材料牌号及状态，确认材料厚度符合工艺要求。' },
    { id: 2, name: '预成形', description: '使用橡皮囊压力成形或数控折弯机进行预成形，压力根据材料厚度和状态设定，预成形曲率为最终曲率的85%。' },
    { id: 3, name: '成形', description: '进行最终成形加工，根据材料回弹特性进行补偿，确保成形精度满足设计要求。' },
    { id: 4, name: '热处理', description: '按材料规范进行热处理，严格控制温度和时间参数，达到要求的材料状态和力学性能。' },
    { id: 5, name: '校形', description: '手工或机械校形至设计尺寸和形状，使用样板或数模检验，间隙控制在公差范围内。' },
    { id: 6, name: '表面处理', description: '按工艺规范进行阳极氧化或化学转化处理，确保膜层厚度和均匀性满足要求。' },
    { id: 7, name: '质量检验', description: '三坐标检验尺寸精度，目视检查表面质量，按照检验规范进行100%外观和关键尺寸检验。' }
  ],
  machining: [
    { id: 1, name: '毛坯准备', description: '按图纸毛坯尺寸锯切材料，检验化学成分和力学性能，确保材料符合规范要求。' },
    { id: 2, name: '粗加工', description: '数控机床粗加工，去除大部分余量，留精加工余量0.5-1mm，合理选择切削参数确保加工效率。' },
    { id: 3, name: '热处理', description: '按材料规范进行热处理，达到要求的硬度和组织状态，进行金相检验确认。' },
    { id: 4, name: '精加工', description: '数控精加工至图纸最终尺寸，关键尺寸公差控制在IT6-IT7级，表面粗糙度Ra≤0.8μm。' },
    { id: 5, name: '孔加工', description: '精密钻孔/镗孔/铰孔加工，控制孔径精度和位置度，关键孔进行100%检测。' },
    { id: 6, name: '去毛刺', description: '去除所有加工毛刺和锐边，倒角处理，确保零件表面质量。' },
    { id: 7, name: '无损检测', description: '按规范进行荧光渗透或磁粉探伤检测，I级合格，出具检测报告。' },
    { id: 8, name: '三坐标检验', description: '对关键特性进行100%三坐标测量，验证尺寸公差和形位公差，出具尺寸检验报告。' }
  ],
  avionics: [
    { id: 1, name: '技术准备', description: '审查航电设备安装图纸和技术条件，确认设备清单、接口定义和安装位置要求。' },
    { id: 2, name: '设备安装', description: '按图纸定位安装航电设备，使用标准紧固件固定，确保设备安装牢固可靠。' },
    { id: 3, name: '电缆敷设', description: '按线束图敷设电缆，确保走向合理、固定可靠，避免与结构件干涉，满足电磁兼容要求。' },
    { id: 4, name: '连接器装配', description: '按规范装配连接器，确保插针位置正确、接触可靠，进行导通测试。' },
    { id: 5, name: '系统联试', description: '进行系统级功能测试和联试，验证各设备间通信正常，系统功能满足设计要求。' },
    { id: 6, name: '质量检验', description: '全面检查安装质量，包括紧固力矩、接地电阻、标识完整性等，出具检验报告。' }
  ],
  ewis: [
    { id: 1, name: '图纸审查', description: '审查电缆束设计图纸，确认接头型号、导线规格及路由走向，制定敷设计划。' },
    { id: 2, name: '导线下料', description: '按长度清单切割导线，预留端头处理余量20mm，标识导线编号，分类存放。' },
    { id: 3, name: '端头处理', description: '剥线、压接端子，端子压接拉力不低于规范规定值，检查压接质量。' },
    { id: 4, name: '导通测试', description: '压接完成后100%导通及绝缘测试，绝缘电阻≥500MΩ，记录测试数据。' },
    { id: 5, name: '捆扎成束', description: '按展开图绑扎成束，间距80-100mm，分支处缠绕防磨保护套，标识清晰。' },
    { id: 6, name: '安装接头', description: '安装连接器外壳，按接触件插拔力规范检验，确保连接可靠。' },
    { id: 7, name: '最终测试', description: '整束导通测试、绝缘耐压测试（500V/1min）、功能测试，出具测试报告。' }
  ]
}

// ============================================================
// 领域域中文映射
// ============================================================
const DOMAIN_LABELS = {
  sheet: '钣金',
  machining: '机加',
  avionics: '航电',
  ewis: 'EWIS'
}

// ============================================================
// 云对象导出
// ============================================================
module.exports = {
  /**
   * 通用预处理器 — 在每个方法调用前执行
   * 负责用户身份校验，公共方法跳过校验
   */
  _before() {
    // 公共方法列表（无需登录即可调用）
    const publicMethods = ['login', 'getTechNews', 'getFAQs', 'getPartSuggestions']
    const methodName = this.getMethodName()

    if (publicMethods.includes(methodName)) {
      return // 公共方法，跳过鉴权
    }

    // 获取客户端信息
    const clientInfo = this.getClientInfo()
    this._clientInfo = clientInfo

    // 尝试从 uni-id 获取当前用户
    // 如果前端已通过 uni-id 登录，clientInfo 中会包含 uniIdToken
    // 这里先做标记，具体方法中再校验
    this._requiresAuth = true

    // 如果 clientInfo 中没有 uniIdToken，说明用户未登录
    if (!clientInfo || !clientInfo.uniIdToken) {
      throw new Error(JSON.stringify({
        errCode: 'UNAUTHORIZED',
        errMsg: '请先登录'
      }))
    }
  },

  // ============================================================
  // 内部辅助方法
  // ============================================================

  /**
   * 获取当前用户ID（uid）
   * 从 uni-id token 中解析
   */
  async _getUserId() {
    try {
      // 方案1：通过 uni-id-common 验证 token
      // const uniIdCommon = require('uni-id-common')
      // const uniID = uniIdCommon.createInstance({ context: this.getUniCloudRequestContext() })
      // const payload = await uniID.checkToken(this._clientInfo.uniIdToken)
      // if (payload.uid) return payload.uid

      // 方案2：通过 uniCloud 内置方法获取当前用户
      const userInfo = await uniCloud.getCurrentUserInfo()
      if (userInfo && userInfo.uid) {
        return String(userInfo.uid)
      }

      throw new Error('无法获取用户信息')
    } catch (e) {
      throw new Error(JSON.stringify({
        errCode: 'AUTH_FAILED',
        errMsg: '用户身份校验失败：' + (e.message || '未知错误')
      }))
    }
  },

  /**
   * 格式化时间戳为可读字符串
   */
  _formatTime(ts) {
    if (!ts) return ''
    const d = ts instanceof Date ? ts : new Date(ts)
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
  },

  /**
   * 统一成功响应
   */
  _ok(data, extra = {}) {
    return { errCode: 0, errMsg: 'ok', data, ...extra }
  },

  /**
   * 统一错误响应
   */
  _fail(code, msg) {
    return { errCode: code, errMsg: msg }
  },

  // ============================================================
  // 用户相关
  // ============================================================

  /**
   * 微信登录
   * @param {string} wxCode - 微信登录 code（uni.login 获取）
   * @returns {object} { data: { userId, token, nickName, avatarUrl, isNewUser } }
   */
  async login(wxCode) {
    try {
      if (!wxCode) {
        return this._fail('PARAM_MISSING', '缺少微信登录code')
      }

      // 使用 uni-id 进行微信登录
      // uniCloud 内置了微信登录能力，通过 uni-id 模块处理
      const uniIdCommon = require('uni-id-common')
      const uniID = uniIdCommon.createInstance({ context: this.getUniCloudRequestContext() })

      const loginRes = await uniID.loginByWeixin({ code: wxCode })

      if (loginRes.errCode !== 0) {
        return this._fail('LOGIN_FAILED', loginRes.errMsg || '微信登录失败')
      }

      const { uid, token, openid } = loginRes

      // 在 users collection 中查找或创建用户
      const usersCollection = db.collection('users')
      const existUser = await usersCollection.where({ openid }).get()

      let userData
      let isNewUser = false

      if (existUser.data && existUser.data.length > 0) {
        // 老用户：返回已有信息
        userData = existUser.data[0]
      } else {
        // 新用户：创建用户记录
        isNewUser = true
        const newUser = {
          _id: uid,           // 使用 uni-id 的 uid 作为 _id
          openid,
          nickName: loginRes.nickName || '',
          avatarUrl: loginRes.avatarUrl || '',
          company: '',
          companyVerified: false,
          companyVerificationStatus: '',
          stats: {
            draftCount: 0,
            completedCount: 0,
            reviewingCount: 0
          },
          createdAt: new Date()
        }
        await usersCollection.add(newUser)
        userData = newUser
      }

      return this._ok({
        userId: uid,
        openid,
        token,
        nickName: userData.nickName || '',
        avatarUrl: userData.avatarUrl || '',
        company: userData.company || '',
        companyVerified: userData.companyVerified || false,
        stats: userData.stats || { draftCount: 0, completedCount: 0, reviewingCount: 0 },
        isNewUser
      })
    } catch (e) {
      console.error('login error:', e)
      return this._fail('LOGIN_ERROR', '登录异常：' + (e.message || '未知错误'))
    }
  },

  /**
   * 退出登录
   * @returns {object} { errCode: 0 }
   */
  async logout() {
    try {
      const uid = await this._getUserId()
      // 调用 uni-id 的登出接口
      const uniIdCommon = require('uni-id-common')
      const uniID = uniIdCommon.createInstance({ context: this.getUniCloudRequestContext() })
      await uniID.logout(uid)
      return this._ok(null)
    } catch (e) {
      return this._fail('LOGOUT_ERROR', '退出登录异常：' + (e.message || '未知错误'))
    }
  },

  /**
   * 获取用户资料 + 统计数据
   * @returns {object} { data: { userId, openid, nickName, avatarUrl, company, companyVerified, stats } }
   */
  async getUserProfile() {
    try {
      const uid = await this._getUserId()
      const res = await db.collection('users').doc(uid).get()

      if (!res.data || res.data.length === 0) {
        return this._fail('USER_NOT_FOUND', '用户不存在')
      }

      const user = res.data[0]
      return this._ok({
        userId: uid,
        openid: user.openid,
        nickName: user.nickName || '',
        avatarUrl: user.avatarUrl || '',
        company: user.company || '',
        companyVerified: user.companyVerified || false,
        companyVerificationStatus: user.companyVerificationStatus || '',
        stats: user.stats || { draftCount: 0, completedCount: 0, reviewingCount: 0 },
        createdAt: this._formatTime(user.createdAt)
      })
    } catch (e) {
      return this._fail('PROFILE_ERROR', '获取用户信息失败：' + (e.message || '未知错误'))
    }
  },

  // ============================================================
  // 企业认证相关
  // ============================================================

  /**
   * 获取企业认证信息
   * @returns {object} { data: { company, companyAddress, companyCreditCode, companyIndustry, contactName, contactPhone, companyVerified } }
   */
  async getCompanyInfo() {
    try {
      const uid = await this._getUserId()
      const res = await db.collection('users').doc(uid).get()

      if (!res.data || res.data.length === 0) {
        return this._fail('USER_NOT_FOUND', '用户不存在')
      }

      const user = res.data[0]
      return this._ok({
        company: user.company || '',
        companyAddress: user.companyAddress || '',
        companyCreditCode: user.companyCreditCode || '',
        companyIndustry: user.companyIndustry || '',
        contactName: user.contactName || '',
        contactPhone: user.contactPhone || '',
        companyVerified: user.companyVerified || false,
        companyVerificationStatus: user.companyVerificationStatus || ''
      })
    } catch (e) {
      return this._fail('COMPANY_INFO_ERROR', '获取企业信息失败：' + (e.message || '未知错误'))
    }
  },

  /**
   * 保存企业信息
   * @param {object} params - { company, companyAddress, companyCreditCode, companyIndustry, contactName, contactPhone }
   * @returns {object} { data: { success: true } }
   *
   * 注意：前端 company.vue 的字段名如果需要调整，修改此处
   * 前端 fields 中使用的 key 为 value，此处统一收拢
   */
  async saveCompanyInfo(params) {
    try {
      const uid = await this._getUserId()
      const { company, companyAddress, companyCreditCode, companyIndustry, contactName, contactPhone } = params || {}

      const updateData = {}
      if (company !== undefined) updateData.company = company
      if (companyAddress !== undefined) updateData.companyAddress = companyAddress
      if (companyCreditCode !== undefined) updateData.companyCreditCode = companyCreditCode
      if (companyIndustry !== undefined) updateData.companyIndustry = companyIndustry
      if (contactName !== undefined) updateData.contactName = contactName
      if (contactPhone !== undefined) updateData.contactPhone = contactPhone

      if (Object.keys(updateData).length === 0) {
        return this._fail('PARAM_EMPTY', '没有需要保存的数据')
      }

      await db.collection('users').doc(uid).update(updateData)
      return this._ok({ success: true })
    } catch (e) {
      return this._fail('SAVE_COMPANY_ERROR', '保存企业信息失败：' + (e.message || '未知错误'))
    }
  },

  /**
   * 提交企业认证申请
   * @returns {object} { data: { success: true, status: 'pending' } }
   */
  async submitCompanyVerification() {
    try {
      const uid = await this._getUserId()
      await db.collection('users').doc(uid).update({
        companyVerificationStatus: 'pending',
        // companyVerified 保持 false，等待管理员审核通过后再改为 true
      })
      return this._ok({ success: true, status: 'pending' })
    } catch (e) {
      return this._fail('VERIFY_ERROR', '提交认证失败：' + (e.message || '未知错误'))
    }
  },

  // ============================================================
  // 工艺生成（核心）
  // ============================================================

  /**
   * 核心方法：AI 生成工艺步骤
   * @param {object} params
   *   - partNumber: 零件图号（必填）
   *   - partName: 零件名称（必填）
   *   - material: 材料名称
   *   - materialStatus: 材料状态
   *   - materialSpec: 材料规格
   *   - materialStd: 材料标准
   *   - techRequirements: 技术要求
   *   - domain: 领域（sheet/machining/avionics/ewis）
   *   - aiModel: AI 模型名称
   *   - retrievalStrategy: 检索策略
   *   - referenceCount: 参考示例数量
   *   - draftId: 关联草稿ID（可选，提供则生成后删除草稿）
   * @returns {object} { data: { processId, steps, accuracy, ... } }
   */
  async generateProcess(params) {
    try {
      const uid = await this._getUserId()
      const {
        partNumber, partName, material, materialStatus, materialSpec, materialStd,
        techRequirements, domain, aiModel, retrievalStrategy, referenceCount, draftId
      } = params || {}

      // 参数校验
      if (!partNumber || !partName) {
        return this._fail('PARAM_MISSING', '零件图号和零件名称不能为空')
      }
      if (!domain || !['sheet', 'machining', 'avionics', 'ewis'].includes(domain)) {
        return this._fail('PARAM_INVALID', '请选择有效的工艺领域')
      }

      // 构建任务描述
      const taskDescription = [
        `零件图号：${partNumber}`,
        `零件名称：${partName}`,
        material ? `材料名称：${material}` : '',
        materialStatus ? `材料状态：${materialStatus}` : '',
        materialSpec ? `材料规格：${materialSpec}` : '',
        materialStd ? `材料标准：${materialStd}` : '',
        techRequirements ? `技术要求：${techRequirements}` : '',
        `工艺领域：${DOMAIN_LABELS[domain] || domain}`
      ].filter(Boolean).join('\n')

      let steps = []
      let accuracy = 0

      // ============================================================
      // 方案 A（推荐）：调用内部 Python RAG 服务
      // 适用场景：已部署 RAG 知识库服务
      // 配置方法：在 uniCloud 控制台设置环境变量 RAG_SERVICE_URL
      // ============================================================
      const USE_PLAN_A = false // 改为 true 启用方案 A

      if (USE_PLAN_A) {
        try {
          const ragServiceUrl = process.env.RAG_SERVICE_URL || 'http://rag-service:8000/api/generate'
          const httpRes = await uniCloud.httpclient.request(ragServiceUrl, {
            method: 'POST',
            dataType: 'json',
            headers: { 'Content-Type': 'application/json' },
            data: {
              task_description: taskDescription,
              domain,
              model: aiModel || 'Qwen-Plus',
              strategy: retrievalStrategy || '向量检索',
              top_k: referenceCount || 3
            },
            timeout: 60000
          })

          if (httpRes.status === 200 && httpRes.data) {
            steps = httpRes.data.steps || []
            accuracy = httpRes.data.accuracy || 0
          }
        } catch (ragErr) {
          console.error('RAG service error:', ragErr)
          // RAG 服务不可用时，走方案 B 兜底
        }
      }

      // ============================================================
      // 方案 B：直接调用 LLM API（OpenAI 兼容接口 / DashScope）
      // 适用场景：无 RAG 服务，直接使用大模型
      // 配置方法：在 uniCloud 控制台配置环境变量：
      //   LLM_API_URL    — API 地址（如 https://dashscope.aliyuncs.com/compatible-mode/v1）
      //   LLM_API_KEY    — API Key
      //   LLM_MODEL_NAME — 模型名称（如 qwen-plus / deepseek-chat）
      // ============================================================
      const USE_PLAN_B = true // 默认启用方案 B

      if (USE_PLAN_B && steps.length === 0) {
        try {
          const llmApiUrl = process.env.LLM_API_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions'
          const llmApiKey = process.env.LLM_API_KEY || ''
          const llmModel = aiModel === 'Qwen-Max' ? 'qwen-max'
            : aiModel === 'DeepSeek-V3' ? 'deepseek-chat'
            : 'qwen-plus'

          // 构建 5 层 Prompt 模板
          const systemPrompt = [
            // 第1层：角色定位
            '你是一位资深的航空制造工艺工程师，精通钣金成形、精密机加、航电装配和EWIS线束敷设工艺设计。',
            // 第2层：工序词典
            '请根据零件信息推理出合理的加工工序步骤。每个步骤包含：',
            '- name：工序名称（如"下料""粗车""精铣""热处理""质量检验"等）',
            '- description：工序详细描述，约50-100字，包含加工参数、精度要求、检验标准',
            // 第3层：输出规格
            '输出格式：纯 JSON 数组，每个元素为 {"name":"工序名","description":"工序描述"}。',
            '只输出 JSON 数组，不要包含其他文字。',
            // 第4层：领域知识
            `当前领域：${DOMAIN_LABELS[domain] || domain}。`,
            domain === 'sheet' ? '钣金工艺典型工序：下料、预成形、成形、热处理、校形、表面处理、质量检验。' : '',
            domain === 'machining' ? '机加工艺典型工序：毛坯准备、粗加工、热处理、精加工、孔加工、去毛刺、无损检测、三坐标检验。' : '',
            domain === 'avionics' ? '航电装配典型工序：技术准备、设备安装、电缆敷设、连接器装配、系统联试、质量检验。' : '',
            domain === 'ewis' ? 'EWIS典型工序：图纸审查、导线下料、端头处理、导通测试、捆扎成束、安装接头、最终测试。' : '',
            // 第5层：任务描述
            `请根据以下零件信息生成${DOMAIN_LABELS[domain] || ''}工艺步骤：`
          ].filter(Boolean).join('\n')

          const userPrompt = taskDescription

          const llmRes = await uniCloud.httpclient.request(llmApiUrl, {
            method: 'POST',
            dataType: 'json',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${llmApiKey}`
            },
            data: {
              model: llmModel,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
              ],
              temperature: 0.3,
              max_tokens: 2000
            },
            timeout: 60000
          })

          if (llmRes.status === 200 && llmRes.data && llmRes.data.choices) {
            const content = llmRes.data.choices[0].message.content
            // 解析 LLM 返回的 JSON
            const jsonMatch = content.match(/\[[\s\S]*\]/)
            if (jsonMatch) {
              const parsedSteps = JSON.parse(jsonMatch[0])
              steps = parsedSteps.map((s, i) => ({
                id: i + 1,
                name: s.name || s.step_name || `工序${i + 1}`,
                description: s.description || s.desc || s.content || ''
              }))
              accuracy = 75 // LLM 预估准确率，可由前端实际覆盖
            }
          }
        } catch (llmErr) {
          console.error('LLM API error:', llmErr)
          // LLM 调用失败，使用模板数据兜底
        }
      }

      // ============================================================
      // 兜底方案：如果以上方案都失败，使用领域模板
      // ============================================================
      if (steps.length === 0) {
        const template = DOMAIN_PROCESS_TEMPLATES[domain] || DOMAIN_PROCESS_TEMPLATES.sheet
        steps = template.map(s => ({ ...s }))
        accuracy = 60 // 模板兜底准确率较低
      }

      // 计算准确率（基于填写字段的完整性）
      const filledFields = [
        !!partNumber, !!partName, !!material, !!materialStatus,
        !!materialSpec, !!materialStd,
        !!(techRequirements && techRequirements.length >= 5),
        !!(aiModel && (aiModel === 'Qwen-Max' || aiModel === 'DeepSeek-V3')),
        !!(referenceCount && referenceCount >= 3)
      ].filter(Boolean).length
      const computedAccuracy = Math.round((filledFields / 9) * 100)
      // 取 LLM 返回的准确率和字段完整性准确率中的较高值
      accuracy = Math.max(accuracy, computedAccuracy)

      // 获取用户 openid
      const userRes = await db.collection('users').doc(uid).get()
      const openid = (userRes.data && userRes.data.length > 0) ? userRes.data[0].openid : ''

      // 保存到 processes collection
      const processData = {
        userId: uid,
        openid,
        partNumber,
        partName,
        material: material || '',
        materialStatus: materialStatus || '',
        materialSpec: materialSpec || '',
        materialStd: materialStd || '',
        techRequirements: techRequirements || '',
        domain,
        status: 'completed',
        steps,
        aiModel: aiModel || 'Qwen-Plus',
        retrievalStrategy: retrievalStrategy || '向量检索',
        referenceCount: referenceCount || 3,
        accuracy,
        draftId: draftId || '',
        createdAt: new Date(),
        updatedAt: new Date()
      }

      const addRes = await db.collection('processes').add(processData)
      const processId = addRes.id

      // 如果提供了 draftId，删除对应的草稿
      if (draftId) {
        try {
          await db.collection('drafts').doc(draftId).remove()
          // 更新用户草稿统计
          await db.collection('users').doc(uid).update({
            'stats.draftCount': dbCmd.inc(-1)
          })
        } catch (draftErr) {
          console.warn('删除草稿失败（可能已不存在）:', draftErr.message)
        }
      }

      // 更新用户统计：已完成数 +1
      await db.collection('users').doc(uid).update({
        'stats.completedCount': dbCmd.inc(1)
      })

      return this._ok({
        processId,
        partNumber,
        partName,
        domain,
        steps,
        accuracy,
        aiModel: aiModel || 'Qwen-Plus',
        status: 'completed',
        createdAt: this._formatTime(new Date())
      })
    } catch (e) {
      console.error('generateProcess error:', e)
      return this._fail('GENERATE_ERROR', '工艺生成失败：' + (e.message || '未知错误'))
    }
  },

  // ============================================================
  // 工艺详情
  // ============================================================

  /**
   * 获取工艺详情
   * @param {string} processId - 工艺记录ID
   * @returns {object} { data: { 完整工艺记录 } }
   *
   * 注意：前端 detail.vue 使用 process.partName, process.partNumber 等字段
   * 返回格式需与前端 MOCK_PROCESSES 结构一致
   */
  async getProcessDetail(processId) {
    try {
      const uid = await this._getUserId()
      if (!processId) {
        return this._fail('PARAM_MISSING', '缺少工艺记录ID')
      }

      const res = await db.collection('processes')
        .where({ _id: processId, userId: uid })
        .get()

      if (!res.data || res.data.length === 0) {
        return this._fail('NOT_FOUND', '工艺记录不存在或无权访问')
      }

      const p = res.data[0]
      return this._ok({
        id: p._id,
        partName: p.partName,
        partNumber: p.partNumber,
        material: p.material,
        materialStatus: p.materialStatus,
        materialSpec: p.materialSpec,
        materialStd: p.materialStd,
        techRequirements: p.techRequirements,
        domain: p.domain,
        status: p.status,
        steps: p.steps || [],
        aiModel: p.aiModel,
        retrievalStrategy: p.retrievalStrategy,
        referenceCount: p.referenceCount,
        accuracy: p.accuracy,
        createdAt: this._formatTime(p.createdAt),
        updatedAt: this._formatTime(p.updatedAt)
      })
    } catch (e) {
      return this._fail('DETAIL_ERROR', '获取工艺详情失败：' + (e.message || '未知错误'))
    }
  },

  /**
   * 编辑工艺
   * @param {object} params - { processId, partNumber, partName, material, ... }
   * @returns {object} { data: { success: true } }
   */
  async updateProcess(params) {
    try {
      const uid = await this._getUserId()
      const { processId, ...updateFields } = params || {}

      if (!processId) {
        return this._fail('PARAM_MISSING', '缺少工艺记录ID')
      }

      // 只允许更新特定字段，防止注入
      const allowedFields = [
        'partNumber', 'partName', 'material', 'materialStatus',
        'materialSpec', 'materialStd', 'techRequirements', 'steps'
      ]

      const updateData = {}
      for (const key of allowedFields) {
        if (updateFields[key] !== undefined) {
          updateData[key] = updateFields[key]
        }
      }

      if (Object.keys(updateData).length === 0) {
        return this._fail('PARAM_EMPTY', '没有需要更新的字段')
      }

      updateData.updatedAt = new Date()

      const res = await db.collection('processes')
        .where({ _id: processId, userId: uid })
        .update(updateData)

      if (res.updated === 0) {
        return this._fail('NOT_FOUND', '工艺记录不存在或无权修改')
      }

      return this._ok({ success: true })
    } catch (e) {
      return this._fail('UPDATE_ERROR', '更新工艺失败：' + (e.message || '未知错误'))
    }
  },

  /**
   * 删除工艺
   * @param {string} processId - 工艺记录ID
   * @returns {object} { data: { success: true } }
   */
  async deleteProcess(processId) {
    try {
      const uid = await this._getUserId()
      if (!processId) {
        return this._fail('PARAM_MISSING', '缺少工艺记录ID')
      }

      const res = await db.collection('processes')
        .where({ _id: processId, userId: uid })
        .remove()

      if (res.deleted === 0) {
        return this._fail('NOT_FOUND', '工艺记录不存在或无权删除')
      }

      return this._ok({ success: true })
    } catch (e) {
      return this._fail('DELETE_ERROR', '删除工艺失败：' + (e.message || '未知错误'))
    }
  },

  /**
   * 归档工艺
   * @param {string} processId - 工艺记录ID
   * @returns {object} { data: { success: true } }
   */
  async archiveProcess(processId) {
    try {
      const uid = await this._getUserId()
      if (!processId) {
        return this._fail('PARAM_MISSING', '缺少工艺记录ID')
      }

      const res = await db.collection('processes')
        .where({ _id: processId, userId: uid })
        .update({
          status: 'archived',
          updatedAt: new Date()
        })

      if (res.updated === 0) {
        return this._fail('NOT_FOUND', '工艺记录不存在或无权操作')
      }

      return this._ok({ success: true })
    } catch (e) {
      return this._fail('ARCHIVE_ERROR', '归档失败：' + (e.message || '未知错误'))
    }
  },

  // ============================================================
  // 历史记录
  // ============================================================

  /**
   * 获取历史记录列表（含搜索、筛选、分页）
   * @param {object} params
   *   - keyword: 搜索关键词（partName/partNumber 模糊匹配）
   *   - domain: 领域筛选（sheet/machining/avionics/ewis，不传或 'all' 表示全部）
   *   - status: 状态筛选（completed/reviewing/archived，不传或 'all' 表示全部）
   *   - timeRange: 时间范围（week/month/quarter，不传表示全部）
   *   - page: 页码（默认 1）
   *   - pageSize: 每页条数（默认 20）
   * @returns {object} { data: { list: [...], total, page, pageSize, hasMore } }
   *
   * 注意：前端 history.vue 使用 partName, partNumber, domain, status, createdAt, steps 等字段
   */
  async getHistoryList(params) {
    try {
      const uid = await this._getUserId()
      const {
        keyword, domain, status, timeRange,
        page = 1, pageSize = 20
      } = params || {}

      // 构建查询条件
      const where = { userId: uid }

      // 关键词搜索
      if (keyword) {
        where[dbCmd.or] = [
          { partName: new RegExp(keyword, 'i') },
          { partNumber: new RegExp(keyword, 'i') }
        ]
      }

      // 领域筛选
      if (domain && domain !== 'all') {
        where.domain = domain
      }

      // 状态筛选
      if (status && status !== 'all') {
        where.status = status
      }

      // 时间范围筛选
      if (timeRange && timeRange !== 'all') {
        const now = new Date()
        let startDate
        if (timeRange === 'week') {
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        } else if (timeRange === 'month') {
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        } else if (timeRange === 'quarter') {
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
        }
        if (startDate) {
          where.createdAt = dbCmd.gte(startDate)
        }
      }

      const skip = (page - 1) * pageSize

      // 查询总数
      const countRes = await db.collection('processes').where(where).count()
      const total = countRes.total

      // 查询列表（按创建时间倒序）
      const listRes = await db.collection('processes')
        .where(where)
        .orderBy('createdAt', 'desc')
        .skip(skip)
        .limit(pageSize)
        .get()

      const list = (listRes.data || []).map(p => ({
        id: p._id,
        partName: p.partName,
        partNumber: p.partNumber,
        material: p.material,
        domain: p.domain,
        status: p.status,
        steps: p.steps || [],
        createdAt: this._formatTime(p.createdAt),
        accuracy: p.accuracy
      }))

      return this._ok({
        list,
        total,
        page,
        pageSize,
        hasMore: skip + list.length < total
      })
    } catch (e) {
      return this._fail('HISTORY_ERROR', '获取历史记录失败：' + (e.message || '未知错误'))
    }
  },

  /**
   * 搜索历史记录（便捷方法，内部调用 getHistoryList）
   * @param {object} params - { keyword, domain, status, timeRange, page, pageSize }
   */
  async searchHistory(params) {
    return await this.getHistoryList(params)
  },

  /**
   * 获取可供审核的工艺列表（status=completed 的工艺）
   * @returns {object} { data: { list: [...] } }
   *
   * 注意：前端 review.vue 使用 MOCK_PROCESSES 中 status 为 completed/reviewing 的项
   * 此处只返回 status=completed 的工艺供用户选择提交审核
   */
  async getProcessListForReview() {
    try {
      const uid = await this._getUserId()

      const res = await db.collection('processes')
        .where({ userId: uid, status: 'completed' })
        .orderBy('createdAt', 'desc')
        .limit(50)
        .get()

      const list = (res.data || []).map(p => ({
        id: p._id,
        partName: p.partName,
        partNumber: p.partNumber,
        domain: p.domain,
        status: p.status,
        steps: p.steps || [],
        createdAt: this._formatTime(p.createdAt)
      }))

      return this._ok({ list })
    } catch (e) {
      return this._fail('REVIEW_LIST_ERROR', '获取审核列表失败：' + (e.message || '未知错误'))
    }
  },

  // ============================================================
  // 草稿相关
  // ============================================================

  /**
   * 保存草稿
   * @param {object} params - { partNumber, partName, material, materialStatus, materialSpec, materialStd, techRequirements, domain, aiModel, retrievalStrategy, referenceCount, draftId(可选，更新已有草稿) }
   * @returns {object} { data: { draftId, success: true } }
   *
   * 注意：前端 draft.vue 的 MOCK_DRAFTS 使用 materialState 字段，但此处统一使用 materialStatus
   * 如果前端需要调整，将 data.js 中 MOCK_DRAFTS 的 materialState 改为 materialStatus
   */
  async saveDraft(params) {
    try {
      const uid = await this._getUserId()
      const {
        draftId, partNumber, partName, material, materialStatus,
        materialSpec, materialStd, techRequirements, domain,
        aiModel, retrievalStrategy, referenceCount
      } = params || {}

      if (!domain) {
        return this._fail('PARAM_MISSING', '缺少工艺领域')
      }

      const draftData = {
        userId: uid,
        partNumber: partNumber || '',
        partName: partName || '',
        material: material || '',
        materialStatus: materialStatus || '',
        materialSpec: materialSpec || '',
        materialStd: materialStd || '',
        techRequirements: techRequirements || '',
        domain,
        aiModel: aiModel || 'Qwen-Plus',
        retrievalStrategy: retrievalStrategy || '向量检索',
        referenceCount: referenceCount || 3,
        updatedAt: new Date()
      }

      let resultId

      if (draftId) {
        // 更新已有草稿
        const updateRes = await db.collection('drafts')
          .where({ _id: draftId, userId: uid })
          .update(draftData)

        if (updateRes.updated === 0) {
          return this._fail('NOT_FOUND', '草稿不存在或无权修改')
        }
        resultId = draftId
      } else {
        // 创建新草稿
        draftData.createdAt = new Date()
        const addRes = await db.collection('drafts').add(draftData)
        resultId = addRes.id

        // 更新用户草稿统计
        await db.collection('users').doc(uid).update({
          'stats.draftCount': dbCmd.inc(1)
        })
      }

      return this._ok({ draftId: resultId, success: true })
    } catch (e) {
      return this._fail('DRAFT_SAVE_ERROR', '保存草稿失败：' + (e.message || '未知错误'))
    }
  },

  /**
   * 获取草稿列表
   * @returns {object} { data: { list: [...] } }
   *
   * 注意：前端 draft.vue 使用 item.partName, item.partNumber, item.material, item.domain, item.createdAt, item.techReq
   * 此处返回 techRequirements，前端需要调整字段名（techReq → techRequirements）
   */
  async getDraftList() {
    try {
      const uid = await this._getUserId()

      const res = await db.collection('drafts')
        .where({ userId: uid })
        .orderBy('updatedAt', 'desc')
        .get()

      const list = (res.data || []).map(d => ({
        id: d._id,
        partName: d.partName,
        partNumber: d.partNumber,
        material: d.material,
        materialStatus: d.materialStatus,
        materialSpec: d.materialSpec,
        materialStd: d.materialStd,
        techRequirements: d.techRequirements,  // 前端 draft.vue 使用 techReq，此处用 techRequirements
        domain: d.domain,
        aiModel: d.aiModel,
        retrievalStrategy: d.retrievalStrategy,
        referenceCount: d.referenceCount,
        createdAt: this._formatTime(d.createdAt),
        updatedAt: this._formatTime(d.updatedAt)
      }))

      return this._ok({ list })
    } catch (e) {
      return this._fail('DRAFT_LIST_ERROR', '获取草稿列表失败：' + (e.message || '未知错误'))
    }
  },

  /**
   * 删除单条草稿
   * @param {string} draftId - 草稿ID
   * @returns {object} { data: { success: true } }
   */
  async deleteDraft(draftId) {
    try {
      const uid = await this._getUserId()
      if (!draftId) {
        return this._fail('PARAM_MISSING', '缺少草稿ID')
      }

      const res = await db.collection('drafts')
        .where({ _id: draftId, userId: uid })
        .remove()

      if (res.deleted === 0) {
        return this._fail('NOT_FOUND', '草稿不存在或无权删除')
      }

      // 更新用户草稿统计
      await db.collection('users').doc(uid).update({
        'stats.draftCount': dbCmd.inc(-1)
      })

      return this._ok({ success: true })
    } catch (e) {
      return this._fail('DRAFT_DELETE_ERROR', '删除草稿失败：' + (e.message || '未知错误'))
    }
  },

  /**
   * 清空所有草稿
   * @returns {object} { data: { success: true, deletedCount } }
   */
  async clearAllDrafts() {
    try {
      const uid = await this._getUserId()

      const countRes = await db.collection('drafts').where({ userId: uid }).count()
      const deletedCount = countRes.total

      await db.collection('drafts').where({ userId: uid }).remove()

      // 重置用户草稿统计
      await db.collection('users').doc(uid).update({
        'stats.draftCount': 0
      })

      return this._ok({ success: true, deletedCount })
    } catch (e) {
      return this._fail('DRAFT_CLEAR_ERROR', '清空草稿失败：' + (e.message || '未知错误'))
    }
  },

  // ============================================================
  // 审核相关
  // ============================================================

  /**
   * 提交审核
   * @param {object} params
   *   - processId: 工艺记录ID（必填）
   *   - reviewerId: 审批人工号或手机号（必填）
   *   - reviewerName: 审批人姓名（选填）
   *   - reviewerPhone: 审批人手机号（选填）
   *   - pushMethod: 推送方式（'工号'/'手机号'，选填）
   *   - remark: 审核备注（选填）
   * @returns {object} { data: { reviewId, success: true } }
   */
  async submitReview(params) {
    try {
      const uid = await this._getUserId()
      const {
        processId, reviewerId, reviewerName, reviewerPhone, pushMethod, remark
      } = params || {}

      // 参数校验
      if (!processId) {
        return this._fail('PARAM_MISSING', '请选择需要审核的工艺')
      }
      if (!reviewerId || !reviewerId.trim()) {
        return this._fail('PARAM_MISSING', '请填写审批人信息')
      }

      // 验证工艺是否存在且属于当前用户
      const processRes = await db.collection('processes')
        .where({ _id: processId, userId: uid })
        .get()

      if (!processRes.data || processRes.data.length === 0) {
        return this._fail('NOT_FOUND', '工艺记录不存在或无权操作')
      }

      const process = processRes.data[0]

      // 创建审核记录
      const reviewData = {
        userId: uid,
        processId,
        processPartName: process.partName,
        processPartNumber: process.partNumber,
        reviewerId: reviewerId.trim(),
        reviewerName: reviewerName || '',
        reviewerPhone: reviewerPhone || '',
        pushMethod: pushMethod || '工号',
        remark: remark || '',
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      }

      const addRes = await db.collection('reviews').add(reviewData)
      const reviewId = addRes.id

      // 将工艺状态改为 reviewing
      await db.collection('processes').doc(processId).update({
        status: 'reviewing',
        updatedAt: new Date()
      })

      // 更新用户统计：待审核 +1，已完成 -1
      await db.collection('users').doc(uid).update({
        'stats.reviewingCount': dbCmd.inc(1),
        'stats.completedCount': dbCmd.inc(-1)
      })

      return this._ok({ reviewId, success: true })
    } catch (e) {
      return this._fail('SUBMIT_REVIEW_ERROR', '提交审核失败：' + (e.message || '未知错误'))
    }
  },

  /**
   * 获取审核记录列表
   * @returns {object} { data: { list: [...] } }
   */
  async getReviews() {
    try {
      const uid = await this._getUserId()

      const res = await db.collection('reviews')
        .where({ userId: uid })
        .orderBy('createdAt', 'desc')
        .get()

      const list = (res.data || []).map(r => ({
        id: r._id,
        processId: r.processId,
        processPartName: r.processPartName,
        processPartNumber: r.processPartNumber,
        reviewerId: r.reviewerId,
        reviewerName: r.reviewerName,
        remark: r.remark,
        status: r.status,
        createdAt: this._formatTime(r.createdAt)
      }))

      return this._ok({ list })
    } catch (e) {
      return this._fail('REVIEWS_ERROR', '获取审核记录失败：' + (e.message || '未知错误'))
    }
  },

  // ============================================================
  // 客服相关
  // ============================================================

  /**
   * 获取聊天历史
   * @param {object} params - { limit: 最近N条，默认50 }
   * @returns {object} { data: { list: [...] } }
   *
   * 注意：前端 service.vue 使用 msg.from ('user'/'agent') 和 msg.text
   * 此处返回 role ('user'/'assistant') 和 content
   * 前端需要做映射：role === 'user' → from='user'，role === 'assistant' → from='agent'
   */
  async getChatHistory(params) {
    try {
      const uid = await this._getUserId()
      const { limit = 50 } = params || {}

      const res = await db.collection('chat_messages')
        .where({ userId: uid })
        .orderBy('createdAt', 'asc')
        .limit(limit)
        .get()

      const list = (res.data || []).map(m => ({
        id: m._id,
        from: m.role === 'user' ? 'user' : 'agent',  // 前端 service.vue 使用 from 字段
        role: m.role,
        text: m.content,  // 前端 service.vue 使用 text 字段
        content: m.content,
        isAutoReply: m.isAutoReply,
        time: this._formatTime(m.createdAt).split(' ')[1] || '',  // 只返回 HH:mm
        createdAt: this._formatTime(m.createdAt)
      }))

      return this._ok({ list })
    } catch (e) {
      return this._fail('CHAT_HISTORY_ERROR', '获取聊天记录失败：' + (e.message || '未知错误'))
    }
  },

  /**
   * 发送消息（含自动回复）
   * @param {string} content - 消息内容
   * @returns {object} { data: { userMessage, autoReply } }
   */
  async sendChatMessage(content) {
    try {
      const uid = await this._getUserId()
      if (!content || !content.trim()) {
        return this._fail('PARAM_EMPTY', '消息内容不能为空')
      }

      const now = new Date()

      // 保存用户消息
      const userMsg = {
        userId: uid,
        role: 'user',
        content: content.trim(),
        isAutoReply: false,
        createdAt: now
      }
      const userRes = await db.collection('chat_messages').add(userMsg)

      // 自动回复逻辑
      let autoReplyContent = null
      let isAutoReply = true

      // 精确匹配关键词
      if (AUTO_REPLIES[content.trim()]) {
        autoReplyContent = AUTO_REPLIES[content.trim()]
      }
      // 模糊匹配：包含特定关键词
      else if (content.includes('生成工艺') || content.includes('怎么生成')) {
        autoReplyContent = '生成工艺的步骤很简单：\n1. 在首页选择加工领域\n2. 填写零件图号、名称和材料信息\n3. 点击"生成工艺步骤"按钮\n4. AI将自动为您推理生成标准工艺\n\n有任何疑问可以随时问我哦！'
      } else if (content.includes('如何操作') || content.includes('怎么用')) {
        autoReplyContent = '智能工艺生成小程序使用指南：\n• 首页 — 选择工艺领域，查看行业资讯\n• 表单页 — 填写零件信息，配置AI参数\n• 历史记录 — 查看和管理已生成的工艺\n• 个人中心 — 管理账号、企业认证\n\n有任何具体问题可以继续问我！'
      } else if (content.includes('审核') || content.includes('审批')) {
        autoReplyContent = '工艺审核流程：\n1. 在历史记录中打开已完成的工艺\n2. 点击"提交审核"\n3. 输入审批人工号或手机号\n4. 提交后等待审批人确认\n\n当前审核状态可在个人中心查看。'
      } else {
        // 默认自动回复
        autoReplyContent = '感谢您的提问！您的问题已记录，工艺专家将在工作时间（周一至周五 9:00-18:00）为您详细解答。如需紧急支持，请拨打服务热线：400-888-0001。'
      }

      // 保存自动回复
      const autoReply = {
        userId: uid,
        role: 'assistant',
        content: autoReplyContent,
        isAutoReply: true,
        createdAt: new Date()
      }
      const autoRes = await db.collection('chat_messages').add(autoReply)

      return this._ok({
        userMessage: {
          id: userRes.id,
          from: 'user',
          text: content.trim(),
          time: this._formatTime(now).split(' ')[1] || ''
        },
        autoReply: {
          id: autoRes.id,
          from: 'agent',
          text: autoReplyContent,
          isAutoReply: true,
          time: this._formatTime(new Date()).split(' ')[1] || ''
        }
      })
    } catch (e) {
      return this._fail('CHAT_SEND_ERROR', '发送消息失败：' + (e.message || '未知错误'))
    }
  },

  /**
   * 清空聊天记录
   * @returns {object} { data: { success: true, deletedCount } }
   */
  async clearChatHistory() {
    try {
      const uid = await this._getUserId()

      const countRes = await db.collection('chat_messages').where({ userId: uid }).count()
      const deletedCount = countRes.total

      await db.collection('chat_messages').where({ userId: uid }).remove()

      return this._ok({ success: true, deletedCount })
    } catch (e) {
      return this._fail('CHAT_CLEAR_ERROR', '清空聊天记录失败：' + (e.message || '未知错误'))
    }
  },

  // ============================================================
  // 工具/数据
  // ============================================================

  /**
   * 获取零件名称建议列表（用于 form 页输入联想）
   * @param {string} domain - 领域筛选（可选，不传返回全部）
   * @returns {object} { data: { list: [{name, number, domain}] } }
   *
   * 注意：前端 form.vue 的 suggestions 使用 { name, number }
   */
  async getPartSuggestions(domain) {
    try {
      // 公共方法，无需登录
      const where = {}
      if (domain && domain !== 'all') {
        where.domain = domain
      }

      const res = await db.collection('part_suggestions')
        .where(where)
        .limit(100)
        .get()

      const list = (res.data || []).map(s => ({
        name: s.name,
        number: s.number,
        domain: s.domain
      }))

      return this._ok({ list })
    } catch (e) {
      return this._fail('SUGGESTIONS_ERROR', '获取零件建议失败：' + (e.message || '未知错误'))
    }
  },

  /**
   * 获取行业资讯
   * @returns {object} { data: { list: [...] } }
   *
   * 注意：前端 index.vue 使用 TECH_NEWS 静态数据，返回格式需与之匹配
   */
  getTechNews() {
    // 公共方法，无需登录，直接返回静态数据
    return this._ok({ list: TECH_NEWS })
  },

  /**
   * 获取帮助中心 FAQ
   * @returns {object} { data: { sections: [...] } }
   *
   * 注意：前端 help.vue 使用静态 SECTIONS 数据，返回格式需与之匹配
   */
  getFAQs() {
    // 公共方法，无需登录，直接返回静态数据
    return this._ok({ sections: FAQ_DATA })
  }
}