# Export and Integration Capabilities for PPTX Presentations

## Overview
This document outlines the implementation strategy for comprehensive export and integration capabilities that enable PPTX presentations to be shared, distributed, and integrated with various platforms and systems while maintaining quality and functionality, addressing the "Export and Integration Capabilities" requirements from the TODO.md.

## Current State Analysis
- Current implementation has basic text export functionality
- No multi-format export options
- No embed code generation
- No API integration
- No CMS integration

## Implementation Strategy

### 1. Multi-format Export
**Objective**: Enhance export options to include PDF, PNG, HTML, and interactive web formats

**Implementation Steps**:
1. Implement PDF export using jsPDF or similar
2. Add PNG export for individual slides
3. Create HTML export with preserved formatting
4. Develop interactive web format export
5. Add batch export capabilities

```typescript
interface ExportOptions {
  format: 'pdf' | 'png' | 'html' | 'web' | 'pptx'
  quality?: 'low' | 'medium' | 'high' | 'lossless'
  includeAnimations?: boolean
  includeNotes?: boolean
  includeComments?: boolean
  resolution?: number // For image exports
  theme?: 'light' | 'dark' | 'original'
}

interface ExportResult {
  url: string
  filename: string
  size: number
  mimeType: string
  success: boolean
  message?: string
}

class PPTXExportManager {
  async exportPresentation(
    presentation: Presentation,
    options: ExportOptions
  ): Promise<ExportResult> {
    switch (options.format) {
      case 'pdf':
        return await this.exportToPDF(presentation, options)
      case 'png':
        return await this.exportToPNG(presentation, options)
      case 'html':
        return await this.exportToHTML(presentation, options)
      case 'web':
        return await this.exportToWeb(presentation, options)
      case 'pptx':
        return await this.exportToPPTX(presentation, options)
      default:
        throw new Error(`Unsupported export format: ${options.format}`)
    }
  }
  
  private async exportToPDF(
    presentation: Presentation,
    options: ExportOptions
  ): Promise<ExportResult> {
    const { jsPDF } = await import('jspdf')
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'px',
      format: [960, 540] // Standard presentation aspect ratio
    })
    
    // Create canvas for each slide and add to PDF
    for (let i = 0; i < presentation.slides.length; i++) {
      const slide = presentation.slides[i]
      
      // Create slide as image
      const slideCanvas = await this.renderSlideAsCanvas(slide, options)
      const slideImgData = slideCanvas.toDataURL('image/png')
      
      if (i > 0) pdf.addPage()
      pdf.addImage(slideImgData, 'PNG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight())
    }
    
    const filename = `${presentation.topic.replace(/\s+/g, '_')}.pdf`
    const blob = pdf.output('blob')
    
    return {
      url: URL.createObjectURL(blob),
      filename,
      size: blob.size,
      mimeType: 'application/pdf',
      success: true
    }
  }
  
  private async exportToPNG(
    presentation: Presentation,
    options: ExportOptions
  ): Promise<ExportResult> {
    // Export each slide as individual PNG
    const zip = new JSZip()
    
    for (let i = 0; i < presentation.slides.length; i++) {
      const slide = presentation.slides[i]
      const slideCanvas = await this.renderSlideAsCanvas(slide, options)
      const imgData = slideCanvas.toDataURL('image/png')
      
      // Remove data URL prefix and add to zip
      const base64Data = imgData.split(',')[1]
      zip.file(`slide_${i + 1}.png`, base64Data, { base64: true })
    }
    
    const content = await zip.generateAsync({ type: 'blob' })
    const filename = `${presentation.topic.replace(/\s+/g, '_')}_slides.zip`
    
    return {
      url: URL.createObjectURL(content),
      filename,
      size: content.size,
      mimeType: 'application/zip',
      success: true
    }
  }
  
  private async exportToHTML(
    presentation: Presentation,
    options: ExportOptions
  ): Promise<ExportResult> {
    // Generate standalone HTML file with embedded CSS and JavaScript
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${presentation.topic}</title>
  <style>
    ${await this.generatePresentationCSS(presentation, options)}
  </style>
</head>
<body>
  <div class="presentation-container">
    ${presentation.slides.map((slide, index) => `
      <div class="slide" id="slide-${index}">
        <h1>${slide.title}</h1>
        <div class="content">${slide.content}</div>
        ${slide.scripture ? `<div class="scripture">${slide.scripture}</div>` : ''}
      </div>
    `).join('')}
  </div>
  <script>
    ${await this.generatePresentationJS(presentation, options)}
  </script>
</body>
</html>`
    
    const blob = new Blob([htmlContent], { type: 'text/html' })
    const filename = `${presentation.topic.replace(/\s+/g, '_')}.html`
    
    return {
      url: URL.createObjectURL(blob),
      filename,
      size: blob.size,
      mimeType: 'text/html',
      success: true
    }
  }
  
  private async exportToWeb(
    presentation: Presentation,
    options: ExportOptions
  ): Promise<ExportResult> {
    // Create a complete web application package
    const zip = new JSZip()
    
    // Add HTML file
    zip.file('index.html', await this.generateWebPresentationHTML(presentation, options))
    
    // Add CSS
    zip.file('styles.css', await this.generateWebPresentationCSS(presentation, options))
    
    // Add JavaScript
    zip.file('script.js', await this.generateWebPresentationJS(presentation, options))
    
    // Add assets (images, fonts if needed)
    if (options.includeAnimations) {
      zip.file('animations.js', this.generateAnimationScripts(presentation))
    }
    
    const content = await zip.generateAsync({ type: 'blob' })
    const filename = `${presentation.topic.replace(/\s+/g, '_')}_web_presentation.zip`
    
    return {
      url: URL.createObjectURL(content),
      filename,
      size: content.size,
      mimeType: 'application/zip',
      success: true
    }
  }
  
  private async renderSlideAsCanvas(
    slide: PresentationSlide,
    options: ExportOptions
  ): Promise<HTMLCanvasElement> {
    // Render slide to canvas for export
    const canvas = document.createElement('canvas')
    canvas.width = 960
    canvas.height = 540
    const ctx = canvas.getContext('2d')!
    
    // Fill background
    ctx.fillStyle = slide.background?.color || '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    
    // Add title
    ctx.fillStyle = slide.text?.color || '#000000'
    ctx.font = `${slide.text?.fontSize || '48px'} ${slide.text?.fontFamily || 'Arial'}`
    ctx.textAlign = 'center'
    ctx.fillText(slide.title, canvas.width / 2, 100)
    
    // Add content
    ctx.font = `${slide.text?.fontSize || '24px'} ${slide.text?.fontFamily || 'Arial'}`
    ctx.textAlign = 'left'
    
    const contentLines = this.wrapText(ctx, slide.content, canvas.width - 100)
    contentLines.forEach((line, index) => {
      ctx.fillText(line, 50, 180 + (index * 30))
    })
    
    return canvas
  }
  
  private wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
    // Wrap text to fit within max width
    const words = text.split(' ')
    const lines = []
    let currentLine = words[0]
    
    for (let i = 1; i < words.length; i++) {
      const word = words[i]
      const width = ctx.measureText(currentLine + ' ' + word).width
      
      if (width < maxWidth) {
        currentLine += ' ' + word
      } else {
        lines.push(currentLine)
        currentLine = word
      }
    }
    
    lines.push(currentLine)
    return lines
  }
  
  private async generatePresentationCSS(
    presentation: Presentation,
    options: ExportOptions
  ): Promise<string> {
    // Generate CSS for presentation styling
    return `
      body {
        margin: 0;
        padding: 0;
        font-family: Arial, sans-serif;
        background-color: #f0f0f0;
      }
      
      .presentation-container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 20px;
      }
      
      .slide {
        background: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        margin-bottom: 30px;
        padding: 40px;
        min-height: 500px;
      }
      
      .slide h1 {
        color: #333;
        font-size: 2.5em;
        margin-top: 0;
        border-bottom: 2px solid #eee;
        padding-bottom: 15px;
      }
      
      .content {
        font-size: 1.2em;
        line-height: 1.6;
        color: #555;
      }
      
      .scripture {
        font-style: italic;
        color: #007acc;
        margin-top: 20px;
        padding: 10px;
        border-left: 3px solid #007acc;
        background-color: #f9f9f9;
      }
    `
  }
  
  private async generatePresentationJS(
    presentation: Presentation,
    options: ExportOptions
  ): Promise<string> {
    // Generate JavaScript for presentation interactivity
    return `
      document.addEventListener('DOMContentLoaded', function() {
        // Add presentation navigation
        let currentSlide = 0;
        const slides = document.querySelectorAll('.slide');
        
        function showSlide(index) {
          slides.forEach((slide, i) => {
            slide.style.display = i === index ? 'block' : 'none';
          });
          currentSlide = index;
        }
        
        // Keyboard navigation
        document.addEventListener('keydown', function(e) {
          if (e.key === 'ArrowRight' || e.key === ' ') {
            if (currentSlide < slides.length - 1) {
              showSlide(currentSlide + 1);
            }
          } else if (e.key === 'ArrowLeft') {
            if (currentSlide > 0) {
              showSlide(currentSlide - 1);
            }
          }
        });
        
        // Initialize first slide
        showSlide(0);
      });
    `
  }
}
```

### 2. Embed Code Generation
**Objective**: Create embeddable iframe code for presentations

**Implementation Steps**:
1. Generate iframe code with configurable dimensions
2. Support for different themes and layouts
3. Add embedding options and parameters
4. Create embeddable presentation viewer

```typescript
interface EmbedOptions {
  width: number
  height: number
  theme: 'light' | 'dark' | 'auto'
  autoplay: boolean
  loop: boolean
  showControls: boolean
  showTitle: boolean
  backgroundColor: string
  borderRadius: number
  boxShadow: boolean
}

