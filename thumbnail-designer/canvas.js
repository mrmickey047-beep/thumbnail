/*
 * NeonThumb Studio - Canvas Rendering & Interaction Engine
 * Implements HTML5 Canvas rendering, Layer classes, Bounding Box Transformer,
 * and mouse/touch event listeners.
 */

export class ThumbnailCanvas {
  constructor(canvasElement, onSelectionChange, onLayerUpdate) {
    this.canvas = canvasElement;
    this.ctx = this.canvas.getContext('2d');
    
    // Canvas resolution is fixed at 1280x720 (YouTube standard)
    this.canvas.width = 1280;
    this.canvas.height = 720;
    
    // State
    this.layers = [];
    this.selectedLayerId = null;
    this.bgConfig = {
      type: 'gradient',
      colors: ['#0f0f16', '#221635'],
      angle: 135
    };
    
    // Callback functions for UI synchronization
    this.onSelectionChange = onSelectionChange || (() => {});
    this.onLayerUpdate = onLayerUpdate || (() => {});
    
    // History (Undo / Redo stacks)
    this.history = [];
    this.redoList = [];
    
    // Interactive Manipulation State
    this.dragMode = null; // 'move', 'resize', 'rotate'
    this.draggedHandle = null; // 'nw', 'ne', 'se', 'sw', 'rotate'
    this.dragStartPos = { x: 0, y: 0 };
    this.dragStartLayerState = null;
    
    this.exporting = false; // Flag to hide bounding box during export
    
    // Initialize event listeners
    this.initEvents();
  }

  // Save current state to history (for Undo)
  saveHistory() {
    const snapshot = {
      bgConfig: JSON.parse(JSON.stringify(this.bgConfig)),
      layers: JSON.parse(JSON.stringify(this.layers))
    };
    
    this.history.push(snapshot);
    if (this.history.length > 30) {
      this.history.shift(); // Limit history to 30 actions
    }
    this.redoList = []; // Clear redo stack on new action
  }

  undo() {
    if (this.history.length === 0) return false;
    
    const currentSnapshot = {
      bgConfig: JSON.parse(JSON.stringify(this.bgConfig)),
      layers: JSON.parse(JSON.stringify(this.layers))
    };
    this.redoList.push(currentSnapshot);
    
    const previousState = this.history.pop();
    this.bgConfig = previousState.bgConfig;
    this.layers = previousState.layers;
    
    // Re-verify selection exists
    if (this.selectedLayerId && !this.layers.find(l => l.id === this.selectedLayerId)) {
      this.selectedLayerId = null;
    }
    
    this.onSelectionChange(this.getSelectedLayer());
    this.onLayerUpdate();
    this.draw();
    return true;
  }

  redo() {
    if (this.redoList.length === 0) return false;
    
    const snapshot = this.redoList.pop();
    this.history.push({
      bgConfig: JSON.parse(JSON.stringify(this.bgConfig)),
      layers: JSON.parse(JSON.stringify(this.layers))
    });
    
    this.bgConfig = snapshot.bgConfig;
    this.layers = snapshot.layers;
    
    this.onSelectionChange(this.getSelectedLayer());
    this.onLayerUpdate();
    this.draw();
    return true;
  }

  // Background configurations
  setBackground(config) {
    this.saveHistory();
    this.bgConfig = config;
    this.draw();
  }

  // Layers Management
  addLayer(layerData) {
    this.saveHistory();
    const id = 'layer_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    const newLayer = {
      id,
      name: layerData.name || `Layer ${this.layers.length + 1}`,
      type: layerData.type,
      x: layerData.x !== undefined ? layerData.x : 640,
      y: layerData.y !== undefined ? layerData.y : 360,
      width: layerData.width || 200,
      height: layerData.height || 200,
      rotation: layerData.rotation || 0,
      locked: false,
      hidden: false,
      ...layerData
    };
    
    this.layers.push(newLayer);
    this.selectedLayerId = id;
    
