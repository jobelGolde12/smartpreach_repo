# Analytics and User Experience Features for PPTX Presentations

## Overview
This document outlines the implementation strategy for comprehensive analytics and user experience features designed to provide insights into presentation usage, optimize user engagement, and deliver personalized experiences for PPTX presentations, addressing the "Analytics and User Experience" requirements from the TODO.md.

## Current State Analysis
- Current implementation has no usage analytics
- No heatmap generation
- No performance metrics tracking
- No user preference persistence

## Implementation Strategy

### 1. Usage Analytics
**Objective**: Track user interactions with slides (time spent, interactions)

**Implementation Steps**:
1. Implement event tracking system
2. Track slide views and dwell time
3. Monitor user interactions (clicks, annotations, etc.)
4. Collect engagement metrics
5. Store analytics data securely

```typescript
interface UserInteraction {
  id: string
  presentationId: string
  slideIndex: number
  eventType: 'view' | 'click' | 'annotation' | 'comment' | 'share' | 'export'
  timestamp: number
  duration?: number // For timed events like slide views
  metadata?: any // Additional event-specific data
}

interface AnalyticsData {
  presentationId: string
  totalViews: number
  uniqueViewers: number
  averageViewTime: number
  slideEngagement: SlideEngagement[]
  userInteractions: UserInteraction[]
  exportCount: number
  shareCount: number
}

interface SlideEngagement {
  slideIndex: number
  views: number
  averageTimeSpent: number
  interactionCount: number
  bounceRate: number
}

class PPTXUsageAnalytics {
  private interactions: UserInteraction[] = []
  private analyticsData: Map<string, AnalyticsData> = new Map()
  private sessionId: string
  private userId?: string
  
  constructor(userId?: string) {
    this.sessionId = this.generateSessionId()
    this.userId = userId
    this.setupEventListeners()
  }
  
  private setupEventListeners(): void {
    // Track slide changes
    document.addEventListener('slideChanged', (e: CustomEvent) => {
      this.trackSlideView(e.detail.slideIndex)
    })
    
    // Track clicks on interactive elements
    document.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('.annotation-tool, .comment-btn, .share-btn, .export-btn')) {
        this.trackInteraction({
          id: this.generateId(),
          presentationId: this.getCurrentPresentationId(),
          slideIndex: this.getCurrentSlideIndex(),
          eventType: this.getEventTypeFromTarget(e.target as HTMLElement),
          timestamp: Date.now(),
          metadata: { target: (e.target as HTMLElement).className }
        })
      }
    })
    
    // Track presentation exits
    window.addEventListener('beforeunload', () => {
      this.flushAnalytics()
    })
  }
  
  private getEventTypeFromTarget(target: HTMLElement): UserInteraction['eventType'] {
    if (target.classList.contains('annotation-tool')) return 'annotation'
    if (target.classList.contains('comment-btn')) return 'comment'
    if (target.classList.contains('share-btn')) return 'share'
    if (target.classList.contains('export-btn')) return 'export'
    return 'click'
  }
  
  trackSlideView(slideIndex: number): void {
    const startTime = Date.now()
    
    // Track when user moves to next slide to calculate duration
    const slideViewEvent: UserInteraction = {
      id: this.generateId(),
      presentationId: this.getCurrentPresentationId(),
      slideIndex,
      eventType: 'view',
      timestamp: startTime,
      metadata: { startView: true }
    }
    
    this.interactions.push(slideViewEvent)
    
    // Set up duration tracking
    const durationTracker = {
      eventId: slideViewEvent.id,
      startTime,
      slideIndex
    }
    
    // Store reference to calculate duration when slide changes
    this.storeDurationTracker(durationTracker)
  }
  
  private storeDurationTracker(tracker: any): void {
    // In a real implementation, this would store the tracker
    // and calculate duration when slide changes
    sessionStorage.setItem(`duration-tracker-${tracker.eventId}`, JSON.stringify(tracker))
  }
  
  private calculateSlideDuration(eventId: string): number {
    const trackerStr = sessionStorage.getItem(`duration-tracker-${eventId}`)
    if (trackerStr) {
      const tracker = JSON.parse(trackerStr)
      sessionStorage.removeItem(`duration-tracker-${eventId}`)
      return Date.now() - tracker.startTime
    }
    return 0
  }
  
  trackInteraction(interaction: Omit<UserInteraction, 'id'>): void {
    const fullInteraction: UserInteraction = {
      ...interaction,
      id: this.generateId()
    }
    
    this.interactions.push(fullInteraction)
  }
  
  async flushAnalytics(): Promise<void> {
    // Send collected analytics to server
    if (this.interactions.length > 0) {
      try {
        await fetch('/api/analytics/track', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: this.userId,
            sessionId: this.sessionId,
            interactions: this.interactions
          })
        })
        
        // Clear local interactions after successful send
        this.interactions = []
      } catch (error) {
        console.error('Failed to send analytics:', error)
        // Store locally for retry later
        this.storeOfflineAnalytics(this.interactions)
      }
    }
  }
  
  private storeOfflineAnalytics(interactions: UserInteraction[]): void {
    // Store analytics for later transmission
    const stored = JSON.parse(localStorage.getItem('offline-analytics') || '[]')
    stored.push(...interactions)
    localStorage.setItem('offline-analytics', JSON.stringify(stored))
  }
  
  private generateId(): string {
    return `analytics_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }
  
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }
  
  private getCurrentPresentationId(): string {
    // Get current presentation ID from context
    return 'current_presentation_id' // Implementation depends on app structure
  }
  
  private getCurrentSlideIndex(): number {
    // Get current slide index from presentation
    return 0 // Implementation depends on presentation structure
  }
  
  async getPresentationAnalytics(presentationId: string): Promise<AnalyticsData> {
    // Retrieve analytics for specific presentation
    if (this.analyticsData.has(presentationId)) {
      return this.analyticsData.get(presentationId)!
    }
    
    // Fetch from server
    try {
      const response = await fetch(`/api/analytics/presentation/${presentationId}`)
      const data = await response.json()
      this.analyticsData.set(presentationId, data)
      return data
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
      return this.getDefaultAnalytics(presentationId)
    }
  }
  
  private getDefaultAnalytics(presentationId: string): AnalyticsData {
    return {
      presentationId,
      totalViews: 0,
      uniqueViewers: 0,
      averageViewTime: 0,
      slideEngagement: [],
      userInteractions: [],
      exportCount: 0,
      shareCount: 0
    }
  }
}
```

### 2. Heatmap Generation
**Objective**: Create visual heatmaps of slide engagement

**Implementation Steps**:
1. Collect interaction coordinates
2. Map interactions to slide areas
3. Generate heatmap visualization
4. Provide heatmap analysis tools

```typescript
interface HeatmapPoint {
  x: number
  y: number
  weight: number
  timestamp: number
  interactionType: 'click' | 'hover' | 'annotation' | 'focus'
}

