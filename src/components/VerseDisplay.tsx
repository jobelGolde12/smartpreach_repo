'use client'

import { BibleVerse } from '@/lib/bibleApi'
import { Presentation } from '@/types/presentation'
import { useState, useEffect, useCallback, useRef } from 'react'
import { Book, Maximize2, Minimize2, ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react'
import HighlightTooltip from './HighlightTooltip'

interface VerseDisplayProps {
  verse: BibleVerse | null
  isLoading?: boolean
  onNextVerse?: () => void
  onPreviousVerse?: () => void
  canGoNext?: boolean
  canGoPrevious?: boolean
  selectedLanguage?: string
  onRecentSelect?: (reference: string) => void
  setDefaultVerse?: (verse: BibleVerse) => void
  isBlackout?: boolean
  fontSize?: number
  onTextAvailable?: (hasText: boolean) => void
  onVerseSaved?: () => void
  selectedPresentation?: Presentation | null
  currentSlideIndex?: number
  onSlideChange?: (index: number) => void
}

export default function VerseDisplay({
  verse,
  isLoading,
  onNextVerse,
  onPreviousVerse,
  canGoNext = false,
  canGoPrevious = false,
  selectedLanguage = 'King James Version',
  onRecentSelect,
  setDefaultVerse,
  isBlackout = false,
  fontSize = 100,
  onTextAvailable,
  onVerseSaved,
  selectedPresentation,
  currentSlideIndex = 0,
  onSlideChange,
}: VerseDisplayProps) {
  const [isModal, setIsModal] = useState(false)
  const [isNavigating, setIsNavigating] = useState(false)
  const [translatedText, setTranslatedText] = useState<string>('')
  const [isTranslating, setIsTranslating] = useState(false)
  const [textVisible, setTextVisible] = useState(true)
  const [isReading, setIsReading] = useState(false)
const [speechSupported, setSpeechSupported] = useState(false)
  const [showPresentation, setShowPresentation] = useState(false)
  const [isPresentationModal, setIsPresentationModal] = useState(false)
  const [presentationFontSize, setPresentationFontSize] = useState(100)
  const [isPresentationReading, setIsPresentationReading] = useState(false)
  const [activeContentType, setActiveContentType] = useState<'verse' | 'presentation' | null>(null)
 
    // Highlighting states
    const [highlights, setHighlights] = useState<any[]>([])
    const [selectedText, setSelectedText] = useState('')
    const [selectionRange, setSelectionRange] = useState<{ start: number; end: number } | null>(null)
    const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number } | null>(null)
    const [showTooltip, setShowTooltip] = useState(false)

  const translateText = async (text: string, targetLanguage: string) => {
    if (targetLanguage === 'English') {
      return text
    }
    
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, targetLanguage }),
      })
      const data = await response.json()
      return data.translatedText || text
    } catch (error) {
      console.error('Translation error:', error)
      return text
    }
  }

  const handleLanguageChange = async (language: string) => {
    if (!verse) return

    setTextVisible(false)
    await new Promise(resolve => setTimeout(resolve, 200))

    if (language !== 'English') {
      setIsTranslating(true)
      const translated = await translateText(verse.text, language)
      setTranslatedText(translated)
      setIsTranslating(false)
    } else {
      setTranslatedText('')
    }

    await new Promise(resolve => setTimeout(resolve, 100))
    setTextVisible(true)
  }

  

  const fetchHighlights = useCallback(async (verseReference: string) => {
    try {
      const response = await fetch(`/api/highlights?verseReference=${encodeURIComponent(verseReference)}`)
      if (response.ok) {
        const data = await response.json()
        setHighlights(data.highlights || [])
      }
    } catch (error) {
      console.error('Failed to fetch highlights:', error)
    }
  }, [])

  





  const renderHighlightedText = useCallback((text: string) => {
    if (highlights.length === 0) {
      return text
    }

    // Sort highlights by start index
    const sortedHighlights = [...highlights].sort((a, b) => a.start_index - b.start_index)
    
    const elements: React.ReactNode[] = []
    let lastIndex = 0

    for (const highlight of sortedHighlights) {
      // Add text before highlight
      if (highlight.start_index > lastIndex) {
        elements.push(text.slice(lastIndex, highlight.start_index))
      }

      // Add highlighted text
      const highlightedText = text.slice(highlight.start_index, highlight.end_index)
      elements.push(
        <span
          key={highlight.id}
          className="bg-yellow-200 dark:bg-yellow-800/40 rounded px-1"
          style={{ backgroundColor: highlight.color === 'yellow' ? 'rgba(250, 204, 21, 0.3)' : highlight.color }}
        >
          {highlightedText}
        </span>
      )

      lastIndex = highlight.end_index
    }

    // Add remaining text
    if (lastIndex < text.length) {
      elements.push(text.slice(lastIndex))
    }

    return elements
  }, [highlights])

  const isTextAlreadyHighlighted = useCallback(() => {
    if (!selectionRange || highlights.length === 0) {
      return false
    }

    // Check if the selected range matches any existing highlight
    return highlights.some(highlight => 
      selectionRange!.start >= highlight.start_index && 
      selectionRange!.end <= highlight.end_index
    )
  }, [selectionRange, highlights])

  const handleUnhighlight = useCallback(async () => {
    if (!selectionRange || highlights.length === 0) return

    // Find the highlight that matches the selected range
    const matchingHighlight = highlights.find(highlight => 
      selectionRange.start >= highlight.start_index && 
      selectionRange.end <= highlight.end_index
    )

    if (matchingHighlight) {
      await removeHighlight(matchingHighlight.id)
    }

    // Clear selection
    window.getSelection()?.removeAllRanges()
    setShowTooltip(false)
  }, [selectionRange, highlights])

  const removeHighlight = useCallback(async (highlightId: number) => {
    try {
      const response = await fetch('/api/highlights', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          highlightId: highlightId
        }),
      })

      if (response.ok) {
        // Refresh highlights
        if (verse) {
          fetchHighlights(verse.reference)
        }
        console.log('Highlight removed successfully')
      } else {
        console.error('Failed to remove highlight:', await response.text())
      }
    } catch (error) {
      console.error('Error removing highlight:', error)
    }
  }, [fetchHighlights, verse])

  // Track if default verse has been set to prevent repeated setting
  const defaultVerseSetRef = useRef<boolean>(false)
  
  // Check for speech synthesis support
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setSpeechSupported(true)
    }
  }, [])



  const saveCurrentVerse = useCallback(async () => {
    if (!verse) return

    // Always save the verse to update the displayed_at timestamp for recent verses
    // The database will handle duplicates with ON CONFLICT clause
    try {
      const response = await fetch('/api/verses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: verse.reference,
          verses: [verse],
        }),
      })
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }
      
      // Verse saved successfully
      if (onVerseSaved) {
        onVerseSaved()
      }
    } catch (error) {
      console.error('Failed to save verse to recent verses:', error)
      
      // Retry once after a short delay
      setTimeout(async () => {
        try {
          const retryResponse = await fetch('/api/verses', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              reference: verse.reference,
              verses: [verse],
            }),
          })
          
          if (retryResponse.ok) {
            if (onVerseSaved) {
              onVerseSaved()
            }
          }
        } catch (retryError) {
          console.error('Retry failed:', retryError)
        }
      }, 2000)
    }
  }, [verse, onVerseSaved])

  const handleHighlight = useCallback(async (text: string) => {
    if (!verse || !selectionRange) return

    try {
      // Save the verse first to ensure it exists in database
      await saveCurrentVerse()

      // Small delay to ensure verse is saved
      await new Promise(resolve => setTimeout(resolve, 100))

      // Save highlight using verse reference
      const response = await fetch('/api/highlights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verse_reference: verse.reference,
          start_index: selectionRange.start,
          end_index: selectionRange.end,
          highlighted_text: text,
          color: 'yellow',
        }),
      })

      if (response.ok) {
        // Refresh highlights
        fetchHighlights(verse.reference)
        console.log('Highlight saved successfully')
      } else {
        console.error('Failed to save highlight:', await response.text())
      }
    } catch (error) {
      console.error('Error saving highlight:', error)
    }

    // Clear selection
    window.getSelection()?.removeAllRanges()
    setShowTooltip(false)
  }, [verse, selectionRange, fetchHighlights, saveCurrentVerse])

   useEffect(() => {
      if (verse) {
        handleLanguageChange(selectedLanguage)
        fetchHighlights(verse.reference)
      }
    }, [selectedLanguage, verse, fetchHighlights]) // eslint-disable-line react-hooks/exhaustive-deps

  

  

