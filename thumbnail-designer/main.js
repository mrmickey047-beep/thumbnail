/*
 * Mickey Studio - Main Controller (main.js)
 * Coordinates UI events, color pickers, sidebar tabs, layer selection,
 * image uploads, templates, presets, and exports.
 */

import { ThumbnailCanvas } from './canvas.js';
import { GRADIENT_PRESETS, STICKERS, FONTS, TEXT_PRESETS, TEMPLATES } from './templates.js';

let appCanvas = null;

// DOM Elements
const canvasElement = document.getElementById('thumbnailCanvas');
const toastNotification = document.getElementById('toastNotification');
const toastMessage = document.getElementById('toastMessage');

// Header Actions
const undoBtn = document.getElementById('undoBtn');
const redoBtn = document.getElementById('redoBtn');
const clearCanvasBtn = document.getElementById('clearCanvasBtn');
const downloadBtn = document.getElementById('downloadBtn');
const copyClipboardBtn = document.getElementById('copyClipboardBtn');
const exportFormat = document.getElementById('exportFormat');

// Sidebar Tabs
const tabBtns = document.querySelectorAll('.tab-btn');
const panelSections = document.querySelectorAll('.panel-section');

// Background Controls
const bgType = document.getElementById('bgType');
const solidBgControls = document.getElementById('solidBgControls');
const bgSolidColor = document.getElementById('bgSolidColor');
const bgSolidHex = document.getElementById('bgSolidHex');
const gradientBgControls = document.getElementById('gradientBgControls');
const bgGradAngle = document.getElementById('bgGradAngle');
const bgGradAngleVal = document.getElementById('bgGradAngleVal');
const bgGradColor1 = document.getElementById('bgGradColor1');
const bgGradColor2 = document.getElementById('bgGradColor2');
const bgGradHex1 = document.getElementById('bgGradHex1');
const bgGradHex2 = document.getElementById('bgGradHex2');
const gradientPresetsContainer = document.getElementById('gradientPresetsContainer');
const imageBgControls = document.getElementById('imageBgControls');
const bgImageUploadBox = document.getElementById('bgImageUploadBox');
const bgImageFileInput = document.getElementById('bgImageFileInput');
const bgImageStatus = document.getElementById('bgImageStatus');
const removeBgImageBtn = document.getElementById('removeBgImageBtn');

// Typography / Text Controls
const addTextLayerBtn = document.getElementById('addTextLayerBtn');
const textEditorContainer = document.getElementById('textEditorContainer');
const noTextSelectedMsg = document.getElementById('noTextSelectedMsg');
const textInput = document.getElementById('textInput');
const textFontFamily = document.getElementById('textFontFamily');
const textFontSize = document.getElementById('textFontSize');
const textFontSizeVal = document.getElementById('textFontSizeVal');
const textFillColor = document.getElementById('textFillColor');
const textFillHex = document.getElementById('textFillHex');
const alignBtns = document.querySelectorAll('.align-btn');
const textBadgeColor = document.getElementById('textBadgeColor');
const textBadgeHex = document.getElementById('textBadgeHex');
const removeTextBadgeBtn = document.getElementById('removeTextBadgeBtn');
const textBadgeSkew = document.getElementById('textBadgeSkew');
const textBadgeSkewVal = document.getElementById('textBadgeSkewVal');
const textBadgePadding = document.getElementById('textBadgePadding');
const textBadgePaddingVal = document.getElementById('textBadgePaddingVal');
const textOutlineColor = document.getElementById('textOutlineColor');
const textOutlineHex = document.getElementById('textOutlineHex');
const textOutlineWidth = document.getElementById('textOutlineWidth');
const textOutlineWidthVal = document.getElementById('textOutlineWidthVal');
const textShadowColor = document.getElementById('textShadowColor');
const textShadowHex = document.getElementById('textShadowHex');
const removeTextShadowBtn = document.getElementById('removeTextShadowBtn');
const textShadowBlur = document.getElementById('textShadowBlur');
const textShadowBlurVal = document.getElementById('textShadowBlurVal');
const textShadowOffset = document.getElementById('textShadowOffset');
const textShadowOffsetVal = document.getElementById('textShadowOffsetVal');
const textRotation = document.getElementById('textRotation');
const textRotationVal = document.getElementById('textRotationVal');

// Stickers Controls
const stickerUploadBox = document.getElementById('stickerUploadBox');
const stickerFileInput = document.getElementById('stickerFileInput');
const stickersGrid = document.getElementById('stickersGrid');
const imageFiltersContainer = document.getElementById('imageFiltersContainer');
const filterBrightness = document.getElementById('filterBrightness');
const filterBrightnessVal = document.getElementById('filterBrightnessVal');
const filterContrast = document.getElementById('filterContrast');
const filterContrastVal = document.getElementById('filterContrastVal');
const filterSaturation = document.getElementById('filterSaturation');
const filterSaturationVal = document.getElementById('filterSaturationVal');
const filterBlur = document.getElementById('filterBlur');
const filterBlurVal = document.getElementById('filterBlurVal');

