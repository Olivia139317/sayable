
import { View, Text, Textarea, Button, Image } from '@tarojs/components'
import Taro, { useLoad } from '@tarojs/taro'
import { useState } from 'react'
import './index.scss'

// 假设这些常量和类型定义已从 src/lib/constants 复制过来
import { SCENARIOS } from '../../lib/constants'

// 微信同声传译插件 (需在 app.config.ts 中配置)
// const plugin = requirePlugin("WechatSI")

export default function Index() {
  const [selectedScenarioId, setSelectedScenarioId] = useState('daily-conversation')
  const [inputText, setInputText] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [expressions, setExpressions] = useState([])
  const [history, setHistory] = useState([])

  useLoad(() => {
    // 读取本地缓存
    const savedHistory = Taro.getStorageSync('sayable_history') || []
    setHistory(savedHistory)
  })

  const handleGenerate = async () => {
    if (!inputText.trim()) {
      Taro.showToast({ title: '请输入中文想法', icon: 'none' })
      return
    }

    setIsGenerating(true)
    
    try {
      // 核心差异：小程序必须使用 HTTPS 且域名需备案
      // 这里演示调用部署好的后端 API
      const response = await Taro.request({
        url: 'https://your-deployed-domain.com/api/translate', 
        method: 'POST',
        data: {
          text: inputText,
          scenarioId: selectedScenarioId
        }
      })

      if (response.statusCode === 200 && response.data.data) {
        setExpressions(response.data.data)
        
        // 存入缓存
        const newHistory = [{
          chinese: inputText,
          expressions: response.data.data,
          timestamp: Date.now()
        }, ...history]
        setHistory(newHistory)
        Taro.setStorageSync('sayable_history', newHistory)
      } else {
        Taro.showToast({ title: '生成失败', icon: 'none' })
      }
    } catch (error) {
      console.error(error)
      Taro.showToast({ title: '网络错误', icon: 'none' })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSpeak = (text) => {
    // 微信小程序 TTS 示例 (使用同声传译插件)
    /*
    plugin.textToSpeech({
        lang: "en_US",
        tts: true,
        content: text,
        success: function(res) {
            const innerAudioContext = Taro.createInnerAudioContext()
            innerAudioContext.src = res.filename
            innerAudioContext.play()
        },
        fail: function(res) {
            console.log("fail tts", res)
        }
    })
    */
    Taro.showToast({ title: '需配置同声传译插件', icon: 'none' })
  }

  return (
    <View className='container'>
      {/* 场景选择 */}
      <View className='section'>
        <Text className='section-title'>1. 选择场景</Text>
        <View className='scenario-list'>
          {SCENARIOS.map(s => (
            <View 
              key={s.id} 
              className={`scenario-item ${selectedScenarioId === s.id ? 'active' : ''}`}
              onClick={() => setSelectedScenarioId(s.id)}
            >
              <Text>{s.name}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 输入框 */}
      <View className='section'>
        <Text className='section-title'>2. 输入中文想法</Text>
        <Textarea 
          className='input-area'
          value={inputText}
          onInput={(e) => setInputText(e.detail.value)}
          placeholder="比如：这件衣服好丑 (礼貌地)"
        />
      </View>

      {/* 生成按钮 */}
      <Button 
        className='generate-btn' 
        onClick={handleGenerate}
        disabled={isGenerating}
        loading={isGenerating}
      >
        {isGenerating ? 'AI 思考中...' : '生成高情商英语'}
      </Button>

      {/* 结果展示 */}
      <View className='results'>
        {expressions.map((expr: any) => (
          <View key={expr.id} className='result-card' onClick={() => handleSpeak(expr.text)}>
            <View className='result-header'>
              <Text className='tone-tag'>{expr.label}</Text>
              {expr.isRecommended && <Text className='recommend-tag'>推荐</Text>}
            </View>
            <Text className='english-text'>{expr.text}</Text>
            <Text className='explanation'>{expr.explanation}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}