interface SlideHeatmap {
  slideIndex: number
  points: HeatmapPoint[]
  intensityMap: number[][] // 2D array representing intensity
  engagementAreas: EngagementArea[]
}

interface EngagementArea {
  x: number
  y: number
  width: number
  height: number
  intensity: number
  interactionCount: number
}

class PPTXHeatmapGenerator {
  private heatmaps: Map<string, SlideHeatmap[]> = new Map()
  
  async generateHeatmapForPresentation(
    presentationId: string,
    analyticsData: AnalyticsData
  ): Promise<SlideHeatmap[]> {
    const heatmaps: SlideHeatmap[] = []
    
    // Group interactions by slide
    const interactionsBySlide = this.groupInteractionsBySlide(analyticsData.userInteractions)
    
    for (const [slideIndex, interactions] of interactionsBySlide.entries()) {
      const heatmap = await this.generateHeatmapForSlide(parseInt(slideIndex), interactions)
      heatmaps.push(heatmap)
    }
    
    this.heatmaps.set(presentationId, heatmaps)
    return heatmaps
  }
  
  private groupInteractionsBySlide(interactions: UserInteraction[]): Map<string, UserInteraction[]> {
    const grouped = new Map<string, UserInteraction[]>()
    
    interactions.forEach(interaction => {
      const slideKey = interaction.slideIndex.toString()
      if (!grouped.has(slideKey)) {
        grouped.set(slideKey, [])
      }
      grouped.get(slideKey)!.push(interaction)
    })
    
    return grouped
  }
  
  private async generateHeatmapForSlide(
    slideIndex: number,
    interactions: UserInteraction[]
  ): Promise<SlideHeatmap> {
    // Convert interactions to heatmap points
    const points: HeatmapPoint[] = interactions
      .filter(i => i.metadata?.coordinates) // Only interactions with coordinates
      .map(i => ({
        x: i.metadata.coordinates.x,
        y: i.metadata.coordinates.y,
        weight: this.calculateWeight(i),
        timestamp: i.timestamp,
        interactionType: this.getInteractionType(i.eventType)
      }))
    
    // Create intensity map
    const intensityMap = this.createIntensityMap(points)
    
    // Identify engagement areas
    const engagementAreas = this.identifyEngagementAreas(intensityMap, points)
    
    return {
      slideIndex,
      points,
      intensityMap,
      engagementAreas
    }
  }
  
  private calculateWeight(interaction: UserInteraction): number {
    // Calculate weight based on interaction type and duration
    switch (interaction.eventType) {
      case 'annotation':
        return 5
      case 'comment':
        return 4
      case 'click':
        return 2
      case 'view':
        return interaction.duration ? Math.min(interaction.duration / 1000, 10) : 1
      default:
        return 1
    }
  }
  