// Shapes Controls
const addRectShapeBtn = document.getElementById('addRectShapeBtn');
const addCircleShapeBtn = document.getElementById('addCircleShapeBtn');
const addTriangleShapeBtn = document.getElementById('addTriangleShapeBtn');
const addGridShapeBtn = document.getElementById('addGridShapeBtn');
const shapeEditorContainer = document.getElementById('shapeEditorContainer');
const noShapeSelectedMsg = document.getElementById('noShapeSelectedMsg');
const shapeFillColor = document.getElementById('shapeFillColor');
const shapeFillHex = document.getElementById('shapeFillHex');
const shapeOpacity = document.getElementById('shapeOpacity');
const shapeOpacityVal = document.getElementById('shapeOpacityVal');
const shapeStrokeColor = document.getElementById('shapeStrokeColor');
const shapeStrokeHex = document.getElementById('shapeStrokeHex');
const shapeStrokeWidth = document.getElementById('shapeStrokeWidth');
const shapeStrokeWidthVal = document.getElementById('shapeStrokeWidthVal');
const shapeBlur = document.getElementById('shapeBlur');
const shapeBlurVal = document.getElementById('shapeBlurVal');

// Layers Panel Controls
const layersList = document.getElementById('layersList');
const layerCountText = document.getElementById('layerCountText');

// Init application on load
window.addEventListener('DOMContentLoaded', () => {
  initApp();
});

function initApp() {
  // 1. Initialize Canvas Engine
  appCanvas = new ThumbnailCanvas(
    canvasElement,
    handleSelectionChange,
    renderLayersList
  );

  // 2. Populate Dropdowns, Grids, and Presets in Sidebar
  populateFontsDropdown();
  populateTemplatesGrid();
  populateGradientPresets();
  populateStickersGrid();

  // 3. Set Up Tab Navigation
  initTabs();

  // 4. Bind Input Controls Event Handlers
  bindBgControls();
  bindTextControls();
  bindAssetControls();
  bindShapeControls();
  bindHeaderControls();

  // 5. Apply default template to make app colorful out of the box!
  setTimeout(() => {
    applyTemplate(TEMPLATES[0]);
  }, 100);
}

// Show helper notifications
function showToast(message) {
  toastMessage.textContent = message;
  toastNotification.classList.add('show');
  
  // Re-trigger icon updates if needed
  lucide.createIcons();
  
  setTimeout(() => {
    toastNotification.classList.remove('show');
  }, 3000);
}

// Left Sidebar Tabs Navigation
function initTabs() {
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      panelSections.forEach(s => s.classList.remove('active'));
      
      btn.classList.add('active');
      const targetPanel = document.getElementById(`panel-${btn.dataset.panel}`);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }
    });
  });
}

// ==========================================
// PRESET POPULATING & GENERATORS
// ==========================================

function populateFontsDropdown() {
  textFontFamily.innerHTML = '';
  FONTS.forEach(font => {
    const option = document.createElement('option');
    option.value = font.name;
    option.textContent = font.name;
    option.style.fontFamily = `"${font.name}", sans-serif`;
    textFontFamily.appendChild(option);
  });
}

function populateTemplatesGrid() {
  const templatesGrid = document.getElementById('templatesGrid');
  templatesGrid.innerHTML = '';
  
  TEMPLATES.forEach(template => {
    const card = document.createElement('div');
    card.className = 'template-card';
    card.style.background = template.previewColor;
    
    const title = document.createElement('span');
    title.className = 'template-card-title';
    title.textContent = template.name;
    
    card.appendChild(title);
    card.addEventListener('click', () => {
      applyTemplate(template);
      showToast(`Applied ${template.name} template!`);
    });
    
    templatesGrid.appendChild(card);
  });
}

function populateGradientPresets() {
  gradientPresetsContainer.innerHTML = '';
  GRADIENT_PRESETS.forEach(preset => {
    const item = document.createElement('div');
    item.className = 'gradient-preset-item';
    item.style.background = `linear-gradient(${preset.angle}deg, ${preset.colors.join(', ')})`;
    item.title = preset.name;
    
    item.addEventListener('click', () => {
      bgGradColor1.value = preset.colors[0];
      bgGradHex1.textContent = preset.colors[0];
      bgGradColor2.value = preset.colors[1];
      bgGradHex2.textContent = preset.colors[1];
      bgGradAngle.value = preset.angle;
      bgGradAngleVal.textContent = `${preset.angle}°`;
      
      appCanvas.setBackground({
        type: 'gradient',
        colors: [preset.colors[0], preset.colors[1]],
        angle: preset.angle
      });
    });
    
    gradientPresetsContainer.appendChild(item);
  });
}

