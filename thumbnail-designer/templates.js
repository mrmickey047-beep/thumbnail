/*
 * NeonThumb Studio - Preset Templates & Assets
 * Defines colorful preset gradients, fonts, stickers, and layout templates.
 */

export const GRADIENT_PRESETS = [
  { name: 'Hyper Violet', colors: ['#8b5cf6', '#ec4899'], angle: 135 },
  { name: 'Neon Cyber', colors: ['#06b6d4', '#3b82f6'], angle: 135 },
  { name: 'Sunset Glow', colors: ['#f43f5e', '#f97316'], angle: 135 },
  { name: 'Toxic Lime', colors: ['#10b981', '#84cc16'], angle: 135 },
  { name: 'Dark Nebula', colors: ['#0f0f16', '#2e1065'], angle: 135 },
  { name: 'Firestorm', colors: ['#ef4444', '#f59e0b'], angle: 135 },
  { name: 'Electric Ocean', colors: ['#00c6ff', '#0072ff'], angle: 135 },
  { name: 'Royal Velvet', colors: ['#6200ea', '#1976d2'], angle: 135 }
];

export const STICKERS = [
  { type: 'emoji', value: '🔥', label: 'Fire' },
  { type: 'emoji', value: '⚠️', label: 'Warning' },
  { type: 'emoji', value: '💡', label: 'Idea' },
  { type: 'emoji', value: '🚀', label: 'Rocket' },
  { type: 'emoji', value: '😱', label: 'Shocked' },
  { type: 'emoji', value: '💯', label: '100' },
  { type: 'emoji', value: '👉', label: 'Point Right' },
  { type: 'emoji', value: '⭐', label: 'Star' },
  { type: 'emoji', value: '🎯', label: 'Target' },
  { type: 'emoji', value: '💥', label: 'Explosion' },
  { type: 'emoji', value: '🔔', label: 'Subscribe Bell' },
  { type: 'emoji', value: '🔴', label: 'Live Red Dot' },
  
  // Custom SVG path stickers (we render them in canvas.js)
  { type: 'svg', value: 'arrow-curved', label: 'Curved Arrow', color: '#ff3366' },
  { type: 'svg', value: 'badge-new', label: 'NEW Badge', color: '#00ffcc' },
  { type: 'svg', value: 'play-btn', label: 'Play Button', color: '#ff0055' },
  { type: 'svg', value: 'speech-bubble', label: 'Speech Bubble', color: '#ffffff' }
];

export const FONTS = [
  { name: 'Bebas Neue', category: 'display' },
  { name: 'Montserrat', category: 'sans-serif' },
  { name: 'Outfit', category: 'sans-serif' },
  { name: 'Poppins', category: 'sans-serif' },
  { name: 'Impact', category: 'impact' },
  { name: 'Georgia', category: 'serif' }
];

export const TEXT_PRESETS = [
  {
    name: 'Neon Cyber Glow',
    fontFamily: 'Bebas Neue',
    fontSize: 80,
    fillColor: '#00ffff',
    strokeColor: '#000000',
    strokeWidth: 8,
    shadowColor: 'rgba(0, 255, 255, 0.8)',
    shadowBlur: 20,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    badgeColor: 'transparent',
    rotation: -4
  },
  {
    name: 'Clickbait Yellow',
    fontFamily: 'Montserrat',
    fontSize: 75,
    fontWeight: '900',
    fillColor: '#ffea00',
    strokeColor: '#000000',
    strokeWidth: 10,
    shadowColor: 'rgba(0, 0, 0, 0.9)',
    shadowBlur: 10,
    shadowOffsetX: 6,
    shadowOffsetY: 6,
    badgeColor: 'transparent',
    rotation: 0
  },
  {
    name: 'Pill Badge Highlight',
    fontFamily: 'Outfit',
    fontSize: 60,
    fontWeight: '800',
    fillColor: '#ffffff',
    strokeColor: '#000000',
    strokeWidth: 4,
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowBlur: 8,
    shadowOffsetX: 2,
    shadowOffsetY: 4,
    badgeColor: '#ec4899',
    badgePadding: 16,
    badgeSkew: -6,
    rotation: -5
  },
  {
    name: 'Sleek Dark Modern',
    fontFamily: 'Poppins',
    fontSize: 50,
    fontWeight: '600',
    fillColor: '#ffffff',
    strokeColor: '#1e1b4b',
    strokeWidth: 2,
    shadowColor: 'rgba(0, 0, 0, 0.2)',
    shadowBlur: 10,
    shadowOffsetX: 0,
    shadowOffsetY: 8,
    badgeColor: 'rgba(15, 23, 42, 0.85)',
    badgePadding: 12,
    badgeSkew: 0,
    rotation: 0
  }
];

