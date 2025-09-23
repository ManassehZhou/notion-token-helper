import { getCloudflareContext } from "@opennextjs/cloudflare/cloudflare-context";
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { code, redirect_uri } = await request.json() as { code?: string; redirect_uri?: string }

    if (!code || !redirect_uri) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 })
    }

    const {env} = getCloudflareContext()

    const clientId = env.NOTION_CLIENT_ID
    const clientSecret = env.NOTION_CLIENT_SECRET

    if (!clientId || !clientSecret) {
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 })
    }

    const response = await fetch("https://api.notion.com/v1/oauth/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      },
      body: JSON.stringify({
        grant_type: "authorization_code",
        code: code,
        redirect_uri: redirect_uri,
      }),
    })

    if (!response.ok) {
      const errorData = await response.text()
      console.error("Notion API error:", errorData)
      return NextResponse.json({ error: "Failed to exchange token" }, { status: response.status })
    }

    const tokenData = await response.json() as { access_token: string }

    return NextResponse.json({
      access_token: tokenData.access_token,
    })
  } catch (error) {
    console.error("Token exchange error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