function populateStickersGrid() {
  stickersGrid.innerHTML = '';
  
  STICKERS.forEach(sticker => {
    const item = document.createElement('div');
    item.className = 'sticker-item';
    item.title = sticker.label;
    
    if (sticker.type === 'emoji') {
      item.textContent = sticker.value;
      item.addEventListener('click', () => {
        appCanvas.addLayer({
          name: `${sticker.label} Emoji`,
          type: 'sticker',
          stickerType: 'emoji',
          value: sticker.value,
          width: 150,
          height: 150,
          x: 640,
          y: 360,
          rotation: 0
        });
      });
    } else if (sticker.type === 'svg') {
      // Draw minimal representations for vector icons
      if (sticker.value === 'arrow-curved') {
        item.innerHTML = '<i data-lucide="corner-right-down" style="color:#ff3366;"></i>';
      } else if (sticker.value === 'badge-new') {
        item.innerHTML = '<span style="font-size:10px; font-weight:900; color:#00ffcc; border:1px solid #00ffcc; padding:2px 4px; border-radius:4px;">NEW</span>';
      } else if (sticker.value === 'play-btn') {
        item.innerHTML = '<i data-lucide="play-circle" style="color:#ff0055;"></i>';
      } else if (sticker.value === 'speech-bubble') {
        item.innerHTML = '<i data-lucide="message-square" style="color:#ffffff;"></i>';
      }
      
      item.addEventListener('click', () => {
        appCanvas.addLayer({
          name: sticker.label,
          type: 'sticker',
          stickerType: 'svg',
          value: sticker.value,
          color: sticker.color || '#ffffff',
          width: 160,
          height: 160,
          x: 640,
          y: 360,
          rotation: 0
        });
      });
    }
    
    stickersGrid.appendChild(item);
  });
  
  lucide.createIcons();
}

// Apply pre-designed template config to canvas
function applyTemplate(template) {
  // Setup Background
  appCanvas.saveHistory();
  appCanvas.bgConfig = JSON.parse(JSON.stringify(template.background));
  appCanvas.bgImageElement = null; // clear uploaded image bg
  
  // Sync background UI controls
  if (template.background.type === 'gradient') {
    bgType.value = 'gradient';
    bgGradColor1.value = template.background.colors[0];
    bgGradHex1.textContent = template.background.colors[0];
    bgGradColor2.value = template.background.colors[1];
    bgGradHex2.textContent = template.background.colors[1];
    bgGradAngle.value = template.background.angle;
    bgGradAngleVal.textContent = `${template.background.angle}°`;
  } else {
    bgType.value = 'solid';
    bgSolidColor.value = template.background.color;
    bgSolidHex.textContent = template.background.color;
  }
  syncBgControlsVisibility();
  
  // Setup layers
  appCanvas.layers = [];
  
  // We need to load SVGs or pre-render assets carefully. Standard parameters are already copied.
  // To avoid reference problems, perform deep clone.
  const tempLayers = JSON.parse(JSON.stringify(template.layers));
  tempLayers.forEach(l => {
    appCanvas.layers.push(l);
  });
  
  appCanvas.selectedLayerId = null;
  appCanvas.onSelectionChange(null);
  appCanvas.onLayerUpdate();
  appCanvas.draw();
}

// ==========================================
// BACKGROUND STYLING CONTROLS BINDINGS
// ==========================================

function bindBgControls() {
  bgType.addEventListener('change', () => {
    syncBgControlsVisibility();
    updateBackgroundState();
  });
  
  // Solid color changes
  bgSolidColor.addEventListener('input', () => {
    bgSolidHex.textContent = bgSolidColor.value;
    updateBackgroundState();
  });
  
  // Gradient stop changes
  bgGradColor1.addEventListener('input', () => {
    bgGradHex1.textContent = bgGradColor1.value;
    updateBackgroundState();
  });
  bgGradColor2.addEventListener('input', () => {
    bgGradHex2.textContent = bgGradColor2.value;
    updateBackgroundState();
  });
  bgGradAngle.addEventListener('input', () => {
    bgGradAngleVal.textContent = `${bgGradAngle.value}°`;
    updateBackgroundState();
  });

  // Photo Background triggers
  bgImageUploadBox.addEventListener('click', () => {
    bgImageFileInput.click();
  });
  
  bgImageFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        appCanvas.bgImageElement = img;
        appCanvas.setBackground({
          type: 'image',
          imageSrc: event.target.result
        });
        
        bgImageStatus.style.display = 'flex';
        showToast('Background image loaded successfully!');
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
  
  removeBgImageBtn.addEventListener('click', () => {
    appCanvas.bgImageElement = null;
    bgImageFileInput.value = '';
    bgImageStatus.style.display = 'none';
    
    // reset to solid default
    bgType.value = 'solid';
    bgSolidColor.value = '#0f0f16';
    bgSolidHex.textContent = '#0f0f16';
    syncBgControlsVisibility();
    updateBackgroundState();
    showToast('Background image removed.');
  });
}

