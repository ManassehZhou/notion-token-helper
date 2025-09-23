"use client"

import { useEffect, useState } from "react"
import type { ReactNode } from "react"

interface MarkdownRendererProps {
  filePath: string
}

export function MarkdownRenderer({ filePath }: MarkdownRendererProps) {
  const [content, setContent] = useState<string>("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await fetch(filePath)
        if (response.ok) {
          const text = await response.text()
          setContent(text)
        } else {
          console.error("Failed to fetch markdown content")
        }
      } catch (error) {
        console.error("Error fetching markdown content:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchContent()
  }, [filePath])

  // Simple markdown parser for basic formatting
  const parseMarkdown = (text: string): ReactNode[] => {
    const lines = text.split("\n")
    const elements: ReactNode[] = []
    let currentList: string[] = []
    let inContactInfo = false

    const flushList = () => {
      if (currentList.length > 0) {
        elements.push(
          <ul key={`list-${elements.length}`} className="list-disc list-inside text-muted-foreground space-y-2 mb-4">
            {currentList.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>,
        )
        currentList = []
      }
    }

    lines.forEach((line, index) => {
      const trimmedLine = line.trim()

      if (!trimmedLine) {
        flushList()
        inContactInfo = false
        return
      }

      // Headers
      if (trimmedLine.startsWith("# ")) {
        flushList()
        elements.push(
          <h1 key={index} className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {trimmedLine.slice(2)}
          </h1>,
        )
      } else if (trimmedLine.startsWith("## ")) {
        flushList()
        elements.push(
          <h2 key={index} className="text-2xl font-bold text-card-foreground mb-4 mt-8">
            {trimmedLine.slice(3)}
          </h2>,
        )
      } else if (trimmedLine.startsWith("### ")) {
        flushList()
        elements.push(
          <h3 key={index} className="text-xl font-semibold text-card-foreground mb-3 mt-6">
            {trimmedLine.slice(4)}
          </h3>,
        )
      }
      // Bold text
      else if (trimmedLine.startsWith("**") && trimmedLine.endsWith("**")) {
        flushList()
        elements.push(
          <p key={index} className="text-xl text-muted-foreground mb-4">
            <strong>{trimmedLine.slice(2, -2)}</strong>
          </p>,
        )
      }
      // List items
      else if (trimmedLine.startsWith("- ")) {
        if (inContactInfo) {
          elements.push(
            <p key={index} className="text-muted-foreground">
              {trimmedLine.slice(2)}
            </p>,
          )
        } else {
          currentList.push(trimmedLine.slice(2))
        }
      }
      // Contact info section
      else if (trimmedLine === "**联系信息：**") {
        flushList()
        inContactInfo = true
        elements.push(
          <div key={index} className="mt-4 p-4 bg-muted rounded-lg">
            <p className="text-muted-foreground font-semibold mb-2">联系信息：</p>
          </div>,
        )
      }
      // Regular paragraphs
      else {
        flushList()
        if (inContactInfo) {
          elements.push(
            <div key={index} className="mt-4 p-4 bg-muted rounded-lg">
              <p className="text-muted-foreground leading-relaxed mb-4">{trimmedLine}</p>
            </div>,
          )
        } else {
          elements.push(
            <p key={index} className="text-muted-foreground leading-relaxed mb-4">
              {trimmedLine}
            </p>,
          )
        }
      }
    })

    flushList()
    return elements
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">加载中...</div>
      </div>
    )
  }

  return <div className="space-y-4">{parseMarkdown(content)}</div>
}