class PPTXEmbedManager {
  generateEmbedCode(
    presentationId: string,
    options: EmbedOptions
  ): string {
    // Generate iframe embed code
    const baseUrl = this.getEmbedBaseUrl()
    const params = new URLSearchParams({
      theme: options.theme,
      autoplay: options.autoplay.toString(),
      loop: options.loop.toString(),
      controls: options.showControls.toString(),
      title: options.showTitle.toString(),
      bg: options.backgroundColor,
      radius: options.borderRadius.toString()
    }).toString()
    
    return `<iframe 
      src="${baseUrl}/embed/${presentationId}?${params}"
      width="${options.width}"
      height="${options.height}"
      frameborder="0"
      allowfullscreen
      style="border-radius: ${options.borderRadius}px; ${options.boxShadow ? 'box-shadow: 0 4px 12px rgba(0,0,0,0.1);' : ''}"
    ></iframe>`
  }
  
  getEmbedBaseUrl(): string {
    // Return the base URL for embeds
    return typeof window !== 'undefined' 
      ? `${window.location.protocol}//${window.location.host}` 
      : 'https://smartpreach.example.com'
  }
  
  generateEmbeddableViewer(
    presentation: Presentation,
    options: EmbedOptions
  ): string {
    // Generate a complete HTML page for embedding
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${presentation.topic}</title>
  <style>
    body, html {
      margin: 0;
      padding: 0;
      overflow: hidden;
      background-color: ${options.backgroundColor};
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
    }
    
    .presentation-embed {
      width: 100%;
      height: 100vh;
      position: relative;
      border-radius: ${options.borderRadius}px;
      overflow: hidden;
    }
    
    .slide-container {
      width: 100%;
      height: 100%;
      position: relative;
    }
    
    .slide {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 5%;
      text-align: center;
      transition: opacity 0.5s ease-in-out;
    }
    
    .slide.hidden {
      opacity: 0;
      pointer-events: none;
    }
    
    .slide-title {
      font-size: 2.5rem;
      font-weight: bold;
      margin-bottom: 1rem;
      color: ${options.theme === 'dark' ? 'white' : 'black'};
    }
    
    .slide-content {
      font-size: 1.2rem;
      line-height: 1.6;
      color: ${options.theme === 'dark' ? '#ddd' : '#555'};
    }
    
    .navigation-controls {
      position: absolute;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      display: ${options.showControls ? 'flex' : 'none'};
      gap: 10px;
      z-index: 100;
    }
    
    .nav-button {
      background: rgba(0,0,0,0.5);
      color: white;
      border: none;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      cursor: pointer;
      font-size: 1.2rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .slide-indicators {
      position: absolute;
      bottom: 70px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 8px;
    }
    
    .indicator {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: rgba(255,255,255,0.5);
      cursor: pointer;
    }
    
    .indicator.active {
      background: white;
    }
  </style>
</head>
<body>
  <div class="presentation-embed">
    <div class="slide-container">
      ${presentation.slides.map((slide, index) => `
        <div class="slide ${index === 0 ? '' : 'hidden'}" data-slide-index="${index}">
          <h2 class="slide-title">${slide.title}</h2>
          <div class="slide-content">${slide.content}</div>
          ${slide.scripture ? `<div class="scripture">${slide.scripture}</div>` : ''}
        </div>
      `).join('')}
    </div>
    
    ${options.showControls ? `
      <div class="navigation-controls">
        <button class="nav-button prev-btn">◀</button>
        <button class="nav-button next-btn">▶</button>
      </div>
    ` : ''}
    
    <div class="slide-indicators">
      ${presentation.slides.map((_, index) => `
        <div class="indicator ${index === 0 ? 'active' : ''}" data-slide-index="${index}"></div>
      `).join('')}
    </div>
  </div>
  
  <script>
    class PresentationEmbed {
      constructor() {
        this.currentSlide = 0;
        this.slides = document.querySelectorAll('.slide');
        this.indicators = document.querySelectorAll('.indicator');
        this.totalSlides = this.slides.length;
        
        this.bindEvents();
        this.initAutoplay();
      }
      
      bindEvents() {
        // Next button
        document.querySelector('.next-btn')?.addEventListener('click', () => {
          this.goToSlide(this.currentSlide + 1);
        });
        
        // Previous button
        document.querySelector('.prev-btn')?.addEventListener('click', () => {
          this.goToSlide(this.currentSlide - 1);
        });
        
        // Indicator clicks
        this.indicators.forEach(indicator => {
          indicator.addEventListener('click', () => {
            const index = parseInt(indicator.dataset.slideIndex);
            this.goToSlide(index);
          });
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight' || e.key === ' ') {
            this.goToSlide(this.currentSlide + 1);
          } else if (e.key === 'ArrowLeft') {
            this.goToSlide(this.currentSlide - 1);
          }
        });
      }
      
      goToSlide(index) {
        if (index < 0) index = this.totalSlides - 1;
        if (index >= this.totalSlides) index = 0;
        
        // Hide current slide
        this.slides[this.currentSlide].classList.add('hidden');
        this.indicators[this.currentSlide].classList.remove('active');
        
        // Show new slide
        this.currentSlide = index;
        this.slides[this.currentSlide].classList.remove('hidden');
        this.indicators[this.currentSlide].classList.add('active');
      }
      
      initAutoplay() {
        const urlParams = new URLSearchParams(window.location.search);
        const autoplay = urlParams.get('autoplay') === 'true';
        
        if (autoplay) {
          setInterval(() => {
            this.goToSlide(this.currentSlide + 1);
          }, 5000); // Change slide every 5 seconds
        }
      }
    }
    
    // Initialize when page loads
    document.addEventListener('DOMContentLoaded', () => {
      new PresentationEmbed();
    });
  </script>
</body>
</html>`
  }
}
```

### 3. API Integration
**Objective**: Develop RESTful endpoints for server-side processing

**Implementation Steps**:
1. Create API endpoints for presentation operations
2. Implement authentication and authorization
3. Add file upload and processing endpoints
4. Create presentation management APIs

```typescript
interface APIResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

interface PresentationAPIPayload {
  title: string
  slides: PresentationSlide[]
  theme?: any
  settings?: any
}

class PPTXAPIManager {
  private baseUrl: string
  private apiKey?: string
  
  constructor(baseUrl: string, apiKey?: string) {
    this.baseUrl = baseUrl
    this.apiKey = apiKey
  }
  
  async uploadPresentation(file: File): Promise<APIResponse<{ id: string, status: string }>> {
    const formData = new FormData()
    formData.append('file', file)
    
    const headers: HeadersInit = {}
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`
    }
    
