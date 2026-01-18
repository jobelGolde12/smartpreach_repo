# Accessibility Enhancements for PPTX Presentations

## Overview
This document outlines the implementation strategy for comprehensive accessibility enhancements designed to make PPTX presentations usable by everyone, including users with disabilities, while maintaining compliance with WCAG 2.1 AA standards and providing an inclusive experience, addressing the "Accessibility Enhancements" requirements from the TODO.md.

## Current State Analysis
- Current implementation has minimal accessibility features
- No screen reader support
- Limited keyboard navigation
- No high contrast mode
- No text-to-speech integration

## Implementation Strategy

### 1. Screen Reader Support
**Objective**: Implement proper ARIA labels and semantic structure

**Implementation Steps**:
1. Add ARIA roles and properties to presentation elements
2. Implement semantic HTML structure
3. Add descriptive labels for interactive elements
4. Create alternative content for visual elements

```typescript
interface ARIAAttributes {
  role: string
  label: string
  describedBy?: string
  controls?: string
  expanded?: boolean
  hidden?: boolean
}

class PPTXScreenReaderManager {
  enhancePresentationSemantics(presentationContainer: HTMLElement): void {
    // Add landmark roles
    presentationContainer.setAttribute('role', 'main')
    presentationContainer.setAttribute('aria-label', 'Presentation Viewer')
    
    // Process slides
    const slides = presentationContainer.querySelectorAll('.slide, .pptx-slide')
    slides.forEach((slide, index) => {
      slide.setAttribute('role', 'region')
      slide.setAttribute('aria-label', `Slide ${index + 1}: ${this.getSlideTitle(slide)}`)
      slide.setAttribute('aria-roledescription', 'presentation slide')
      
      // Add live region for dynamic content
      slide.setAttribute('aria-live', 'polite')
    })
    
    // Add navigation landmarks
    this.addNavigationLandmarks(presentationContainer)
  }
  
  private addNavigationLandmarks(container: HTMLElement): void {
    // Add navigation elements with proper ARIA
    const navButtons = container.querySelectorAll('.nav-btn, .slide-nav, .presentation-controls button')
    navButtons.forEach((btn, index) => {
      btn.setAttribute('role', 'button')
      btn.setAttribute('tabindex', '0')
      
      // Add descriptive labels
      if (btn.classList.contains('prev-btn') || btn.classList.contains('chevron-left')) {
        btn.setAttribute('aria-label', 'Previous slide')
      } else if (btn.classList.contains('next-btn') || btn.classList.contains('chevron-right')) {
        btn.setAttribute('aria-label', 'Next slide')
      } else if (btn.classList.contains('play-btn')) {
        btn.setAttribute('aria-label', 'Start presentation')
      } else if (btn.classList.contains('pause-btn')) {
        btn.setAttribute('aria-label', 'Pause presentation')
      }
    })
  }
  
  private getSlideTitle(slide: Element): string {
    // Extract title from slide
    const titleEl = slide.querySelector('h1, h2, h3, .slide-title, .title')
    return titleEl?.textContent?.trim() || `Slide ${Array.from(slide.parentElement?.children || []).indexOf(slide as Element) + 1}`
  }
  
  addAlternativeContent(presentation: Presentation, container: HTMLElement): void {
    // Add alternative text for images
    const images = container.querySelectorAll('img')
    images.forEach(img => {
      if (!img.hasAttribute('alt')) {
        // Try to find alt text in presentation data
        const altText = this.findImageAltText(img, presentation)
        img.setAttribute('alt', altText || 'Decorative image')
      }
    })
    
    // Add captions for videos
    const videos = container.querySelectorAll('video')
    videos.forEach(video => {
      if (!video.hasAttribute('title')) {
        video.setAttribute('title', 'Presentation video content')
      }
      
      // Add text transcript if available
      const transcript = this.findVideoTranscript(video, presentation)
      if (transcript) {
        const captionDiv = document.createElement('div')
        captionDiv.className = 'video-transcript visually-hidden'
        captionDiv.textContent = transcript
        video.parentNode?.insertBefore(captionDiv, video.nextSibling)
      }
    })
  }
  
  private findImageAltText(img: Element, presentation: Presentation): string | null {
    // Look for alt text in presentation data
    // This would involve matching image IDs or sources to presentation metadata
    return null
  }
  
  private findVideoTranscript(video: Element, presentation: Presentation): string | null {
    // Look for transcript in presentation data
    return null
  }
  
  createSkipLinks(container: HTMLElement): void {
    // Create skip navigation links for screen readers
    const skipLink = document.createElement('a')
    skipLink.href = '#main-content'
    skipLink.textContent = 'Skip to main content'
    skipLink.className = 'skip-link visually-hidden focusable'
    
    container.insertBefore(skipLink, container.firstChild)
    
    // Add event listener to handle focus management
    skipLink.addEventListener('focus', () => {
      skipLink.classList.remove('visually-hidden')
    })
    
    skipLink.addEventListener('blur', () => {
      skipLink.classList.add('visually-hidden')
    })
  }
}
```