function syncBgControlsVisibility() {
  const type = bgType.value;
  solidBgControls.style.display = type === 'solid' ? 'flex' : 'none';
  gradientBgControls.style.display = type === 'gradient' ? 'flex' : 'none';
  imageBgControls.style.display = type === 'image' ? 'flex' : 'none';
}

function updateBackgroundState() {
  const type = bgType.value;
  if (type === 'solid') {
    appCanvas.setBackground({
      type: 'solid',
      color: bgSolidColor.value
    });
  } else if (type === 'gradient') {
    appCanvas.setBackground({
      type: 'gradient',
      colors: [bgGradColor1.value, bgGradColor2.value],
      angle: parseInt(bgGradAngle.value)
    });
  } else if (type === 'image' && appCanvas.bgImageElement) {
    appCanvas.setBackground({
      type: 'image'
    });
  }
}

// ==========================================
// TEXT TYPOGRAPHY CONTROLS BINDINGS
// ==========================================

function bindTextControls() {
  addTextLayerBtn.addEventListener('click', () => {
    appCanvas.addLayer({
      name: 'Text Layer',
      type: 'text',
      text: 'DOUBLE CLICK TO EDIT',
      fontFamily: 'Bebas Neue',
      fontSize: 70,
      fillColor: '#ffffff',
      strokeColor: '#000000',
      strokeWidth: 6,
      shadowColor: 'rgba(0, 0, 0, 0.7)',
      shadowBlur: 10,
      shadowOffsetX: 4,
      shadowOffsetY: 4,
      rotation: 0,
      badgeColor: 'transparent',
      badgePadding: 15,
      badgeSkew: -5
    });
    showToast('Added new text layer!');
  });
  
  // Live sync of text inputs
  textInput.addEventListener('input', () => {
    const layer = appCanvas.getSelectedLayer();
    if (layer && layer.type === 'text') {
      layer.name = textInput.value.slice(0, 15) || 'Text Layer';
      appCanvas.updateLayerProperty(layer.id, 'text', textInput.value);
      renderLayersList(); // update name in layers list
    }
  });
  
  textFontFamily.addEventListener('change', () => {
    const layer = appCanvas.getSelectedLayer();
    if (layer && layer.type === 'text') {
      appCanvas.startDiscreteChange();
      appCanvas.updateLayerProperty(layer.id, 'fontFamily', textFontFamily.value);
    }
  });

  // Slider inputs track start position to record single discrete undo point
  const sliders = [
    { el: textFontSize, valEl: textFontSizeVal, prop: 'fontSize' },
    { el: textBadgeSkew, valEl: textBadgeSkewVal, prop: 'badgeSkew' },
    { el: textBadgePadding, valEl: textBadgePaddingVal, prop: 'badgePadding' },
    { el: textOutlineWidth, valEl: textOutlineWidthVal, prop: 'strokeWidth' },
    { el: textShadowBlur, valEl: textShadowBlurVal, prop: 'shadowBlur' },
    { el: textShadowOffset, valEl: textShadowOffsetVal, prop: 'shadowOffsetX' }, // maps to both X & Y for simplicity
    { el: textRotation, valEl: textRotationVal, prop: 'rotation' }
  ];

  sliders.forEach(slide => {
    slide.el.addEventListener('mousedown', () => appCanvas.startDiscreteChange());
    slide.el.addEventListener('touchstart', () => appCanvas.startDiscreteChange());
    slide.el.addEventListener('input', () => {
      const val = parseInt(slide.el.value);
      slide.valEl.textContent = slide.el.id === 'textRotation' ? `${val}°` : val;
      const layer = appCanvas.getSelectedLayer();
      if (layer && layer.type === 'text') {
        if (slide.prop === 'shadowOffsetX') {
          layer.shadowOffsetX = val;
          layer.shadowOffsetY = val;
          appCanvas.draw();
        } else {
          appCanvas.updateLayerProperty(layer.id, slide.prop, val);
        }
      }
    });
  });

  // Colors
  const colors = [
    { el: textFillColor, hexEl: textFillHex, prop: 'fillColor' },
    { el: textBadgeColor, hexEl: textBadgeHex, prop: 'badgeColor' },
    { el: textOutlineColor, hexEl: textOutlineHex, prop: 'strokeColor' },
    { el: textShadowColor, hexEl: textShadowHex, prop: 'shadowColor' }
  ];

  colors.forEach(col => {
    col.el.addEventListener('input', () => {
      col.hexEl.textContent = col.el.value;
      const layer = appCanvas.getSelectedLayer();
      if (layer && layer.type === 'text') {
        appCanvas.updateLayerProperty(layer.id, col.prop, col.el.value);
      }
    });
  });

  // Alignment buttons
  alignBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      alignBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const layer = appCanvas.getSelectedLayer();
      if (layer && layer.type === 'text') {
        appCanvas.startDiscreteChange();
        appCanvas.updateLayerProperty(layer.id, 'align', btn.dataset.align);
      }
    });
  });

  // Badge Clear
  removeTextBadgeBtn.addEventListener('click', () => {
    const layer = appCanvas.getSelectedLayer();
    if (layer && layer.type === 'text') {
      appCanvas.startDiscreteChange();
      appCanvas.updateLayerProperty(layer.id, 'badgeColor', 'transparent');
      textBadgeHex.textContent = 'transparent';
    }
  });

  // Shadow Off
  removeTextShadowBtn.addEventListener('click', () => {
    const layer = appCanvas.getSelectedLayer();
    if (layer && layer.type === 'text') {
      appCanvas.startDiscreteChange();
      appCanvas.updateLayerProperty(layer.id, 'shadowColor', 'transparent');
      textShadowHex.textContent = 'transparent';
    }
  });
}

