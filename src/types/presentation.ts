export interface PresentationSlide {
  title: string
  scripture?: string
  content: string
  notes?: string
  background?: any
  text?: any
  layout?: any
  dimensions?: {
    width: number
    height: number
  }
  originalClasses?: string
  originalStyles?: string
  rawSlideHTML?: string
}

export interface Presentation {
  id: string
  topic: string
  slides: PresentationSlide[]
  createdAt: string
}