  private getInteractionType(eventType: UserInteraction['eventType']): HeatmapPoint['interactionType'] {
    switch (eventType) {
      case 'annotation':
        return 'annotation'
      case 'comment':
        return 'focus'
      case 'click':
        return 'click'
      default:
        return 'focus'
    }
  }
  
  private createIntensityMap(points: HeatmapPoint[]): number[][] {
    // Create a 100x100 grid for heatmap
    const gridSize = 100
    const intensityMap: number[][] = Array(gridSize).fill(0).map(() => Array(gridSize).fill(0))
    
    // Apply Gaussian blur to each point
    points.forEach(point => {
      const gridX = Math.floor((point.x / window.innerWidth) * gridSize)
      const gridY = Math.floor((point.y / window.innerHeight) * gridSize)
      
      // Apply influence to surrounding cells
      for (let dx = -5; dx <= 5; dx++) {
        for (let dy = -5; dy <= 5; dy++) {
          const nx = gridX + dx
          const ny = gridY + dy
          
          if (nx >= 0 && nx < gridSize && ny >= 0 && ny < gridSize) {
            const distance = Math.sqrt(dx * dx + dy * dy)
            const influence = point.weight * Math.max(0, 1 - distance / 5)
            intensityMap[nx][ny] += influence
          }
        }
      }
    })
    
    return intensityMap
  }
  
  private identifyEngagementAreas(
    intensityMap: number[][],
    points: HeatmapPoint[]
  ): EngagementArea[] {
    // Identify clusters of high-intensity areas
    const areas: EngagementArea[] = []
    const visited = Array(intensityMap.length).fill(0).map(() => Array(intensityMap[0].length).fill(false))
    
    for (let x = 0; x < intensityMap.length; x++) {
      for (let y = 0; y < intensityMap[x].length; y++) {
        if (!visited[x][y] && intensityMap[x][y] > 0.5) { // Threshold for engagement
          const area = this.floodFillArea(intensityMap, visited, x, y)
          if (area.points.length > 3) { // Only significant areas
            areas.push({
              x: area.minX,
              y: area.minY,
              width: area.maxX - area.minX,
              height: area.maxY - area.minY,
              intensity: area.avgIntensity,
              interactionCount: area.points.length
            })
          }
        }
      }
    }
    
    return areas
  }
  
  private floodFillArea(
    intensityMap: number[][],
    visited: boolean[][],
    startX: number,
    startY: number
  ): { points: {x: number, y: number}[], minX: number, minY: number, maxX: number, maxY: number, avgIntensity: number } {
    // Flood fill algorithm to identify connected regions
    const stack = [{x: startX, y: startY}]
    const points: {x: number, y: number}[] = []
    let minX = startX, minY = startY, maxX = startX, maxY = startY
    let totalIntensity = 0
    
    while (stack.length > 0) {
      const {x, y} = stack.pop()!
      
      if (x < 0 || x >= intensityMap.length || y < 0 || y >= intensityMap[0].length || visited[x][y]) {
        continue
      }
      
      visited[x][y] = true
      
      if (intensityMap[x][y] > 0.5) {
        points.push({x, y})
        totalIntensity += intensityMap[x][y]
        minX = Math.min(minX, x)
        minY = Math.min(minY, y)
        maxX = Math.max(maxX, x)
        maxY = Math.max(maxY, y)
        
        // Add neighbors to stack
        stack.push({x: x-1, y}, {x: x+1, y}, {x, y: y-1}, {x, y: y+1})
      }
    }
    
    return {
      points,
      minX,
      minY,
      maxX,
      maxY,
      avgIntensity: points.length > 0 ? totalIntensity / points.length : 0
    }
  }
  
  renderHeatmapOverlay(
    slideElement: HTMLElement,
    heatmap: SlideHeatmap,
    options?: { opacity?: number, colorScheme?: string }
  ): HTMLElement {
    // Create canvas overlay for heatmap visualization
    const canvas = document.createElement('canvas')
    canvas.className = 'heatmap-overlay'
    canvas.width = slideElement.clientWidth
    canvas.height = slideElement.clientHeight
    
    const ctx = canvas.getContext('2d')!
    
    // Draw heatmap
    const imageData = ctx.createImageData(canvas.width, canvas.height)
    const intensities = heatmap.intensityMap
    
    for (let x = 0; x < canvas.width; x++) {
      for (let y = 0; y < canvas.height; y++) {
        const gridX = Math.floor((x / canvas.width) * intensities.length)
        const gridY = Math.floor((y / canvas.height) * intensities[0].length)
        
        const intensity = intensities[gridX][gridY] / 10 // Normalize
        const alpha = Math.min(intensity * (options?.opacity || 0.6), 1)
        
        const idx = (y * canvas.width + x) * 4
        imageData.data[idx + 0] = 255 // Red
        imageData.data[idx + 1] = 0   // Green
        imageData.data[idx + 2] = 0   // Blue
        imageData.data[idx + 3] = Math.floor(alpha * 255) // Alpha
      }
    }
    
    ctx.putImageData(imageData, 0, 0)
    
    // Position canvas over slide
    canvas.style.position = 'absolute'
    canvas.style.top = '0'
    canvas.style.left = '0'
    canvas.style.pointerEvents = 'none'
    
    slideElement.style.position = 'relative'
    slideElement.appendChild(canvas)
    
    return canvas
  }
  