export const TEMPLATES = [
  {
    id: 'coding-tutorial',
    name: 'Coding Tutorial',
    previewColor: 'linear-gradient(135deg, #0f172a, #3b82f6)',
    background: {
      type: 'gradient',
      colors: ['#090d16', '#1e1b4b'],
      angle: 135
    },
    layers: [
      {
        id: 'bg-grid',
        type: 'shape',
        shapeType: 'grid',
        x: 640,
        y: 360,
        width: 1280,
        height: 720,
        fillColor: 'rgba(99, 102, 241, 0.05)',
        rotation: 0,
        locked: true
      },
      {
        id: 'tech-blob',
        type: 'shape',
        shapeType: 'circle',
        x: 1050,
        y: 360,
        width: 450,
        height: 450,
        fillColor: 'rgba(6, 182, 212, 0.15)',
        rotation: 0,
        blur: 40
      },
      {
        id: 'badge-1',
        type: 'text',
        text: 'EASY TUTORIAL',
        x: 100,
        y: 180,
        fontFamily: 'Outfit',
        fontSize: 26,
        fontWeight: '800',
        fillColor: '#00ffcc',
        strokeColor: 'transparent',
        strokeWidth: 0,
        shadowColor: 'rgba(0, 255, 204, 0.4)',
        shadowBlur: 15,
        shadowOffsetX: 0,
        shadowOffsetY: 0,
        badgeColor: '#111827',
        badgePadding: 14,
        badgeSkew: -5,
        rotation: -4
      },
      {
        id: 'title-main',
        type: 'text',
        text: 'BUILD A WEB APP',
        x: 100,
        y: 310,
        fontFamily: 'Bebas Neue',
        fontSize: 100,
        fillColor: '#ffffff',
        strokeColor: '#000000',
        strokeWidth: 8,
        shadowColor: 'rgba(0, 0, 0, 0.5)',
        shadowBlur: 15,
        shadowOffsetX: 5,
        shadowOffsetY: 5,
        badgeColor: 'transparent',
        rotation: -4
      },
      {
        id: 'title-sub',
        type: 'text',
        text: 'IN 10 MINUTES!',
        x: 100,
        y: 440,
        fontFamily: 'Montserrat',
        fontSize: 70,
        fontWeight: '900',
        fillColor: '#ffeb3b',
        strokeColor: '#000000',
        strokeWidth: 8,
        shadowColor: 'rgba(0, 0, 0, 0.5)',
        shadowBlur: 15,
        shadowOffsetX: 5,
        shadowOffsetY: 5,
        badgeColor: 'transparent',
        rotation: -4
      },
      {
        id: 'sticker-rocket',
        type: 'sticker',
        stickerType: 'emoji',
        value: '🚀',
        x: 1000,
        y: 320,
        width: 180,
        height: 180,
        rotation: 15
      },
      {
        id: 'sticker-arrow',
        type: 'sticker',
        stickerType: 'svg',
        value: 'arrow-curved',
        color: '#00ffcc',
        x: 800,
        y: 450,
        width: 120,
        height: 120,
        rotation: 130
      }
    ]
  },
  {
    id: 'gaming-review',
    name: 'Gaming Let\'s Play',
    previewColor: 'linear-gradient(135deg, #1f2937, #ec4899)',
    background: {
      type: 'gradient',
      colors: ['#0f051d', '#28042a'],
      angle: 135
    },
    layers: [
      {
        id: 'neon-border',
        type: 'shape',
        shapeType: 'border',
        x: 640,
        y: 360,
        width: 1240,
        height: 680,
        fillColor: 'transparent',
        strokeColor: '#ec4899',
        strokeWidth: 8,
        shadowColor: '#ec4899',
        shadowBlur: 20
      },
      {
        id: 'glow-circle',
        type: 'shape',
        shapeType: 'circle',
        x: 300,
        y: 360,
        width: 600,
        height: 600,
        fillColor: 'rgba(236, 72, 153, 0.1)',
        blur: 50
      },
      {
        id: 'game-logo',
        type: 'text',
        text: 'CYBERPUNK',
        x: 640,
        y: 160,
        fontFamily: 'Bebas Neue',
        fontSize: 130,
        fillColor: '#f3e8ff',
        strokeColor: '#000000',
        strokeWidth: 10,
        shadowColor: 'rgba(236, 72, 153, 0.8)',
        shadowBlur: 25,
        shadowOffsetX: 0,
        shadowOffsetY: 0,
        align: 'center',
        rotation: 0
      },
      {
        id: 'game-rating',
        type: 'text',
        text: 'IS IT GOOD?!',
        x: 640,
        y: 350,
        fontFamily: 'Montserrat',
        fontSize: 70,
        fontWeight: '900',
        fillColor: '#ffff00',
        strokeColor: '#000000',
        strokeWidth: 8,
        shadowColor: 'rgba(0,0,0,0.8)',
        shadowBlur: 10,
        align: 'center',
        badgeColor: '#000000',
        badgePadding: 20,
        badgeSkew: -8,
        rotation: 3
      },
      {
        id: 'ep-badge',
        type: 'text',
        text: 'EP. 42',
        x: 1100,
        y: 600,
        fontFamily: 'Outfit',
        fontSize: 36,
        fontWeight: '800',
        fillColor: '#ffffff',
        strokeColor: '#000000',
        strokeWidth: 6,
        shadowColor: '#ec4899',
        shadowBlur: 15,
        badgeColor: '#ec4899',
        badgePadding: 16,
        badgeSkew: -5,
        rotation: -8
      },
      {
        id: 'sticker-fire',
        type: 'sticker',
        stickerType: 'emoji',
        value: '🔥',
        x: 220,
        y: 500,
        width: 140,
        height: 140,
        rotation: -15
      },
      {
        id: 'sticker-shocked',
        type: 'sticker',
        stickerType: 'emoji',
        value: '😱',
        x: 1050,
        y: 280,
        width: 160,
        height: 160,
        rotation: 10
      }
    ]
  },
  {
    id: 'tech-unboxing',
    name: 'Tech Review',
    previewColor: 'linear-gradient(135deg, #111827, #f97316)',
    background: {
      type: 'gradient',
      colors: ['#030712', '#1f160a'],
      angle: 135
    },
    layers: [
      {
        id: 'glow-side',
        type: 'shape',
        shapeType: 'rectangle',
        x: 1200,
        y: 360,
        width: 300,
        height: 720,
        fillColor: 'rgba(249, 115, 22, 0.12)',
        blur: 35
      },
      {
        id: 'slash-block',
        type: 'shape',
        shapeType: 'rectangle',
        x: 350,
        y: 360,
        width: 600,
        height: 800,
        fillColor: '#f97316',
        rotation: -18,
        locked: true
      },
      {
        id: 'text-warning',
        type: 'text',
        text: 'DON\'T BUY IT!',
        x: 240,
        y: 240,
        fontFamily: 'Montserrat',
        fontSize: 80,
        fontWeight: '900',
        fillColor: '#ffffff',
        strokeColor: '#000000',
        strokeWidth: 8,
        shadowColor: 'rgba(0,0,0,0.8)',
        shadowBlur: 12,
        rotation: -18
      },
      {
        id: 'text-sub',
        type: 'text',
        text: 'HONEST 30-DAY REVIEW',
        x: 240,
        y: 420,
        fontFamily: 'Outfit',
        fontSize: 34,
        fontWeight: '700',
        fillColor: '#000000',
        strokeColor: 'transparent',
        strokeWidth: 0,
        shadowColor: 'transparent',
        shadowBlur: 0,
        badgeColor: '#ffffff',
        badgePadding: 16,
        badgeSkew: 0,
        rotation: -18
      },
      {
        id: 'sticker-warning',
        type: 'sticker',
        stickerType: 'emoji',
        value: '⚠️',
        x: 950,
        y: 200,
        width: 150,
        height: 150,
        rotation: 8
      },
      {
        id: 'sticker-arrow',
        type: 'sticker',
        stickerType: 'svg',
        value: 'arrow-curved',
        color: '#ef4444',
        x: 900,
        y: 460,
        width: 140,
        height: 140,
        rotation: -30
      }
    ]
  },
  {
    id: 'clickbait-vlog',
    name: 'Clickbait Vlog',
    previewColor: 'linear-gradient(135deg, #f43f5e, #e11d48)',
    background: {
      type: 'gradient',
      colors: ['#ffe4e6', '#fecdd3'],
      angle: 135
    },
    layers: [
      {
        id: 'vlog-bg-grad',
        type: 'shape',
        shapeType: 'rectangle',
        x: 640,
        y: 360,
        width: 1200,
        height: 640,
        fillColor: '#fff1f2',
        strokeColor: '#fb7185',
        strokeWidth: 10,
        rotation: 2
      },
      {
        id: 'vlog-text-1',
        type: 'text',
        text: 'I CAN\'T BELIEVE...',
        x: 100,
        y: 220,
        fontFamily: 'Impact',
        fontSize: 105,
        fillColor: '#e11d48',
        strokeColor: '#ffffff',
        strokeWidth: 10,
        shadowColor: 'rgba(225, 29, 72, 0.3)',
        shadowBlur: 20,
        rotation: -2
      },
      {
        id: 'vlog-text-2',
        type: 'text',
        text: 'THIS ACTUALLY HAPPENED!',
        x: 100,
        y: 400,
        fontFamily: 'Montserrat',
        fontSize: 60,
        fontWeight: '900',
        fillColor: '#ffffff',
        strokeColor: '#000000',
        strokeWidth: 8,
        shadowColor: 'rgba(0,0,0,0.5)',
        shadowBlur: 10,
        badgeColor: '#000000',
        badgePadding: 15,
        badgeSkew: 0,
        rotation: 1
      },
      {
        id: 'vlog-sticker-1',
        type: 'sticker',
        stickerType: 'emoji',
        value: '😱',
        x: 1050,
        y: 240,
        width: 200,
        height: 200,
        rotation: 12
      },
      {
        id: 'vlog-sticker-2',
        type: 'sticker',
        stickerType: 'emoji',
        value: '💯',
        x: 950,
        y: 500,
        width: 120,
        height: 120,
        rotation: -15
      }
    ]
  }
];