    try {
      const response = await fetch(`${this.baseUrl}/api/presentations/upload`, {
        method: 'POST',
        headers,
        body: formData
      })
      
      const result = await response.json()
      return result
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Upload failed',
        message: 'Could not upload presentation'
      }
    }
  }
  
  async getPresentation(id: string): Promise<APIResponse<Presentation>> {
    const headers: HeadersInit = {}
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`
    }
    
    try {
      const response = await fetch(`${this.baseUrl}/api/presentations/${id}`, {
        headers
      })
      
      const result = await response.json()
      return result
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Retrieval failed',
        message: 'Could not retrieve presentation'
      }
    }
  }
  
  async updatePresentation(id: string, payload: PresentationAPIPayload): Promise<APIResponse<Presentation>> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json'
    }
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`
    }
    
    try {
      const response = await fetch(`${this.baseUrl}/api/presentations/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(payload)
      })
      
      const result = await response.json()
      return result
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Update failed',
        message: 'Could not update presentation'
      }
    }
  }
  
  async deletePresentation(id: string): Promise<APIResponse<void>> {
    const headers: HeadersInit = {}
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`
    }
    
    try {
      const response = await fetch(`${this.baseUrl}/api/presentations/${id}`, {
        method: 'DELETE',
        headers
      })
      
      const result = await response.json()
      return result
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Delete failed',
        message: 'Could not delete presentation'
      }
    }
  }
  
  async exportPresentation(
    id: string,
    format: 'pdf' | 'png' | 'html' | 'web',
    options?: any
  ): Promise<APIResponse<{ downloadUrl: string }>> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json'
    }
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`
    }
    
    try {
      const response = await fetch(`${this.baseUrl}/api/presentations/${id}/export`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ format, options })
      })
      
      const result = await response.json()
      return result
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Export failed',
        message: 'Could not export presentation'
      }
    }
  }
  
  async createEmbedCode(
    id: string,
    options: EmbedOptions
  ): Promise<APIResponse<{ embedCode: string, previewUrl: string }>> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json'
    }
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`
    }
    
    try {
      const response = await fetch(`${this.baseUrl}/api/presentations/${id}/embed`, {
        method: 'POST',
        headers,
        body: JSON.stringify(options)
      })
      
      const result = await response.json()
      return result
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Embed code generation failed',
        message: 'Could not generate embed code'
      }
    }
  }
}
```

### 4. CMS Integration
**Objective**: Enable direct import into content management systems

**Implementation Steps**:
1. Create plugins/modules for popular CMS platforms
2. Implement OAuth authentication for CMS systems
3. Add presentation import/export functionality
4. Create CMS-specific UI components

```typescript
interface CMSSystem {
  name: 'wordpress' | 'drupal' | 'joomla' | 'ghost' | 'custom'
  apiUrl: string
  auth: CMSAuth
}