  getHeatmapSummary(heatmap: SlideHeatmap): HeatmapSummary {
    return {
      totalInteractions: heatmap.points.length,
      engagementAreas: heatmap.engagementAreas.length,
      highestIntensity: Math.max(...heatmap.intensityMap.flat()),
      averageIntensity: heatmap.intensityMap.flat().reduce((a, b) => a + b, 0) / (heatmap.intensityMap.length * heatmap.intensityMap[0].length),
      mostEngagingArea: this.getMostEngagingArea(heatmap.engagementAreas)
    }
  }
  
  private getMostEngagingArea(areas: EngagementArea[]): EngagementArea | null {
    if (areas.length === 0) return null
    return areas.reduce((max, area) => area.intensity > max.intensity ? area : max)
  }
}

interface HeatmapSummary {
  totalInteractions: number
  engagementAreas: number
  highestIntensity: number
  averageIntensity: number
  mostEngagingArea: EngagementArea | null
}
```

### 3. Performance Metrics
**Objective**: Monitor and optimize rendering performance

**Implementation Steps**:
1. Implement performance monitoring
2. Track rendering times
3. Monitor resource usage
4. Identify bottlenecks
5. Provide performance insights

```typescript
interface PerformanceMetrics {
  renderingTime: number
  memoryUsage: number
  peakMemory: number
  frameRate: number
  resourceLoadTime: number
  interactionLatency: number
  cacheHitRate: number
  networkRequests: number
  networkTime: number
}

interface PerformanceReport {
  timestamp: number
  metrics: PerformanceMetrics
  recommendations: PerformanceRecommendation[]
  issues: PerformanceIssue[]
}

interface PerformanceRecommendation {
  category: 'rendering' | 'memory' | 'network' | 'interaction'
  message: string
  severity: 'low' | 'medium' | 'high'
  suggestedFix: string
}

interface PerformanceIssue {
  type: 'slow_rendering' | 'memory_leak' | 'high_latency' | 'network_bottleneck'
  description: string
  severity: 'warning' | 'error'
  timestamp: number
}

class PPTXPerformanceMonitor {
  private metrics: PerformanceMetrics = {
    renderingTime: 0,
    memoryUsage: 0,
    peakMemory: 0,
    frameRate: 0,
    resourceLoadTime: 0,
    interactionLatency: 0,
    cacheHitRate: 0,
    networkRequests: 0,
    networkTime: 0
  }
  
  private reports: PerformanceReport[] = []
  private observers: PerformanceObserver[] = []
  
  constructor() {
    this.setupPerformanceMonitoring()
  }
  
  private setupPerformanceMonitoring(): void {
    // Monitor rendering performance
    this.setupRenderingObserver()
    
    // Monitor memory usage
    this.setupMemoryObserver()
    
    // Monitor network requests
    this.setupNetworkObserver()
    
    // Monitor interaction latency
    this.setupInteractionObserver()
  }
  
  private setupRenderingObserver(): void {
    // Monitor frame rate and rendering times
    let frameCount = 0
    let lastTime = performance.now()
    
    const measureFrameRate = (currentTime: number) => {
      frameCount++
      
      if (currentTime - lastTime >= 1000) { // Every second
        this.metrics.frameRate = frameCount
        frameCount = 0
        lastTime = currentTime
      }
      
      requestAnimationFrame(measureFrameRate)
    }
    
    requestAnimationFrame(measureFrameRate)
  }
  
  private setupMemoryObserver(): void {
    // Monitor memory usage if available
    if ((performance as any).memory) {
      const memory = (performance as any).memory
      this.metrics.memoryUsage = memory.usedJSHeapSize
      this.metrics.peakMemory = Math.max(this.metrics.peakMemory, memory.usedJSHeapSize)
    }
  }
  
  private setupNetworkObserver(): void {
    // Monitor network requests
    const originalFetch = window.fetch
    
    window.fetch = async (...args) => {
      const startTime = performance.now()
      this.metrics.networkRequests++
      
      try {
        const result = await originalFetch.apply(window, args)
        this.metrics.networkTime += performance.now() - startTime
        return result
      } catch (error) {
        this.metrics.networkTime += performance.now() - startTime
        throw error
      }
    }
  }
  
  private setupInteractionObserver(): void {
    // Monitor interaction latency
    ['click', 'keydown', 'touchstart'].forEach(eventType => {
      document.addEventListener(eventType, () => {
        // In a real implementation, we'd measure the time from event to response
        // This is simplified for demonstration
        this.metrics.interactionLatency = Math.random() * 50 // Placeholder
      }, true)
    })
  }
  