    this.onSelectionChange(newLayer);
    this.onLayerUpdate();
    this.draw();
  }

  deleteLayer(id) {
    if (!id) return;
    this.saveHistory();
    this.layers = this.layers.filter(layer => layer.id !== id);
    if (this.selectedLayerId === id) {
      this.selectedLayerId = null;
      this.onSelectionChange(null);
    }
    this.onLayerUpdate();
    this.draw();
  }

  duplicateLayer(id) {
    const layer = this.layers.find(l => l.id === id);
    if (!layer) return;
    this.saveHistory();
    const duplicate = JSON.parse(JSON.stringify(layer));
    duplicate.id = 'layer_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    duplicate.name = `${layer.name} (Copy)`;
    duplicate.x += 30; // offset slightly
    duplicate.y += 30;
    this.layers.push(duplicate);
    this.selectedLayerId = duplicate.id;
    this.onSelectionChange(duplicate);
    this.onLayerUpdate();
    this.draw();
  }

  clearAllLayers() {
    this.saveHistory();
    this.layers = [];
    this.selectedLayerId = null;
    this.onSelectionChange(null);
    this.onLayerUpdate();
    this.draw();
  }

  moveLayer(id, direction) {
    const index = this.layers.findIndex(l => l.id === id);
    if (index === -1) return;
    
    this.saveHistory();
    if (direction === 'up' && index < this.layers.length - 1) {
      const temp = this.layers[index];
      this.layers[index] = this.layers[index + 1];
      this.layers[index + 1] = temp;
    } else if (direction === 'down' && index > 0) {
      const temp = this.layers[index];
      this.layers[index] = this.layers[index - 1];
      this.layers[index - 1] = temp;
    }
    
    this.onLayerUpdate();
    this.draw();
  }

  updateLayerProperty(id, property, value) {
    const layer = this.layers.find(l => l.id === id);
    if (!layer) return;
    
    // Save history only on change triggers that are discrete (e.g. font changes) or once before sliding
    layer[property] = value;
    this.draw();
  }

  // Track discrete history points for sliders
  startDiscreteChange() {
    this.saveHistory();
  }

  selectLayer(id) {
    this.selectedLayerId = id;
    const layer = this.layers.find(l => l.id === id);
    this.onSelectionChange(layer);
    this.draw();
  }

  getSelectedLayer() {
    return this.layers.find(l => l.id === this.selectedLayerId) || null;
  }

  // Draw Render Cycle
  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // 1. Draw Background
    this.drawBackground();
    
    // 2. Draw Layers
    for (const layer of this.layers) {
      if (layer.hidden) continue;
      this.drawLayer(layer);
    }
    
    // 3. Draw Bounding Box / Transform Handles (if not exporting)
    if (!this.exporting && this.selectedLayerId) {
      const selectedLayer = this.layers.find(l => l.id === this.selectedLayerId);
      if (selectedLayer && !selectedLayer.hidden) {
        this.drawBoundingBox(selectedLayer);
      }
    }
  }

  drawBackground() {
    const { type, colors, angle, color, imageSrc } = this.bgConfig;
    
    if (type === 'solid') {
      this.ctx.fillStyle = color || '#111';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    } else if (type === 'gradient' && colors && colors.length > 0) {
      // Create gradient line based on angle
      const radians = (angle * Math.PI) / 180;
      const r = Math.sqrt(this.canvas.width ** 2 + this.canvas.height ** 2) / 2;
      const cx = this.canvas.width / 2;
      const cy = this.canvas.height / 2;
      
      const x0 = cx - Math.cos(radians) * r;
      const y0 = cy - Math.sin(radians) * r;
      const x1 = cx + Math.cos(radians) * r;
      const y1 = cy + Math.sin(radians) * r;
      
      const gradient = this.ctx.createLinearGradient(x0, y0, x1, y1);
      
      colors.forEach((col, idx) => {
        gradient.addColorStop(idx / (colors.length - 1), col);
      });
      
      this.ctx.fillStyle = gradient;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    } else if (type === 'image' && this.bgImageElement) {
      // Draw background image fitted aspect-fill
      const img = this.bgImageElement;
      const canvasRatio = this.canvas.width / this.canvas.height;
      const imgRatio = img.width / img.height;
      
      let drawW, drawH, drawX, drawY;
      
      if (imgRatio > canvasRatio) {
        drawH = this.canvas.height;
        drawW = img.width * (this.canvas.height / img.height);
        drawX = (this.canvas.width - drawW) / 2;
        drawY = 0;
      } else {
        drawW = this.canvas.width;
        drawH = img.height * (this.canvas.width / img.width);
        drawX = 0;
        drawY = (this.canvas.height - drawH) / 2;
      }
      
      this.ctx.drawImage(img, drawX, drawY, drawW, drawH);
    } else {
      // Default dark
      this.ctx.fillStyle = '#0f0f16';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  drawLayer(layer) {
    this.ctx.save();
    
    // Apply blur filter if set
    if (layer.blur && layer.blur > 0) {
      this.ctx.filter = `blur(${layer.blur}px)`;
    }

    // Apply brightness, contrast, saturation if it is an image
    if (layer.type === 'image' && (layer.brightness !== 100 || layer.contrast !== 100 || layer.saturation !== 100)) {
      this.ctx.filter = `${layer.blur ? 'blur(' + layer.blur + 'px)' : ''} brightness(${layer.brightness}%) contrast(${layer.contrast}%) saturate(${layer.saturation}%)`;
    }
    
    this.ctx.translate(layer.x, layer.y);
    this.ctx.rotate((layer.rotation * Math.PI) / 180);
    
    switch (layer.type) {
      case 'text':
        this.drawTextLayer(layer);
        break;
      case 'image':
        this.drawImageLayer(layer);
        break;
      case 'sticker':
        this.drawStickerLayer(layer);
        break;
      case 'shape':
        this.drawShapeLayer(layer);
        break;
    }
    
    this.ctx.restore();
  }

  // Draw Text Layer
  drawTextLayer(layer) {
    const text = layer.text || 'Text Layer';
    const font = `${layer.fontWeight || 'normal'} ${layer.fontSize}px "${layer.fontFamily || 'Outfit'}"`;
    this.ctx.font = font;
    this.ctx.textBaseline = 'middle';
    
    // Alignment handling
    const align = layer.align || 'left';
    this.ctx.textAlign = align;
    
    // Measure text dimensions
    const metrics = this.ctx.measureText(text);
    const textWidth = metrics.width;
    const textHeight = layer.fontSize * 1.1; // approximate height
    
    // Update layer dimensions in the model for accurate selection box
    layer.width = textWidth;
    layer.height = textHeight;
    
    // Horizontal offset based on alignment
    let offsetX = 0;
    if (align === 'center') {
      offsetX = -textWidth / 2;
    } else if (align === 'right') {
      offsetX = -textWidth;
    }
    
    // Draw badge background highlight
    if (layer.badgeColor && layer.badgeColor !== 'transparent') {
      this.ctx.save();
      this.ctx.fillStyle = layer.badgeColor;
      
      const padding = layer.badgePadding !== undefined ? layer.badgePadding : 10;
      const skew = layer.badgeSkew !== undefined ? layer.badgeSkew : 0;
      
      const badgeX = offsetX - padding;
      const badgeY = -textHeight / 2 - padding / 2;
      const badgeW = textWidth + padding * 2;
      const badgeH = textHeight + padding;
      
      // Draw skewed rect
      this.ctx.beginPath();
      this.ctx.moveTo(badgeX + skew, badgeY);
      this.ctx.lineTo(badgeX + badgeW + skew, badgeY);
      this.ctx.lineTo(badgeX + badgeW - skew, badgeY + badgeH);
      this.ctx.lineTo(badgeX - skew, badgeY + badgeH);
      this.ctx.closePath();
      this.ctx.fill();
      
      this.ctx.restore();
    }
    
    // Apply Text Shadow
    if (layer.shadowColor && layer.shadowColor !== 'transparent') {
      this.ctx.shadowColor = layer.shadowColor;
      this.ctx.shadowBlur = layer.shadowBlur || 0;
      this.ctx.shadowOffsetX = layer.shadowOffsetX || 0;
      this.ctx.shadowOffsetY = layer.shadowOffsetY || 0;
    } else {
      this.ctx.shadowColor = 'transparent';
      this.ctx.shadowBlur = 0;
    }
    
    // Draw Outline / Stroke
    if (layer.strokeWidth && layer.strokeWidth > 0 && layer.strokeColor) {
      this.ctx.strokeStyle = layer.strokeColor;
      this.ctx.lineWidth = layer.strokeWidth;
      this.ctx.lineJoin = 'round';
      this.ctx.strokeText(text, 0, 0);
    }
    
    // Draw Fill Text
    this.ctx.fillStyle = layer.fillColor || '#ffffff';
    this.ctx.fillText(text, 0, 0);
  }

  // Draw Image Layer
  drawImageLayer(layer) {
    if (layer.imgElement) {
      this.ctx.drawImage(
        layer.imgElement,
        -layer.width / 2,
        -layer.height / 2,
        layer.width,
        layer.height
      );
    } else {
      // Fallback placeholder
      this.ctx.fillStyle = '#222';
      this.ctx.fillRect(-layer.width/2, -layer.height/2, layer.width, layer.height);
      this.ctx.fillStyle = '#8b5cf6';
      this.ctx.font = '14px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('Loading Image...', 0, 0);
    }
  }

  // Draw Sticker Layer
  drawStickerLayer(layer) {
    if (layer.stickerType === 'emoji') {
      const size = Math.min(layer.width, layer.height);
      this.ctx.font = `${size * 0.8}px Arial`;
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(layer.value, 0, 0);
    } else if (layer.stickerType === 'svg') {
      const color = layer.color || '#ff3366';
      const w = layer.width;
      const h = layer.height;
      
      this.ctx.strokeStyle = color;
      this.ctx.fillStyle = color;
      this.ctx.lineWidth = Math.max(4, Math.min(w, h) * 0.05);
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
      
      const val = layer.value;
      if (val === 'arrow-curved') {
        // Draw curved arrow vector
        this.ctx.beginPath();
        // Path starts at bottom-left (-w/2, h/2) and curves to top-right (w/3, -h/3)
        this.ctx.moveTo(-w/2, h/3);
        // Bezier curve
        this.ctx.bezierCurveTo(-w/4, -h/2, w/6, -h/2, w/3, -h/3);
        this.ctx.stroke();
        
        // Arrow head
        const arrowSize = Math.max(15, Math.min(w, h) * 0.2);
        this.ctx.save();
        this.ctx.translate(w/3, -h/3);
        this.ctx.rotate(Math.PI / 6); // rotate arrow head
        
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        this.ctx.lineTo(-arrowSize, -arrowSize * 0.3);
        this.ctx.lineTo(-arrowSize * 0.3, -arrowSize);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.restore();
      } else if (val === 'badge-new') {
        // Skewed ribbon badge that says "NEW"
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.moveTo(-w/2 + 15, -h/3);
        this.ctx.lineTo(w/2, -h/3);
        this.ctx.lineTo(w/2 - 15, h/3);
        this.ctx.lineTo(-w/2, h/3);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.fillStyle = '#000000';
        this.ctx.font = `900 ${h * 0.45}px Montserrat`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('NEW!', -2, 0);
        this.ctx.restore();
      } else if (val === 'play-btn') {
        // Triangle inside glowing red circle
        const radius = Math.min(w, h) / 2;
        
        // Shadow/glow
        this.ctx.save();
        this.ctx.shadowColor = '#ff0055';
        this.ctx.shadowBlur = 15;
        this.ctx.fillStyle = '#ff0055';
        this.ctx.beginPath();
        this.ctx.arc(0, 0, radius * 0.9, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
        
        // Outer ring
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = radius * 0.12;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, radius * 0.9, 0, Math.PI * 2);
        this.ctx.stroke();
        
        // Inner triangle
        this.ctx.fillStyle = '#ffffff';
        const triW = radius * 0.8;
        this.ctx.beginPath();
        this.ctx.moveTo(triW * 0.45, 0);
        this.ctx.lineTo(-triW * 0.25, -triW * 0.35);
        this.ctx.lineTo(-triW * 0.25, triW * 0.35);
        this.ctx.closePath();
        this.ctx.fill();
      } else if (val === 'speech-bubble') {
        // Draw speech bubble vector
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.fillStyle = color;
        this.ctx.lineWidth = 4;
        
        const r = Math.min(w, h) * 0.15; // rounded corner radius
        const bw = w * 0.8;
        const bh = h * 0.6;
        
        this.ctx.beginPath();
        // Top edge and rounded corners
        this.ctx.roundRect(-bw/2, -bh/2 - 10, bw, bh, r);
        this.ctx.fill();
        this.ctx.stroke();
        
        // Speaking tail
        this.ctx.beginPath();
        this.ctx.moveTo(-15, bh/2 - 10);
        this.ctx.lineTo(-30, bh/2 + 15);
        this.ctx.lineTo(5, bh/2 - 10);
        this.ctx.closePath();
        this.ctx.fill();
        
        // redraw outlines for overlay
        this.ctx.beginPath();
        this.ctx.moveTo(-15, bh/2 - 10);
        this.ctx.lineTo(-30, bh/2 + 15);
        this.ctx.lineTo(5, bh/2 - 10);
        this.ctx.stroke();
      }
    }
  }

  // Draw Shape Layer
  drawShapeLayer(layer) {
    const w = layer.width;
    const h = layer.height;
    
    this.ctx.fillStyle = layer.fillColor || 'rgba(139, 92, 246, 0.5)';
    this.ctx.strokeStyle = layer.strokeColor || 'transparent';
    this.ctx.lineWidth = layer.strokeWidth || 0;
    
    this.ctx.beginPath();
    
    if (layer.shapeType === 'rectangle') {
      this.ctx.rect(-w / 2, -h / 2, w, h);
    } else if (layer.shapeType === 'circle') {
      this.ctx.arc(0, 0, Math.min(w, h) / 2, 0, Math.PI * 2);
    } else if (layer.shapeType === 'triangle') {
      this.ctx.moveTo(0, -h / 2);
      this.ctx.lineTo(w / 2, h / 2);
      this.ctx.lineTo(-w / 2, h / 2);
      this.ctx.closePath();
    } else if (layer.shapeType === 'border') {
      // Border shape draws outline but transparent fill
      this.ctx.rect(-w / 2, -h / 2, w, h);
    } else if (layer.shapeType === 'grid') {
      // Draw grid pattern inside rectangle bounds
      this.ctx.save();
      this.ctx.strokeStyle = layer.fillColor;
      this.ctx.lineWidth = 1;
      const gridSize = 40;
      
      // vertical lines
      for (let x = -w/2; x <= w/2; x += gridSize) {
        this.ctx.beginPath();
        this.ctx.moveTo(x, -h/2);
        this.ctx.lineTo(x, h/2);
        this.ctx.stroke();
      }
      // horizontal lines
      for (let y = -h/2; y <= h/2; y += gridSize) {
        this.ctx.beginPath();
        this.ctx.moveTo(-w/2, y);
        this.ctx.lineTo(w/2, y);
        this.ctx.stroke();
      }
      this.ctx.restore();
      return; // return early, skip normal fill/stroke
    }
    
    if (layer.shapeType !== 'border') {
      this.ctx.fill();
    }
    
    if (layer.strokeWidth > 0 && layer.strokeColor !== 'transparent') {
      this.ctx.stroke();
    }
  }

  // Draw Transformer Bounding Box around layer
  drawBoundingBox(layer) {
    if (layer.locked) {
      // Simple red locked indicators
      this.ctx.save();
      this.ctx.translate(layer.x, layer.y);
      this.ctx.rotate((layer.rotation * Math.PI) / 180);
      
      this.ctx.strokeStyle = '#ef4444';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(-layer.width / 2, -layer.height / 2, layer.width, layer.height);
      
      // Draw padlocks or locked indicators
      this.ctx.fillStyle = '#ef4444';
      this.ctx.font = '10px Arial';
      this.ctx.fillText('🔒 LOCKED', -layer.width/2 + 5, -layer.height/2 - 5);
      
      this.ctx.restore();
      return;
    }

    this.ctx.save();
    this.ctx.translate(layer.x, layer.y);
    this.ctx.rotate((layer.rotation * Math.PI) / 180);
    
    // Draw bounding rectangle
    this.ctx.strokeStyle = '#06b6d4'; // Cyan
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([6, 4]);
    this.ctx.strokeRect(-layer.width / 2, -layer.height / 2, layer.width, layer.height);
    this.ctx.setLineDash([]); // Reset dash
    
    // Draw rotate handle connection line and handle
    const rotateLineLen = 30;
    this.ctx.beginPath();
    this.ctx.moveTo(0, -layer.height / 2);
    this.ctx.lineTo(0, -layer.height / 2 - rotateLineLen);
    this.ctx.strokeStyle = '#06b6d4';
    this.ctx.stroke();
    
    // Rotate Handle Circle
    this.ctx.fillStyle = '#8b5cf6'; // Purple
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(0, -layer.height / 2 - rotateLineLen, 8, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();
    
    // Corner Resize Handles (NW, NE, SE, SW)
    const handleSize = 8;
    this.ctx.fillStyle = '#ffffff';
    this.ctx.strokeStyle = '#06b6d4';
    this.ctx.lineWidth = 2;
    
    const corners = [
      { x: -layer.width / 2, y: -layer.height / 2 }, // NW
      { x: layer.width / 2, y: -layer.height / 2 },  // NE
      { x: layer.width / 2, y: layer.height / 2 },   // SE
      { x: -layer.width / 2, y: layer.height / 2 }    // SW
    ];
    
    corners.forEach(corner => {
      this.ctx.beginPath();
      this.ctx.rect(corner.x - handleSize/2, corner.y - handleSize/2, handleSize, handleSize);
      this.ctx.fill();
      this.ctx.stroke();
    });
    
    this.ctx.restore();
  }

  // Hit testing: Find which layer is at coordinates (x, y)
  getLayerAt(canvasX, canvasY) {
    // Traverse layers backwards (top to bottom) to select the topmost layer clicked
    for (let i = this.layers.length - 1; i >= 0; i--) {
      const layer = this.layers[i];
      if (layer.hidden) continue;
      
      const hit = this.hitTestLayer(layer, canvasX, canvasY);
      if (hit.isHit) {
        return { layer, handle: hit.handle };
      }
    }
    return null;
  }

  hitTestLayer(layer, mx, my) {
    // 1. Translate mouse coords relative to layer center
    const dx = mx - layer.x;
    const dy = my - layer.y;
    
    // 2. Rotate mouse coords back to standard coordinate space
    const rad = (-layer.rotation * Math.PI) / 180;
    const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
    const ry = dx * Math.sin(rad) + dy * Math.cos(rad);
    
    const hw = layer.width / 2;
    const hh = layer.height / 2;
    
    // Check handles first if this is the selected layer (only if not locked)
    if (this.selectedLayerId === layer.id && !layer.locked) {
      const handleSize = 10;
      const rotateLineLen = 30;
      
      // Rotate handle check
      const rotDist = Math.hypot(rx, ry - (-hh - rotateLineLen));
      if (rotDist <= 10) return { isHit: true, handle: 'rotate' };
      
      // Corner handles check
      if (Math.hypot(rx - (-hw), ry - (-hh)) <= handleSize) return { isHit: true, handle: 'nw' };
      if (Math.hypot(rx - hw, ry - (-hh)) <= handleSize) return { isHit: true, handle: 'ne' };
      if (Math.hypot(rx - hw, ry - hh) <= handleSize) return { isHit: true, handle: 'se' };
      if (Math.hypot(rx - (-hw), ry - hh) <= handleSize) return { isHit: true, handle: 'sw' };
    }
    
    // Check inside layer boundary box
    if (rx >= -hw && rx <= hw && ry >= -hh && ry <= hh) {
      return { isHit: true, handle: 'move' };
    }
    
    return { isHit: false, handle: null };
  }

  // Interactive Drag, Resize, and Rotate Logic
  initEvents() {
    this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
    window.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    window.addEventListener('mouseup', (e) => this.handleMouseUp(e));
    
    // Touch event compatibility
    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousedown', {
          clientX: touch.clientX,
          clientY: touch.clientY
        });
        this.canvas.dispatchEvent(mouseEvent);
      }
    });
    
    window.addEventListener('touchmove', (e) => {
      if (this.dragMode && e.touches.length === 1) {
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent('mousemove', {
          clientX: touch.clientX,
          clientY: touch.clientY
        });
        window.dispatchEvent(mouseEvent);
        e.preventDefault(); // prevent scrolling
      }
    }, { passive: false });
    
    window.addEventListener('touchend', () => {
      if (this.dragMode) {
        const mouseEvent = new MouseEvent('mouseup', {});
        window.dispatchEvent(mouseEvent);
      }
    });

    // Keyboard controls for layer micro-movement and deletion
    window.addEventListener('keydown', (e) => {
      const selected = this.getSelectedLayer();
      if (!selected || selected.locked) return;

      // Ignore keyboard commands if user is typing in a text field
      if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') {
        return;
      }

      const moveStep = e.shiftKey ? 10 : 1;
      
      switch (e.key) {
        case 'ArrowUp':
          this.startDiscreteChange();
          selected.y -= moveStep;
          this.draw();
          e.preventDefault();
          break;
        case 'ArrowDown':
          this.startDiscreteChange();
          selected.y += moveStep;
          this.draw();
          e.preventDefault();
          break;
        case 'ArrowLeft':
          this.startDiscreteChange();
          selected.x -= moveStep;
          this.draw();
          e.preventDefault();
          break;
        case 'ArrowRight':
          this.startDiscreteChange();
          selected.x += moveStep;
          this.draw();
          e.preventDefault();
          break;
        case 'Delete':
        case 'Backspace':
          this.deleteLayer(selected.id);
          e.preventDefault();
          break;
        case 'd':
          if (e.ctrlKey) {
            this.duplicateLayer(selected.id);
            e.preventDefault();
          }
          break;
      }
    });
  }

  getMousePos(e) {
    const rect = this.canvas.getBoundingClientRect();
    
    // Scale factor between internal canvas coordinates (1280x720) and displayed CSS bounds
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  handleMouseDown(e) {
    const pos = this.getMousePos(e);
    const hit = this.getLayerAt(pos.x, pos.y);
    
    if (hit) {
      const layer = hit.layer;
      
      if (hit.handle === 'move') {
        this.selectLayer(layer.id);
        if (!layer.locked) {
          this.dragMode = 'move';
          this.dragStartPos = pos;
          this.dragStartLayerState = { x: layer.x, y: layer.y };
        }
      } else if (hit.handle === 'rotate') {
        this.dragMode = 'rotate';
        this.dragStartPos = pos;
        this.dragStartLayerState = { rotation: layer.rotation };
      } else {
        // resize handle (nw, ne, se, sw)
        this.dragMode = 'resize';
        this.draggedHandle = hit.handle;
        this.dragStartPos = pos;
        this.dragStartLayerState = {
          x: layer.x,
          y: layer.y,
          width: layer.width,
          height: layer.height,
          rotation: layer.rotation
        };
      }
    } else {
      // Clicked empty background
      this.selectLayer(null);
    }
  }

  handleMouseMove(e) {
    if (!this.dragMode) {
      // Cursor feedback styling
      const pos = this.getMousePos(e);
      const hit = this.getLayerAt(pos.x, pos.y);
      if (hit) {
        if (hit.layer.locked) {
          this.canvas.style.cursor = 'not-allowed';
        } else if (hit.handle === 'move') {
          this.canvas.style.cursor = 'move';
        } else if (hit.handle === 'rotate') {
          this.canvas.style.cursor = 'grab';
        } else {
          // resize handles
          this.canvas.style.cursor = 'nwse-resize';
        }
      } else {
        this.canvas.style.cursor = 'default';
      }
      return;
    }
    
    const currentPos = this.getMousePos(e);
    const layer = this.getSelectedLayer();
    if (!layer || layer.locked) return;
    
    const dx = currentPos.x - this.dragStartPos.x;
    const dy = currentPos.y - this.dragStartPos.y;
    
    if (this.dragMode === 'move') {
      layer.x = this.dragStartLayerState.x + dx;
      layer.y = this.dragStartLayerState.y + dy;
      this.draw();
      this.onSelectionChange(layer); // update coordinate fields in sidebar panel
    } else if (this.dragMode === 'rotate') {
      // Calculate angle from center of layer to mouse position
      const rad = Math.atan2(currentPos.y - layer.y, currentPos.x - layer.x);
      let angle = (rad * 180) / Math.PI;
      
      // Adjust offset because rotate handle line points straight up (-90 degrees)
      angle += 90;
      
      // Snap to increments of 15 degrees if shift is held down
      if (e.shiftKey) {
        angle = Math.round(angle / 15) * 15;
      }
      
      layer.rotation = angle;
      this.draw();
      this.onSelectionChange(layer);
    } else if (this.dragMode === 'resize') {
      const state = this.dragStartLayerState;
      
      // Calculate mouse displacement in layer coordinate space
      const layerRad = (-state.rotation * Math.PI) / 180;
      const ldx = dx * Math.cos(layerRad) - dy * Math.sin(layerRad);
      const ldy = dx * Math.sin(layerRad) + dy * Math.cos(layerRad);
      
      let newW = state.width;
      let newH = state.height;
      
      // Perform resize depending on dragged corner handle
      const h = this.draggedHandle;
      const aspect = state.width / state.height;
      
      if (h === 'se') {
        newW = state.width + ldx * 2;
        newH = state.height + ldy * 2;
      } else if (h === 'sw') {
        newW = state.width - ldx * 2;
        newH = state.height + ldy * 2;
      } else if (h === 'ne') {
        newW = state.width + ldx * 2;
        newH = state.height - ldy * 2;
      } else if (h === 'nw') {
        newW = state.width - ldx * 2;
        newH = state.height - ldy * 2;
      }
      
      // Maintain aspect ratio if it is an image or sticker, or if Shift key is pressed
      if (layer.type === 'image' || layer.type === 'sticker' || e.shiftKey) {
        const scale = Math.max(newW / state.width, newH / state.height);
        newW = state.width * scale;
        newH = state.height * scale;
      }
      
      // Set bounds constraints
      layer.width = Math.max(20, newW);
      layer.height = Math.max(20, newH);
      
      this.draw();
      this.onSelectionChange(layer);
    }
  }

  handleMouseUp() {
    if (this.dragMode) {
      this.saveHistory(); // Save action snapshot to undo history stack
      this.dragMode = null;
      this.draggedHandle = null;
    }
  }

  // Export Canvas Content
  exportImage(format = 'image/png', quality = 0.95) {
    this.exporting = true;
    this.draw(); // Draw canvas without transformer bounds
    
    const dataURL = this.canvas.toDataURL(format, quality);
    
    this.exporting = false;
    this.draw(); // Restore transformer outline bounds in workspace view
    
    return dataURL;
  }
}