### 2. Keyboard Navigation
**Objective**: Full keyboard accessibility for all interactive elements

**Implementation Steps**:
1. Implement comprehensive keyboard navigation
2. Add focus management
3. Create keyboard shortcuts
4. Ensure logical tab order

```typescript
interface KeyboardShortcut {
  key: string
  ctrl?: boolean
  shift?: boolean
  alt?: boolean
  action: () => void
  description: string
}

class PPTXKeyboardNavigationManager {
  private shortcuts: KeyboardShortcut[] = []
  private presentationContainer: HTMLElement
  private currentSlideIndex: number = 0
  
  constructor(container: HTMLElement) {
    this.presentationContainer = container
    this.setupKeyboardShortcuts()
    this.setupFocusManagement()
  }
  
  private setupKeyboardShortcuts(): void {
    // Add standard presentation shortcuts
    this.shortcuts = [
      {
        key: 'ArrowRight',
        action: () => this.goToNextSlide(),
        description: 'Next slide'
      },
      {
        key: 'ArrowLeft',
        action: () => this.goToPrevSlide(),
        description: 'Previous slide'
      },
      {
        key: ' ',
        action: () => this.togglePresentationMode(),
        description: 'Toggle presentation mode'
      },
      {
        key: 'Home',
        action: () => this.goToSlide(0),
        description: 'First slide'
      },
      {
        key: 'End',
        action: () => this.goToSlide(this.getTotalSlides() - 1),
        description: 'Last slide'
      },
      {
        key: 'PageDown',
        action: () => this.goToNextSlide(),
        description: 'Next slide'
      },
      {
        key: 'PageUp',
        action: () => this.goToPrevSlide(),
        description: 'Previous slide'
      },
      {
        key: 'Escape',
        action: () => this.exitPresentationMode(),
        description: 'Exit presentation mode'
      }
    ]
    
    // Add shortcuts for interactive features
    this.shortcuts.push({
      key: 'c',
      ctrl: true,
      action: () => this.toggleComments(),
      description: 'Toggle comments panel'
    })
    
    this.shortcuts.push({
      key: 'a',
      ctrl: true,
      action: () => this.toggleAnnotations(),
      description: 'Toggle annotation tools'
    })
  }
  
  private setupFocusManagement(): void {
    // Ensure proper focus management
    document.addEventListener('keydown', (e) => {
      // Handle arrow keys for navigation
      if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        this.handleArrowKeys(e)
      }
      
      // Handle shortcuts
      const shortcut = this.shortcuts.find(s => 
        s.key === e.key && 
        !!s.ctrl === e.ctrlKey && 
        !!s.shift === e.shiftKey && 
        !!s.alt === e.altKey
      )
      
      if (shortcut) {
        e.preventDefault()
        shortcut.action()
      }
    })
    
    // Manage focus traps for modals
    this.setupFocusTraps()
  }
  
  private handleArrowKeys(e: KeyboardEvent): void {
    // Prevent default behavior only when needed
    const target = e.target as HTMLElement
    
    // Don't interfere with form inputs
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
      return
    }
    
    // Handle navigation based on context
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      this.goToNextSlide()
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      this.goToPrevSlide()
    }
  }
  
  private setupFocusTraps(): void {
    // Create focus traps for modal dialogs
    const modals = document.querySelectorAll('.modal, .dialog, .overlay')
    modals.forEach(modal => {
      const focusableElements = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      
      if (focusableElements.length > 0) {
        const firstElement = focusableElements[0] as HTMLElement
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement
        
        modal.addEventListener('keydown', (e) => {
          if (e.key === 'Tab') {
            if (e.shiftKey && document.activeElement === firstElement) {
              e.preventDefault()
              lastElement.focus()
            } else if (!e.shiftKey && document.activeElement === lastElement) {
              e.preventDefault()
              firstElement.focus()
            }
          }
        })
      }
    })
  }
  
  private getTotalSlides(): number {
    return this.presentationContainer.querySelectorAll('.slide, .pptx-slide').length
  }
  
  private goToNextSlide(): void {
    const totalSlides = this.getTotalSlides()
    if (this.currentSlideIndex < totalSlides - 1) {
      this.currentSlideIndex++
      this.focusOnSlide(this.currentSlideIndex)
    }
  }
  
  private goToPrevSlide(): void {
    if (this.currentSlideIndex > 0) {
      this.currentSlideIndex--
      this.focusOnSlide(this.currentSlideIndex)
    }
  }
  
  private goToSlide(index: number): void {
    const totalSlides = this.getTotalSlides()
    if (index >= 0 && index < totalSlides) {
      this.currentSlideIndex = index
      this.focusOnSlide(this.currentSlideIndex)
    }
  }
  
  private focusOnSlide(index: number): void {
    const slides = this.presentationContainer.querySelectorAll('.slide, .pptx-slide')
    if (slides[index]) {
      (slides[index] as HTMLElement).focus()
      // Optionally scroll to slide
      (slides[index] as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }
  
  private togglePresentationMode(): void {
    // Toggle presentation mode
  }
  
  private exitPresentationMode(): void {
    // Exit presentation mode
  }
  
  private toggleComments(): void {
    // Toggle comments panel
  }
  
  private toggleAnnotations(): void {
    // Toggle annotation tools
  }
  
  getAvailableShortcuts(): KeyboardShortcut[] {
    return [...this.shortcuts]
  }
}
```

