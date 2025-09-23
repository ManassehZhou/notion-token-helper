import { Navigation } from "@/components/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { MarkdownRenderer } from "@/components/markdown-renderer"
import { FileText } from "lucide-react"

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="p-3 bg-secondary/10 rounded-full">
                <FileText className="h-8 w-8 text-secondary" />
              </div>
            </div>
          </div>

          <Card className="border-border">
            <CardContent className="prose prose-gray max-w-none p-8">
              <MarkdownRenderer filePath="/tos.md" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
