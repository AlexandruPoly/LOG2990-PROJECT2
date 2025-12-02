import { Injectable } from '@angular/core';
import { MapsSocketService } from '@app/services/websocket/maps-socket.service';
import { RobotsService } from '@app/services/robots/robots';
import { TrajectoryService } from '@app/services/state/trajectory.service';
import { Waypoint } from '@app/models/api-types';
import { WsMapUpdate, WsRobot } from 'types/websocket';
import { Subscription, BehaviorSubject } from 'rxjs';

// Interfaces claires pour le typage
interface Point {
  x: number;
  y: number;
}
interface Geofence {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

@Injectable({ providedIn: 'root' })
export class MapManagerService {
  private sub = new Subscription();
  private canvas: HTMLCanvasElement | null = null;

  public debugMode: boolean = false; // Active les logs de debug au clic

  // --- OPTIMIZATION: Offscreen Canvas ---
  // On stocke l'image de la map ici pour ne pas la recalculer à chaque frame
  private offscreenCanvas: HTMLCanvasElement | null = null;

  map: WsMapUpdate | null = null;
  poses: Record<string, WsRobot | null> = { limo1: null, limo2: null };

  // Store start positions (World Coordinates)
  startPoses: Record<string, { x: number; y: number } | null> = {
    limo1: null,
    limo2: null,
  };

  // Transformation state
  private transform = { scale: 1, offsetX: 0, offsetY: 0 };

  // Interactive States
  targetGoal: (Point & { theta: number }) | null = null;

  // IMPORTANT: On stocke le Geofence en COORDONNÉES MONDE (mètres) pour qu'il reste collé à la carte si on zoom/resize
  geofenceWorld: Geofence | null = null;
  private fenceDraftStartPixels: Point | null = null; // Temporaire pendant le clic
  private fenceDraftCurrentPixels: Point | null = null; // Position actuelle pendant le drag
  private isDrawingGeofence: boolean = false; // Flag pour savoir si on est en train de dessiner

  public clickMode: 'select' | 'geofence' | 'trajectory' = 'select';

  trajectoryWaypoints: Waypoint[] = [];
  private selectedRobot: string | null = null;

  private _selectedRobot$ = new BehaviorSubject<string | null>(null);
  public readonly selectedRobot$ = this._selectedRobot$.asObservable();

  public get currentSelectedRobot(): string | null {
    return this.selectedRobot;
  }

  // Config
  private readonly COLORS = {
    limo1: '#3498db',
    limo2: '#e67e22',
    goal: '#2ecc71',
    highlight: '#f1c40f',
    geofence: '#2ecc71',        // Vert si tous les robots sont dedans
    geofenceViolation: '#ff0000', // Rouge si un robot est dehors
  };
  private readonly HIT_RADIUS_PX = 20;

  constructor(
    private mapsSocket: MapsSocketService,
    private robotsService: RobotsService,
    private trajectoryService: TrajectoryService,
  ) {
    this.initializeWebsocketSubscriptions();

    this.sub.add(
      this.trajectoryService.waypoints$.subscribe((waypoints) => {
        this.trajectoryWaypoints = waypoints;
        this.draw();
      }),
    );
  }

  registerCanvas(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
  }

  private initializeWebsocketSubscriptions() {
    this.sub.add(
      this.mapsSocket.connect().subscribe((map) => {
        this.updateMap(map); // Met à jour les données ET l'offscreen canvas
        this.draw();
      }),
    );

    this.sub.add(
      this.robotsService.connect().subscribe((robot) => {
        this.updatePose(robot);
        this.draw(); // On redessine juste, sans recalculer les pixels de la map
      }),
    );
  }

  // --- CORE: COORDINATE TRANSFORMS ---
  // Ces deux fonctions remplacent tous les calculs dispersés

  /** Convertit Monde (mètres, ROS) -> Canvas (pixels écran) */
  private worldToCanvas(wx: number, wy: number): Point | null {
    if (!this.map) return null;
    const { origin_x, origin_y, resolution, height } = this.map;
    const { scale, offsetX, offsetY } = this.transform;

    // 1. World -> Map Grid
    const mapPx = (wx - origin_x) / resolution;
    const mapPy = height - (wy - origin_y) / resolution; // Flip Y

    // 2. Map Grid -> Canvas Screen
    return {
      x: offsetX + mapPx * scale,
      y: offsetY + mapPy * scale,
    };
  }