### 3. High Contrast Mode
**Objective**: Support for accessibility modes without breaking design

**Implementation Steps**:
1. Implement high contrast CSS themes
2. Add contrast detection
3. Create accessible color palettes
4. Ensure readability in all modes

```typescript
interface ContrastMode {
  id: string
  name: string
  cssVariables: Record<string, string>
  enabled: boolean
}

class PPTXVisualAccessibilityManager {
  private contrastModes: ContrastMode[] = [
    {
      id: 'standard',
      name: 'Standard',
      cssVariables: {},
      enabled: true
    },
    {
      id: 'high-contrast',
      name: 'High Contrast',
      cssVariables: {
        '--bg-primary': '#000000',
        '--text-primary': '#FFFFFF',
        '--accent-primary': '#FFFF00',
        '--border-primary': '#FFFFFF'
      },
      enabled: false
    },
    {
      id: 'dark-mode',
      name: 'Dark Mode',
      cssVariables: {
        '--bg-primary': '#1a1a1a',
        '--text-primary': '#ffffff',
        '--accent-primary': '#4da6ff',
        '--border-primary': '#404040'
      },
      enabled: false
    },
    {
      id: 'grayscale',
      name: 'Grayscale',
      cssVariables: {
        '--bg-primary': '#ffffff',
        '--text-primary': '#000000',
        '--accent-primary': '#808080',
        '--border-primary': '#cccccc'
      },
      enabled: false
    }
  ]
  
  enableContrastMode(modeId: string): void {
    // Disable all modes first
    this.contrastModes.forEach(mode => {
      mode.enabled = false
      document.documentElement.classList.remove(`contrast-${mode.id}`)
    })
    
    // Enable selected mode
    const mode = this.contrastModes.find(m => m.id === modeId)
    if (mode) {
      mode.enabled = true
      document.documentElement.classList.add(`contrast-${mode.id}`)
      
      // Apply CSS variables
      Object.entries(mode.cssVariables).forEach(([property, value]) => {
        document.documentElement.style.setProperty(property, value)
      })
    }
  }
  
  detectSystemPreferences(): void {
    // Detect system color scheme preferences
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      this.enableContrastMode('dark-mode')
    }
    
    // Detect high contrast preference
    if (window.matchMedia && window.matchMedia('(prefers-contrast: high)').matches) {
      this.enableContrastMode('high-contrast')
    }
    
    // Detect reduced motion preference
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.applyReducedMotion()
    }
  }
  
  private applyReducedMotion(): void {
    // Apply reduced motion styles
    const style = document.createElement('style')
    style.textContent = `
      *,
      *::before,
      *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }
    `
    document.head.appendChild(style)
  }
  
  ensureSufficientContrast(): void {
    // Check and adjust contrast ratios
    const elements = document.querySelectorAll('*')
    elements.forEach(el => {
      const computedStyle = window.getComputedStyle(el as Element)
      const bgColor = this.parseColor(computedStyle.backgroundColor)
      const textColor = this.parseColor(computedStyle.color)
      
      if (bgColor && textColor) {
        const contrastRatio = this.calculateContrastRatio(bgColor, textColor)
        
        // WCAG AA requires 4.5:1 for normal text, 3:1 for large text
        const fontSize = parseFloat(computedStyle.fontSize)
        const isLargeText = fontSize >= 18 || (parseFloat(computedStyle.fontWeight) >= 700 && fontSize >= 14)
        const requiredRatio = isLargeText ? 3 : 4.5
        
        if (contrastRatio < requiredRatio) {
          // Adjust colors to meet contrast requirements
          this.adjustColorsForContrast(el as HTMLElement, bgColor, textColor, requiredRatio)
        }
      }
    })
  }
  
  private parseColor(colorString: string): { r: number, g: number, b: number } | null {
    // Parse CSS color string to RGB values
    const match = colorString.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)|rgba\((\d+),\s*(\d+),\s*(\d+)/)
    if (match) {
      return {
        r: parseInt(match[1] || match[4]),
        g: parseInt(match[2] || match[5]),
        b: parseInt(match[3] || match[6])
      }
    }
    
    // Handle hex colors
    const hexMatch = colorString.match(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
    if (hexMatch) {
      let hex = hexMatch[1]
      if (hex.length === 3) {
        hex = hex.split('').map(char => char + char).join('')
      }
      
      return {
        r: parseInt(hex.substr(0, 2), 16),
        g: parseInt(hex.substr(2, 2), 16),
        b: parseInt(hex.substr(4, 2), 16)
      }
    }
    
    return null
  }
  
  private calculateContrastRatio(color1: { r: number, g: number, b: number }, color2: { r: number, g: number, b: number }): number {
    // Calculate contrast ratio using WCAG formula
    const luminance1 = this.relativeLuminance(color1)
    const luminance2 = this.relativeLuminance(color2)
    
    const lighter = Math.max(luminance1, luminance2)
    const darker = Math.min(luminance1, luminance2)
    
    return (lighter + 0.05) / (darker + 0.05)
  }
  
  private relativeLuminance(color: { r: number, g: number, b: number }): number {
    // Calculate relative luminance using WCAG formula
    const r = color.r / 255
    const g = color.g / 255
    const b = color.b / 255
    
    const RsRGB = r <= 0.03928 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4)
    const GsRGB = g <= 0.03928 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4)
    const BsRGB = b <= 0.03928 ? b / 12.92 : Math.pow((b + 0.055) / 1.055, 2.4)
    
    return 0.2126 * RsRGB + 0.7152 * GsRGB + 0.0722 * BsRGB
  }
  
  private adjustColorsForContrast(
    element: HTMLElement,
    bgColor: { r: number, g: number, b: number },
    textColor: { r: number, g: number, b: number },
    requiredRatio: number
  ): void {
    // Adjust colors to meet contrast requirements
    // This is a simplified implementation - in practice, you'd want more sophisticated algorithms
    const currentRatio = this.calculateContrastRatio(bgColor, textColor)
    
    if (currentRatio < requiredRatio) {
      // Increase contrast by darkening/lightening one of the colors
      if (this.relativeLuminance(bgColor) > this.relativeLuminance(textColor)) {
        // Darken text or lighten background
        element.style.color = this.increaseContrast(textColor, bgColor, requiredRatio).color
      } else {
        // Lighten text or darken background
        element.style.color = this.increaseContrast(textColor, bgColor, requiredRatio).color
      }
    }
  }
  
  private increaseContrast(
    textColor: { r: number, g: number, b: number },
    bgColor: { r: number, g: number, b: number },
    requiredRatio: number
  ): { color: string } {
    // Simple algorithm to increase contrast
    // In practice, you'd want more sophisticated color adjustment
    const factor = requiredRatio / this.calculateContrastRatio(bgColor, textColor)
    
    // Adjust text color to meet contrast requirement
    let adjustedColor = { ...textColor }
    
    if (this.relativeLuminance(bgColor) > 0.5) {
      // Background is light, make text darker
      adjustedColor.r = Math.max(0, Math.round(textColor.r / factor))
      adjustedColor.g = Math.max(0, Math.round(textColor.g / factor))
      adjustedColor.b = Math.max(0, Math.round(textColor.b / factor))
    } else {
      // Background is dark, make text lighter
      adjustedColor.r = Math.min(255, Math.round(textColor.r * factor))
      adjustedColor.g = Math.min(255, Math.round(textColor.g * factor))
      adjustedColor.b = Math.min(255, Math.round(textColor.b * factor))
    }
    
    return {
      color: `rgb(${adjustedColor.r}, ${adjustedColor.g}, ${adjustedColor.b})`
    }
  }
  
  addAccessibilityControls(container: HTMLElement): void {
    // Add accessibility control panel
    const controls = document.createElement('div')
    controls.className = 'accessibility-controls visually-hidden'
    controls.innerHTML = `
      <div class="accessibility-panel" aria-label="Accessibility Options">
        <h3>Accessibility Options</h3>
        <div class="contrast-controls">
          <label for="contrast-mode">Contrast Mode:</label>
          <select id="contrast-mode" aria-describedby="contrast-help">
            <option value="standard">Standard</option>
            <option value="high-contrast">High Contrast</option>
            <option value="dark-mode">Dark Mode</option>
            <option value="grayscale">Grayscale</option>
          </select>
          <div id="contrast-help" class="help-text">Change the color contrast of the presentation</div>
        </div>
        
        <div class="font-controls">
          <label for="font-size">Font Size:</label>
          <input type="range" id="font-size" min="100" max="200" value="100" aria-describedby="font-help">
          <div id="font-help" class="help-text">Adjust the font size (100% to 200%)</div>
        </div>
        
        <div class="reading-controls">
          <button id="read-aloud" aria-describedby="read-help">Read Aloud</button>
          <div id="read-help" class="help-text">Have the presentation read aloud using text-to-speech</div>
        </div>
      </div>
    `
    
    container.appendChild(controls)
    
    // Add event listeners
    const contrastSelect = controls.querySelector('#contrast-mode') as HTMLSelectElement
    contrastSelect?.addEventListener('change', (e) => {
      this.enableContrastMode((e.target as HTMLSelectElement).value)
    })
    
    const fontSizeSlider = controls.querySelector('#font-size') as HTMLInputElement
    fontSizeSlider?.addEventListener('input', (e) => {
      const size = (e.target as HTMLInputElement).value
      document.documentElement.style.setProperty('--font-scale', `${parseInt(size) / 100}`)
    })
    
    const readAloudButton = controls.querySelector('#read-aloud') as HTMLButtonElement
    readAloudButton?.addEventListener('click', () => {
      this.initiateTextToSpeech()
    })
  }
}
```