interface CMSAuth {
  type: 'oauth' | 'api_key' | 'jwt'
  credentials: any
}

interface CMSIntegrationOptions {
  cms: CMSSystem
  presentationId: string
  publishSettings?: {
    title: string
    slug: string
    tags: string[]
    categories: string[]
    publishDate?: string
    status: 'draft' | 'published' | 'pending'
  }
}

class CMSPresentationImporter {
  async importToCMS(options: CMSIntegrationOptions): Promise<APIResponse<{ postId: string }>> {
    // Authenticate with CMS
    const authToken = await this.authenticate(options.cms)
    
    if (!authToken) {
      return {
        success: false,
        error: 'Authentication failed',
        message: 'Could not authenticate with CMS'
      }
    }
    
    // Get presentation data
    const presentation = await this.getPresentationById(options.presentationId)
    if (!presentation.success) {
      return presentation
    }
    
    // Convert presentation to CMS-compatible format
    const cmsContent = this.convertToCMSFormat(presentation.data!, options.publishSettings)
    
    // Publish to CMS
    return await this.publishToCMS(
      options.cms,
      cmsContent,
      authToken,
      options.publishSettings
    )
  }
  
  private async authenticate(cms: CMSSystem): Promise<string | null> {
    // Implement authentication based on CMS type
    switch (cms.auth.type) {
      case 'api_key':
        return this.authenticateWithApiKey(cms)
      case 'oauth':
        return this.authenticateWithOAuth(cms)
      case 'jwt':
        return this.authenticateWithJWT(cms)
      default:
        return null
    }
  }
  
