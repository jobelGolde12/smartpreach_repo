# Image and Media Optimization Pipeline for PPTX

## Overview
This document outlines the implementation strategy for an advanced image and media optimization pipeline that handles diverse media content in PPTX presentations while maintaining visual quality and optimizing performance, addressing the "Image and Media Optimization Pipeline" requirements from the TODO.md.

## Current State Analysis
- Current implementation has basic media extraction
- No format-aware optimization
- No lazy loading strategy
- No responsive image generation
- No progressive loading

## Implementation Strategy

### 1. Format-Aware Optimization
**Objective**: Implement format-specific optimization for different media types

**Implementation Steps**:
1. Identify media formats in PPTX package
2. Apply format-specific optimization techniques
3. Optimize JPEG for photos, PNG for graphics, SVG for vector art
4. Preserve quality while reducing file sizes

```typescript
interface MediaAsset {
  id: string
  originalFormat: string
  optimizedFormat: string
  originalSize: number
  optimizedSize: number
  url: string
  dimensions: { width: number, height: number }
  altText?: string
  isVector?: boolean
}

interface OptimizationOptions {
  jpegQuality?: number
  pngCompression?: number
  webpSupport?: boolean
  avifSupport?: boolean
}

class MediaOptimizer {
  async optimizeMedia(
    mediaAssets: MediaAsset[],
    options: OptimizationOptions
  ): Promise<MediaAsset[]> {
    // Apply format-specific optimization
    // Reduce file sizes while preserving quality
    // Generate multiple formats for better browser support
  }
  
  optimizeJPEG(asset: MediaAsset, quality: number): Promise<MediaAsset> {
    // JPEG-specific optimization
  }
  
  optimizePNG(asset: MediaAsset, compression: number): Promise<MediaAsset> {
    // PNG-specific optimization
  }
  
  optimizeSVG(asset: MediaAsset): Promise<MediaAsset> {
    // SVG optimization and sanitization
  }
}
```

### 2. Lazy Loading Strategy
**Objective**: Create intelligent lazy loading system for images based on slide visibility

**Implementation Steps**:
1. Implement Intersection Observer for slide visibility
2. Load media only when slide becomes visible
3. Preload adjacent slides for smooth navigation
4. Cancel loading for out-of-view slides

```typescript
interface LazyLoadConfig {
  rootMargin: string
  threshold: number
  preloadAdjacent: number
}

class LazyMediaLoader {
  private observer: IntersectionObserver
  private config: LazyLoadConfig
  
  setupLazyLoading(mediaContainers: HTMLElement[], config: LazyLoadConfig): void {
    // Setup Intersection Observer
    // Configure preloading behavior
  }
  
  loadMediaForSlide(slideIndex: number): void {
    // Load media for specific slide
  }
  
  cancelLoadingForSlide(slideIndex: number): void {
    // Cancel loading for out-of-view slide
  }
}
```

### 3. Progressive Loading
**Objective**: Implement progressive image loading with low-quality placeholders

**Implementation Steps**:
1. Generate low-quality image placeholders (LQIP)
2. Load full-quality images progressively
3. Show LQIP during loading with blur effect
4. Smooth transition from LQIP to full image

```typescript
interface ProgressiveImage {
  thumbnail: string // Base64 encoded LQIP
  fullImage: string // URL to full-quality image
  loaded: boolean
  blurred: boolean
}

class ProgressiveLoader {
  async generateLQIP(imageData: ArrayBuffer): Promise<string> {
    // Generate low-quality image placeholder
    // Return as base64 string
  }
  
  loadProgressively(imgElement: HTMLImageElement, progressiveImage: ProgressiveImage): void {
    // Load LQIP first
    // Then load full image
    // Handle transition smoothly
  }
}
```

### 4. Responsive Image Generation
**Objective**: Generate multiple image sizes for different viewports while maintaining aspect ratios

**Implementation Steps**:
1. Generate multiple image sizes (small, medium, large, extra-large)
2. Create srcset attributes for responsive loading
3. Maintain aspect ratios across all sizes
4. Optimize for different device pixel ratios

```typescript
interface ResponsiveImageSet {
  src: string
  srcSet: string // Multiple sizes for different resolutions
  sizes: string // Size hints for responsive loading
  aspectRatio: number
}

interface ImageSizeConfig {
  breakpoints: {
    small: number
    medium: number
    large: number
    xlarge: number
  }
  pixelRatios: number[]
}

class ResponsiveImageGenerator {
  generateResponsiveSet(
    originalImage: MediaAsset,
    config: ImageSizeConfig
  ): ResponsiveImageSet {
    // Generate multiple image sizes
    // Create srcset attribute
    // Calculate aspect ratio
  }
  
  createImageVariants(
    imageData: ArrayBuffer,
    sizes: number[]
  ): Promise<MediaAsset[]> {
    // Create different sized variants
  }
}
```