  /** Convertit Canvas (pixels écran) -> Monde (mètres, ROS) */
  canvasClickToWorld(px: number, py: number): Point | null {
    if (!this.map || !this.canvas) return null;
    const { scale, offsetX, offsetY } = this.transform;
    const map = this.map;

    // Check bounds
    if (
      px < offsetX ||
      px > offsetX + map.width * scale ||
      py < offsetY ||
      py > offsetY + map.height * scale
    ) {
      return null;
    }

    // 1. Canvas -> Map Pixel
    const mapPx = (px - offsetX) / scale;
    const mapPy = (py - offsetY) / scale;

    // 2. Map Pixel -> World
    const worldX = map.origin_x + mapPx * map.resolution;
    const worldY = map.origin_y + (map.height - mapPy) * map.resolution;

    return { x: worldX, y: worldY };
  }

  // --- LOGIC: UPDATES ---

  updateMap(map: WsMapUpdate) {
    // Only accept the merged map on the client; ignore per-robot maps
    if (map.robot !== 'merged') return;

    // Store as current map, generate offscreen image and redraw
    this.map = map;
    this.generateOffscreenMap(map);
    this.draw();
  }

  updatePose(robot: WsRobot) {
    this.poses[robot.robot_id] = robot;

    // NEW: Capture the very first pose as the "Start" point
    if (!this.startPoses[robot.robot_id]) {
      this.startPoses[robot.robot_id] = { x: robot.pose.x, y: robot.pose.y };
      console.log(
        `Start position captured for ${robot.robot_id}:`,
        this.startPoses[robot.robot_id],
      );
    }

    // Optimization: Only draw if we are not dragging/calculating something heavy
    this.draw();
  }

  private generateOffscreenMap(map: WsMapUpdate) {
    // Création ou réutilisation du canvas hors écran
    if (!this.offscreenCanvas) {
      this.offscreenCanvas = document.createElement('canvas');
    }
    this.offscreenCanvas.width = map.width;
    this.offscreenCanvas.height = map.height;

    const ctx = this.offscreenCanvas.getContext('2d')!;
    const imgData = ctx.createImageData(map.width, map.height);

    // Remplissage des pixels (Lourd en CPU, fait seulement ici)
    let idx = 0;
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        const v = map.data[map.height - 1 - y][x];
        imgData.data[idx++] = v; // R
        imgData.data[idx++] = v; // G
        imgData.data[idx++] = v; // B
        imgData.data[idx++] = 255; // Alpha
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  renderMap(): CanvasRenderingContext2D | null {
    if (!this.canvas || !this.map || !this.offscreenCanvas) return null;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return null;

    const canvasW = this.canvas.width;
    const canvasH = this.canvas.height;

    // Clear screen
    ctx.clearRect(0, 0, canvasW, canvasH);

    // Recalcul du scaling (au cas où la fenêtre a changé de taille)
    const mapW = this.map.width;
    const mapH = this.map.height;
    const scale = Math.min(canvasW / mapW, canvasH / mapH);
    const scaledW = mapW * scale;
    const scaledH = mapH * scale;

    this.transform = {
      scale,
      offsetX: (canvasW - scaledW) / 2,
      offsetY: (canvasH - scaledH) / 2,
    };

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      this.offscreenCanvas,
      this.transform.offsetX,
      this.transform.offsetY,
      scaledW,
      scaledH,
    );

  // Draw map label in top-left of map area
  const singleLabel = this.map?.robot || 'map';
  this.drawMapLabel(ctx, singleLabel, this.transform.offsetX + 8, this.transform.offsetY + 18);

    return ctx;
  }

  renderStartPoses(ctx: CanvasRenderingContext2D) {
    Object.entries(this.startPoses).forEach(([robot, pos]) => {
      if (!pos) return;

      // Use our helper to get screen coordinates
      const screen = this.worldToCanvas(pos.x, pos.y);
      if (!screen) return;

      const color = this.COLORS[robot as keyof typeof this.COLORS] || '#aaaaaa';

      ctx.save();
      ctx.translate(screen.x, screen.y);

      // visual style: Dashed circle with "S" inside
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]); // Dashed line to indicate "ghost/past" state

      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, 2 * Math.PI); // 6px radius
      ctx.stroke();