  private async authenticateWithApiKey(cms: CMSSystem): Promise<string | null> {
    // Authentication implementation for API key
    try {
      // This would typically involve sending credentials to CMS
      // and receiving an authentication token
      return cms.auth.credentials.apiKey
    } catch (error) {
      console.error('API key authentication failed:', error)
      return null
    }
  }
  
  private async authenticateWithOAuth(cms: CMSSystem): Promise<string | null> {
    // OAuth authentication implementation
    try {
      // This would involve redirecting to CMS OAuth endpoint
      // and handling the callback to get access token
      return cms.auth.credentials.accessToken
    } catch (error) {
      console.error('OAuth authentication failed:', error)
      return null
    }
  }
  
  private async authenticateWithJWT(cms: CMSSystem): Promise<string | null> {
    // JWT authentication implementation
    try {
      return cms.auth.credentials.jwtToken
    } catch (error) {
      console.error('JWT authentication failed:', error)
      return null
    }
  }
  
  private async getPresentationById(id: string): Promise<APIResponse<Presentation>> {
    // Get presentation from local storage or API
    const presentations = JSON.parse(localStorage.getItem('presentations') || '[]')
    const presentation = presentations.find((p: Presentation) => p.id === id)
    
    if (presentation) {
      return { success: true, data: presentation }
    }
    
    return { success: false, error: 'Presentation not found' }
  }
  