## Technical Implementation

### Media Processing Pipeline
```typescript
export class MediaOptimizationPipeline {
  private extractor: PPTXMediaExtractor
  private optimizer: MediaOptimizer
  private responsiveGenerator: ResponsiveImageGenerator
  private progressiveLoader: ProgressiveLoader
  
  async processMedia(
    pptxZip: JSZip,
    optimizationOptions: OptimizationOptions
  ): Promise<ProcessedMedia> {
    // Step 1: Extract all media from PPTX
    const mediaInventory = await this.extractor.analyzePPTXMedia(pptxZip)
    
    // Step 2: Optimize media files
    const optimizedMedia = await this.optimizer.optimizeMedia(
      mediaInventory.assets,
      optimizationOptions
    )
    
    // Step 3: Generate responsive image sets
    const responsiveMedia = await Promise.all(
      optimizedMedia.map(async (asset) => {
        if (asset.originalFormat.startsWith('image')) {
          return {
            ...asset,
            responsiveSet: this.responsiveGenerator.generateResponsiveSet(
              asset,
              this.getDefaultSizeConfig()
            )
          }
        }
        return asset
      })
    )
    
    // Step 4: Generate progressive loading data
    const processedMedia = await Promise.all(
      responsiveMedia.map(async (asset) => {
        if (asset.originalFormat.startsWith('image')) {
          const thumbnail = await this.progressiveLoader.generateLQIP(
            await this.fetchImageData(asset.url)
          )
          return {
            ...asset,
            progressive: {
              thumbnail,
              fullImage: asset.url,
              loaded: false
            }
          }
        }
        return asset
      })
    )
    
    return {
      assets: processedMedia,
      optimizationStats: this.calculateOptimizationStats(mediaInventory, processedMedia)
    }
  }
  
  private getDefaultSizeConfig(): ImageSizeConfig {
    return {
      breakpoints: {
        small: 480,
        medium: 768,
        large: 1024,
        xlarge: 1440
      },
      pixelRatios: [1, 1.5, 2, 3]
    }
  }
  
  private async fetchImageData(url: string): Promise<ArrayBuffer> {
    // Fetch image data from URL
  }
  
  private calculateOptimizationStats(
    original: MediaInventory,
    optimized: ProcessedMedia
  ): OptimizationStats {
    // Calculate size reduction, format changes, etc.
  }
}
```

### PPTX Media Extractor
```typescript
class PPTXMediaExtractor {
  async analyzePPTXMedia(zipFile: JSZip): Promise<MediaInventory> {
    // Extract media from PPTX package
    // Identify all media files in media/, ppt/media/, etc.
    // Catalog media types, sizes, and locations
    
    const mediaFiles = zipFile.file(/media\/.*\.(jpeg|jpg|png|gif|bmp|svg|mp4|avi|wmv|mov|mp3|wav|m4a)$/i)
    
    const assets: MediaAsset[] = await Promise.all(
      mediaFiles.map(async (file) => {
        const content = await file.async('arraybuffer')
        const type = this.identifyMediaType(file.name)
        
        return {
          id: this.generateMediaId(file.name),
          originalFormat: type,
          optimizedFormat: this.getSuggestedOptimizedFormat(type),
          originalSize: file._data.uncompressedSize,
          optimizedSize: 0, // Will be updated after optimization
          url: URL.createObjectURL(new Blob([content])),
          dimensions: await this.getImageDimensions(content, type),
          altText: this.extractAltText(file.name) // If available in PPTX XML
        }
      })
    )
    
    return {
      assets,
      totalOriginalSize: assets.reduce((sum, asset) => sum + asset.originalSize, 0),
      mediaCount: assets.length
    }
  }
  
  private identifyMediaType(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase()
    switch (ext) {
      case 'jpeg':
      case 'jpg':
        return 'image/jpeg'
      case 'png':
        return 'image/png'
      case 'gif':
        return 'image/gif'
      case 'svg':
        return 'image/svg+xml'
      case 'bmp':
        return 'image/bmp'
      case 'mp4':
      case 'avi':
      case 'wmv':
      case 'mov':
        return 'video/' + ext
      case 'mp3':
      case 'wav':
      case 'm4a':
        return 'audio/' + ext
      default:
        return 'application/octet-stream'
    }
  }
  
  private getSuggestedOptimizedFormat(originalFormat: string): string {
    // Suggest optimal format based on original
    if (originalFormat === 'image/jpeg') return 'image/webp'
    if (originalFormat === 'image/png') return 'image/webp'
    return originalFormat
  }
  
  private generateMediaId(filename: string): string {
    // Generate unique ID for media asset
    return btoa(filename).substring(0, 16)
  }
  
  private async getImageDimensions(data: ArrayBuffer, type: string): Promise<{ width: number, height: number }> {
    // Determine image dimensions without full decoding
    if (type.startsWith('image')) {
      return this.decodeImageDimensions(data, type)
    }
    return { width: 0, height: 0 }
  }
  
  private extractAltText(filename: string): string | undefined {
    // Extract alt text from associated XML if available
    // This would require parsing slide XML to find alt text for images
  }
}
```