// ==========================================
// IMAGES, STICKERS & FILTERS BINDINGS
// ==========================================

function bindAssetControls() {
  stickerUploadBox.addEventListener('click', () => {
    stickerFileInput.click();
  });
  
  stickerFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Calculate fit dimensions
        const maxW = 350;
        let w = img.width;
        let h = img.height;
        if (w > maxW) {
          h = h * (maxW / w);
          w = maxW;
        }
        
        appCanvas.addLayer({
          name: file.name.slice(0, 15) || 'Image Layer',
          type: 'image',
          imgElement: img,
          width: w,
          height: h,
          x: 640,
          y: 360,
          brightness: 100,
          contrast: 100,
          saturation: 100,
          blur: 0
        });
        
        showToast('Image uploaded successfully!');
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    // Reset file input value so same file can be uploaded again
    stickerFileInput.value = '';
  });

  // Image Filter Sliders
  const filters = [
    { el: filterBrightness, valEl: filterBrightnessVal, prop: 'brightness', unit: '%' },
    { el: filterContrast, valEl: filterContrastVal, prop: 'contrast', unit: '%' },
    { el: filterSaturation, valEl: filterSaturationVal, prop: 'saturation', unit: '%' },
    { el: filterBlur, valEl: filterBlurVal, prop: 'blur', unit: 'px' }
  ];

  filters.forEach(filt => {
    filt.el.addEventListener('mousedown', () => appCanvas.startDiscreteChange());
    filt.el.addEventListener('touchstart', () => appCanvas.startDiscreteChange());
    filt.el.addEventListener('input', () => {
      const val = parseInt(filt.el.value);
      filt.valEl.textContent = `${val}${filt.unit}`;
      const layer = appCanvas.getSelectedLayer();
      if (layer && (layer.type === 'image' || layer.type === 'sticker')) {
        appCanvas.updateLayerProperty(layer.id, filt.prop, val);
      }
    });
  });
}

// ==========================================
// GEOMETRIC SHAPES CONTROLS BINDINGS
// ==========================================

