"use client"

import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, Info, Copy, ExternalLink, AlertCircle, Terminal } from "lucide-react"
import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"

export default function CallbackPage() {
  const searchParams = useSearchParams()
  const [token, setToken] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>("")
  const [copied, setCopied] = useState(false)
  const [useCustomCredentials, setUseCustomCredentials] = useState(false)
  const [curlCommand, setCurlCommand] = useState<string>("")

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get("code")
      const state = searchParams.get("state")
      const storedState = sessionStorage.getItem("oauth_state")
      const customCredentials = sessionStorage.getItem("use_custom_credentials") === "true"

      setUseCustomCredentials(customCredentials)

      if (!state || state !== storedState) {
        setError("无效的授权请求")
        setLoading(false)
        return
      }

      if (!code) {
        setError("授权失败，未收到授权码")
        setLoading(false)
        return
      }

      try {
        if (customCredentials) {
          const customClientId = localStorage.getItem("notion_custom_client_id")
          const customClientSecret = localStorage.getItem("notion_custom_client_secret")

          if (!customClientId || !customClientSecret) {
            setError("自定义凭据不完整")
            setLoading(false)
            return
          }

          const redirectUri = `${window.location.origin}/callback`
          const basicAuth = btoa(`${customClientId}:${customClientSecret}`)

          const curl = `curl -X POST https://api.notion.com/v1/oauth/token \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Basic ${basicAuth}" \\
  -d '{
    "grant_type": "authorization_code",
    "code": "${code}",
    "redirect_uri": "${redirectUri}"
  }'`

          setCurlCommand(curl)
        } else {
          const response = await fetch("/api/oauth/token", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              code: code,
              redirect_uri: `${window.location.origin}/callback`,
            }),
          })

          if (!response.ok) {
            throw new Error("Token交换失败")
          }

          const tokenResult = await response.json()
          if (
            tokenResult &&
            typeof tokenResult === "object" &&
            "access_token" in tokenResult &&
            typeof (tokenResult as any).access_token === "string"
          ) {
            setToken((tokenResult as { access_token: string }).access_token)
          } else {
            throw new Error("无效的令牌响应")
          }
        }
      } catch (err) {
        console.error("Token获取错误:", err)
        setError("令牌获取失败，请重试")
      } finally {
        setLoading(false)
        // 清理session storage
        sessionStorage.removeItem("oauth_state")
        sessionStorage.removeItem("use_custom_credentials")
      }
    }

    handleCallback()
  }, [searchParams])

  const copyToClipboard = async (text: string = token) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("复制失败:", err)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <h1 className="text-2xl font-bold text-foreground mb-2">正在处理您的授权...</h1>
            <p className="text-muted-foreground">请稍候，我们正在生成您的API令牌</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto">
            <Card className="border-destructive">
              <CardHeader>
                <CardTitle className="text-destructive flex items-center">
                  <AlertCircle className="h-5 w-5 mr-2" />
                  授权失败
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">{error}</p>
                <Button asChild>
                  <Link href="/">返回重试</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground flex items-center">
                <Shield className="h-5 w-5 mr-2 text-green-600" />
                {useCustomCredentials ? "请执行以下命令获取令牌" : "令牌生成成功！"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {useCustomCredentials ? (
                <>
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-medium text-muted-foreground flex items-center">
                        <Terminal className="h-4 w-4 mr-1" />
                        在终端中执行此命令
                      </label>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(curlCommand)}
                        className="h-8 bg-transparent"
                      >
                        <Copy className="h-3 w-3 mr-1" />
                        {copied ? "已复制" : "复制"}
                      </Button>
                    </div>
                    <div className="p-3 bg-background border border-border rounded font-mono text-sm overflow-x-auto">
                      <pre className="whitespace-pre-wrap">{curlCommand}</pre>
                    </div>
                  </div>

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      由于CORS限制，无法在浏览器中直接调用Notion API。请在终端中执行上述curl命令来获取您的access_token。
                    </AlertDescription>
                  </Alert>
                </>
              ) : (
                <>
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-medium text-muted-foreground">您的API令牌</label>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard()}
                        className="h-8 bg-transparent"
                      >
                        <Copy className="h-3 w-3 mr-1" />
                        {copied ? "已复制" : "复制"}
                      </Button>
                    </div>
                    <div className="p-3 bg-background border border-border rounded font-mono text-sm break-all select-all">
                      {token}
                    </div>
                  </div>

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>请妥善保存您的API令牌。出于安全考虑，我们不会再次显示完整令牌。</AlertDescription>
                  </Alert>
                </>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Link href="https://developers.notion.com/docs" target="_blank">
                    查看API文档
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/">生成新令牌</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
