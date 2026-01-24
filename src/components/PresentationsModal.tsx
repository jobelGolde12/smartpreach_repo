'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { X, ArrowLeft, Presentation as PresentationIcon, Download, Play, Sparkles, ChevronLeft, ChevronRight, Minimize2, BookOpen, FileUp, MoreVertical, Eye, Trash2, Edit, Monitor } from 'lucide-react'
import { parse, Text } from 'pptxtojson'
import { EnhancedPPTXProcessor } from '@/lib/pptxProcessor'
import { PresentationSlide, Presentation } from '@/types/presentation'

interface PresentationsModalProps {
  isOpen: boolean
  onClose: () => void
  onPresentationSelect?: (presentation: Presentation) => void
}

type View = 'list' | 'view'

export default function PresentationsModal({ isOpen, onClose, onPresentationSelect }: PresentationsModalProps) {
  const router = useRouter()
  const [view, setView] = useState<View>('list')
  const [presentations, setPresentations] = useState<Presentation[]>([])
  const [selectedPresentation, setSelectedPresentation] = useState<Presentation | null>(null)
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isPresentationMode, setIsPresentationMode] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [hoveredCard, setHoveredCard] = useState<string | null>(null)
  const [activeMenu, setActiveMenu] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const loadPresentations = () => {
    const saved = localStorage.getItem('presentations')
    if (saved) {
      try {
        setPresentations(JSON.parse(saved))
      } catch (error) {
        console.error('Error loading presentations:', error)
      }
    }
  }

  const savePresentations = (newPresentations: Presentation[]) => {
    localStorage.setItem('presentations', JSON.stringify(newPresentations))
    setPresentations(newPresentations)
  }

  const handleNextSlide = () => {
    if (selectedPresentation && currentSlide < selectedPresentation.slides.length - 1) {
      setCurrentSlide(currentSlide + 1)
    }
  }

  const handlePrevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1)
    }
  }

  const handleGoToSlide = (index: number) => {
    setCurrentSlide(index)
  }

  const handleBack = () => {
    setView('list')
    setSelectedPresentation(null)
  }

  // Truncate text function
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength).trim() + '...'
  }

  // Handle delete presentation
  const handleDeletePresentation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (window.confirm('Are you sure you want to delete this presentation?')) {
      const updated = presentations.filter(p => p.id !== id)
      savePresentations(updated)
      setActiveMenu(null)
    }
  }

  // Handle edit presentation
  const handleEditPresentation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setActiveMenu(null)
    const presentation = presentations.find(p => p.id === id)
    if (presentation) {
      setSelectedPresentation(presentation)
      setView('view')
    }
  }

  useEffect(() => {
    if (isOpen) {
      setView('list')
      setSelectedPresentation(null)
      setCurrentSlide(0)
      setIsPresentationMode(false)
      loadPresentations()

      const tempPresentation = sessionStorage.getItem('tempPresentation')
      if (tempPresentation) {
        try {
          const presentation = JSON.parse(tempPresentation)
          setSelectedPresentation(presentation)
          setView('view')
          setCurrentSlide(0)
          setIsPresentationMode(true)
          sessionStorage.removeItem('tempPresentation')
        } catch (error) {
          console.error('Error parsing temp presentation:', error)
        }
      }
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) {
      setView('list')
      setSelectedPresentation(null)
      setCurrentSlide(0)
      setIsPresentationMode(false)
    }
  }, [isOpen])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPresentationMode || !isOpen) return

      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        handleNextSlide()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        handlePrevSlide()
      } else if (e.key === 'Escape') {
        e.preventDefault()
        setIsPresentationMode(false)
      }
    }

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown)
    }
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isPresentationMode, currentSlide, isOpen])

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenu(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleViewPresentation = (presentation: Presentation) => {
    if (onPresentationSelect) {
      onPresentationSelect(presentation)
      // Close the modal after calling the parent handler
      onClose()
    } else {
      // Fallback to navigation for backward compatibility
      onClose()
      setTimeout(() => {
        try {
          router.push(`/presentation/${presentation.id}`)
        } catch (error) {
          console.error('Navigation error:', error)
          window.location.href = `/presentation/${presentation.id}`
        }
      }, 100)
    }
  }

  const handleDownloadPPT = () => {
    if (!selectedPresentation) return

    const content = selectedPresentation.slides.map((slide, index) =>
      `Slide ${index + 1}: ${slide.title}\n\n${slide.content.split('\n').map(point => `• ${point}`).join('\n')}`
    ).join('\n\n---\n\n')

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${selectedPresentation.topic.replace(/\s+/g, '-').toLowerCase()}-presentation.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleRunInApp = () => {
    if (!selectedPresentation) return
    setCurrentSlide(0)
    setIsPresentationMode(true)
  }

  const stripHtml = (html: string): string => {
    const text = html.replace(/<[^>]*>/g, '')
    const decoded = text
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
    return decoded.trim()
  }

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.pptx')) {
      alert('Please select a .pptx file')
      return
    }

    if (isImporting) return
    setIsImporting(true)

    try {
      const processor = EnhancedPPTXProcessor.getInstance()
      
      try {
        const result = await processor.processPPTXFile(file, {
          themeProcess: true,
          preserveFormatting: true,
          extractImages: true,
          slidesScale: '100'
        })

        if (result.designData) {
          localStorage.setItem(`design-${result.presentation.id}`, JSON.stringify(result.designData))
        }

        const updated = [...presentations, result.presentation]
        savePresentations(updated)
        
        onClose()
        setTimeout(() => {
          try {
            router.push(`/presentation/${result.presentation.id}`)
          } catch (error) {
            console.error('Navigation error:', error)
            window.location.href = `/presentation/${result.presentation.id}`
          }
        }, 100)
        e.target.value = ''
        setIsImporting(false)
        return
      } catch (enhancedError) {
        console.warn('Enhanced PPTX processing failed, falling back to basic parsing:', enhancedError)
      }

      const arrayBuffer = await file.arrayBuffer()
      const pptxData = await parse(arrayBuffer)

      const slides = pptxData.slides.map((slide, index) => {
        const textElements = slide.elements.filter((el): el is Text => el.type === 'text') as Text[]
        const content = textElements
          .map((el) => stripHtml(el.content))
          .filter((text) => text && text.trim())
          .join('\n')

        let title = `Slide ${index + 1}`
        if (textElements.length > 0) {
          const firstText = textElements.find(el => el.content && stripHtml(el.content).trim().length > 0)
          if (firstText) {
            const cleanTitle = stripHtml(firstText.content).trim()
            if (cleanTitle.length < 100 && cleanTitle.length > 0) {
              title = cleanTitle
            }
          }
        }

        return {
          title,
          content: content || 'No content found on this slide.'
        }
      })

      if (slides.length === 0) {
        alert('No slides found in the PPTX file.')
        return
      }

      const newPresentation = {
        id: Date.now().toString(),
        topic: truncateText(file.name.replace(/\.pptx$/i, ''), 40),
        slides,
        createdAt: new Date().toISOString()
      }
      
      const updated = [...presentations, newPresentation]
      savePresentations(updated)
      
      onClose()
      setTimeout(() => {
        try {
          router.push(`/presentation/${newPresentation.id}`)
        } catch (error) {
          console.error('Navigation error:', error)
          window.location.href = `/presentation/${newPresentation.id}`
        }
      }, 100)
      e.target.value = ''
      setIsImporting(false)
    } catch (error) {
      console.error('Error importing PPTX:', error)
      alert('Error importing presentation. Please try again.')
    } finally {
      setIsImporting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-lg flex items-center justify-center z-50 p-4 animate-in fade-in-0 duration-300">
      <div className="bg-gradient-to-br from-white via-white to-gray-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 rounded-2xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 w-full max-w-5xl h-[85vh] flex flex-col animate-in fade-in-0 zoom-in-95 duration-500 ease-out overflow-hidden">
        {/* Header */}
        <div className="flex-shrink-0 flex items-center justify-between p-5 border-b border-gray-200/40 dark:border-gray-700/40 bg-gradient-to-r from-gray-50/90 to-white/90 dark:from-gray-900/90 dark:to-gray-800/90 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            {view === 'view' && (
              <button
                onClick={handleBack}
                className="p-2.5 rounded-xl hover:bg-gray-100/80 dark:hover:bg-gray-800/80 transition-all duration-200 hover:scale-105 border border-gray-200 dark:border-gray-700 shadow-sm"
              >
                <ArrowLeft className="w-4 h-4 text-gray-700 dark:text-gray-300" />
              </button>
            )}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                <PresentationIcon className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-gray-100 dark:to-gray-300 bg-clip-text text-transparent">
                {view === 'list' ? 'Presentations' : truncateText(selectedPresentation?.topic || '', 30)}
              </h2>
              {view === 'list' && (
                <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-sm font-medium">
                  {presentations.length} items
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-2.5 rounded-xl hover:bg-gray-100/80 dark:hover:bg-gray-800/80 transition-all duration-200 hover:scale-105 border border-gray-200 dark:border-gray-700 shadow-sm"
            >
              <X className="w-4 h-4 text-gray-700 dark:text-gray-300" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden">
          {view === 'list' ? (
            <div className="h-full flex flex-col">
              <div className="flex-1 p-5 overflow-y-auto">
                {presentations.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center animate-in fade-in-0 duration-500">
                    <div className="relative mb-6">
                      <div className="w-20 h-20 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 dark:from-blue-900/30 dark:via-purple-900/30 dark:to-pink-900/30 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                        <PresentationIcon className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-md">
                        <Sparkles className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">No presentations yet</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto text-sm">
                      Start by importing a PPTX file or creating an AI-powered presentation
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {presentations.map((presentation) => (
                      <div
                        key={presentation.id}
                        onMouseEnter={() => setHoveredCard(presentation.id)}
                        onMouseLeave={() => setHoveredCard(null)}
                        className="group relative bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 backdrop-blur-sm rounded-xl border border-gray-200/60 dark:border-gray-700/60 p-4 hover:shadow-xl hover:border-blue-300/60 dark:hover:border-blue-600/60 transition-all duration-300 hover:scale-[1.02] overflow-hidden"
                      >
                        {/* Animated background gradient */}
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 via-transparent to-purple-500/0 group-hover:from-blue-500/5 group-hover:via-blue-500/5 group-hover:to-purple-500/5 transition-all duration-500" />
                        
                        {/* Glow effect on hover */}
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-purple-500/0 to-pink-500/0 group-hover:from-blue-500/10 group-hover:via-purple-500/5 group-hover:to-pink-500/10 blur-xl transition-all duration-500" />
                        
                        <div className="relative z-10">
                          {/* Card header with menu */}
                          <div className="flex items-start justify-between mb-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300">
                              <PresentationIcon className="w-5 h-5 text-white" />
                            </div>
                            <div className="relative" ref={menuRef}>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setActiveMenu(activeMenu === presentation.id ? null : presentation.id)
                                }}
                                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
                              >
                                <MoreVertical className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                              </button>
                              
                              {/* Dropdown menu */}
{activeMenu === presentation.id && (
                                <div className="absolute right-0 top-full w-40 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 animate-in fade-in-0 zoom-in-95 duration-200">
                                  
                                  {onPresentationSelect && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        onPresentationSelect(presentation)
                                      }}
                                      className="w-full px-4 py-2.5 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 flex items-center gap-2 transition-colors duration-150"
                                    >
                                      <Monitor className="w-4 h-4" />
                                      Select for Display
                                    </button>
                                  )}
                                  <button
                                    onClick={(e) => handleViewPresentation(presentation)}
                                    className="w-full px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 flex items-center gap-2 transition-colors duration-150"
                                  >
                                    <Play className="w-4 h-4" />
                                    Open in App
                                  </button>
                                  <button
                                    onClick={(e) => handleDeletePresentation(presentation.id, e)}
                                    className="w-full px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 transition-colors duration-150"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    Delete
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          {/* Presentation title with truncation */}
                          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors h-12">
                            {truncateText(presentation.topic, 60)}
                          </h3>
                          
                          {/* Slide count badge */}
                          <div className="flex items-center justify-between mb-3">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-xs font-medium">
                              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                              {presentation.slides.length} slide{presentation.slides.length > 1 ? 's' : ''}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {new Date(presentation.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric'
                              })}
                            </span>
                          </div>
                          
                          {/* Preview content */}
                          <div className="space-y-1.5">
                            {presentation.slides.slice(0, 2).map((slide, index) => (
                              <div key={index} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
                                <span className="flex-shrink-0 w-4 h-4 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center text-xs font-medium">
                                  {index + 1}
                                </span>
                                <span className="line-clamp-1 flex-1">
                                  {truncateText(slide.title, 40)}
                                </span>
                              </div>
                            ))}
                            {presentation.slides.length > 2 && (
                              <div className="text-xs text-gray-500 dark:text-gray-500 text-center">
                                +{presentation.slides.length - 2} more slides
                              </div>
                            )}
                          </div>
                          
{/* Action button - appears on hover */}
                           <button
                             onClick={(e) => {
                               e.stopPropagation()
                               if (onPresentationSelect) {
                                 onPresentationSelect(presentation)
                               } else {
                                 handleViewPresentation(presentation)
                               }
                             }}
                             className="w-full cursor-pointer mt-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-medium rounded-lg opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 hover:shadow-lg hover:scale-[1.02]"
                           >
                             {onPresentationSelect ? 'Select for Display' : 'Open Presentation'}
                           </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex-shrink-0 p-5 pt-0 border-t border-gray-200/40 dark:border-gray-700/40">
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => inputRef.current?.click()}
                    disabled={isImporting}
                    className={`flex items-center justify-center gap-2 px-5 py-3 border-2 rounded-xl transition-all duration-300 font-medium text-sm shadow-md ${
                      isImporting 
                        ? 'border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-500 cursor-not-allowed opacity-60'
                        : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:shadow-lg'
                    }`}
                  >
                    <FileUp className={`w-4 h-4 ${isImporting ? 'animate-pulse' : ''}`} />
                    {isImporting ? 'Importing...' : 'Import PPTX'}
                  </button>
                  
                  <button
                    onClick={() => router.push('/generate-presentation')}
                    className="flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 border-2 border-blue-200 dark:border-blue-700/50 text-blue-700 dark:text-blue-300 rounded-xl hover:from-blue-100 hover:to-blue-200 dark:hover:from-blue-800/40 dark:hover:to-blue-700/40 transition-all duration-300 shadow-md hover:shadow-lg font-medium text-sm"
                  >
                    <Sparkles className="w-4 h-4" />
                    Generate with AI
                  </button>
                </div>
              </div>
            </div>
          ) : view === 'view' && selectedPresentation ? (
            isPresentationMode ? (
              <div className="h-full flex flex-col animate-in fade-in-0 zoom-in-95 duration-500">
                <div className="flex-1 flex items-center justify-center p-4 relative">
                  <button
                    onClick={() => setIsPresentationMode(false)}
                    className="absolute top-4 right-4 p-2.5 rounded-xl bg-white/90 dark:bg-gray-800/90 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 shadow-lg border border-gray-200 dark:border-gray-700 z-50"
                  >
                    <Minimize2 className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                  </button>

                  <button
                    onClick={handlePrevSlide}
                    disabled={currentSlide === 0}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-xl bg-white/90 dark:bg-gray-800/90 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 shadow-lg border border-gray-200 dark:border-gray-700 disabled:opacity-30 disabled:cursor-not-allowed z-50"
                  >
                    <ChevronLeft className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                  </button>

                  <div className="w-full max-w-4xl h-full max-h-[70vh] flex flex-col">
                    <div className={`flex-1 rounded-2xl shadow-xl relative overflow-hidden animate-in slide-in-from-bottom-4 duration-700 ${
                      currentSlide % 4 === 0 ? 'bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900' :
                      currentSlide % 4 === 1 ? 'bg-gradient-to-br from-slate-900 via-emerald-900 to-teal-900' :
                      currentSlide % 4 === 2 ? 'bg-gradient-to-br from-slate-900 via-orange-900 to-red-900' :
                      'bg-gradient-to-br from-slate-900 via-purple-900 to-pink-900'
                    }`}>
                      {/* Modern background */}
                      <div className="absolute inset-0 opacity-20">
                        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent_50%)]"></div>
                        <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_70%_80%,rgba(255,255,255,0.05),transparent_50%)]"></div>
                        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-64 h-64 bg-gradient-to-r from-white/5 to-transparent rounded-full blur-2xl"></div>
                      </div>

                      <div className="relative z-10 h-full flex flex-col p-6">
                        {/* Header */}
                        <div className="flex-shrink-0 mb-6">
                          <div className="flex items-center justify-between mb-3">
                            <div className="text-xs font-semibold tracking-wider text-white/60 uppercase">
                              Slide {currentSlide + 1} of {selectedPresentation.slides.length}
                            </div>
                            <div className="flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${
                                currentSlide % 4 === 0 ? 'bg-blue-400' :
                                currentSlide % 4 === 1 ? 'bg-emerald-400' :
                                currentSlide % 4 === 2 ? 'bg-orange-400' :
                                'bg-purple-400'
                              } animate-pulse`}></div>
                              <span className="text-xs text-white/60">Live</span>
                            </div>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 flex flex-col justify-center">
                          <div className="space-y-6">
                            {/* Title */}
                            <div className="animate-in fade-in-0 slide-in-from-bottom-4 duration-700">
                              <h1 className="text-3xl md:text-4xl lg:text-5xl font-black leading-tight tracking-tight text-white mb-3">
                                {truncateText(selectedPresentation.slides[currentSlide].title, 80)}
                              </h1>
                              <div className={`w-16 h-1 rounded-full ${
                                currentSlide % 4 === 0 ? 'bg-blue-400' :
                                currentSlide % 4 === 1 ? 'bg-emerald-400' :
                                currentSlide % 4 === 2 ? 'bg-orange-400' :
                                'bg-purple-400'
                              }`}></div>
                            </div>

                            {/* Content Points */}
                            <div className="space-y-4 max-w-3xl">
                              {selectedPresentation.slides[currentSlide].content.split('\n').map((point, index) => (
                                <div
                                  key={index}
                                  className="flex items-start gap-3 animate-in fade-in-0 slide-in-from-left-4 duration-500"
                                  style={{ animationDelay: `${(index + 2) * 150}ms` }}
                                >
                                  <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2.5 ${
                                    currentSlide % 4 === 0 ? 'bg-blue-400' :
                                    currentSlide % 4 === 1 ? 'bg-emerald-400' :
                                    currentSlide % 4 === 2 ? 'bg-orange-400' :
                                    'bg-purple-400'
                                  }`}></div>
                                  <div className="flex-1">
                                    <p className="text-lg leading-relaxed text-white/90">
                                      {truncateText(point, 120)}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleNextSlide}
                    disabled={currentSlide === selectedPresentation.slides.length - 1}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-xl bg-white/90 dark:bg-gray-800/90 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 shadow-lg border border-gray-200 dark:border-gray-700 disabled:opacity-30 disabled:cursor-not-allowed z-50"
                  >
                    <ChevronRight className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                  </button>
                </div>

                {/* Slide indicators */}
                <div className="flex-shrink-0 px-4 pb-4">
                  <div className="flex items-center justify-center gap-1.5">
                    {selectedPresentation.slides.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => handleGoToSlide(index)}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          currentSlide === index
                            ? 'w-6 bg-gradient-to-r from-blue-500 to-purple-600'
                            : 'w-1.5 bg-gray-300 dark:bg-gray-600 hover:w-3 hover:bg-gray-400 dark:hover:bg-gray-500'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-5 animate-in fade-in-0 slide-in-from-right-4 duration-300">
                <div className="max-w-4xl mx-auto">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-gray-100 dark:to-gray-300 bg-clip-text text-transparent mb-2">
                        {truncateText(selectedPresentation.topic, 60)}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {selectedPresentation.slides.length} slides • Created {new Date(selectedPresentation.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleDownloadPPT}
                        className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-200 text-gray-800 dark:text-gray-100 text-sm shadow-sm hover:shadow"
                      >
                        <Download className="w-4 h-4" />
                        Export
                      </button>
                      <button
                        onClick={handleRunInApp}
                        className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90 transition-all duration-200 shadow-md hover:shadow-lg font-medium text-sm"
                      >
                        <Play className="w-4 h-4" />
                        Present
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {selectedPresentation.slides.map((slide, index) => (
                      <div
                        key={index}
                        className="group relative bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden"
                        onClick={() => {
                          setCurrentSlide(index)
                          setIsPresentationMode(true)
                        }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-transparent to-purple-500/0 group-hover:from-blue-500/5 group-hover:to-purple-500/5 transition-all duration-500" />
                        
                        <div className="relative z-10 flex items-start gap-3">
                          <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm group-hover:scale-110 transition-transform shadow-md">
                            {index + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-base font-semibold text-gray-800 dark:text-gray-100 mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                              {truncateText(slide.title, 70)}
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed">
                              {truncateText(slide.content, 100)}
                            </p>
                          </div>
                          <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-500/10 to-purple-600/10 rounded-full flex items-center justify-center group-hover:from-blue-500/20 group-hover:to-purple-600/20 transition-all duration-300">
                            <Play className="w-3.5 h-3.5 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )
          ) : null}
        </div>
      </div>
      <input
        type="file"
        ref={inputRef}
        accept=".pptx"
        style={{ display: 'none' }}
        onChange={handleFileImport}
      />
    </div>
  )
}