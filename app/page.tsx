"use client"

import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Key, Lock, ExternalLink, Settings } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"

export default function HomePage() {
  const [useCustomCredentials, setUseCustomCredentials] = useState(false)
  const [customClientId, setCustomClientId] = useState("")
  const [customClientSecret, setCustomClientSecret] = useState("")

  useEffect(() => {
    const savedClientId = localStorage.getItem("notion_custom_client_id")
    const savedClientSecret = localStorage.getItem("notion_custom_client_secret")
    const savedUseCustom = localStorage.getItem("notion_use_custom") === "true"

    if (savedClientId) setCustomClientId(savedClientId)
    if (savedClientSecret) setCustomClientSecret(savedClientSecret)
    setUseCustomCredentials(savedUseCustom)
  }, [])

  const saveCredentials = () => {
    if (useCustomCredentials) {
      localStorage.setItem("notion_custom_client_id", customClientId)
      localStorage.setItem("notion_custom_client_secret", customClientSecret)
      localStorage.setItem("notion_use_custom", "true")
    } else {
      localStorage.removeItem("notion_custom_client_id")
      localStorage.removeItem("notion_custom_client_secret")
      localStorage.setItem("notion_use_custom", "false")
    }
  }

  const handleNotionLogin = () => {
    saveCredentials()

    const clientId =
      useCustomCredentials && customClientId
        ? customClientId
        : "26fd872b-594c-8049-acce-0037293584b2"

    const redirectUri = `${window.location.origin}/callback`
    const state = Math.random().toString(36).substring(2, 15)

    sessionStorage.setItem("oauth_state", state)
    sessionStorage.setItem("use_custom_credentials", useCustomCredentials.toString())

    const notionAuthUrl = `https://api.notion.com/v1/oauth/authorize?client_id=${clientId}&response_type=code&owner=user&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}`

    window.location.href = notionAuthUrl
  }

  const canProceed = !useCustomCredentials || (customClientId && customClientSecret)

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="p-3 bg-secondary/10 rounded-full">
                <Key className="h-8 w-8 text-secondary" />
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">获取您的Notion API令牌</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              通过Notion官方OAuth安全获取您的API访问令牌
            </p>
          </div>

          <Card className="border-border mb-6">
            <CardHeader>
              <CardTitle className="text-card-foreground flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                配置选项
              </CardTitle>
              <CardDescription>选择使用默认应用或您自己的Notion应用凭据</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch id="use-custom" checked={useCustomCredentials} onCheckedChange={setUseCustomCredentials} />
                <Label htmlFor="use-custom">使用我自己的Notion应用凭据</Label>
              </div>

              {useCustomCredentials && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="client-id">Client ID</Label>
                      <Input
                        id="client-id"
                        placeholder="输入您的Notion Client ID"
                        value={customClientId}
                        onChange={(e) => setCustomClientId(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="client-secret">Client Secret</Label>
                      <Input
                        id="client-secret"
                        type="password"
                        placeholder="输入您的Notion Client Secret"
                        value={customClientSecret}
                        onChange={(e) => setCustomClientSecret(e.target.value)}
                      />
                    </div>
                    <Alert>
                      <Lock className="h-4 w-4" />
                      <AlertDescription>
                        您的凭据将安全地保存在浏览器本地存储中，不会发送到我们的服务器。
                      </AlertDescription>
                    </Alert>
                    <div className="text-sm text-muted-foreground">
                      请确保在您的 Notion 应用设置中把回调 URL 添加为：
                      <div className="mt-2 inline-block rounded bg-muted px-2 py-1 font-mono text-xs">
                        {typeof window !== "undefined" ? `${window.location.origin}/callback` : "<site_origin>/callback"}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="border-border mb-8">
            <CardHeader className="text-center">
              <CardTitle className="text-card-foreground">开始获取令牌</CardTitle>
              <CardDescription>点击下方按钮，您将被重定向到Notion进行安全授权</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button
                onClick={handleNotionLogin}
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3"
                disabled={!canProceed}
              >
                <ExternalLink className="mr-2 h-5 w-5" />
                使用Notion登录并获取Token
              </Button>
              {useCustomCredentials && !canProceed && (
                <p className="text-sm text-muted-foreground mt-2">请填写完整的Client ID和Client Secret</p>
              )}
            </CardContent>
          </Card>

          <Alert className="mb-6">
            <Lock className="h-4 w-4" />
            <AlertDescription>
              <strong>隐私保护承诺：</strong>我们不会存储任何用户信息。所有数据仅用于令牌生成，处理完成后立即删除。
            </AlertDescription>
          </Alert>

          <div className="text-center text-sm text-muted-foreground">
            <p>
              使用此服务即表示您同意我们的{" "}
              <Link href="/tos" className="text-secondary hover:underline">
                服务条款
              </Link>{" "}
              和{" "}
              <Link href="/privacy" className="text-secondary hover:underline">
                隐私政策
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