useEffect(() => {
     if (verse) {
       saveCurrentVerse().catch(error => {
         console.error('Error saving verse:', error)
       })
     }
   }, [verse, saveCurrentVerse])

   // Determine what to display based on active content type
  // Bible verses take precedence when selected
  const displayText =
    (activeContentType === 'verse' || (activeContentType === null && verse))
      ? (translatedText || verse?.text || '')
      : (activeContentType === 'presentation' && selectedPresentation && currentSlideIndex !== undefined)
        ? selectedPresentation.slides[currentSlideIndex]?.content || ''
        : (translatedText || verse?.text || '')

    // Speech synthesis functions
    const readTextAloud = useCallback(() => {
      if (!speechSupported || !displayText || isReading) return

      // Cancel any ongoing speech
      window.speechSynthesis.cancel()

      const utterance = new SpeechSynthesisUtterance(displayText)

      // Configure voice settings for a deep, calm male voice (Jesus-like)
      utterance.rate = 0.85 // Slightly slower for reverent tone
      utterance.pitch = 0.9 // Slightly lower pitch
      utterance.volume = 1.0 // Full volume

      // Try to find the "Man" voice specifically and exclude "Women" voices
      const voices = window.speechSynthesis.getVoices()
      const manVoice = voices.find(voice =>
        voice.name.toLowerCase().includes('man')
      )

      // Use the "Man" voice if available, or fallback to any male voice (excluding women voices)
      if (manVoice) {
        utterance.voice = manVoice
      } else {
        const maleVoices = voices.filter(voice =>
          !voice.name.toLowerCase().includes('women') &&
          !voice.name.toLowerCase().includes('woman') &&
          !voice.name.toLowerCase().includes('female') &&
          !voice.name.toLowerCase().includes('samantha') &&
          !voice.name.toLowerCase().includes('karen') &&
          !voice.name.toLowerCase().includes('siri') &&
          (voice.name.toLowerCase().includes('male') ||
           voice.name.toLowerCase().includes('david') ||
           voice.name.toLowerCase().includes('alex') ||
           voice.name.toLowerCase().includes('daniel') ||
           voice.name.toLowerCase().includes('man'))
        )

        if (maleVoices.length > 0) {
          utterance.voice = maleVoices[0]
        }
      }

      utterance.onstart = () => setIsReading(true)
      utterance.onend = () => setIsReading(false)
      utterance.onerror = () => setIsReading(false)

      window.speechSynthesis.speak(utterance)
    }, [speechSupported, displayText, isReading])
    
    const stopReading = useCallback(() => {
      if (speechSupported) {
        window.speechSynthesis.cancel()
        setIsReading(false)
      }
    }, [speechSupported])
    
    const toggleReading = useCallback(() => {
      if (isReading) {
        stopReading()
      } else {
        readTextAloud()
      }
    }, [isReading, stopReading, readTextAloud])
    
    // Load voices when they become available
    useEffect(() => {
      if (speechSupported) {
        const loadVoices = () => {
          window.speechSynthesis.getVoices()
        }
        
        loadVoices()
        
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
          window.speechSynthesis.onvoiceschanged = loadVoices
        }
      }
    }, [speechSupported])
    

    
    // Update active content type when verse or presentation is selected
    // Bible verses take precedence when selected
    useEffect(() => {
      if (verse) {
        // When a new verse is selected, it should always take precedence
        setActiveContentType('verse')
      } else if (selectedPresentation) {
        // When no verse is selected but a presentation is, show the presentation
        setActiveContentType('presentation')
      } else {
        // When neither is selected, reset to null
        setActiveContentType(null)
      }
    }, [verse, selectedPresentation])

    // Notify parent component about text availability
    useEffect(() => {
      if (onTextAvailable) {
        onTextAvailable(!!displayText.trim())
      }
    }, [displayText, onTextAvailable])

    // Keyboard shortcuts
    useEffect(() => {
      const handleKeyPress = (event: KeyboardEvent) => {
        // Check if user is typing in an input field or textarea
        const activeElement = document.activeElement
        const isTyping = activeElement && (
          activeElement.tagName === 'INPUT' || 
          activeElement.tagName === 'TEXTAREA' ||
          activeElement.getAttribute('contenteditable') === 'true'
        )
        
        // Space key for voice toggle - only when not typing
        if (event.code === 'Space' && !isTyping && speechSupported && displayText.trim()) {
          event.preventDefault()
          toggleReading()
        }
        
        // F key for fullscreen toggle - only when not typing
        if (event.key === 'f' && !isTyping) {
          event.preventDefault()
          setIsModal(prev => !prev)
        }
        
        // Left arrow for previous verse - only when not typing
        if (event.key === 'ArrowLeft' && !isTyping && canGoPrevious && onPreviousVerse) {
          event.preventDefault()
          setIsNavigating(true)
          onPreviousVerse()
          setTimeout(() => setIsNavigating(false), 500)
        }
        
        // Right arrow for next verse - only when not typing
        if (event.key === 'ArrowRight' && !isTyping && canGoNext && onNextVerse) {
          event.preventDefault()
          setIsNavigating(true)
          onNextVerse()
          setTimeout(() => setIsNavigating(false), 500)
        }
      }
      
      window.addEventListener('keydown', handleKeyPress)
      return () => window.removeEventListener('keydown', handleKeyPress)
    }, [speechSupported, displayText, canGoPrevious, canGoNext, onPreviousVerse, onNextVerse])



   // Apply blackout effect
   const shouldShowBlackout = isBlackout && verse !== null

  const handleTextSelection = useCallback(() => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) {
      setShowTooltip(false)
      return
    }

    const selectedText = selection.toString()
    if (selectedText.length === 0) {
      setShowTooltip(false)
      return
    }

    const range = selection.getRangeAt(0)
    const rect = range.getBoundingClientRect()
    
    setSelectedText(selectedText)
    
    // Find the exact position in the displayText
    // This is the most reliable method
    const cleanSelectedText = selectedText.trim()
    const startPos = displayText.indexOf(cleanSelectedText)
    
    if (startPos !== -1) {
      const endPos = startPos + cleanSelectedText.length
      setSelectionRange({ start: startPos, end: endPos })
    } else {
      // Fallback: try to find by getting all text before selection
      const textContainer = range.startContainer.parentElement!
      const startRange = document.createRange()
      startRange.selectNodeContents(textContainer)
      startRange.setEnd(range.startContainer, range.startOffset)
      const containerTextBefore = startRange.toString()
      
      // Account for opening quote
      const adjustedStart = Math.max(0, containerTextBefore.length - 1)
      const adjustedEnd = adjustedStart + cleanSelectedText.length
      
      setSelectionRange({ start: adjustedStart, end: adjustedEnd })
    }
    
    setTooltipPosition({
      x: rect.left + rect.width / 2,
      y: rect.top,
    })
    setShowTooltip(true)
  }, [])



  const isLongText = displayText.length > 500 || displayText.split(/\s+/).filter(word => word.length > 0).length > 80
  const shouldMoveNavUp = displayText.length >= 330

  const getFontSizeClass = () => {
    // If session fontSize is set, use it instead of auto-sizing
    if (fontSize !== 100) {
      const baseSize = fontSize / 100
      if (baseSize < 0.7) return 'text-xs md:text-sm'
      if (baseSize < 0.85) return 'text-sm md:text-base'
      if (baseSize < 1) return 'text-base md:text-lg'
      if (baseSize < 1.15) return 'text-lg md:text-xl'
      if (baseSize < 1.3) return 'text-xl md:text-2xl'
      if (baseSize < 1.5) return 'text-2xl md:text-3xl'
      return 'text-3xl md:text-4xl'
    }

    // Original auto-sizing logic
    const textLength = displayText.length
    const wordCount = displayText.split(/\s+/).filter(word => word.length > 0).length
    const lineCount = displayText.split('\n').length
    const avgWordLength = wordCount > 0 ? textLength / wordCount : 0

    if (textLength > 800 || (wordCount > 130 && avgWordLength > 5) || lineCount > 12) {
      return 'text-xs md:text-sm'
    } else if (textLength > 600 || (wordCount > 100 && avgWordLength > 5) || lineCount > 10) {
      return 'text-sm md:text-base'
    } else if (textLength > 400 || (wordCount > 70 && avgWordLength > 4) || lineCount > 7) {
      return 'text-base md:text-lg'
    } else if (textLength > 250 || wordCount > 40 || lineCount > 5) {
      return 'text-lg md:text-xl'
    } else {
      return 'text-xl md:text-2xl'
    }
  }

  const getModalFontSizeClass = () => {
    const textLength = displayText.length
    const wordCount = displayText.split(/\s+/).filter(word => word.length > 0).length
    const lineCount = displayText.split('\n').length
    const avgWordLength = wordCount > 0 ? textLength / wordCount : 0

    if (textLength > 800 || (wordCount > 130 && avgWordLength > 5) || lineCount > 12) {
      return 'text-sm md:text-base lg:text-lg'
    } else if (textLength > 600 || (wordCount > 100 && avgWordLength > 5) || lineCount > 10) {
      return 'text-base md:text-lg lg:text-xl'
    } else if (textLength > 400 || (wordCount > 70 && avgWordLength > 4) || lineCount > 7) {
      return 'text-lg md:text-xl lg:text-2xl'
    } else if (textLength > 250 || wordCount > 40 || lineCount > 5) {
      return 'text-xl md:text-2xl lg:text-3xl'
    } else {
      return 'text-2xl md:text-3xl lg:text-4xl'
    }
  }

  const toggleModal = () => {
    setIsModal(!isModal)
  }



  if (isLoading && activeContentType !== 'presentation') {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8 md:p-16">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
          <p className="text-xl text-gray-600 dark:text-gray-400">Loading verse...</p>
        </div>
      </div>
    )
  }

  if (!verse && !selectedPresentation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8 md:p-16">
        <div className="text-center max-w-2xl">
          <Book className="w-32 h-32 text-gray-300 dark:text-gray-700 mx-auto mb-8" />
          <h2 className="text-3xl font-semibold text-gray-700 dark:text-gray-300 mb-4">
            Welcome to Smart Preach
          </h2>
          <p className="text-lg text-gray-500 dark:text-gray-500">
            Search for a Bible verse to get started. You can search by verse reference or by keyword.
          </p>
        </div>
      </div>
    )
  }

  const handleNextVerse = () => {
    if (activeContentType === 'presentation' && selectedPresentation) {
      // Handle presentation navigation
      if (onSlideChange && currentSlideIndex !== undefined) {
        if (currentSlideIndex < selectedPresentation.slides.length - 1) {
          onSlideChange(currentSlideIndex + 1)
        } else {
          // If we're at the last slide and user wants to go next,
          // consider going back to verse mode if there's a verse available
          if (verse) {
            setActiveContentType('verse')
          }
        }
      }
    } else if (canGoNext && onNextVerse) {
      // Handle Bible verse navigation
      setIsNavigating(true)
      onNextVerse()
      setTimeout(() => setIsNavigating(false), 500)
    }
  }

  const handlePreviousVerse = () => {
    if (activeContentType === 'presentation' && selectedPresentation) {
      // Handle presentation navigation
      if (onSlideChange && currentSlideIndex !== undefined) {
        if (currentSlideIndex > 0) {
          onSlideChange(currentSlideIndex - 1)
        } else {
          // If we're at the first slide and user wants to go back,
          // consider going back to verse mode if there's a verse available
          if (verse) {
            setActiveContentType('verse')
          }
        }
      }
    } else if (canGoPrevious && onPreviousVerse) {
      // Handle Bible verse navigation
      setIsNavigating(true)
      onPreviousVerse()
      setTimeout(() => setIsNavigating(false), 500)
    }
  }



  return (
    <>
      {showTooltip && tooltipPosition && (
        <HighlightTooltip
          selectedText={selectedText}
          position={tooltipPosition}
          onHighlight={handleHighlight}
          onUnhighlight={handleUnhighlight}
          isHighlighted={isTextAlreadyHighlighted()}
          onClose={() => setShowTooltip(false)}
        />
      )}
      
      {isModal && (
        <div className="fixed inset-0 z-[100] bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex flex-col">
          <div className="flex-1 min-h-0 p-8 md:p-16 lg:p-24 flex flex-col items-center justify-center text-center max-w-7xl mx-auto">
            {speechSupported && (
              <button
                onClick={toggleReading}
                disabled={!displayText.trim()}
                className={`absolute top-4 left-4 p-3 rounded-lg transition-colors z-50 ${
                  displayText.trim() && !isTranslating
                    ? isReading
                      ? 'text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                      : 'text-gray-400 dark:text-gray-500 cursor-not-allowed'
                }`}
                aria-label={isReading ? "Stop reading" : "Read verse aloud"}
                title={isReading ? "Stop reading (Space)" : "Read verse aloud (Space)"}
              >
                {isReading ? (
                  <VolumeX className="w-6 h-6" />
                ) : (
                  <Volume2 className="w-6 h-6" />
                )}
              </button>
            )}
            <button
              onClick={toggleModal}
              className="absolute top-4 right-4 p-3 rounded-lg text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors z-50"
              aria-label="Exit fullscreen"
              title="Exit fullscreen (F)"
            >
              <Minimize2 className="w-6 h-6" />
            </button>

            {(activeContentType === 'presentation' && selectedPresentation && currentSlideIndex !== undefined) ? (
              // Render presentation slide
              <div className="mb-8 shrink-0">
                <p className="text-2xl md:text-3xl lg:text-4xl font-semibold tracking-wide text-blue-600 dark:text-blue-400 uppercase mb-4">
                  {selectedPresentation.topic}
                </p>
                <p className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-700 dark:text-gray-300">
                  Slide {currentSlideIndex + 1} of {selectedPresentation.slides.length}
                </p>
              </div>
            ) : (
              // Render Bible verse info
              <div className="mb-8 shrink-0">
                <p className="text-2xl md:text-3xl lg:text-4xl font-semibold tracking-wide text-blue-600 dark:text-blue-400 uppercase mb-4">
                  {verse?.book_name}
                </p>
                <p className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-700 dark:text-gray-300">
                  Chapter {verse?.chapter}:{verse?.verse}
                </p>
              </div>
            )}

            <div className="relative w-full min-h-0">
              {(activeContentType === 'presentation' && selectedPresentation && currentSlideIndex !== undefined) ? (
                // Render presentation slide content
                <div
                  className={`leading-relaxed text-gray-800 dark:text-gray-100 max-w-6xl mx-auto transition-all duration-300 max-h-[50vh] overflow-y-auto ${getModalFontSizeClass()} ${
                    textVisible && !shouldShowBlackout ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  } select-text`}
                  onMouseUp={handleTextSelection}
                  onSelect={handleTextSelection}
                >
                  {selectedPresentation.slides[currentSlideIndex]?.content.split('\n').map((line, idx) => (
                    <p key={idx} className="mb-4">{line}</p>
                  ))}
                </div>
              ) : (
                // Render Bible verse content
                <blockquote
                  className={`font-serif leading-relaxed text-gray-800 dark:text-gray-100 max-w-6xl mx-auto transition-all duration-300 max-h-[50vh] overflow-y-auto ${getModalFontSizeClass()} ${
                    textVisible && !shouldShowBlackout ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  } select-text`}
                  onMouseUp={handleTextSelection}
                  onSelect={handleTextSelection}
                >
                  &ldquo;{renderHighlightedText(displayText)}&rdquo;
                </blockquote>
              )}
              {isTranslating && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              {shouldShowBlackout && (
                <div className="absolute inset-0 bg-black transition-opacity duration-500 flex items-center justify-center">
                  <div className="text-white text-lg font-medium">Screen Hidden</div>
                </div>
              )}
            </div>
          </div>

          <div className={`shrink-0 ${shouldMoveNavUp ? 'p-3 md:p-4' : 'p-4 md:p-6'} flex items-center justify-between gap-2`}>
            <button
              onClick={handlePreviousVerse}
              disabled={
                (activeContentType === 'presentation' && selectedPresentation
                  ? !(currentSlideIndex !== undefined && currentSlideIndex > 0)
                  : !canGoPrevious) || isNavigating
              }
              className={`flex items-center gap-2 md:gap-3 ${isLongText ? 'px-3 py-2 md:px-3 md:py-2' : 'px-4 py-3'} rounded-lg ${isLongText ? 'text-xs md:text-sm' : 'text-sm md:text-base'} font-normal transition-all ${
                (activeContentType === 'presentation' && selectedPresentation
                  ? (currentSlideIndex !== undefined && currentSlideIndex > 0)
                  : canGoPrevious) && !isNavigating
                  ? 'bg-gray-100/50 dark:bg-gray-700/30 hover:bg-gray-200/50 dark:hover:bg-gray-600/40 text-gray-600 dark:text-gray-400'
                  : 'bg-gray-50/30 dark:bg-gray-700/20 text-gray-400 dark:text-gray-500 cursor-not-allowed'
              }`}
              aria-label={activeContentType === 'presentation' ? "Previous slide" : "Previous verse"}
              title={activeContentType === 'presentation' ? "Previous slide (←)" : "Previous verse (←)"}
            >
              <ChevronLeft className={`w-3 h-3 md:w-5 md:h-5 ${isNavigating ? 'animate-pulse' : ''}`} />
              <span className="hidden md:inline">{activeContentType === 'presentation' ? "Previous" : "Previous"}</span>
            </button>

            <p className={`${isLongText ? 'text-xs md:text-sm' : 'text-sm md:text-base'} text-gray-500 dark:text-gray-400 flex items-center gap-2`}>
              {isTranslating ? (
                <>
                  <div className={`border-2 border-blue-500 border-t-transparent rounded-full animate-spin ${isLongText ? 'w-3 h-3' : 'w-4 h-4'}`} />
                  <span className="hidden md:inline">Translating...</span>
                  <span className="md:hidden">...</span>
                </>
              ) : (
                selectedLanguage
              )}
            </p>

            <button
              onClick={handleNextVerse}
              disabled={
                (activeContentType === 'presentation' && selectedPresentation
                  ? !(currentSlideIndex !== undefined && currentSlideIndex < selectedPresentation.slides.length - 1)
                  : !canGoNext) || isNavigating
              }
              className={`flex items-center gap-2 md:gap-3 ${isLongText ? 'px-3 py-2 md:px-3 md:py-2' : 'px-4 py-3'} rounded-lg ${isLongText ? 'text-xs md:text-sm' : 'text-sm md:text-base'} font-normal transition-all ${
                (activeContentType === 'presentation' && selectedPresentation
                  ? (currentSlideIndex !== undefined && currentSlideIndex < selectedPresentation.slides.length - 1)
                  : canGoNext) && !isNavigating
                  ? 'bg-gray-100/50 dark:bg-gray-700/30 hover:bg-gray-200/50 dark:hover:bg-gray-600/40 text-gray-600 dark:text-gray-400'
                  : 'bg-gray-50/30 dark:bg-gray-700/20 text-gray-400 dark:text-gray-500 cursor-not-allowed'
              }`}
              aria-label={activeContentType === 'presentation' ? "Next slide" : "Next verse"}
              title={activeContentType === 'presentation' ? "Next slide (→)" : "Next verse (→)"}
            >
              <span className="hidden md:inline">{activeContentType === 'presentation' ? "Next" : "Next"}</span>
              <ChevronRight className={`w-3 h-3 md:w-5 md:h-5 ${isNavigating ? 'animate-pulse' : ''}`} />
            </button>
          </div>
        </div>
      )}

      <div
        className={`${
          !isModal ? 'flex-1' : 'hidden'
        } bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8 md:p-16 lg:p-24 flex flex-col relative z-0`}
      >
        {speechSupported && (
          <button
            onClick={toggleReading}
            disabled={!displayText.trim()}
            className={`absolute top-4 left-4 p-3 rounded-lg transition-colors z-50 ${
              displayText.trim() && !isTranslating
                ? isReading
                                  ? 'text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300'
                                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'                : 'text-gray-400 dark:text-gray-500 cursor-not-allowed'
            }`}
            aria-label={isReading ? "Stop reading" : "Read verse aloud"}
            title={isReading ? "Stop reading (Space)" : "Read verse aloud (Space)"}
          >
            {isReading ? (
              <VolumeX className="w-6 h-6" />
            ) : (
              <Volume2 className="w-6 h-6" />
            )}
          </button>
        )}
        <button
          onClick={toggleModal}
          className="absolute top-4 right-4 p-3 rounded-lg text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors z-50"
          aria-label="Enter fullscreen"
          title="Enter fullscreen (F)"
        >
          <Maximize2 className="w-6 h-6" />
        </button>

        <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center max-w-6xl mx-auto">
          {(activeContentType === 'presentation' && selectedPresentation && currentSlideIndex !== undefined) ? (
            // Render presentation slide
            <div className="mb-8 shrink-0">
              <p className="text-xl md:text-2xl lg:text-3xl font-semibold tracking-wide text-blue-600 dark:text-blue-400 uppercase mb-4">
                {selectedPresentation.topic}
              </p>
              <p className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-700 dark:text-gray-300">
                Slide {currentSlideIndex + 1} of {selectedPresentation.slides.length}
              </p>
            </div>
          ) : (
            // Render Bible verse info
            <div className="mb-8 shrink-0">
              <p className="text-xl md:text-2xl lg:text-3xl font-semibold tracking-wide text-blue-600 dark:text-blue-400 uppercase mb-4">
                {verse?.book_name}
              </p>
              <p className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-700 dark:text-gray-300">
                Chapter {verse?.chapter}:{verse?.verse}
              </p>
            </div>
          )}

          <div className="relative w-full min-h-0">
            {(activeContentType === 'presentation' && selectedPresentation && currentSlideIndex !== undefined) ? (
              // Render presentation slide content
              <div
                className={`leading-relaxed text-gray-800 dark:text-gray-100 max-w-5xl mx-auto transition-all duration-500 max-h-[45vh] overflow-y-auto ${getFontSizeClass()} ${
                  textVisible && !shouldShowBlackout ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'
                } relative select-text`}
                onMouseUp={handleTextSelection}
                onSelect={handleTextSelection}
              >
                {selectedPresentation.slides[currentSlideIndex]?.content.split('\n').map((line, idx) => (
                  <p key={idx} className="mb-4">{line}</p>
                ))}
              </div>
            ) : (
              // Render Bible verse content
              <blockquote
                className={`font-serif leading-relaxed text-gray-800 dark:text-gray-100 max-w-5xl mx-auto transition-all duration-500 max-h-[45vh] overflow-y-auto ${getFontSizeClass()} ${
                  textVisible && !shouldShowBlackout ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'
                } relative select-text`}
                onMouseUp={handleTextSelection}
                onSelect={handleTextSelection}
              >
                &ldquo;{renderHighlightedText(displayText)}&rdquo;
              </blockquote>
            )}
            {isTranslating && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
            {shouldShowBlackout && (
              <div className="absolute inset-0 bg-black transition-opacity duration-500 flex items-center justify-center">
                <div className="text-white text-lg font-medium">Screen Hidden</div>
              </div>
            )}
          </div>
        </div>

         <div className={`shrink-0 flex items-center justify-between ${shouldMoveNavUp ? 'mt-4 md:mt-6' : 'mt-12'}`}>
          <button
            onClick={handlePreviousVerse}
            disabled={
              (activeContentType === 'presentation' && selectedPresentation
                ? !(currentSlideIndex !== undefined && currentSlideIndex > 0)
                : !canGoPrevious) || isNavigating
            }
            className={`flex items-center gap-2 md:gap-3 ${isLongText ? 'px-3 py-2 md:px-3 md:py-2' : 'px-4 py-3'} rounded-lg ${isLongText ? 'text-xs md:text-sm' : 'text-sm md:text-base'} font-normal transition-all ${
              (activeContentType === 'presentation' && selectedPresentation
                ? (currentSlideIndex !== undefined && currentSlideIndex > 0)
                : canGoPrevious) && !isNavigating
                ? 'bg-gray-100/50 dark:bg-gray-700/30 hover:bg-gray-200/50 dark:hover:bg-gray-600/40 text-gray-600 dark:text-gray-400'
                : 'bg-gray-50/30 dark:bg-gray-700/20 text-gray-400 dark:text-gray-500 cursor-not-allowed'
            }`}
            aria-label={activeContentType === 'presentation' ? "Previous slide" : "Previous verse"}
            title={activeContentType === 'presentation' ? "Previous slide (←)" : "Previous verse (←)"}
          >
            <ChevronLeft className={`w-3 h-3 md:w-5 md:h-5 ${isNavigating ? 'animate-pulse' : ''}`} />
            <span className="hidden md:inline">{activeContentType === 'presentation' ? "Previous" : "Previous"}</span>
          </button>

          <p className={`${isLongText ? 'text-xs md:text-sm' : 'text-sm md:text-base'} text-gray-500 dark:text-gray-400 flex items-center gap-2`}>
            {isTranslating ? (
              <>
                <div className={`border-2 border-blue-500 border-t-transparent rounded-full animate-spin ${isLongText ? 'w-3 h-3' : 'w-4 h-4'}`} />
                <span className="hidden md:inline">Translating...</span>
                <span className="md:hidden">...</span>
              </>
            ) : (
              selectedLanguage
            )}
          </p>

          <button
            onClick={handleNextVerse}
            disabled={
              (activeContentType === 'presentation' && selectedPresentation
                ? !(currentSlideIndex !== undefined && currentSlideIndex < selectedPresentation.slides.length - 1)
                : !canGoNext) || isNavigating
            }
            className={`flex items-center gap-2 md:gap-3 ${isLongText ? 'px-3 py-2 md:px-3 md:py-2' : 'px-4 py-3'} rounded-lg ${isLongText ? 'text-xs md:text-sm' : 'text-sm md:text-base'} font-normal transition-all ${
              (activeContentType === 'presentation' && selectedPresentation
                ? (currentSlideIndex !== undefined && currentSlideIndex < selectedPresentation.slides.length - 1)
                : canGoNext) && !isNavigating
                ? 'bg-gray-100/50 dark:bg-gray-700/30 hover:bg-gray-200/50 dark:hover:bg-gray-600/40 text-gray-600 dark:text-gray-400'
                : 'bg-gray-50/30 dark:bg-gray-700/20 text-gray-400 dark:text-gray-500 cursor-not-allowed'
            }`}
            aria-label={activeContentType === 'presentation' ? "Next slide" : "Next verse"}
            title={activeContentType === 'presentation' ? "Next slide (→)" : "Next verse (→)"}
          >
            <span className="hidden md:inline">{activeContentType === 'presentation' ? "Next" : "Next"}</span>
            <ChevronRight className={`w-3 h-3 md:w-5 md:h-5 ${isNavigating ? 'animate-pulse' : ''}`} />
          </button>
        </div>
        
      </div>
    </>
  )
}