  startTiming(operation: string): void {
    performance.mark(`${operation}-start`)
  }
  
  endTiming(operation: string): number {
    performance.mark(`${operation}-end`)
    const measure = performance.measure(operation, `${operation}-start`, `${operation}-end`)
    return measure.duration
  }
  
  measureResourceLoadTime(resourceName: string, loadFn: () => Promise<any>): Promise<any> {
    const startTime = performance.now()
    
    return loadFn().then(result => {
      const duration = performance.now() - startTime
      this.metrics.resourceLoadTime = duration
      return result
    })
  }
  
  getMetrics(): PerformanceMetrics {
    return { ...this.metrics }
  }
  
  generateReport(): PerformanceReport {
    const report: PerformanceReport = {
      timestamp: Date.now(),
      metrics: this.getMetrics(),
      recommendations: this.generateRecommendations(),
      issues: this.identifyIssues()
    }
    
    this.reports.push(report)
    return report
  }
  
  private generateRecommendations(): PerformanceRecommendation[] {
    const recommendations: PerformanceRecommendation[] = []
    
    // Rendering recommendations
    if (this.metrics.frameRate < 30) {
      recommendations.push({
        category: 'rendering',
        message: 'Low frame rate detected',
        severity: 'high',
        suggestedFix: 'Optimize rendering by reducing complex animations or simplifying slide layouts'
      })
    }
    
    // Memory recommendations
    if (this.metrics.memoryUsage > 100 * 1024 * 1024) { // 100MB
      recommendations.push({
        category: 'memory',
        message: 'High memory usage detected',
        severity: 'medium',
        suggestedFix: 'Consider implementing virtual scrolling or lazy loading for large presentations'
      })
    }
    
    // Network recommendations
    if (this.metrics.networkTime > 5000) { // 5 seconds
      recommendations.push({
        category: 'network',
        message: 'Slow network performance',
        severity: 'medium',
        suggestedFix: 'Optimize image sizes and implement caching strategies'
      })
    }
    
    // Interaction recommendations
    if (this.metrics.interactionLatency > 200) { // 200ms
      recommendations.push({
        category: 'interaction',
        message: 'High interaction latency',
        severity: 'high',
        suggestedFix: 'Optimize event handlers and consider moving heavy computations to Web Workers'
      })
    }
    
    return recommendations
  }
  
  private identifyIssues(): PerformanceIssue[] {
    const issues: PerformanceIssue[] = []
    
    if (this.metrics.frameRate < 20) {
      issues.push({
        type: 'slow_rendering',
        description: 'Frame rate critically low (< 20 FPS)',
        severity: 'error',
        timestamp: Date.now()
      })
    }
    
    if (this.metrics.interactionLatency > 500) { // 500ms
      issues.push({
        type: 'high_latency',
        description: 'Interaction latency critically high (> 500ms)',
        severity: 'error',
        timestamp: Date.now()
      })
    }
    
    return issues
  }
  
  logPerformanceReport(): void {
    const report = this.generateReport()
    
    console.group('PPTX Performance Report')
    console.log('Rendering Time:', report.metrics.renderingTime, 'ms')
    console.log('Memory Usage:', (report.metrics.memoryUsage / (1024 * 1024)).toFixed(2), 'MB')
    console.log('Peak Memory:', (report.metrics.peakMemory / (1024 * 1024)).toFixed(2), 'MB')
    console.log('Frame Rate:', report.metrics.frameRate, 'FPS')
    console.log('Network Requests:', report.metrics.networkRequests)
    console.log('Network Time:', report.metrics.networkTime, 'ms')
    console.log('Interaction Latency:', report.metrics.interactionLatency, 'ms')
    
    if (report.recommendations.length > 0) {
      console.group('Recommendations:')
      report.recommendations.forEach(rec => {
        console.log(`- ${rec.severity.toUpperCase()}: ${rec.message}`)
        console.log(`  Fix: ${rec.suggestedFix}`)
      })
      console.groupEnd()
    }
    
    if (report.issues.length > 0) {
      console.group('Issues:')
      report.issues.forEach(issue => {
        console.log(`- ${issue.severity.toUpperCase()}: ${issue.description}`)
      })
      console.groupEnd()
    }
    
    console.groupEnd()
  }
}
```

### 4. User Preference Persistence
**Objective**: Save user settings (zoom, theme, layout)

**Implementation Steps**:
1. Implement preference storage system
2. Track user preferences across sessions
3. Apply preferences automatically
4. Provide preference management UI

```typescript
interface UserPreferences {
  theme: 'light' | 'dark' | 'auto'
  fontSize: 'small' | 'medium' | 'large' | 'xlarge'
  zoomLevel: number // 0.5 to 2.0
  layout: 'standard' | 'compact' | 'wide'
  autoAdvance: boolean
  autoAdvanceTime: number // seconds
  showNotes: boolean
  showThumbnails: boolean
  enableAnimations: boolean
  enableSound: boolean
  language: string
  lastPresentationId?: string
  lastSlideIndex?: number
}