function bindShapeControls() {
  addRectShapeBtn.addEventListener('click', () => {
    appCanvas.addLayer({
      name: 'Rectangle Shape',
      type: 'shape',
      shapeType: 'rectangle',
      width: 200,
      height: 200,
      fillColor: 'rgba(139, 92, 246, 0.7)',
      strokeColor: '#ffffff',
      strokeWidth: 0,
      x: 640,
      y: 360
    });
    showToast('Rectangle shape added!');
  });
  
  addCircleShapeBtn.addEventListener('click', () => {
    appCanvas.addLayer({
      name: 'Circle Shape',
      type: 'shape',
      shapeType: 'circle',
      width: 200,
      height: 200,
      fillColor: 'rgba(6, 182, 212, 0.7)',
      strokeColor: '#ffffff',
      strokeWidth: 0,
      x: 640,
      y: 360
    });
    showToast('Circle shape added!');
  });
  
  addTriangleShapeBtn.addEventListener('click', () => {
    appCanvas.addLayer({
      name: 'Triangle Shape',
      type: 'shape',
      shapeType: 'triangle',
      width: 200,
      height: 200,
      fillColor: 'rgba(236, 72, 153, 0.7)',
      strokeColor: '#ffffff',
      strokeWidth: 0,
      x: 640,
      y: 360
    });
    showToast('Triangle shape added!');
  });
  
  addGridShapeBtn.addEventListener('click', () => {
    appCanvas.addLayer({
      name: 'Overlay Grid',
      type: 'shape',
      shapeType: 'grid',
      width: 1280,
      height: 720,
      fillColor: 'rgba(6, 182, 212, 0.08)',
      x: 640,
      y: 360
    });
    showToast('Grid overlay shape added!');
  });

  // Shapes modifications
  shapeFillColor.addEventListener('input', () => {
    shapeFillHex.textContent = shapeFillColor.value;
    const layer = appCanvas.getSelectedLayer();
    if (layer && layer.type === 'shape') {
      // Re-apply with opacity
      const hex = shapeFillColor.value;
      const r = parseInt(hex.slice(1,3), 16);
      const g = parseInt(hex.slice(3,5), 16);
      const b = parseInt(hex.slice(5,7), 16);
      const a = parseInt(shapeOpacity.value) / 100;
      appCanvas.updateLayerProperty(layer.id, 'fillColor', `rgba(${r}, ${g}, ${b}, ${a})`);
    }
  });

  shapeOpacity.addEventListener('mousedown', () => appCanvas.startDiscreteChange());
  shapeOpacity.addEventListener('input', () => {
    shapeOpacityVal.textContent = `${shapeOpacity.value}%`;
    const layer = appCanvas.getSelectedLayer();
    if (layer && layer.type === 'shape') {
      const hex = shapeFillColor.value;
      const r = parseInt(hex.slice(1,3), 16);
      const g = parseInt(hex.slice(3,5), 16);
      const b = parseInt(hex.slice(5,7), 16);
      const a = parseInt(shapeOpacity.value) / 100;
      appCanvas.updateLayerProperty(layer.id, 'fillColor', `rgba(${r}, ${g}, ${b}, ${a})`);
    }
  });

  shapeStrokeColor.addEventListener('input', () => {
    shapeStrokeHex.textContent = shapeStrokeColor.value;
    const layer = appCanvas.getSelectedLayer();
    if (layer && layer.type === 'shape') {
      appCanvas.updateLayerProperty(layer.id, 'strokeColor', shapeStrokeColor.value);
    }
  });

  shapeStrokeWidth.addEventListener('mousedown', () => appCanvas.startDiscreteChange());
  shapeStrokeWidth.addEventListener('input', () => {
    shapeStrokeWidthVal.textContent = shapeStrokeWidth.value;
    const layer = appCanvas.getSelectedLayer();
    if (layer && layer.type === 'shape') {
      appCanvas.updateLayerProperty(layer.id, 'strokeWidth', parseInt(shapeStrokeWidth.value));
    }
  });

  shapeBlur.addEventListener('mousedown', () => appCanvas.startDiscreteChange());
  shapeBlur.addEventListener('input', () => {
    shapeBlurVal.textContent = `${shapeBlur.value}px`;
    const layer = appCanvas.getSelectedLayer();
    if (layer && layer.type === 'shape') {
      appCanvas.updateLayerProperty(layer.id, 'blur', parseInt(shapeBlur.value));
    }
  });
}

// ==========================================
// SELECTION STATE CHANGE COORDINATOR
// ==========================================