### Integration with PPTX Processor
```typescript
// In EnhancedPPTXProcessor
async processPPTXFile(
  file: File,
  options: PPTXDesignOptions = {}
): Promise<{
  presentation: Presentation,
  designData: any,
  mediaData: ProcessedMedia
}> {
  // ... existing processing ...
  
  // Add media processing
  const mediaPipeline = new MediaOptimizationPipeline()
  const mediaData = await mediaPipeline.processMedia(pptxZip, {
    jpegQuality: 85,
    pngCompression: 8,
    webpSupport: true,
    avifSupport: false
  })
  
  // Integrate media data with presentation
  return {
    presentation,
    designData,
    mediaData,
    htmlPreview: processedHTML
  }
}
```

### Media Asset Management
```typescript
class MediaAssetManager {
  private cache: Map<string, MediaAsset> = new Map()
  private maxSize: number = 50 * 1024 * 1024 // 50MB cache limit
  
  async getMediaAsset(id: string): Promise<MediaAsset | null> {
    if (this.cache.has(id)) {
      return this.cache.get(id)!
    }
    return null
  }
  
  async storeMediaAsset(asset: MediaAsset): Promise<void> {
    // Check cache size before storing
    if (this.getCurrentCacheSize() + asset.optimizedSize > this.maxSize) {
      this.evictOldestAssets()
    }
    
    this.cache.set(asset.id, asset)
  }
  
  private getCurrentCacheSize(): number {
    return Array.from(this.cache.values())
      .reduce((sum, asset) => sum + asset.optimizedSize, 0)
  }
  
  private evictOldestAssets(): void {
    // Remove oldest assets to stay within size limit
  }
}
```

## Challenges and Mitigation Strategies

### Challenge 1: Large Media Files
- **Issue**: PPTX files can contain large media assets
- **Mitigation**: Implement chunked processing, streaming, and aggressive optimization

### Challenge 2: Browser Memory Limits
- **Issue**: Processing many images simultaneously can exceed memory
- **Mitigation**: Process images sequentially, implement memory cleanup, use Web Workers

### Challenge 3: Network Performance
- **Issue**: Loading many optimized images can strain network
- **Mitigation**: Implement smart preloading, caching, and bandwidth-adaptive loading

### Challenge 4: Cross-Browser Compatibility
- **Issue**: Different browsers support different image formats
- **Mitigation**: Generate multiple format variants, detect browser support

## Testing Approach

### Unit Tests
- Test media extraction accuracy
- Validate optimization algorithms
- Verify responsive image generation
- Check progressive loading functionality

### Integration Tests
- End-to-end media processing pipeline
- Performance under various file sizes
- Cross-browser compatibility
- Memory usage monitoring

### Performance Tests
- Loading time comparisons
- Bandwidth utilization
- Memory consumption
- CPU usage during processing

## Success Metrics

### Optimization Efficiency
- Average file size reduction of 50-70%
- Quality preservation above 90% threshold
- Format conversion success rate >95%

### Performance
- Media loading time reduced by 40%
- Memory usage within acceptable limits
- Smooth presentation playback

### User Experience
- Perceptible improvement in loading times
- High-quality image rendering maintained
- Responsive behavior across devices

## Dependencies and Architecture Changes

### New Dependencies
- Image optimization libraries (sharp, imagemin)
- WebP/AVIF format support libraries
- Streaming decompression utilities

### Architecture Modifications
- Add MediaOptimizationPipeline class
- Extend ProcessedMedia interface
- Modify EnhancedPPTXProcessor to include media processing
- Add media asset management system

## Implementation Timeline

### Phase 1 (Week 1): Media Extraction and Analysis
- Implement PPTXMediaExtractor
- Identify and catalog all media assets
- Create media inventory system

### Phase 2 (Week 2): Format Optimization
- Implement MediaOptimizer
- Add JPEG, PNG, SVG optimization
- Create format conversion pipeline

### Phase 3 (Week 3): Responsive and Progressive Loading
- Implement ResponsiveImageGenerator
- Add ProgressiveLoader
- Create lazy loading system

### Phase 4 (Week 4): Integration and Performance Tuning
- Full integration with PPTX processor
- Performance optimization
- Cross-browser testing and validation

This comprehensive media optimization pipeline will significantly improve the performance and user experience of PPTX presentations while maintaining high visual quality.