// server.js
require('dotenv').config(); // 加载 .env 文件中的环境变量

const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');

const app = express();

// 1. 允许你的前端网页访问（把 http://localhost:8080 换成你实际的网页地址）
app.use(cors());

app.use(express.json()); // 解析前端传来的 JSON 数据

// 2. 初始化 OpenAI 客户端，指向 DeepSeek 的 API 地址
const openai = new OpenAI({
    apiKey: process.env.DEEPSEEK_API_KEY,
    baseURL: 'https://api.deepseek.com',
});

// 3. 创建代理接口 /api/reading
app.post('/api/reading', async (req, res) => {
    try {
        const { question, cardDetails } = req.body;

        // 构建给 AI 的提示词（Prompt）
        const prompt = `你是一位专业的塔罗牌占卜师。用户的问题：“${question || '未提供具体问题'}”。
抽到的牌是：${cardDetails}。
请结合用户的问题，给出一段有洞察力的、个性化的占卜解读，字数在 200 字以内。`;

        // 调用 DeepSeek API
        const completion = await openai.chat.completions.create({
            model: 'deepseek-chat', // 或使用 'deepseek-reasoner'
            messages: [{ role: 'user', content: prompt }],
            stream: false, // 这里先用非流式，简化代码
        });

        const reading = completion.choices[0].message.content;
        res.json({ success: true, reading: reading });

    } catch (error) {
        console.error('DeepSeek API 调用失败:', error);
        res.status(500).json({ success: false, error: 'AI 解读服务暂时不可用' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ 后端代理已启动：http://localhost:${PORT}`);
});