      // Optional: Add a small text letter "S"
      ctx.fillStyle = color;
      ctx.font = '8px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('S', 0, 0);

      ctx.restore();
    });
  }

  renderRobot(ctx: CanvasRenderingContext2D, robot: WsRobot) {
    const screenPos = this.worldToCanvas(robot.pose.x, robot.pose.y);
    if (!screenPos) return;

    ctx.save();
    ctx.translate(screenPos.x, screenPos.y);
    ctx.rotate(-robot.pose.yaw);

    const color = this.COLORS[robot.robot_id as keyof typeof this.COLORS] || '#aaaaaa';

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-10, 6);
    ctx.lineTo(-10, -6);
    ctx.fill();

    if (this.selectedRobot === robot.robot_id) {
      ctx.lineWidth = 3;
      ctx.strokeStyle = this.COLORS.highlight;
      ctx.stroke();
    }
    ctx.restore();
  }

  renderGoal(ctx: CanvasRenderingContext2D, goal: Point) {
    const screenPos = this.worldToCanvas(goal.x, goal.y);
    if (!screenPos) return;

    ctx.save();
    ctx.translate(screenPos.x, screenPos.y);
    ctx.strokeStyle = this.COLORS.goal;
    ctx.fillStyle = this.COLORS.goal;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, 2 * Math.PI);
    ctx.stroke(); // Cercle
    ctx.beginPath();
    ctx.arc(0, 0, 2, 0, 2 * Math.PI);
    ctx.fill(); // Point
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(4, 0);
    ctx.stroke(); // Croix H
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(0, 4);
    ctx.stroke(); // Croix V

    ctx.restore();
  }

  renderGeofence(ctx: CanvasRenderingContext2D) {
    // Dessiner le geofence temporaire pendant le drag
    if (this.isDrawingGeofence && this.fenceDraftStartPixels && this.fenceDraftCurrentPixels) {
      const x = Math.min(this.fenceDraftStartPixels.x, this.fenceDraftCurrentPixels.x);
      const y = Math.min(this.fenceDraftStartPixels.y, this.fenceDraftCurrentPixels.y);
      const w = Math.abs(this.fenceDraftCurrentPixels.x - this.fenceDraftStartPixels.x);
      const h = Math.abs(this.fenceDraftCurrentPixels.y - this.fenceDraftStartPixels.y);

      // Calculer l'aire en temps réel (conversion en coordonnées monde)
      const startWorld = this.canvasClickToWorld(this.fenceDraftStartPixels.x, this.fenceDraftStartPixels.y);
      const endWorld = this.canvasClickToWorld(this.fenceDraftCurrentPixels.x, this.fenceDraftCurrentPixels.y);
      
      ctx.save();
      
      if (startWorld && endWorld) {
        const width = Math.abs(endWorld.x - startWorld.x);
        const height = Math.abs(endWorld.y - startWorld.y);
        const area = width * height;
        
        // Couleur: rouge si trop petit, bleu pendant le dessin
        const isTooSmall = area < 4.0;
        ctx.strokeStyle = isTooSmall ? '#ff0000' : '#3498db';
        ctx.fillStyle = isTooSmall ? 'rgba(255, 0, 0, 0.1)' : 'rgba(52, 152, 219, 0.1)';
        
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(x, y, w, h);
        ctx.fillRect(x, y, w, h);
        
        // Afficher les dimensions en temps réel
        ctx.font = '14px Arial';
        ctx.fillStyle = isTooSmall ? '#ff0000' : '#3498db';
        ctx.textAlign = 'center';
        
        const centerX = x + w / 2;
        const centerY = y + h / 2;
        
        ctx.fillText(`${width.toFixed(1)} m × ${height.toFixed(1)} m`, centerX, centerY - 10);
        ctx.fillText(`Aire: ${area.toFixed(2)} m²`, centerX, centerY + 10);
        
        if (isTooSmall) {
          ctx.fillText('Trop petit (min: 4.00 m²)', centerX, centerY + 30);
        }
      }
      
      ctx.restore();
      return; // Ne pas dessiner le geofence permanent si on est en train de dessiner
    }

    // Dessiner le geofence permanent
    if (!this.geofenceWorld) return;

    // Convertir les coins Monde -> Écran pour le dessin
    const p1 = this.worldToCanvas(this.geofenceWorld.x1, this.geofenceWorld.y1);
    const p2 = this.worldToCanvas(this.geofenceWorld.x2, this.geofenceWorld.y2);

    if (!p1 || !p2) return;

    const x = Math.min(p1.x, p2.x);
    const y = Math.min(p1.y, p2.y);
    const w = Math.abs(p2.x - p1.x);
    const h = Math.abs(p2.y - p1.y);

    // Vérifier robot en dehors
    const anyRobotOutside = ['limo1', 'limo2'].some(robotId => 
      this.isRobotOutsideGeofence(robotId)
    );

    ctx.save();
    
    // Couleur: rouge si violation, vert si tous dedans
    ctx.strokeStyle = anyRobotOutside ? this.COLORS.geofenceViolation : this.COLORS.geofence;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 4]);
    ctx.strokeRect(x, y, w, h);

    // Remplissage semi-transparent
    ctx.fillStyle = anyRobotOutside 
      ? 'rgba(255, 0, 0, 0.05)' 
      : 'rgba(46, 204, 113, 0.05)';
    ctx.fillRect(x, y, w, h);

    // Afficher les dimensions et l'aire
    const width = Math.abs(this.geofenceWorld.x2 - this.geofenceWorld.x1);
    const height = Math.abs(this.geofenceWorld.y2 - this.geofenceWorld.y1);
    const area = width * height;

    ctx.font = '14px Arial';
    ctx.fillStyle = anyRobotOutside ? '#ff0000' : '#2ecc71';
    ctx.textAlign = 'center';
    
    // Texte au centre du geofence
    const centerX = x + w / 2;
    const centerY = y + h / 2;
    
    ctx.fillText(`${width.toFixed(1)} m × ${height.toFixed(1)} m`, centerX, centerY - 10);
    ctx.fillText(`Aire: ${area.toFixed(2)} m²`, centerX, centerY + 10);

    ctx.restore();
  }

  renderTrajectory(ctx: CanvasRenderingContext2D) {
    if (this.trajectoryWaypoints.length === 0) return;

    ctx.save();

    // Get selected robot position (or default to limo1)
    const robotId = this.selectedRobot || 'limo1';
    const robot = this.poses[robotId];

    // Draw line from robot to first waypoint and between waypoints
    ctx.strokeStyle = '#9b59b6'; // Purple
    ctx.lineWidth = 3;
    ctx.setLineDash([]);
    ctx.beginPath();

    // Start from robot position if available
    if (robot) {
      const robotScreen = this.worldToCanvas(robot.pose.x, robot.pose.y);
      if (robotScreen) {
        ctx.moveTo(robotScreen.x, robotScreen.y);        
      }
    }

    // Draw solid lines between waypoints
    ctx.setLineDash([]);
    ctx.beginPath();
    for (let i = 0; i < this.trajectoryWaypoints.length; i++) {
      const wp = this.trajectoryWaypoints[i];
      const screenPos = this.worldToCanvas(wp.x, wp.y);
      if (!screenPos) continue;

      if (i === 0) {
        ctx.moveTo(screenPos.x, screenPos.y);
      } else {
        ctx.lineTo(screenPos.x, screenPos.y);
      }
    }
    ctx.stroke();

    // Draw waypoint markers
    this.trajectoryWaypoints.forEach((wp, index) => {
      const screenPos = this.worldToCanvas(wp.x, wp.y);
      if (!screenPos) return;

      // Waypoint circle
      ctx.fillStyle = '#9b59b6';
      ctx.beginPath();
      ctx.arc(screenPos.x, screenPos.y, 8, 0, 2 * Math.PI);
      ctx.fill();

      // White border
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Waypoint number
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((index + 1).toString(), screenPos.x, screenPos.y);
    });

    ctx.restore();
  }

  /** Draw a small semi-transparent label for a map at canvas coords (x,y) */
  private drawMapLabel(ctx: CanvasRenderingContext2D, label: string, x: number, y: number) {
    ctx.save();
    const fontSize = 14;
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';

    const paddingX = 8;
    const paddingY = 6;
    const metrics = ctx.measureText(label);
    const textW = metrics.width;
    const textH = fontSize; // approximate

    const rectW = textW + paddingX * 2;
    const rectH = textH + paddingY * 2;

    // Background box
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(x - paddingX, y - paddingY, rectW, rectH);

    // Text
    ctx.fillStyle = '#fff';
    ctx.fillText(label, x, y - paddingY / 2);
    ctx.restore();
  }

  draw() {
    const ctx = this.renderMap();
    if (!ctx) return;

    // Start Positions
    this.renderStartPoses(ctx);

    // Robots
    Object.values(this.poses).forEach((pose) => {
      if (pose) this.renderRobot(ctx, pose);
    });

    // Goal
    if (this.targetGoal) this.renderGoal(ctx, this.targetGoal);

    // Geofence
    this.renderGeofence(ctx);

    // Trajectory waypoints
    this.renderTrajectory(ctx);

  }

  // --- INTERACTIONS ---

  handleCanvasClick(event: MouseEvent) {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;

    // --- DEBUG HOOK ---
    if (this.debugMode) {
      this.logClickDebugInfo(px, py);
    }

    // 1. Check Robot Click (Hit test en pixels)
    const robot = this.getRobotAtPixel(px, py);
    if (robot) {
      this.selectRobotOnly(robot);
      return;
    }

    if (this.clickMode === 'geofence') {
      // La logique geofence est maintenant gérée par handleCanvasMouseDown/Move/Up
      return;
    }
    // 3. Trajectory Logic
    else if (this.clickMode === 'trajectory') {
      const worldPos = this.canvasClickToWorld(px, py);
      if (worldPos) {
        this.trajectoryService.addWaypoint(worldPos.x, worldPos.y, 0.0);
      }
    }
  }

  handleCanvasMouseDown(event: MouseEvent) {
    if (!this.canvas || this.clickMode !== 'geofence') return;
    
    const rect = this.canvas.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;

    // Si un geofence existe déjà et qu'on clique dedans, le supprimer
    if (this.geofenceWorld) {
      this.deleteGeofence();
      return;
    }

    // Commencer le dessin d'un nouveau geofence
    this.isDrawingGeofence = true;
    this.fenceDraftStartPixels = { x: px, y: py };
    this.fenceDraftCurrentPixels = { x: px, y: py };
    this.draw();
  }

  handleCanvasMouseMove(event: MouseEvent) {
    if (!this.canvas || !this.isDrawingGeofence || !this.fenceDraftStartPixels) return;
    
    const rect = this.canvas.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;

    // Mettre à jour la position courante
    this.fenceDraftCurrentPixels = { x: px, y: py };
    this.draw(); // Redessiner pour montrer le rectangle en cours
  }

  handleCanvasMouseUp(event: MouseEvent) {
    if (!this.canvas || !this.isDrawingGeofence || !this.fenceDraftStartPixels) return;
    
    const rect = this.canvas.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;

    // Convertir en coordonnées monde
    const startWorld = this.canvasClickToWorld(
      this.fenceDraftStartPixels.x,
      this.fenceDraftStartPixels.y,
    );
    const endWorld = this.canvasClickToWorld(px, py);

    if (startWorld && endWorld) {
      // Calculer l'aire de la zone (en m²)
      const width = Math.abs(endWorld.x - startWorld.x);
      const height = Math.abs(endWorld.y - startWorld.y);
      const area = width * height;
      
      // Vérifier l'aire minimale de 4 m²
      if (area < 4.0) {
        alert(`⚠️ Zone trop petite!\n\nAire actuelle: ${area.toFixed(2)} m²\nAire minimale requise: 4.00 m²\n\nVeuillez dessiner une zone plus grande.`);
      } else {
        this.geofenceWorld = {
          x1: startWorld.x,
          y1: startWorld.y,
          x2: endWorld.x,
          y2: endWorld.y,
        };
        
        console.log(`Geofence définie: ${width.toFixed(2)}m x ${height.toFixed(2)}m = ${area.toFixed(2)} m²`);
        
        // Envoyer le geofence au serveur
        this.sendGeofenceToServer();
        
        // Vérifier si les robots sont à l'extérieur et les ramener si nécessaire
        this.checkRobotsGeofenceAndReturn();
      }
    }
    
    // Réinitialiser l'état du dessin
    this.isDrawingGeofence = false;
    this.fenceDraftStartPixels = null;
    this.fenceDraftCurrentPixels = null;
    this.draw();
  }

  getRobotAtPixel(px: number, py: number): string | null {
    for (const [name, robot] of Object.entries(this.poses)) {
      if (!robot) continue;
      const screenPos = this.worldToCanvas(robot.pose.x, robot.pose.y);
      if (!screenPos) continue;

      const dx = px - screenPos.x;
      const dy = py - screenPos.y;
      if (dx * dx + dy * dy <= this.HIT_RADIUS_PX * this.HIT_RADIUS_PX) return name;
    }
    return null;
  }

  // --- LOGIC HELPERS ---

  selectRobot(robot: string | null) {
    this.selectedRobot = this.selectedRobot === robot ? null : robot;
    this.draw();
    // Propager la sélection vers l'extérieur (pages / composants abonnés)
    this._selectedRobot$.next(this.selectedRobot);
  }

  /**
   * Select robot without toggling: if the robot is already selected, do nothing.
   * This is used for map clicks where repeated clicks should not deselect.
   */
  selectRobotOnly(robot: string | null) {
    if (this.selectedRobot === robot) return;
    this.selectedRobot = robot;
    this.draw();
    this._selectedRobot$.next(this.selectedRobot);
  }

  isRobotOutsideGeofence(robot: string): boolean {
    if (!this.geofenceWorld) return false;
    const robotObj = this.poses[robot];
    if (!robotObj) return false;

    // Comparaison facile : tout le monde est en METRES maintenant
    const minX = Math.min(this.geofenceWorld.x1, this.geofenceWorld.x2);
    const maxX = Math.max(this.geofenceWorld.x1, this.geofenceWorld.x2);
    const minY = Math.min(this.geofenceWorld.y1, this.geofenceWorld.y2);
    const maxY = Math.max(this.geofenceWorld.y1, this.geofenceWorld.y2);

    return (
      robotObj.pose.x < minX ||
      robotObj.pose.x > maxX ||
      robotObj.pose.y < minY ||
      robotObj.pose.y > maxY
    );
  }

  private sendGeofenceToServer() {
    if (!this.geofenceWorld) return;
    
    const apiUrl = this.getApiBaseUrl();
    
    fetch(`${apiUrl}/robots/geofence`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(this.geofenceWorld),
    })
      .then((res) => res.json())
      .then((data) => {
        console.log('Geofence envoyé au serveur:', data);
      })
      .catch((err) => console.error('Erreur envoi geofence:', err));
  }

  private deleteGeofence() {
    if (!this.geofenceWorld) return;
    
    const apiUrl = this.getApiBaseUrl();
    
    // Supprimer le geofence localement
    this.geofenceWorld = null;
    
    // Envoyer la suppression au serveur
    fetch(`${apiUrl}/robots/geofence`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    })
      .then((res) => res.json())
      .then((data) => {
        console.log('Geofence supprimé du serveur:', data);
      })
      .catch((err) => console.error('Erreur suppression geofence:', err));
    
    // Redessiner pour enlever le geofence visuel
    this.draw();
  }

  private checkRobotsGeofenceAndReturn() {
    if (!this.geofenceWorld) return;
    
    // Vérifier chaque robot
    ['limo1', 'limo2'].forEach((robotId) => {
      if (this.isRobotOutsideGeofence(robotId)) {
        console.log(`${robotId} est en dehors du geofence, envoi vers la zone...`);
        
        // Calculer le point le plus proche à l'intérieur du geofence
        const pose = this.poses[robotId]?.pose;
        if (!pose) return;
        
        const minX = Math.min(this.geofenceWorld!.x1, this.geofenceWorld!.x2);
        const maxX = Math.max(this.geofenceWorld!.x1, this.geofenceWorld!.x2);
        const minY = Math.min(this.geofenceWorld!.y1, this.geofenceWorld!.y2);
        const maxY = Math.max(this.geofenceWorld!.y1, this.geofenceWorld!.y2);
        
        // Clamper la position du robot aux limites du geofence
        const targetX = Math.max(minX, Math.min(maxX, pose.x));
        const targetY = Math.max(minY, Math.min(maxY, pose.y));
        
        // Envoyer le robot vers ce point
        this.sendReturnToGeofence(robotId, targetX, targetY);
      }
    });
  }

  private sendReturnToGeofence(robotId: string, x: number, y: number) {
    const apiUrl = this.getApiBaseUrl();
    
    console.log(`Envoi ${robotId} vers le geofence: x=${x.toFixed(2)}, y=${y.toFixed(2)}`);
    
    fetch(`${apiUrl}/robots/goal_pose`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        robot_id: robotId,
        x: x,
        y: y,
        theta: 0.0,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        console.log(`${robotId} retourne vers le geofence:`, data);
        alert(`🤖 ${robotId} est en dehors de la zone de sécurité.\nRetour automatique vers la zone...`);
      })
      .catch((err) => console.error(`Erreur retour ${robotId}:`, err));
  }

  // --- API ---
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
        theta: theta,
      }),
    })
      .then((response) => response.json())
      .then((data) => console.log('Goal pose sent successfully:', data))
      .catch((error) => console.error('Error sending goal pose:', error));
  }

  private getApiBaseUrl(): string {
    return `${window.location.protocol}//${window.location.hostname || 'localhost'}:8000`;
  }

  setClickMode(mode: 'select' | 'geofence' | 'trajectory') {
    // Clear trajectory when leaving trajectory mode
    if (this.clickMode === 'trajectory' && mode !== 'trajectory') {
      this.trajectoryWaypoints = [];
      this.trajectoryService.clearWaypoints();
    }
    this.clickMode = mode;
    this.trajectoryService.setTrajectoryMode(mode === 'trajectory');
    this.draw();
  }

  private logClickDebugInfo(screenX: number, screenY: number) {
    if (!this.map) {
      console.warn('Debug: No map loaded.');
      return;
    }

    const { scale, offsetX, offsetY } = this.transform;
    const { width, height, resolution, origin_x, origin_y, data } = this.map;

    // 1. Screen -> Map Pixel (Grid Coordinates)
    // We subtract the offset and divide by scale to get back to original image pixels
    const mapPx = Math.floor((screenX - offsetX) / scale);
    const mapPy = Math.floor((screenY - offsetY) / scale);

    // Check if inside map bounds
    const isInside = mapPx >= 0 && mapPx < width && mapPy >= 0 && mapPy < height;

    // 2. Map Pixel -> World Coordinates (Meters)
    // Remember ROS Y-flip: The visual "top" is y=0, but physically y=height is "top"
    const worldX = origin_x + mapPx * resolution;
    const worldY = origin_y + (height - mapPy) * resolution;

    // 3. Get Data Value (0-100, -1, or 255 depending on format)
    let pixelValue = 'N/A';
    if (isInside) {
      // In 1D array flat map: data[y][x] or data[y * width + x]
      // Assuming your type WsMapUpdate has data as number[][] based on previous code:
      pixelValue = data[mapPy] ? data[mapPy][mapPx]?.toString() : 'Undefined';
    }

    // 4. Pretty Print
    console.group(`Click Debug (${Math.round(screenX)}, ${Math.round(screenY)})`);
    console.log(
      `%c Screen (Canvas):`,
      'color: #3498db',
      `x=${screenX.toFixed(0)}, y=${screenY.toFixed(0)}`,
    );

    if (isInside) {
      console.log(`%c Map Grid (Idx):`, 'color: #e67e22', `x=${mapPx}, y=${mapPy}`);
      console.log(`%c Map Value:`, 'color: #e74c3c', `${pixelValue} (0=Free, 100=Occupied)`);
      console.log(
        `%c World (Meters):`,
        'color: #2ecc71',
        `x=${worldX.toFixed(4)}, y=${worldY.toFixed(4)}`,
      );
    } else {
      console.log(`%c OUT OF BOUNDS`, 'color: red; font-weight: bold');
    }
    console.groupEnd();
  }
}