  private convertToCMSFormat(
    presentation: Presentation,
    settings?: any
  ): any {
    // Convert presentation to CMS-compatible format
    // This varies by CMS system
    
    // For WordPress-like systems
    return {
      title: settings?.title || presentation.topic,
      content: this.presentationToHTML(presentation),
      excerpt: presentation.slides[0]?.content.substring(0, 150) + '...',
      status: settings?.status || 'publish',
      slug: settings?.slug || presentation.topic.toLowerCase().replace(/\s+/g, '-'),
      tags: settings?.tags || [],
      categories: settings?.categories || [],
      meta: {
        presentation_data: JSON.stringify(presentation),
        is_presentation: true
      }
    }
  }
  
  private presentationToHTML(presentation: Presentation): string {
    // Convert presentation to HTML format suitable for CMS
    let html = '<div class="presentation-container">'
    
    presentation.slides.forEach((slide, index) => {
      html += `
        <section class="presentation-slide slide-${index + 1}">
          <h2>${slide.title}</h2>
          <div class="slide-content">${slide.content}</div>
          ${slide.scripture ? `<div class="slide-scripture">${slide.scripture}</div>` : ''}
        </section>
      `
    })
    
    html += '</div>'
    
    // Add CSS for presentation styling
    html += `<style>
      .presentation-container {
        max-width: 800px;
        margin: 0 auto;
      }
      
      .presentation-slide {
        margin-bottom: 2rem;
        padding: 1.5rem;
        border: 1px solid #eee;
        border-radius: 8px;
        background-color: #fafafa;
      }
      
      .presentation-slide h2 {
        color: #333;
        border-bottom: 2px solid #007cba;
        padding-bottom: 0.5rem;
        margin-top: 0;
      }
      
      .slide-scripture {
        font-style: italic;
        color: #007cba;
        margin-top: 1rem;
        padding: 0.5rem;
        border-left: 3px solid #007cba;
        background-color: #f0f8ff;
      }
    </style>`
    
    return html
  }
  
  private async publishToCMS(
    cms: CMSSystem,
    content: any,
    authToken: string,
    settings?: any
  ): Promise<APIResponse<{ postId: string }>> {
    // Publish content to CMS based on system type
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    }
    
    try {
      let endpoint = ''
      let method = 'POST'
      
      // Determine endpoint based on CMS
      switch (cms.name) {
        case 'wordpress':
          endpoint = `${cms.apiUrl}/wp-json/wp/v2/posts`
          break
        case 'drupal':
          endpoint = `${cms.apiUrl}/node?_format=json`
          break
        case 'ghost':
          endpoint = `${cms.apiUrl}/admin/posts/`
          break
        default:
          endpoint = `${cms.apiUrl}/posts`
      }
      
      const response = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(content)
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const result = await response.json()
      
      return {
        success: true,
        data: { postId: result.id || result.post_id || result.data?.id }
      }
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Publish failed',
        message: `Could not publish to ${cms.name}`
      }
    }
  }
}
```

## Technical Implementation

### Export and Integration Manager
```typescript
export class ExportIntegrationManager {
  private exportManager: PPTXExportManager
  private embedManager: PPTXEmbedManager
  private apiManager: PPTXAPIManager
  private cmsImporter: CMSPresentationImporter
  