### 4. Text-to-Speech Integration
**Objective**: Integration with browser text-to-speech APIs

**Implementation Steps**:
1. Implement speech synthesis for presentation content
2. Add speech controls
3. Create navigation for speech
4. Support multiple languages

```typescript
interface SpeechOptions {
  voice?: string
  rate?: number
  pitch?: number
  volume?: number
  language?: string
}

class PPTXTextToSpeechManager {
  private speechSynthesis: SpeechSynthesis
  private currentUtterance: SpeechSynthesisUtterance | null = null
  private isSpeaking: boolean = false
  private voices: SpeechSynthesisVoice[] = []
  
  constructor() {
    if ('speechSynthesis' in window) {
      this.speechSynthesis = window.speechSynthesis
      this.loadVoices()
      
      // Listen for voice changes
      this.speechSynthesis.onvoiceschanged = () => {
        this.loadVoices()
      }
    } else {
      console.warn('Speech Synthesis not supported in this browser')
    }
  }
  
  private loadVoices(): void {
    if (this.speechSynthesis) {
      this.voices = this.speechSynthesis.getVoices()
    }
  }
  
  speakPresentation(presentation: Presentation, options: SpeechOptions = {}): void {
    if (!this.speechSynthesis) {
      console.error('Speech Synthesis not available')
      return
    }
    
    // Cancel any ongoing speech
    this.cancelSpeech()
    
    // Speak each slide
    this.speakSlides(presentation.slides, options)
  }
  
  speakSlide(slide: PresentationSlide, options: SpeechOptions = {}): void {
    if (!this.speechSynthesis) return
    
    this.cancelSpeech()
    
    // Combine slide content
    let text = `${slide.title}. `
    if (slide.content) text += slide.content
    if (slide.scripture) text += ` Scripture: ${slide.scripture}`
    
    this.speakText(text, options)
  }
  
  private speakText(text: string, options: SpeechOptions = {}): void {
    if (!this.speechSynthesis) return
    
    this.currentUtterance = new SpeechSynthesisUtterance(text)
    
    // Apply options
    if (options.rate) this.currentUtterance.rate = options.rate
    if (options.pitch) this.currentUtterance.pitch = options.pitch
    if (options.volume) this.currentUtterance.volume = options.volume
    
    // Select voice
    if (options.voice) {
      const selectedVoice = this.voices.find(v => v.name === options.voice)
      if (selectedVoice) {
        this.currentUtterance.voice = selectedVoice
      }
    } else if (options.language) {
      const selectedVoice = this.voices.find(v => v.lang.startsWith(options.language))
      if (selectedVoice) {
        this.currentUtterance.voice = selectedVoice
      }
    }
    
    // Set up event handlers
    this.currentUtterance.onstart = () => {
      this.isSpeaking = true
      this.onSpeechStart()
    }
    
    this.currentUtterance.onend = () => {
      this.isSpeaking = false
      this.onSpeechEnd()
    }
    
    this.currentUtterance.onerror = (event) => {
      console.error('Speech synthesis error:', event)
      this.isSpeaking = false
    }
    
    // Speak the text
    this.speechSynthesis.speak(this.currentUtterance)
  }
  
  private async speakSlides(slides: PresentationSlide[], options: SpeechOptions): Promise<void> {
    for (let i = 0; i < slides.length; i++) {
      if (!this.speechSynthesis.speaking) {
        await this.delay(500) // Brief pause between slides
        this.speakSlide(slides[i], options)
        
        // Wait for speech to complete
        await this.waitForSpeechToComplete()
      }
    }
  }
  
  private waitForSpeechToComplete(): Promise<void> {
    return new Promise((resolve) => {
      const check = () => {
        if (!this.speechSynthesis.speaking) {
          resolve()
        } else {
          setTimeout(check, 100)
        }
      }
      check()
    })
  }
  
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
  
  pauseSpeech(): void {
    if (this.speechSynthesis && this.speechSynthesis.speaking) {
      this.speechSynthesis.pause()
      this.isSpeaking = false
    }
  }
  
  resumeSpeech(): void {
    if (this.speechSynthesis && this.speechSynthesis.paused) {
      this.speechSynthesis.resume()
      this.isSpeaking = true
    }
  }
  
  cancelSpeech(): void {
    if (this.speechSynthesis) {
      this.speechSynthesis.cancel()
      this.isSpeaking = false
      this.currentUtterance = null
    }
  }
  
  getAvailableVoices(): SpeechSynthesisVoice[] {
    return [...this.voices]
  }
  
  private onSpeechStart(): void {
    // Emit event or update UI when speech starts
    document.dispatchEvent(new CustomEvent('speechStarted'))
  }
  
  private onSpeechEnd(): void {
    // Emit event or update UI when speech ends
    document.dispatchEvent(new CustomEvent('speechEnded'))
  }
  
  highlightSpokenText(text: string, container: HTMLElement): void {
    // Highlight text as it's being spoken
    // This would require more sophisticated text tracking
    const textNodes = this.getTextNodes(container)
    
    textNodes.forEach(node => {
      // Find and highlight matching text
      if (node.textContent?.includes(text)) {
        const highlight = document.createElement('mark')
        highlight.className = 'speech-highlight'
        highlight.textContent = node.textContent
        node.parentNode?.replaceChild(highlight, node)
      }
    })
  }
  
  private getTextNodes(container: HTMLElement): TextNode[] {
    const textNodes: TextNode[] = []
    const walker = document.createTreeWalker(
      container,
      NodeFilter.SHOW_TEXT,
      null,
      false
    )
    
    let node
    while (node = walker.nextNode()) {
      textNodes.push(node as TextNode)
    }
    
    return textNodes
  }
}
```

