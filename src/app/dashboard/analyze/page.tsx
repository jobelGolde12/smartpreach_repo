'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, BarChart3, Brain, TrendingUp, Users, Clock, BookOpen } from 'lucide-react'

interface AnalyticsData {
  totalVerses: number
  sessionsCount: number
  recentActivity: number
  topBooks: Array<{ name: string; count: number }>
  usageStats: Array<{ date: string; verses: number; sessions: number }>
}

function AnalyzeContent() {
  const router = useRouter()
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate fetching analytics data
    const fetchAnalytics = async () => {
      setIsLoading(true)
      try {
        // In a real implementation, this would fetch from your API
        // For now, we'll create mock data
        const mockData: AnalyticsData = {
          totalVerses: 150,
          sessionsCount: 12,
          recentActivity: 89,
          topBooks: [
            { name: 'John', count: 25 },
            { name: 'Psalms', count: 20 },
            { name: 'Romans', count: 15 },
            { name: 'Proverbs', count: 12 },
            { name: 'Matthew', count: 10 }
          ],
          usageStats: [
            { date: '2024-01-15', verses: 12, sessions: 2 },
            { date: '2024-01-14', verses: 8, sessions: 1 },
            { date: '2024-01-13', verses: 15, sessions: 3 },
            { date: '2024-01-12', verses: 6, sessions: 1 },
            { date: '2024-01-11', verses: 10, sessions: 2 }
          ]
        }
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        setAnalyticsData(mockData)
      } catch (error) {
        console.error('Error fetching analytics:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchAnalytics()
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 dark:from-gray-900 dark:via-gray-900 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading analytics...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 dark:from-gray-900 dark:via-gray-900 dark:to-slate-900">
      <header className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-700/50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Back to Dashboard"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <BarChart3 className="w-6 h-6" />
                  Analytics
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Analyze your Bible study patterns and insights
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
            <div className="flex items-center justify-between mb-2">
              <BookOpen className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              <span className="text-sm text-gray-500 dark:text-gray-400">Total</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {analyticsData?.totalVerses || 0}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Verses Studied</div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-green-600 dark:text-green-400" />
              <span className="text-sm text-gray-500 dark:text-gray-400">Sessions</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {analyticsData?.sessionsCount || 0}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Study Sessions</div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-8 h-8 text-purple-600 dark:text-purple-400" />
              <span className="text-sm text-gray-500 dark:text-gray-400">Activity</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {analyticsData?.recentActivity || 0}%
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Recent Activity</div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
            <div className="flex items-center justify-between mb-2">
              <Brain className="w-8 h-8 text-orange-600 dark:text-orange-400" />
              <span className="text-sm text-gray-500 dark:text-gray-400">Insights</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              AI
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Powered Analysis</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Books */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Most Studied Books
            </h2>
            <div className="space-y-3">
              {analyticsData?.topBooks.map((book, index) => (
                <div key={book.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-sm font-medium text-blue-600 dark:text-blue-400">
                      {index + 1}
                    </div>
                    <span className="text-gray-900 dark:text-white font-medium">{book.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-sm text-gray-600 dark:text-gray-400">{book.count} verses</div>
                    <div className="w-20 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-600 dark:bg-blue-400 rounded-full"
                        style={{ width: `${(book.count / analyticsData.topBooks[0].count) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Recent Activity Trend
            </h2>
            <div className="space-y-3">
              {analyticsData?.usageStats.map((stat) => (
                <div key={stat.date} className="flex items-center justify-between">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {new Date(stat.date).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span className="text-sm text-gray-900 dark:text-white">{stat.verses}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4 text-green-600 dark:text-green-400" />
                      <span className="text-sm text-gray-900 dark:text-white">{stat.sessions}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Insights Section */}
        <div className="mt-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Brain className="w-6 h-6" />
            AI-Powered Insights
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="font-semibold mb-2">Study Pattern</h3>
              <p className="text-blue-100 text-sm">
                You study most frequently in the evenings, with peak activity between 7-9 PM.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Reading Progress</h3>
              <p className="text-blue-100 text-sm">
                You're making steady progress through the New Testament, averaging 12 verses per session.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Recommendation</h3>
              <p className="text-blue-100 text-sm">
                Consider exploring Proverbs for wisdom literature - it aligns with your study patterns.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function AnalyzePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AnalyzeContent />
    </Suspense>
  )
}