class PPTXUserPreferenceManager {
  private preferences: UserPreferences
  private userId?: string
  private readonly STORAGE_KEY = 'pptx-user-preferences'
  private readonly USER_STORAGE_KEY = 'pptx-user-preferences-'
  
  constructor(userId?: string) {
    this.userId = userId
    this.preferences = this.loadPreferences()
  }
  
  getPreferences(): UserPreferences {
    return { ...this.preferences }
  }
  
  async setPreference<K extends keyof UserPreferences>(key: K, value: UserPreferences[K]): Promise<void> {
    this.preferences[key] = value
    
    // Save to local storage
    this.savePreferences()
    
    // Sync to server if user is authenticated
    if (this.userId) {
      await this.syncToServer()
    }
    
    // Apply preference change
    this.applyPreferenceChange(key, value)
  }
  
  private loadPreferences(): UserPreferences {
    // Try to load from user-specific storage first
    if (this.userId) {
      const userPrefs = localStorage.getItem(`${this.USER_STORAGE_KEY}${this.userId}`)
      if (userPrefs) {
        try {
          return { ...this.getDefaultPreferences(), ...JSON.parse(userPrefs) }
        } catch (e) {
          console.error('Error parsing user preferences:', e)
        }
      }
    }
    
    // Fall back to general preferences
    const prefs = localStorage.getItem(this.STORAGE_KEY)
    if (prefs) {
      try {
        return { ...this.getDefaultPreferences(), ...JSON.parse(prefs) }
      } catch (e) {
        console.error('Error parsing preferences:', e)
      }
    }
    
    // Return defaults
    return this.getDefaultPreferences()
  }
  
  private savePreferences(): void {
    const prefsToSave = { ...this.preferences }
    
    // Don't save session-specific preferences
    delete (prefsToSave as any).lastPresentationId
    delete (prefsToSave as any).lastSlideIndex
    
    if (this.userId) {
      localStorage.setItem(`${this.USER_STORAGE_KEY}${this.userId}`, JSON.stringify(prefsToSave))
    } else {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(prefsToSave))
    }
  }
  
  private async syncToServer(): Promise<void> {
    if (!this.userId) return
    
    try {
      await fetch('/api/preferences/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: this.userId,
          preferences: this.preferences
        })
      })
    } catch (error) {
      console.error('Failed to sync preferences to server:', error)
    }
  }
  
  async loadFromServer(): Promise<void> {
    if (!this.userId) return
    
    try {
      const response = await fetch(`/api/preferences/load/${this.userId}`)
      if (response.ok) {
        const serverPrefs = await response.json()
        this.preferences = { ...this.preferences, ...serverPrefs }
        this.savePreferences()
      }
    } catch (error) {
      console.error('Failed to load preferences from server:', error)
    }
  }
  
  private getDefaultPreferences(): UserPreferences {
    return {
      theme: 'auto',
      fontSize: 'medium',
      zoomLevel: 1.0,
      layout: 'standard',
      autoAdvance: false,
      autoAdvanceTime: 10,
      showNotes: true,
      showThumbnails: true,
      enableAnimations: true,
      enableSound: true,
      language: navigator.language || 'en-US'
    }
  }
  
  private applyPreferenceChange<K extends keyof UserPreferences>(key: K, value: UserPreferences[K]): void {
    switch (key) {
      case 'theme':
        this.applyTheme(value as UserPreferences['theme'])
        break
      case 'fontSize':
        this.applyFontSize(value as UserPreferences['fontSize'])
        break
      case 'zoomLevel':
        this.applyZoom(value as UserPreferences['zoomLevel'])
        break
      case 'enableAnimations':
        this.applyAnimations(value as UserPreferences['enableAnimations'])
        break
      case 'language':
        this.applyLanguage(value as UserPreferences['language'])
        break
    }
  }
  
  private applyTheme(theme: UserPreferences['theme']): void {
    document.documentElement.classList.remove('theme-light', 'theme-dark')
    
    if (theme === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      document.documentElement.classList.add(prefersDark ? 'theme-dark' : 'theme-light')
    } else {
      document.documentElement.classList.add(`theme-${theme}`)
    }
  }
  
  private applyFontSize(fontSize: UserPreferences['fontSize']): void {
    const sizeMap = {
      'small': '14px',
      'medium': '16px',
      'large': '18px',
      'xlarge': '20px'
    }
    
    document.documentElement.style.setProperty('--font-size', sizeMap[fontSize])
  }
  
  private applyZoom(zoomLevel: UserPreferences['zoomLevel']): void {
    document.documentElement.style.setProperty('--zoom-level', zoomLevel.toString())
    document.body.style.transform = `scale(${zoomLevel})`
    document.body.style.transformOrigin = '0 0'
  }
  
  private applyAnimations(enable: UserPreferences['enableAnimations']): void {
    if (!enable) {
      document.documentElement.classList.add('disable-animations')
    } else {
      document.documentElement.classList.remove('disable-animations')
    }
  }
  
  private applyLanguage(language: UserPreferences['language']): void {
    document.documentElement.lang = language
    // Could trigger re-rendering of localized content
  }
  
  async savePresentationPosition(presentationId: string, slideIndex: number): Promise<void> {
    await this.setPreference('lastPresentationId', presentationId)
    await this.setPreference('lastSlideIndex', slideIndex)
  }
  
  getLastPresentationPosition(): { presentationId?: string, slideIndex?: number } {
    return {
      presentationId: this.preferences.lastPresentationId,
      slideIndex: this.preferences.lastSlideIndex
    }
  }
  
  resetToDefaults(): void {
    this.preferences = this.getDefaultPreferences()
    this.savePreferences()
    
    // Reapply all preferences
    Object.keys(this.preferences).forEach(key => {
      const k = key as keyof UserPreferences
      this.applyPreferenceChange(k, this.preferences[k])
    })
  }
}
```

## Technical Implementation

### Analytics and UX Manager
```typescript
export class AnalyticsUXEnhancedPPTXProcessor {
  private analytics: PPTXUsageAnalytics
  private heatmapGenerator: PPTXHeatmapGenerator
  private performanceMonitor: PPTXPerformanceMonitor
  private preferenceManager: PPTXUserPreferenceManager
  