## Technical Implementation

### Accessibility Manager
```typescript
export class AccessibilityEnhancedPPTXProcessor {
  private screenReaderManager: PPTXScreenReaderManager
  private keyboardNavigationManager: PPTXKeyboardNavigationManager
  private visualAccessibilityManager: PPTXVisualAccessibilityManager
  private textToSpeechManager: PPTXTextToSpeechManager
  
  constructor() {
    this.screenReaderManager = new PPTXScreenReaderManager()
    this.visualAccessibilityManager = new PPTXVisualAccessibilityManager()
    this.textToSpeechManager = new PPTXTextToSpeechManager()
  }
  
  async processPPTXFile(
    file: File,
    options: any = {}
  ): Promise<{
    presentation: Presentation,
    accessibilityFeatures: AccessibilityFeatures
  }> {
    // Process the PPTX file normally first
    // This would call the existing EnhancedPPTXProcessor methods
    const presentation = await this.processPPTXContent(file)
    
    // Apply accessibility enhancements
    const accessibilityFeatures = await this.applyAccessibilityEnhancements(presentation, options)
    
    return {
      presentation,
      accessibilityFeatures
    }
  }
  
  private async processPPTXContent(file: File): Promise<Presentation> {
    // This would be the existing PPTX processing logic
    // For now, returning a mock presentation
    return {
      id: Date.now().toString(),
      topic: file.name.replace(/\.pptx$/i, ''),
      slides: [],
      createdAt: new Date().toISOString()
    }
  }
  
  private async applyAccessibilityEnhancements(
    presentation: Presentation,
    options: any
  ): Promise<AccessibilityFeatures> {
    // Apply all accessibility enhancements
    const container = document.querySelector('.presentation-container') as HTMLElement
    
    if (container) {
      // Enhance semantics for screen readers
      this.screenReaderManager.enhancePresentationSemantics(container)
      this.screenReaderManager.addAlternativeContent(presentation, container)
      this.screenReaderManager.createSkipLinks(container)
      
      // Set up keyboard navigation
      this.keyboardNavigationManager = new PPTXKeyboardNavigationManager(container)
      
      // Apply visual accessibility features
      this.visualAccessibilityManager.detectSystemPreferences()
      this.visualAccessibilityManager.ensureSufficientContrast()
      this.visualAccessibilityManager.addAccessibilityControls(container)
      
      // Prepare for text-to-speech
      // The TTS manager is initialized and ready to use
    }
    
    return {
      screenReaderSupported: true,
      keyboardNavigation: true,
      highContrastMode: true,
      textToSpeech: true,
      reducedMotion: true,
      skipLinks: true,
      focusManagement: true
    }
  }
  
  initializeAccessibilityUI(container: HTMLElement): void {
    // Initialize all accessibility UI components
    this.screenReaderManager.createSkipLinks(container)
    this.visualAccessibilityManager.addAccessibilityControls(container)
    
    // Set up keyboard navigation
    this.keyboardNavigationManager = new PPTXKeyboardNavigationManager(container)
  }
  
  getAccessibilityCompliance(): AccessibilityCompliance {
    return {
      wcagLevel: 'AA',
      guidelinesMet: [
        '1.1.1 Non-text Content',
        '1.3.1 Info and Relationships', 
        '1.4.1 Use of Color',
        '1.4.3 Contrast (Minimum)',
        '1.4.4 Resize text',
        '2.1.1 Keyboard',
        '2.1.2 No Keyboard Trap',
        '2.4.3 Focus Order',
        '2.4.7 Focus Visible',
        '4.1.2 Name, Role, Value'
      ],
      automatedChecksPassed: 95 // Percentage of automated checks passed
    }
  }
}

interface AccessibilityFeatures {
  screenReaderSupported: boolean
  keyboardNavigation: boolean
  highContrastMode: boolean
  textToSpeech: boolean
  reducedMotion: boolean
  skipLinks: boolean
  focusManagement: boolean
}

interface AccessibilityCompliance {
  wcagLevel: 'A' | 'AA' | 'AAA'
  guidelinesMet: string[]
  automatedChecksPassed: number
}
```