  constructor(apiBaseUrl: string, apiKey?: string) {
    this.exportManager = new PPTXExportManager()
    this.embedManager = new PPTXEmbedManager()
    this.apiManager = new PPTXAPIManager(apiBaseUrl, apiKey)
    this.cmsImporter = new CMSPresentationImporter()
  }
  
  async handleExport(
    presentation: Presentation,
    options: ExportOptions
  ): Promise<ExportResult> {
    return await this.exportManager.exportPresentation(presentation, options)
  }
  
  generateEmbedCode(presentationId: string, options: EmbedOptions): string {
    return this.embedManager.generateEmbedCode(presentationId, options)
  }
  
  async uploadToAPI(file: File): Promise<APIResponse<{ id: string, status: string }>> {
    return await this.apiManager.uploadPresentation(file)
  }
  
  async importToCMS(options: CMSIntegrationOptions): Promise<APIResponse<{ postId: string }>> {
    return await this.cmsImporter.importToCMS(options)
  }
  
  async createShareableLink(presentationId: string): Promise<string> {
    // Create a shareable link for the presentation
    return `${window.location.origin}/presentation/${presentationId}`
  }
  
  async createQRCode(presentationId: string): Promise<string> {
    // Generate QR code for presentation URL
    const qrCodeUrl = await import('qrcode')
    const url = await this.createShareableLink(presentationId)
    return await qrCodeUrl.toDataURL(url)
  }
}
```

## Challenges and Mitigation Strategies

### Challenge 1: File Size and Performance
- **Issue**: Exported files may be large and slow to process
- **Mitigation**: Implement compression, chunking, and progress indicators

### Challenge 2: Cross-Origin Issues
- **Issue**: Embedding may face CORS restrictions
- **Mitigation**: Implement proper CORS headers, proxy solutions

### Challenge 3: CMS Compatibility
- **Issue**: Different CMS systems have different APIs
- **Mitigation**: Create abstraction layer, plugin architecture

### Challenge 4: Security Considerations
- **Issue**: Exposing presentations publicly may raise security concerns
- **Mitigation**: Implement access controls, authentication, encryption

## Testing Approach

### Unit Tests
- Test export functionality for each format
- Validate embed code generation
- Verify API integration methods
- Check CMS import processes

### Integration Tests
- End-to-end export workflows
- API integration with real services
- CMS integration testing
- Cross-domain embedding validation

### Performance Tests
- Export time measurements
- File size optimization
- API response times
- Embed loading performance

## Success Metrics

### Export Quality
- High-fidelity output across all formats
- Preserved visual elements and layouts
- Functional interactivity where applicable

### Integration Success Rate
- 95% successful API integrations
- 90% successful CMS imports
- Minimal compatibility issues

### Performance
- Export times under 30 seconds for typical presentations
- Small file sizes with quality preservation
- Fast embed loading times

## Dependencies and Architecture Changes

### New Dependencies
- jsPDF for PDF export
- JSZip for archive creation
- QR code generation library
- API client libraries

### Architecture Modifications
- Add ExportIntegrationManager class
- Create specialized managers for each capability
- Add API integration layer
- Implement CMS abstraction layer

## Implementation Timeline

### Phase 1 (Week 1): Multi-format Export
- Implement PPTXExportManager
- Add PDF, PNG, HTML export options
- Create export UI components

### Phase 2 (Week 2): Embed Code Generation
- Implement PPTXEmbedManager
- Create embeddable viewer
- Add embedding options

### Phase 3 (Week 3): API Integration
- Implement PPTXAPIManager
- Create API endpoints (client-side)
- Add authentication support

### Phase 4 (Week 4): CMS Integration
- Implement CMSPresentationImporter
- Create CMS plugins/modules
- Full integration testing

This comprehensive export and integration capability system ensures that PPTX presentations can be easily shared, distributed, and integrated with various platforms while maintaining quality and security standards.