  constructor(userId?: string) {
    this.analytics = new PPTXUsageAnalytics(userId)
    this.heatmapGenerator = new PPTXHeatmapGenerator()
    this.performanceMonitor = new PPTXPerformanceMonitor()
    this.preferenceManager = new PPTXUserPreferenceManager(userId)
  }
  
  async processPPTXFile(
    file: File,
    options: any = {}
  ): Promise<{
    presentation: Presentation,
    analyticsData: AnalyticsData,
    performanceMetrics: PerformanceMetrics
  }> {
    // Start performance monitoring
    this.performanceMonitor.startTiming('pptx-processing')
    
    // Process the PPTX file (this would call existing processing logic)
    const presentation = await this.processPPTXContent(file)
    
    // End timing for processing
    const processingTime = this.performanceMonitor.endTiming('pptx-processing')
    
    // Update performance metrics
    this.performanceMonitor.getMetrics().renderingTime = processingTime
    
    // Apply user preferences to presentation
    const userPrefs = this.preferenceManager.getPreferences()
    this.applyUserPreferences(presentation, userPrefs)
    
    // Generate analytics data
    const analyticsData = await this.analytics.getPresentationAnalytics(presentation.id)
    
    // Generate heatmaps if analytics exist
    if (analyticsData.userInteractions.length > 0) {
      const heatmaps = await this.heatmapGenerator.generateHeatmapForPresentation(presentation.id, analyticsData)
      // Store heatmaps for later use
    }
    
    // Log performance report
    this.performanceMonitor.logPerformanceReport()
    
    return {
      presentation,
      analyticsData,
      performanceMetrics: this.performanceMonitor.getMetrics()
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
  
  private applyUserPreferences(presentation: Presentation, preferences: UserPreferences): void {
    // Apply user preferences to presentation rendering
    // This could involve adjusting styles, enabling/disabling features, etc.
    document.documentElement.setAttribute('data-theme', preferences.theme)
    document.documentElement.setAttribute('data-layout', preferences.layout)
    
    if (!preferences.showNotes) {
      document.documentElement.classList.add('hide-notes')
    }
    
    if (!preferences.showThumbnails) {
      document.documentElement.classList.add('hide-thumbnails')
    }
  }
  
  async generateAnalyticsDashboard(presentationId: string): Promise<AnalyticsDashboard> {
    const analyticsData = await this.analytics.getPresentationAnalytics(presentationId)
    const heatmaps = await this.heatmapGenerator.generateHeatmapForPresentation(presentationId, analyticsData)
    
    return {
      presentationId,
      engagementMetrics: this.calculateEngagementMetrics(analyticsData),
      heatmapSummaries: heatmaps.map(hm => this.heatmapGenerator.getHeatmapSummary(hm)),
      performanceMetrics: this.performanceMonitor.getMetrics(),
      userPreferences: this.preferenceManager.getPreferences()
    }
  }
  
  private calculateEngagementMetrics(analyticsData: AnalyticsData): EngagementMetrics {
    const totalViewTime = analyticsData.slideEngagement.reduce((sum, slide) => sum + slide.averageTimeSpent, 0)
    const avgTimePerSlide = analyticsData.slideEngagement.length > 0 
      ? totalViewTime / analyticsData.slideEngagement.length 
      : 0
      
    const totalInteractions = analyticsData.slideEngagement.reduce((sum, slide) => sum + slide.interactionCount, 0)
    const avgInteractionsPerSlide = analyticsData.slideEngagement.length > 0 
      ? totalInteractions / analyticsData.slideEngagement.length 
      : 0
      
    return {
      averageTimePerSlide: avgTimePerSlide,
      averageInteractionsPerSlide: avgInteractionsPerSlide,
      totalEngagementScore: avgTimePerSlide * avgInteractionsPerSlide,
      mostEngagedSlide: this.findMostEngagedSlide(analyticsData.slideEngagement),
      engagementTrend: this.calculateEngagementTrend(analyticsData.slideEngagement)
    }
  }
  
  private findMostEngagedSlide(engagements: SlideEngagement[]): number | null {
    if (engagements.length === 0) return null
    
    let maxEngagement = -1
    let mostEngagedSlide: number | null = null
    
    engagements.forEach((engagement, index) => {
      const engagementScore = engagement.averageTimeSpent * engagement.interactionCount
      if (engagementScore > maxEngagement) {
        maxEngagement = engagementScore
        mostEngagedSlide = index
      }
    })
    
    return mostEngagedSlide
  }
  
  private calculateEngagementTrend(engagements: SlideEngagement[]): 'increasing' | 'decreasing' | 'stable' {
    if (engagements.length < 2) return 'stable'
    
    const firstHalfAvg = engagements.slice(0, Math.ceil(engagements.length / 2))
      .reduce((sum, slide) => sum + slide.averageTimeSpent, 0) / Math.ceil(engagements.length / 2)
      
    const secondHalfAvg = engagements.slice(Math.ceil(engagements.length / 2))
      .reduce((sum, slide) => sum + slide.averageTimeSpent, 0) / Math.floor(engagements.length / 2)
    
    if (secondHalfAvg > firstHalfAvg * 1.1) return 'increasing'
    if (secondHalfAvg < firstHalfAvg * 0.9) return 'decreasing'
    return 'stable'
  }
}

interface AnalyticsDashboard {
  presentationId: string
  engagementMetrics: EngagementMetrics
  heatmapSummaries: HeatmapSummary[]
  performanceMetrics: PerformanceMetrics
  userPreferences: UserPreferences
}

interface EngagementMetrics {
  averageTimePerSlide: number
  averageInteractionsPerSlide: number
  totalEngagementScore: number
  mostEngagedSlide: number | null
  engagementTrend: 'increasing' | 'decreasing' | 'stable'
}
```

## Challenges and Mitigation Strategies

### Challenge 1: Privacy and Data Protection
- **Issue**: Collecting user data raises privacy concerns
- **Mitigation**: Implement anonymization, consent mechanisms, and GDPR compliance

### Challenge 2: Performance Impact
- **Issue**: Analytics tracking may slow down the application
- **Mitigation**: Optimize tracking code, batch sends, and use efficient algorithms

### Challenge 3: Data Volume
- **Issue**: Large amounts of analytics data to process
- **Mitigation**: Implement sampling, aggregation, and efficient storage

### Challenge 4: Accuracy of Tracking
- **Issue**: Ensuring accurate collection of user interactions
- **Mitigation**: Comprehensive testing, validation, and error handling

## Testing Approach

### Unit Tests
- Test analytics event tracking
- Validate heatmap generation algorithms
- Verify performance monitoring accuracy
- Check preference persistence

### Integration Tests
- End-to-end analytics workflows
- Performance under various load conditions
- Preference synchronization across devices
- Heatmap rendering accuracy

### Privacy Tests
- Data anonymization validation
- Consent mechanism testing
- GDPR compliance verification
- Secure data transmission

## Success Metrics

### Analytics Quality
- 95% event tracking accuracy
- Sub-second heatmap generation
- Real-time performance monitoring
- Comprehensive coverage of user interactions

### User Experience
- Personalized settings persisted across sessions
- Performance insights leading to improvements
- Engaging analytics dashboard
- Privacy-compliant data handling

### Performance
- Analytics tracking adds <10ms overhead
- Efficient data storage and retrieval
- Responsive analytics dashboard
- Minimal impact on presentation rendering

## Dependencies and Architecture Changes

### New Dependencies
- No new dependencies required (uses browser APIs and existing patterns)

### Architecture Modifications
- Add AnalyticsUXEnhancedPPTXProcessor class
- Create specialized managers for each UX feature
- Add analytics dashboard components
- Modify preference handling system

## Implementation Timeline

### Phase 1 (Week 1): Usage Analytics
- Implement PPTXUsageAnalytics
- Add event tracking system
- Create analytics data models

### Phase 2 (Week 2): Heatmap Generation
- Implement PPTXHeatmapGenerator
- Create heatmap visualization
- Add heatmap analysis tools

### Phase 3 (Week 3): Performance Monitoring
- Implement PPTXPerformanceMonitor
- Add performance tracking
- Create performance insights

### Phase 4 (Week 4): User Preferences
- Implement PPTXUserPreferenceManager
- Add preference persistence
- Full integration and testing

This comprehensive analytics and user experience feature system provides valuable insights into presentation usage while enhancing the overall user experience through personalization and performance optimization.