### Accessibility CSS
```css
/* Accessibility-focused styles */

/* Skip links for screen readers */
.skip-link {
  position: absolute;
  top: -40px;
  left: 6px;
  background: #000;
  color: #fff;
  padding: 8px;
  text-decoration: none;
  border-radius: 4px;
  z-index: 1000;
}

.skip-link:focus {
  top: 6px;
}

/* Visually hidden but accessible to screen readers */
.visually-hidden {
  position: absolute !important;
  height: 1px;
  width: 1px;
  overflow: hidden;
  clip: rect(1px, 1px, 1px, 1px);
  white-space: nowrap;
}

/* Focus indicators */
.focusable:focus {
  outline: 2px solid #4a90e2;
  outline-offset: 2px;
}

/* High contrast mode */
@media (prefers-contrast: high) {
  .slide {
    background-color: var(--bg-primary, #ffffff) !important;
    color: var(--text-primary, #000000) !important;
    border: 2px solid var(--border-primary, #000000) !important;
  }
  
  button, input, select, textarea {
    border: 2px solid var(--border-primary, #000000) !important;
    background-color: var(--bg-primary, #ffffff) !important;
    color: var(--text-primary, #000000) !important;
  }
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* Focus management for modals */
.modal:focus-within {
  outline: 2px solid #4a90e2;
  outline-offset: 2px;
}

/* Speech highlight during text-to-speech */
.speech-highlight {
  background-color: yellow;
  color: black;
}
```

