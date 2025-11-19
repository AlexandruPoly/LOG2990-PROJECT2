import { Injectable } from '@angular/core';
import { MapsSocketService } from '@app/services/websocket/maps-socket.service';
import { RobotsPoseSocketService } from '@app/services/websocket/robots-pose-socket.service';
import { WsMapUpdate, WsRobotPose } from 'types/websocket';
import { Subscription } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MapManagerService {
  private sub = new Subscription();
  private canvas: HTMLCanvasElement | null = null;

  map: WsMapUpdate | null = null;
  poses: Record<string, WsRobotPose | null> = {
    limo1: null,
    limo2: null,
  };

  // --- VISUALIZATION STATE ---
  private transform = { scale: 1, offsetX: 0, offsetY: 0 };

  // 1. On stocke le but actuel pour l'afficher
  targetGoal: { x: number; y: number; theta: number } | null = null; 

  private robotColors: Record<string, string> = {
    limo1: "#3498db",
    limo2: "#e67e22",
  };
  private goalColor = "#2ecc71"; // Vert pour le goal
  private highlightColor = "#f1c40f";
  private geofenceColor = "#ff0000";

  private selectedRobot: string | null = null;
  geofence: { x1: number; y1: number; x2: number; y2: number } | null = null;
  private fenceDraftStart: { x: number; y: number } | null = null;

  public clickMode: 'select' | 'geofence' | 'trajectory' = 'select';

  constructor(
    private mapsSocket: MapsSocketService,
    private posesSocket: RobotsPoseSocketService
  ) {
    this.initializeWebsocketSubscriptions();
  }

  registerCanvas(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
  }

  private initializeWebsocketSubscriptions() {
    this.sub.add(this.mapsSocket.connect().subscribe(map => {
      this.updateMap(map);
      this.draw();
    }));
    this.sub.add(this.posesSocket.connect().subscribe(pose => {
      this.updatePose(pose);
      this.draw();
    }));
  }

  changeClickMode(mode: 'select' | 'geofence' | 'trajectory') {
    if (this.clickMode === mode) return;
    if (this.clickMode === 'geofence') this.fenceDraftStart = null;
    this.clickMode = mode;
  }

  // --- API & LOGIC ---

  // 2. Envoi de la commande (réintégration du code de ton ami)
  private sendGoalPose(x: number, y: number, theta: number = 0.0) {
    const robotId = this.selectedRobot || 'limo1'; // Par défaut limo1 ou celui sélectionné
    const apiUrl = this.getApiBaseUrl();

    console.log(`Sending goal to ${robotId}: X=${x.toFixed(2)}, Y=${y.toFixed(2)}`);

    fetch(`${apiUrl}/robots/goal_pose`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        robot_id: robotId,
        x: x,
        y: y,
        theta: theta
      })
    })
    .then(response => response.json())
    .then(data => console.log('Goal pose sent successfully:', data))
    .catch(error => console.error('Error sending goal pose:', error));
  }

  private getApiBaseUrl(): string {
    const isHttps = window.location.protocol === 'https:';
    const proto = isHttps ? 'https' : 'http';
    const host = window.location.hostname || 'localhost';
    const port = '8000'; 
    return `${proto}://${host}:${port}`;
  }

  // --- RENDERING ---

  renderMap(map: WsMapUpdate): CanvasRenderingContext2D | null {
    if (!this.canvas) return null;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return null;

    const { width: mapW, height: mapH, data } = map;
    const canvasW = this.canvas.width;
    const canvasH = this.canvas.height;

    // Texture generation (simplified for brevity, keep your optimization)
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = mapW;
    tempCanvas.height = mapH;
    const tempCtx = tempCanvas.getContext('2d')!;
    const imgData = tempCtx.createImageData(mapW, mapH);
    let idx = 0;
    for (let y = 0; y < mapH; y++) {
      for (let x = 0; x < mapW; x++) {
        const v = data[y][x];
        imgData.data[idx++] = v; imgData.data[idx++] = v; imgData.data[idx++] = v; imgData.data[idx++] = 255;
      }
    }
    tempCtx.putImageData(imgData, 0, 0);
    ctx.clearRect(0, 0, canvasW, canvasH);

    // Scaling logic
    const scaleX = canvasW / mapW;
    const scaleY = canvasH / mapH;
    const scale = Math.min(scaleX, scaleY);
    const scaledWidth = mapW * scale;
    const scaledHeight = mapH * scale;
    const offsetX = (canvasW - scaledWidth) / 2;
    const offsetY = (canvasH - scaledHeight) / 2;

    this.transform = { scale, offsetX, offsetY };

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tempCanvas, offsetX, offsetY, scaledWidth, scaledHeight);
    return ctx;
  }

  renderRobot(ctx: CanvasRenderingContext2D, map: WsMapUpdate, pose: WsRobotPose) {
    const { x, y, yaw } = pose;
    const { origin_x, origin_y, resolution, height } = map;
    const { scale, offsetX, offsetY } = this.transform;

    const mapPx = (x - origin_x) / resolution;
    const mapPy = height - (y - origin_y) / resolution;
    const canvasX = offsetX + mapPx * scale;
    const canvasY = offsetY + mapPy * scale;

    ctx.save();
    ctx.translate(canvasX, canvasY);
    ctx.rotate(-yaw);

    const baseColor = this.robotColors[pose.robot] || "#aaaaaa";
    const isSelected = this.selectedRobot === pose.robot;

    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-10, 6);
    ctx.lineTo(-10, -6);
    ctx.closePath();
    ctx.fill();

    if (isSelected) {
      ctx.lineWidth = 3;
      ctx.strokeStyle = this.highlightColor;
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Nouvelle méthode pour dessiner la cible (Goal)
  renderGoal(ctx: CanvasRenderingContext2D, map: WsMapUpdate, goal: {x: number, y: number}) {
    const { origin_x, origin_y, resolution, height } = map;
    const { scale, offsetX, offsetY } = this.transform;

    // Conversion Monde -> Canvas (exactement comme le robot)
    const mapPx = (goal.x - origin_x) / resolution;
    const mapPy = height - (goal.y - origin_y) / resolution;
    const canvasX = offsetX + mapPx * scale;
    const canvasY = offsetY + mapPy * scale;

    ctx.save();
    ctx.translate(canvasX, canvasY);

    // Dessin d'une cible (Cercle + Croix)
    ctx.strokeStyle = this.goalColor;
    ctx.lineWidth = 2;
    
    // Cercle
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, 2 * Math.PI);
    ctx.stroke();

    // Croix intérieure
    ctx.beginPath();
    ctx.moveTo(-4, 0); ctx.lineTo(4, 0);
    ctx.moveTo(0, -4); ctx.lineTo(0, 4);
    ctx.stroke();

    // Petit point central
    ctx.fillStyle = this.goalColor;
    ctx.beginPath();
    ctx.arc(0, 0, 2, 0, 2 * Math.PI);
    ctx.fill();

    ctx.restore();
  }

  renderGeofence(ctx: CanvasRenderingContext2D, fence: any) {
     // (Même code que précédemment pour le geofence...)
     const p1 = { x: fence.x1, y: fence.y1 };
     const p2 = { x: fence.x2, y: fence.y2 };
     const x = Math.min(p1.x, p2.x);
     const y = Math.min(p1.y, p2.y);
     const w = Math.abs(p2.x - p1.x);
     const h = Math.abs(p2.y - p1.y);
     ctx.save();
     ctx.strokeStyle = this.geofenceColor;
     ctx.lineWidth = 2;
     ctx.setLineDash([6, 4]);
     ctx.strokeRect(x, y, w, h);
     ctx.restore();
  }

  draw() {
    if (!this.map) return;
    const ctx = this.renderMap(this.map);
    if (!ctx) return;

    const poseLimo1 = this.poses["limo1"];
    const poseLimo2 = this.poses["limo2"];
    if (poseLimo1) this.renderRobot(ctx, this.map, poseLimo1);
    if (poseLimo2) this.renderRobot(ctx, this.map, poseLimo2);

    // Affichage du Goal s'il existe
    if (this.targetGoal) {
      this.renderGoal(ctx, this.map, this.targetGoal);
    }

    if (this.geofence) {
      this.renderGeofence(ctx, this.geofence);
    }
  }

  // --- INTERACTIONS ---

  canvasClickToWorld(px: number, py: number): { x: number, y: number } | null {
    if (!this.map || !this.canvas) return null;
    const { scale, offsetX, offsetY } = this.transform;
    const map = this.map;

    if (px < offsetX || px > offsetX + map.width * scale ||
        py < offsetY || py > offsetY + map.height * scale) {
      return null;
    }

    const mapPx = (px - offsetX) / scale;
    const mapPy = (py - offsetY) / scale;

    const worldX = map.origin_x + mapPx * map.resolution;
    const worldY = map.origin_y + (map.height - mapPy) * map.resolution;

    return { x: worldX, y: worldY };
  }

  getRobotAtPixel(px: number, py: number): string | null {
     // (Même code que précédemment...)
     if (!this.map) return null;
     const { origin_x, origin_y, resolution, height } = this.map;
     const { scale, offsetX, offsetY } = this.transform;
     const hitRadius = 20;
     for (const robotName in this.poses) {
       const pose = this.poses[robotName];
       if (!pose) continue;
       const rx = offsetX + ((pose.x - origin_x) / resolution) * scale;
       const ry = offsetY + ((height - (pose.y - origin_y) / resolution) * scale);
       const dx = px - rx;
       const dy = py - ry;
       if (dx * dx + dy * dy <= hitRadius * hitRadius) return robotName;
     }
     return null;
  }

  handleCanvasClick(event: MouseEvent) {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;

    // 1. Sélection Robot
    const robot = this.getRobotAtPixel(px, py);
    if (robot) {
      this.selectRobot(robot);
      return;
    }
    
    // 2. Gestion Geofence
    if (this.clickMode === 'geofence') {
      this.handleGeofencePoint(px, py);
    } 
    // 3. Gestion Trajectory (Goal)
    else if (this.clickMode === 'trajectory') {
      const worldPos = this.canvasClickToWorld(px, py);
      
      if (worldPos) {
        // A. Stocker la position pour le dessin
        this.targetGoal = { x: worldPos.x, y: worldPos.y, theta: 0.0 };
        
        // B. Envoyer la commande API
        this.sendGoalPose(worldPos.x, worldPos.y, 0.0);
        
        // C. Redessiner tout de suite pour voir le marker
        this.draw();
      }
    }
  }
    
  // Autres méthodes (updateMap, updatePose...) restent identiques
  updateMap(map: WsMapUpdate) {
    if (map.robot === "limo2") return;
    this.map = map;
  }
  updatePose(pose: WsRobotPose) {
    this.poses[pose.robot] = pose;
  }
  selectRobot(robot: string | null) {
    this.selectedRobot = (this.selectedRobot === robot) ? null : robot;
    this.draw();
  }
  handleGeofencePoint(x: number, y: number) {
    if (this.clickMode !== 'geofence') return;
    if (!this.fenceDraftStart) {
      this.fenceDraftStart = { x: x, y: y };
      return;
    }
    this.geofence = { x1: this.fenceDraftStart.x, y1: this.fenceDraftStart.y, x2: x, y2: y };
    this.fenceDraftStart = null;
    this.draw();
  }
}