function handleSelectionChange(layer) {
  // 1. Hide all editors initially
  textEditorContainer.style.display = 'none';
  noTextSelectedMsg.style.display = 'block';
  
  imageFiltersContainer.style.display = 'none';
  
  shapeEditorContainer.style.display = 'none';
  noShapeSelectedMsg.style.display = 'block';

  // Highlight active tab/panels depending on selection type for fluid experience
  if (layer) {
    if (layer.type === 'text') {
      // Show text editor controls
      textEditorContainer.style.display = 'flex';
      noTextSelectedMsg.style.display = 'none';
      
      // Populate text editor values
      textInput.value = layer.text;
      textFontFamily.value = layer.fontFamily || 'Bebas Neue';
      textFontSize.value = layer.fontSize;
      textFontSizeVal.textContent = layer.fontSize;
      
      textFillColor.value = layer.fillColor || '#ffffff';
      textFillHex.textContent = layer.fillColor || '#ffffff';
      
      // Alignment state
      alignBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.align === (layer.align || 'left'));
      });
      
      // Outline
      textOutlineColor.value = layer.strokeColor || '#000000';
      textOutlineHex.textContent = layer.strokeColor || '#000000';
      textOutlineWidth.value = layer.strokeWidth !== undefined ? layer.strokeWidth : 0;
      textOutlineWidthVal.textContent = textOutlineWidth.value;
      
      // Shadow
      textShadowColor.value = layer.shadowColor && layer.shadowColor !== 'transparent' ? layer.shadowColor : '#000000';
      textShadowHex.textContent = layer.shadowColor || 'transparent';
      textShadowBlur.value = layer.shadowBlur || 0;
      textShadowBlurVal.textContent = layer.shadowBlur || 0;
      textShadowOffset.value = layer.shadowOffsetX || 0;
      textShadowOffsetVal.textContent = layer.shadowOffsetX || 0;
      
      // Badge
      textBadgeColor.value = layer.badgeColor && layer.badgeColor !== 'transparent' ? layer.badgeColor : '#8b5cf6';
      textBadgeHex.textContent = layer.badgeColor || 'transparent';
      textBadgeSkew.value = layer.badgeSkew || 0;
      textBadgeSkewVal.textContent = layer.badgeSkew || 0;
      textBadgePadding.value = layer.badgePadding !== undefined ? layer.badgePadding : 10;
      textBadgePaddingVal.textContent = textBadgePadding.value;
      
      // Rotation
      textRotation.value = layer.rotation || 0;
      textRotationVal.textContent = `${layer.rotation || 0}°`;
      
      // Automatically switch left tab panel to typography for editing convenience!
      triggerPanelTab('typography');
    } 
    else if (layer.type === 'image' || layer.type === 'sticker') {
      // Show filters container
      imageFiltersContainer.style.display = 'flex';
      
      // Load filters properties
      filterBrightness.value = layer.brightness !== undefined ? layer.brightness : 100;
      filterBrightnessVal.textContent = `${filterBrightness.value}%`;
      filterContrast.value = layer.contrast !== undefined ? layer.contrast : 100;
      filterContrastVal.textContent = `${filterContrast.value}%`;
      filterSaturation.value = layer.saturation !== undefined ? layer.saturation : 100;
      filterSaturationVal.textContent = `${filterSaturation.value}%`;
      filterBlur.value = layer.blur || 0;
      filterBlurVal.textContent = `${filterBlur.value}px`;
      
      triggerPanelTab('assets');
    }
    else if (layer.type === 'shape') {
      shapeEditorContainer.style.display = 'flex';
      noShapeSelectedMsg.style.display = 'none';
      
      // Opacity and color separation
      let hex = '#8b5cf6';
      let opacity = 80;
      const fillStr = layer.fillColor;
      
      if (fillStr.startsWith('#')) {
        hex = fillStr;
        opacity = 100;
      } else if (fillStr.startsWith('rgba')) {
        const parts = fillStr.match(/[\d.]+/g);
        if (parts && parts.length >= 4) {
          const r = parseInt(parts[0]).toString(16).padStart(2, '0');
          const g = parseInt(parts[1]).toString(16).padStart(2, '0');
          const b = parseInt(parts[2]).toString(16).padStart(2, '0');
          hex = `#${r}${g}${b}`;
          opacity = Math.round(parseFloat(parts[3]) * 100);
        }
      }
      
      shapeFillColor.value = hex;
      shapeFillHex.textContent = hex;
      shapeOpacity.value = opacity;
      shapeOpacityVal.textContent = `${opacity}%`;
      
      shapeStrokeColor.value = layer.strokeColor || '#ffffff';
      shapeStrokeHex.textContent = layer.strokeColor || '#ffffff';
      shapeStrokeWidth.value = layer.strokeWidth || 0;
      shapeStrokeWidthVal.textContent = layer.strokeWidth || 0;
      
      shapeBlur.value = layer.blur || 0;
      shapeBlurVal.textContent = `${shapeBlur.value}px`;
      
      triggerPanelTab('shapes');
    }
  }

  // Update item selection state in the right layers list
  const listItems = layersList.querySelectorAll('.layer-item');
  listItems.forEach(item => {
    item.classList.toggle('selected', item.dataset.id === (layer ? layer.id : ''));
  });
}

// Switch tabs programmatically
function triggerPanelTab(panelName) {
  tabBtns.forEach(btn => {
    const isActive = btn.dataset.panel === panelName;
    btn.classList.toggle('active', isActive);
    const s = document.getElementById(`panel-${btn.dataset.panel}`);
    if (s) {
      s.classList.toggle('active', isActive);
    }
  });
}

// ==========================================
// LAYERS STACK MANAGER PANEL (RIGHT SIDEBAR)
// ==========================================