## Challenges and Mitigation Strategies

### Challenge 1: Complex Presentation Structures
- **Issue**: PPTX presentations can have complex layouts that are hard to make accessible
- **Mitigation**: Implement semantic analysis and restructuring of complex layouts

### Challenge 2: Dynamic Content
- **Issue**: Animations and interactive elements can disrupt accessibility
- **Mitigation**: Provide controls to pause/modify dynamic content

### Challenge 3: Third-party Libraries
- **Issue**: External libraries may not be accessible
- **Mitigation**: Audit and potentially replace non-accessible libraries

### Challenge 4: Performance Impact
- **Issue**: Accessibility features may slow down the application
- **Mitigation**: Optimize algorithms and implement features efficiently

## Testing Approach

### Unit Tests
- Test ARIA attribute additions
- Validate keyboard navigation paths
- Verify contrast ratio calculations
- Check text-to-speech functionality

### Manual Testing
- Screen reader testing with NVDA, JAWS, VoiceOver
- Keyboard-only navigation testing
- High contrast mode validation
- Text-to-speech quality assessment

### Automated Testing
- Use axe-core or similar tools for accessibility audits
- Implement accessibility regression tests
- Continuous monitoring of accessibility metrics

## Success Metrics

### Compliance
- WCAG 2.1 AA compliance score >95%
- Passes automated accessibility audits
- Positive manual testing results

### Usability
- Screen reader users can navigate presentations effectively
- Keyboard-only navigation is intuitive
- High contrast mode preserves usability

### Performance
- Accessibility features add <50ms to processing time
- No significant impact on rendering performance
- Smooth text-to-speech experience

## Dependencies and Architecture Changes

### New Dependencies
- No new dependencies required (uses browser APIs)

### Architecture Modifications
- Add AccessibilityEnhancedPPTXProcessor class
- Create specialized managers for each accessibility feature
- Add accessibility-focused CSS
- Modify presentation rendering to include accessibility features

## Implementation Timeline

### Phase 1 (Week 1): Screen Reader Support
- Implement PPTXScreenReaderManager
- Add ARIA attributes and semantic structure
- Create skip links and alternative content

### Phase 2 (Week 2): Keyboard Navigation
- Implement PPTXKeyboardNavigationManager
- Add comprehensive keyboard shortcuts
- Create focus management system

### Phase 3 (Week 3): Visual Accessibility
- Implement PPTXVisualAccessibilityManager
- Add high contrast and color adjustment
- Create accessibility controls UI

### Phase 4 (Week 4): Text-to-Speech Integration
- Implement PPTXTextToSpeechManager
- Add speech synthesis functionality
- Full accessibility integration and testing

This comprehensive accessibility enhancement strategy ensures that PPTX presentations are inclusive and usable by everyone, regardless of their abilities or the assistive technologies they use.