function renderLayersList() {
  layersList.innerHTML = '';
  
  const count = appCanvas.layers.length;
  layerCountText.textContent = `${count} Layer${count === 1 ? '' : 's'}`;
  
  if (count === 0) {
    layersList.innerHTML = `
      <div class="layers-empty">
        <i data-lucide="layers-3"></i>
        <span>No layers added yet. Add text, stickers, or shapes from the sidebar!</span>
      </div>
    `;
    lucide.createIcons();
    return;
  }
  
  // Render in reverse order so top layers appear at the top of the stack checklist!
  for (let i = appCanvas.layers.length - 1; i >= 0; i--) {
    const layer = appCanvas.layers[i];
    const item = document.createElement('div');
    item.className = 'layer-item';
    item.dataset.id = layer.id;
    if (layer.id === appCanvas.selectedLayerId) {
      item.classList.add('selected');
    }
    
    // Icon type representation
    let iconName = 'file';
    if (layer.type === 'text') iconName = 'type';
    else if (layer.type === 'image') iconName = 'image';
    else if (layer.type === 'sticker') iconName = 'sticker';
    else if (layer.type === 'shape') iconName = 'shapes';
    
    item.innerHTML = `
      <div class="layer-info">
        <span class="layer-icon"><i data-lucide="${iconName}"></i></span>
        <span class="layer-name">${layer.name}</span>
      </div>
      <div class="layer-actions">
        <button class="layer-action-btn move-up-btn" title="Move Up" ${i === appCanvas.layers.length - 1 ? 'disabled style="opacity:0.3; cursor:default;"' : ''}>
          <i data-lucide="chevron-up"></i>
        </button>
        <button class="layer-action-btn move-down-btn" title="Move Down" ${i === 0 ? 'disabled style="opacity:0.3; cursor:default;"' : ''}>
          <i data-lucide="chevron-down"></i>
        </button>
        <button class="layer-action-btn visibility-btn ${layer.hidden ? '' : 'active'}" title="${layer.hidden ? 'Show Layer' : 'Hide Layer'}">
          <i data-lucide="${layer.hidden ? 'eye-off' : 'eye'}"></i>
        </button>
        <button class="layer-action-btn lock-btn ${layer.locked ? 'active' : ''}" title="${layer.locked ? 'Unlock Layer' : 'Lock Layer'}">
          <i data-lucide="${layer.locked ? 'lock' : 'unlock'}"></i>
        </button>
        <button class="layer-action-btn danger delete-btn" title="Delete Layer">
          <i data-lucide="trash-2"></i>
        </button>
      </div>
    `;
    
    // Bind click to select
    item.addEventListener('click', (e) => {
      // Don't select if user clicked a control action button inside item
      if (e.target.closest('.layer-action-btn')) return;
      appCanvas.selectLayer(layer.id);
    });
    
    // Reorder layers up
    item.querySelector('.move-up-btn').addEventListener('click', () => {
      appCanvas.moveLayer(layer.id, 'up');
    });
    // Reorder layers down
    item.querySelector('.move-down-btn').addEventListener('click', () => {
      appCanvas.moveLayer(layer.id, 'down');
    });
    
    // Visibility toggle
    const visBtn = item.querySelector('.visibility-btn');
    visBtn.addEventListener('click', () => {
      layer.hidden = !layer.hidden;
      appCanvas.draw();
      renderLayersList();
    });
    
    // Lock toggle
    const lockBtn = item.querySelector('.lock-btn');
    lockBtn.addEventListener('click', () => {
      layer.locked = !layer.locked;
      appCanvas.draw();
      renderLayersList();
    });
    
    // Delete layer
    item.querySelector('.delete-btn').addEventListener('click', () => {
      appCanvas.deleteLayer(layer.id);
      showToast('Layer deleted.');
    });
    
    layersList.appendChild(item);
  }
  
  lucide.createIcons();
}

// ==========================================
// EXPORTS, UNDO/REDO & UTILS
// ==========================================

function bindHeaderControls() {
  // Undo & Redo
  undoBtn.addEventListener('click', () => {
    if (appCanvas.undo()) {
      showToast('Undone last action');
    }
  });
  
  redoBtn.addEventListener('click', () => {
    if (appCanvas.redo()) {
      showToast('Redone action');
    }
  });
  
  // Clear Canvas
  clearCanvasBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to delete all active layers and clear the workspace?')) {
      appCanvas.clearAllLayers();
      showToast('Canvas cleared!');
    }
  });

  // Export File Download
  downloadBtn.addEventListener('click', () => {
    const format = exportFormat.value;
    const isJpeg = format === 'image/jpeg';
    const dataURL = appCanvas.exportImage(format, 0.95);
    
    const ext = isJpeg ? 'jpg' : 'png';
    const link = document.createElement('a');
    link.download = `mickey_design_${Date.now()}.${ext}`;
    link.href = dataURL;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast(`Downloaded thumbnail as ${ext.toUpperCase()}!`);
  });

  // Copy to Clipboard
  copyClipboardBtn.addEventListener('click', async () => {
    try {
      const format = exportFormat.value;
      const dataURL = appCanvas.exportImage(format, 0.95);
      
      // Standard Clipboard API copy blob
      const res = await fetch(dataURL);
      const blob = await res.blob();
      
      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob
        })
      ]);
      showToast('Copied design image to clipboard!');
    } catch (err) {
      console.error(err);
      // Fallback
      showToast('Failed to copy. Try downloading the file instead.');
    }
  });
}
