import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { 
  Play, Pause, RotateCcw, Volume2, VolumeX, Maximize2, 
  Minimize2, Eye, EyeOff, Sparkles, Layers, Compass, 
  ChevronRight, ChevronLeft, Info, Gauge, FastForward,
  Search, HelpCircle, Scissors, Box, CheckCircle2, 
  XCircle, Trophy, Crosshair, ArrowRight, BookOpen, 
  RotateCw, ZoomIn, ZoomOut, Move
} from 'lucide-react';
import { VoiceId } from '../types/voices';
import { 
  EducationalModelType, 
  EDUCATIONAL_MODELS, 
  EducationalPart, 
  EducationalModelConfig, 
  ModelHierarchyGroup,
  ModelQuizQuestion,
  ModelStage 
} from '../data/educationalModelsData';

// Re-export for existing imports
export type { EducationalModelType, EducationalPart, EducationalModelConfig, ModelStage };
export { EDUCATIONAL_MODELS };

export type ViewMode = 'labeled' | 'unlabeled' | 'cross_section' | 'exploded' | 'animation' | 'quiz';

export interface ThreeEducationalCanvasProps {
  modelType: EducationalModelType;
  selectedVoiceId?: VoiceId;
  token?: string | null;
  onSelectModel?: (model: EducationalModelType) => void;
  externalSelectedPartId?: string | null;
  onPartSelect?: (partId: string | null) => void;
  initialViewMode?: ViewMode;
  className?: string;
}

export default function ThreeEducationalCanvas({
  modelType,
  selectedVoiceId = 'adult_woman',
  token,
  onSelectModel,
  externalSelectedPartId,
  onPartSelect,
  initialViewMode = 'labeled',
  className = ''
}: ThreeEducationalCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const config = EDUCATIONAL_MODELS[modelType] || EDUCATIONAL_MODELS.heart;

  // View & Interactive Modes
  const [viewMode, setViewMode] = useState<ViewMode>(initialViewMode);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentStageIdx, setCurrentStageIdx] = useState(0);
  const [speed, setSpeed] = useState<number>(1);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [explodeFactor, setExplodeFactor] = useState(1.0); // 0 to 2.0
  const [isPartsDrawerOpen, setIsPartsDrawerOpen] = useState(false);
  const [partsSearchQuery, setPartsSearchQuery] = useState('');

  // 3D Projected Screen Labels State
  const [projectedPins, setProjectedPins] = useState<Array<{ id: string; name: string; color: string; x: number; y: number; visible: boolean }>>([]);
  const [revealedPracticeParts, setRevealedPracticeParts] = useState<Record<string, boolean>>({});

  // 3D Quiz Mode State
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAttempted, setQuizAttempted] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<{ isCorrect: boolean; message: string } | null>(null);
  const [showQuizHint, setShowQuizHint] = useState(false);

  // Audio object ref
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Three.js internal refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const frameIdRef = useRef<number | null>(null);
  const dynamicGroupRef = useRef<THREE.Group | null>(null);
  const meshesMapRef = useRef<Map<string, THREE.Object3D>>(new Map());
  const meshInitialPosMapRef = useRef<Map<string, THREE.Vector3>>(new Map());
  const particlesRef = useRef<THREE.Points[]>([]);
  const clockRef = useRef<THREE.Clock>(new THREE.Clock());
  const clipPlaneRef = useRef<THREE.Plane>(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0.2));

  // Mouse / Touch interaction state
  const isDraggingRef = useRef(false);
  const isPanningRef = useRef(false);
  const prevMousePosRef = useRef({ x: 0, y: 0 });
  const rotationRef = useRef({ x: 0.2, y: 0.4 });
  const panOffsetRef = useRef({ x: 0, y: 0 });
  const zoomDistanceRef = useRef(12);

  // Sync externalSelectedPartId
  useEffect(() => {
    if (externalSelectedPartId !== undefined) {
      setSelectedPartId(externalSelectedPartId);
    }
  }, [externalSelectedPartId]);

  // Handle local part select and propagate to parent
  const handlePartClick = (partId: string | null) => {
    const next = partId === selectedPartId ? null : partId;
    setSelectedPartId(next);
    if (onPartSelect) {
      onPartSelect(next);
    }
    // Also reveal in practice mode if clicked
    if (next) {
      setRevealedPracticeParts(prev => ({ ...prev, [next]: true }));
    }
  };

  // Reset stage & quiz when modelType changes
  useEffect(() => {
    setCurrentStageIdx(0);
    setSelectedPartId(null);
    setCurrentQuizIndex(0);
    setQuizScore(0);
    setQuizAttempted(0);
    setQuizFeedback(null);
    setShowQuizHint(false);
    setRevealedPracticeParts({});
    stopNarration();
  }, [modelType]);

  // Audio Narration Handler
  const handlePlayNarration = async () => {
    if (isSpeaking) {
      stopNarration();
      return;
    }

    const currentStage = config.stages[currentStageIdx];
    if (!currentStage) return;

    setIsSpeaking(true);
    setAudioError(null);

    const speechText = `${currentStage.title}. ${currentStage.narrationText}`;

    try {
      const res = await fetch('/api/voice/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('panezai_token')}`
        },
        body: JSON.stringify({
          text: speechText,
          voiceId: selectedVoiceId,
          speed: speed < 1 ? 'slow' : speed > 1.2 ? 'fast' : 'normal'
        })
      });

      const data = await res.json();
      if (res.ok && data.audioData) {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const audio = new Audio(`data:audio/wav;base64,${data.audioData}`);
        audio.playbackRate = speed;
        audio.onended = () => {
          setIsSpeaking(false);
        };
        audio.onerror = () => {
          setIsSpeaking(false);
          setAudioError('Audio playback failed');
        };
        audioRef.current = audio;
        audio.play().catch(() => setIsSpeaking(false));
      } else {
        setIsSpeaking(false);
        // Fallback to Web Speech API
        if ('speechSynthesis' in window) {
          const utter = new SpeechSynthesisUtterance(speechText);
          utter.rate = speed;
          utter.onend = () => setIsSpeaking(false);
          utter.onerror = () => setIsSpeaking(false);
          window.speechSynthesis.speak(utter);
        }
      }
    } catch {
      setIsSpeaking(false);
      // Fallback to Web Speech API
      if ('speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(speechText);
        utter.rate = speed;
        utter.onend = () => setIsSpeaking(false);
        utter.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utter);
      }
    }
  };

  const stopNarration = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  // Preset Camera Angles
  const setCameraView = (view: 'front' | 'top' | 'side' | 'iso' | 'reset') => {
    panOffsetRef.current = { x: 0, y: 0 };
    switch (view) {
      case 'front':
        rotationRef.current = { x: 0, y: 0 };
        zoomDistanceRef.current = 11;
        break;
      case 'top':
        rotationRef.current = { x: Math.PI / 2 - 0.05, y: 0 };
        zoomDistanceRef.current = 12;
        break;
      case 'side':
        rotationRef.current = { x: 0, y: Math.PI / 2 };
        zoomDistanceRef.current = 11;
        break;
      case 'iso':
        rotationRef.current = { x: 0.35, y: 0.6 };
        zoomDistanceRef.current = 12;
        break;
      case 'reset':
      default:
        rotationRef.current = { x: 0.2, y: 0.4 };
        zoomDistanceRef.current = 12;
        break;
    }
    if (cameraRef.current) {
      cameraRef.current.position.set(0, 0, zoomDistanceRef.current);
    }
  };

  // Build Procedural 3D Model based on modelType
  const buildModel = (scene: THREE.Scene, type: EducationalModelType) => {
    if (dynamicGroupRef.current) {
      scene.remove(dynamicGroupRef.current);
    }
    meshesMapRef.current.clear();
    meshInitialPosMapRef.current.clear();
    particlesRef.current = [];

    const group = new THREE.Group();
    dynamicGroupRef.current = group;

    const registerMesh = (id: string, obj: THREE.Object3D) => {
      obj.name = id;
      group.add(obj);
      meshesMapRef.current.set(id, obj);
      meshInitialPosMapRef.current.set(id, obj.position.clone());
    };

    switch (type) {
      case 'heart': {
        // Human Heart 3D Model with 4 chambers, valves, great vessels & conduction
        const muscleMat = new THREE.MeshStandardMaterial({
          color: 0xbe123c,
          roughness: 0.35,
          metalness: 0.1,
          bumpScale: 0.05
        });

        // Left Ventricle (Larger apex, thick muscle)
        const lvGeo = new THREE.SphereGeometry(2.3, 32, 32);
        lvGeo.scale(0.9, 1.4, 0.9);
        const lvMesh = new THREE.Mesh(lvGeo, muscleMat.clone());
        lvMesh.position.set(-0.9, -1.3, 0);
        registerMesh('left_ventricle', lvMesh);

        // Right Ventricle
        const rvMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.45 });
        const rvGeo = new THREE.SphereGeometry(1.9, 32, 32);
        rvGeo.scale(0.85, 1.2, 0.85);
        const rvMesh = new THREE.Mesh(rvGeo, rvMat);
        rvMesh.position.set(1.1, -1.0, 0.3);
        registerMesh('right_ventricle', rvMesh);

        // Interventricular Septum (Internal partition wall)
        const ivsMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 });
        const ivsGeo = new THREE.BoxGeometry(0.3, 2.6, 1.8);
        const ivsMesh = new THREE.Mesh(ivsGeo, ivsMat);
        ivsMesh.position.set(0.1, -1.0, 0.1);
        registerMesh('interventricular_septum', ivsMesh);

        // Left Atrium
        const laMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 });
        const laGeo = new THREE.SphereGeometry(1.4, 32, 32);
        const laMesh = new THREE.Mesh(laGeo, laMat);
        laMesh.position.set(-1.0, 1.1, -0.2);
        registerMesh('left_atrium', laMesh);

        // Right Atrium
        const raMat = new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.4 });
        const raGeo = new THREE.SphereGeometry(1.5, 32, 32);
        const raMesh = new THREE.Mesh(raGeo, raMat);
        raMesh.position.set(1.2, 0.9, -0.1);
        registerMesh('right_atrium', raMesh);

        // Mitral (Bicuspid) Valve ring
        const mvMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.3 });
        const mvGeo = new THREE.TorusGeometry(0.6, 0.1, 16, 24);
        const mvMesh = new THREE.Mesh(mvGeo, mvMat);
        mvMesh.position.set(-0.7, 0.1, 0.2);
        mvMesh.rotation.x = Math.PI / 2;
        registerMesh('mitral_valve', mvMesh);

        // Tricuspid Valve ring
        const tvMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.3 });
        const tvGeo = new THREE.TorusGeometry(0.65, 0.1, 16, 24);
        const tvMesh = new THREE.Mesh(tvGeo, tvMat);
        tvMesh.position.set(0.7, 0.1, 0.3);
        tvMesh.rotation.x = Math.PI / 2;
        registerMesh('tricuspid_valve', tvMesh);

        // Aorta Arch (Curved red tube)
        const aortaCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.4, 0.8, 0),
          new THREE.Vector3(-0.2, 2.6, 0.3),
          new THREE.Vector3(0.6, 3.1, 0),
          new THREE.Vector3(1.1, 2.5, -0.4),
          new THREE.Vector3(1.2, 0.8, -0.5)
        ]);
        const aortaGeo = new THREE.TubeGeometry(aortaCurve, 40, 0.52, 16, false);
        const aortaMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 });
        const aortaMesh = new THREE.Mesh(aortaGeo, aortaMat);
        registerMesh('aorta', aortaMesh);

        // Pulmonary Trunk & Arteries
        const pulmCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.5, 0.5, 0.6),
          new THREE.Vector3(0.1, 1.8, 0.6),
          new THREE.Vector3(-0.7, 2.2, 0.2),
          new THREE.Vector3(-1.6, 2.0, -0.2)
        ]);
        const pulmGeo = new THREE.TubeGeometry(pulmCurve, 32, 0.46, 16, false);
        const pulmMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.3 });
        const pulmMesh = new THREE.Mesh(pulmGeo, pulmMat);
        registerMesh('pulmonary_artery', pulmMesh);

        // Superior Vena Cava (Blue vertical cylinder)
        const svcMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3 });
        const svcGeo = new THREE.CylinderGeometry(0.42, 0.42, 2.4, 20);
        const svcMesh = new THREE.Mesh(svcGeo, svcMat);
        svcMesh.position.set(1.5, 2.1, -0.2);
        registerMesh('superior_vena_cava', svcMesh);

        // Chordae Tendineae & Papillary Muscles (Fibrous struts)
        const ctMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 });
        for (let i = 0; i < 4; i++) {
          const ctGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.0, 8);
          const ctMesh = new THREE.Mesh(ctGeo, ctMat);
          ctMesh.position.set(-0.7 + (i % 2 === 0 ? 0.2 : -0.2), -0.6 + i * 0.1, 0.3);
          registerMesh('chordae_tendineae', ctMesh);
        }

        // Coronary Arteries (Golden branching vessels on surface)
        const caMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2 });
        const caCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.2, 0.3, 1.1),
          new THREE.Vector3(0.3, -0.4, 1.4),
          new THREE.Vector3(0.2, -1.2, 1.1),
          new THREE.Vector3(-0.4, -1.8, 0.8)
        ]);
        const caGeo = new THREE.TubeGeometry(caCurve, 24, 0.1, 10, false);
        const caMesh = new THREE.Mesh(caGeo, caMat);
        registerMesh('coronary_arteries', caMesh);

        // Sinoatrial (SA) Node marker (Glowing purple sphere)
        const saMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0xa855f7, emissiveIntensity: 0.6 });
        const saMesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), saMat);
        saMesh.position.set(1.3, 1.7, 0.1);
        registerMesh('sa_node_conduction', saMesh);

        // Blood flow particle systems (Oxygenated Red & Deoxygenated Blue)
        const pCount = 200;
        const pGeo = new THREE.BufferGeometry();
        const pPositions = new Float32Array(pCount * 3);
        const pColors = new Float32Array(pCount * 3);

        for (let i = 0; i < pCount; i++) {
          const isRed = i % 2 === 0;
          pPositions[i * 3] = (Math.random() - 0.5) * 3.2;
          pPositions[i * 3 + 1] = (Math.random() - 0.5) * 4.2;
          pPositions[i * 3 + 2] = (Math.random() - 0.5) * 2.2;

          pColors[i * 3] = isRed ? 0.95 : 0.2;
          pColors[i * 3 + 1] = isRed ? 0.1 : 0.5;
          pColors[i * 3 + 2] = isRed ? 0.2 : 0.95;
        }
        pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
        pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));

        const pMat = new THREE.PointsMaterial({
          size: 0.15,
          vertexColors: true,
          transparent: true,
          opacity: 0.85
        });
        const particles = new THREE.Points(pGeo, pMat);
        group.add(particles);
        particlesRef.current.push(particles);
        break;
      }

      case 'brain': {
        // Human Brain with 6 colored functional lobes, deep nuclei, and cerebellum
        const lobes = [
          { id: 'frontal_lobe', color: 0xa855f7, pos: [0, 0.9, 1.4], scale: [1.8, 1.5, 1.4] },
          { id: 'parietal_lobe', color: 0x06b6d4, pos: [0, 1.7, -0.4], scale: [1.7, 1.3, 1.4] },
          { id: 'temporal_lobe', color: 0xeab308, pos: [1.7, -0.3, 0.4], scale: [1.0, 1.1, 1.6] },
          { id: 'temporal_lobe_left', mapTo: 'temporal_lobe', color: 0xeab308, pos: [-1.7, -0.3, 0.4], scale: [1.0, 1.1, 1.6] },
          { id: 'occipital_lobe', color: 0xec4899, pos: [0, 0.6, -1.9], scale: [1.4, 1.2, 1.2] },
          { id: 'cerebellum', color: 0x10b981, pos: [0, -1.4, -1.2], scale: [1.6, 1.1, 1.3] },
          { id: 'brainstem', color: 0xf97316, pos: [0, -2.4, -0.3], scale: [0.7, 1.8, 0.7] },
          { id: 'thalamus_hypothalamus', color: 0x8b5cf6, pos: [0, 0.1, 0], scale: [0.9, 0.8, 0.9] },
          { id: 'corpus_callosum', color: 0x38bdf8, pos: [0, 0.5, 0.2], scale: [1.2, 0.4, 1.5] }
        ];

        lobes.forEach(lobe => {
          const geo = new THREE.SphereGeometry(1, 28, 28);
          geo.scale(lobe.scale[0], lobe.scale[1], lobe.scale[2]);
          const mat = new THREE.MeshStandardMaterial({
            color: lobe.color,
            roughness: 0.45,
            metalness: 0.1
          });
          const mesh = new THREE.Mesh(geo, mat);
          mesh.position.set(lobe.pos[0], lobe.pos[1], lobe.pos[2]);
          registerMesh(lobe.mapTo || lobe.id, mesh);
        });

        // Neural synaptic impulse particles
        const pCount = 140;
        const pGeo = new THREE.BufferGeometry();
        const pPos = new Float32Array(pCount * 3);
        for (let i = 0; i < pCount; i++) {
          pPos[i * 3] = (Math.random() - 0.5) * 3.8;
          pPos[i * 3 + 1] = (Math.random() - 0.5) * 3.8;
          pPos[i * 3 + 2] = (Math.random() - 0.5) * 3.8;
        }
        pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
        const pMat = new THREE.PointsMaterial({ color: 0xa855f7, size: 0.14, transparent: true, opacity: 0.85 });
        const brainPts = new THREE.Points(pGeo, pMat);
        group.add(brainPts);
        particlesRef.current.push(brainPts);
        break;
      }

      case 'cell': {
        // Eukaryotic Animal Cell Model
        const memGeo = new THREE.SphereGeometry(3.6, 32, 32);
        const memMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.3,
          roughness: 0.2
        });
        const memMesh = new THREE.Mesh(memGeo, memMat);
        registerMesh('cell_membrane', memMesh);

        // Nucleus
        const nucGeo = new THREE.SphereGeometry(1.5, 32, 32);
        const nucMat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.4 });
        const nucMesh = new THREE.Mesh(nucGeo, nucMat);
        nucMesh.position.set(-0.6, 0.4, 0);
        registerMesh('nucleus', nucMesh);

        // Nucleolus inside
        const nucLGeo = new THREE.SphereGeometry(0.6, 24, 24);
        const nucLMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.3 });
        const nucLMesh = new THREE.Mesh(nucLGeo, nucLMat);
        nucLMesh.position.set(-0.4, 0.5, 0.3);
        registerMesh('nucleolus', nucLMesh);

        // Mitochondria (4 capsule organelles)
        const mitoMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
        for (let i = 0; i < 4; i++) {
          const mGeo = new THREE.CapsuleGeometry(0.4, 1.0, 16, 16);
          const mMesh = new THREE.Mesh(mGeo, mitoMat);
          const angle = (i * Math.PI) / 2;
          mMesh.position.set(Math.cos(angle) * 2.2, Math.sin(angle) * 2.0, (i % 2 === 0 ? 0.8 : -0.8));
          mMesh.rotation.z = angle + 0.5;
          registerMesh('mitochondria', mMesh);
        }

        // Golgi Apparatus
        const golgiMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 });
        for (let i = 0; i < 3; i++) {
          const gGeo = new THREE.TorusGeometry(0.8 + i * 0.25, 0.12, 12, 24, Math.PI * 0.8);
          const gMesh = new THREE.Mesh(gGeo, golgiMat);
          gMesh.position.set(1.4, -1.2 + i * 0.2, 0.5);
          gMesh.rotation.x = Math.PI / 4;
          registerMesh('golgi_apparatus', gMesh);
        }

        // Rough Endoplasmic Reticulum
        const erMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.5 });
        const erGeo = new THREE.TorusGeometry(1.9, 0.16, 12, 32, Math.PI * 1.2);
        const erMesh = new THREE.Mesh(erGeo, erMat);
        erMesh.position.set(-0.6, 0.4, 0);
        erMesh.rotation.y = Math.PI / 3;
        registerMesh('rough_er', erMesh);

        // Lysosomes
        const lysoMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });
        for (let i = 0; i < 3; i++) {
          const lyGeo = new THREE.SphereGeometry(0.3, 16, 16);
          const lyMesh = new THREE.Mesh(lyGeo, lysoMat);
          lyMesh.position.set(-1.4 + i * 0.4, -1.4 + i * 0.3, 0.8);
          registerMesh('lysosomes', lyMesh);
        }

        // Centrosome / Centrioles
        const cenMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.4 });
        const cenGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.6, 12);
        const cenMesh = new THREE.Mesh(cenGeo, cenMat);
        cenMesh.position.set(-1.5, 1.2, 0.2);
        registerMesh('centrosome', cenMesh);
        break;
      }

      case 'plant_cell': {
        // Plant Cell Model (Boxy cellulose wall, central vacuole, chloroplasts)
        const wallMat = new THREE.MeshStandardMaterial({
          color: 0x16a34a,
          transparent: true,
          opacity: 0.35,
          roughness: 0.3,
          wireframe: false
        });
        const wallGeo = new THREE.BoxGeometry(5.2, 4.4, 3.6);
        const wallMesh = new THREE.Mesh(wallGeo, wallMat);
        registerMesh('cell_wall', wallMesh);

        // Large Central Vacuole
        const vacMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.55,
          roughness: 0.2
        });
        const vacGeo = new THREE.BoxGeometry(3.0, 2.8, 2.2);
        const vacMesh = new THREE.Mesh(vacGeo, vacMat);
        vacMesh.position.set(0.5, -0.4, 0);
        registerMesh('central_vacuole', vacMesh);

        // Chloroplasts with stacked grana (green ellipsoids)
        const cpMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.35 });
        for (let i = 0; i < 5; i++) {
          const cpGeo = new THREE.SphereGeometry(0.5, 16, 16);
          cpGeo.scale(1.2, 0.7, 0.8);
          const cpMesh = new THREE.Mesh(cpGeo, cpMat);
          cpMesh.position.set(-1.8 + (i % 2 === 0 ? 0.3 : -0.3), 1.2 - i * 0.6, (i % 2 === 0 ? 0.9 : -0.9));
          registerMesh('chloroplasts', cpMesh);
        }

        // Plant Nucleus
        const pnMat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.4 });
        const pnGeo = new THREE.SphereGeometry(0.9, 24, 24);
        const pnMesh = new THREE.Mesh(pnGeo, pnMat);
        pnMesh.position.set(-1.4, -1.2, 0.3);
        registerMesh('plant_nucleus', pnMesh);

        // Plasmodesmata pores along wall
        const plMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2 });
        for (let i = 0; i < 4; i++) {
          const plGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.6, 10);
          const plMesh = new THREE.Mesh(plGeo, plMat);
          plMesh.position.set(2.6, -1.2 + i * 0.8, 0);
          plMesh.rotation.z = Math.PI / 2;
          registerMesh('plasmodesmata', plMesh);
        }
        break;
      }

      case 'mitosis': {
        // Mitosis Dividing Cell with Spindle & Chromatids
        const chromMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.3 });
        for (let i = 0; i < 6; i++) {
          const cGeo = new THREE.TorusGeometry(0.5, 0.12, 12, 16, Math.PI);
          const cMesh = new THREE.Mesh(cGeo, chromMat);
          cMesh.position.set(0, -1.2 + i * 0.5, (i % 2 === 0 ? 0.3 : -0.3));
          registerMesh('chromosomes_chromatids', cMesh);
        }

        // Spindle fibers (tubulin microtubules)
        const spinMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.5 });
        for (let i = 0; i < 12; i++) {
          const sCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-2.6, 0, 0),
            new THREE.Vector3(0, (Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 2.4),
            new THREE.Vector3(2.6, 0, 0)
          ]);
          const sGeo = new THREE.TubeGeometry(sCurve, 16, 0.04, 6, false);
          const sMesh = new THREE.Mesh(sGeo, spinMat);
          registerMesh('spindle_fibers', sMesh);
        }

        // Centrosome poles (Left and right)
        const poleMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.3 });
        const leftPole = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), poleMat);
        leftPole.position.set(-2.6, 0, 0);
        registerMesh('centrosome_poles', leftPole);

        const rightPole = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), poleMat);
        rightPole.position.set(2.6, 0, 0);
        group.add(rightPole);

        // Cleavage furrow contractile ring
        const cfMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 });
        const cfGeo = new THREE.TorusGeometry(2.2, 0.2, 16, 32);
        const cfMesh = new THREE.Mesh(cfGeo, cfMat);
        cfMesh.rotation.y = Math.PI / 2;
        registerMesh('cleavage_furrow', cfMesh);
        break;
      }

      case 'dna': {
        // DNA Double Helix rotating spiral
        const turns = 4;
        const pointsPerTurn = 24;
        const totalPoints = turns * pointsPerTurn;
        const radius = 1.8;
        const height = 8;

        const bbMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 });
        const atMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 }); // A-T Red
        const gcMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.3 }); // G-C Blue

        for (let i = 0; i < totalPoints; i++) {
          const t = i / totalPoints;
          const angle = t * turns * Math.PI * 2;
          const y = (t - 0.5) * height;

          const x1 = Math.cos(angle) * radius;
          const z1 = Math.sin(angle) * radius;
          const x2 = Math.cos(angle + Math.PI) * radius;
          const z2 = Math.sin(angle + Math.PI) * radius;

          const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), bbMat);
          s1.position.set(x1, y, z1);
          registerMesh('sugar_phosphate', s1);

          const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), bbMat);
          s2.position.set(x2, y, z2);
          group.add(s2);

          const rungGeo = new THREE.CylinderGeometry(0.08, 0.08, radius * 2, 8);
          const isAT = i % 2 === 0;
          const rungMesh = new THREE.Mesh(rungGeo, isAT ? atMat : gcMat);
          rungMesh.position.set(0, y, 0);
          rungMesh.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            new THREE.Vector3(x1 - x2, 0, z1 - z2).normalize()
          );
          registerMesh(isAT ? 'adenine_thymine' : 'guanine_cytosine', rungMesh);
        }

        // Replication fork unwinding helicase enzyme (Golden ring)
        const heliMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2 });
        const heliGeo = new THREE.TorusGeometry(1.6, 0.25, 16, 24);
        const heliMesh = new THREE.Mesh(heliGeo, heliMat);
        heliMesh.position.set(0, 0, 1.2);
        heliMesh.rotation.x = Math.PI / 2;
        registerMesh('replication_fork_enzymes', heliMesh);
        break;
      }

      case 'kidney': {
        // Human Kidney (Renal Cortex, Medullary Pyramids, Pelvis, Nephron)
        const cortexMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
        const kidneyGeo = new THREE.SphereGeometry(2.6, 32, 32);
        kidneyGeo.scale(0.8, 1.4, 0.8);
        const cortexMesh = new THREE.Mesh(kidneyGeo, cortexMat);
        cortexMesh.position.set(-0.6, 0.4, 0);
        registerMesh('renal_cortex', cortexMesh);

        // Medullary Pyramids (Triangular cone wedges)
        const pyrMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.35 });
        for (let i = 0; i < 5; i++) {
          const pyrGeo = new THREE.ConeGeometry(0.65, 1.2, 16);
          const pyrMesh = new THREE.Mesh(pyrGeo, pyrMat);
          const angle = (i * Math.PI) / 3 - 0.8;
          pyrMesh.position.set(Math.cos(angle) * 1.0, Math.sin(angle) * 1.5, 0.3);
          pyrMesh.rotation.z = angle + Math.PI / 2;
          registerMesh('renal_medulla_pyramids', pyrMesh);
        }

        // Renal Pelvis & Ureter (Golden funnel)
        const pelvMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
        const pelvCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.4, 0.2, 0),
          new THREE.Vector3(1.2, -0.4, 0),
          new THREE.Vector3(1.4, -2.2, 0)
        ]);
        const pelvGeo = new THREE.TubeGeometry(pelvCurve, 24, 0.4, 16, false);
        const pelvMesh = new THREE.Mesh(pelvGeo, pelvMat);
        registerMesh('renal_pelvis', pelvMesh);

        // Microscopic Glomerulus tuft
        const glomMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });
        const glomGeo = new THREE.SphereGeometry(0.45, 16, 16);
        const glomMesh = new THREE.Mesh(glomGeo, glomMat);
        glomMesh.position.set(-1.4, 1.2, 0.5);
        registerMesh('glomerulus_capsule', glomMesh);

        // Loop of Henle hairpin
        const henleMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.4 });
        const henleCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.6, 0, 0.4),
          new THREE.Vector3(-0.4, -1.4, 0.4),
          new THREE.Vector3(-0.2, -1.8, 0.4),
          new THREE.Vector3(0, -1.2, 0.4),
          new THREE.Vector3(0.2, 0, 0.4)
        ]);
        const henleGeo = new THREE.TubeGeometry(henleCurve, 24, 0.08, 8, false);
        const henleMesh = new THREE.Mesh(henleGeo, henleMat);
        registerMesh('loop_of_henle', henleMesh);
        break;
      }

      case 'neuron': {
        // Multipolar Neuron (Soma, Dendrites, Myelinated Axon, Synapse)
        const somaMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.4 });
        const somaGeo = new THREE.SphereGeometry(1.2, 24, 24);
        const somaMesh = new THREE.Mesh(somaGeo, somaMat);
        somaMesh.position.set(-2.0, 0.4, 0);
        registerMesh('soma_dendrites', somaMesh);

        // Radiating dendrites
        for (let i = 0; i < 6; i++) {
          const dCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-2.0, 0.4, 0),
            new THREE.Vector3(-2.8 + Math.cos(i) * 1.2, 0.4 + Math.sin(i) * 1.2, (i % 2 === 0 ? 0.6 : -0.6))
          ]);
          const dGeo = new THREE.TubeGeometry(dCurve, 12, 0.08, 6, false);
          const dMesh = new THREE.Mesh(dGeo, somaMat);
          group.add(dMesh);
        }

        // Axon Hillock (Trigger zone)
        const hillMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 });
        const hillGeo = new THREE.ConeGeometry(0.4, 0.8, 16);
        const hillMesh = new THREE.Mesh(hillGeo, hillMat);
        hillMesh.position.set(-1.0, 0.1, 0);
        hillMesh.rotation.z = -Math.PI / 2;
        registerMesh('axon_hillock', hillMesh);

        // Myelinated Axon cylinders & Nodes of Ranvier
        const myMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 });
        for (let i = 0; i < 4; i++) {
          const myGeo = new THREE.CylinderGeometry(0.28, 0.28, 1.0, 16);
          const myMesh = new THREE.Mesh(myGeo, myMat);
          myMesh.position.set(-0.2 + i * 1.2, 0, 0);
          myMesh.rotation.z = Math.PI / 2;
          registerMesh('myelin_nodes', myMesh);
        }

        // Synaptic Terminal (Bouton)
        const synMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.3 });
        const synGeo = new THREE.SphereGeometry(0.5, 16, 16);
        const synMesh = new THREE.Mesh(synGeo, synMat);
        synMesh.position.set(2.4, -0.4, 0);
        registerMesh('synaptic_terminal', synMesh);
        break;
      }

      case 'muscle_tissue': {
        // Skeletal Muscle Sarcomere
        const zMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.3 });
        const leftZ = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.15, 32), zMat);
        leftZ.position.set(-2.4, 0, 0);
        leftZ.rotation.z = Math.PI / 2;
        registerMesh('sarcomere_z_discs', leftZ);

        const rightZ = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.15, 32), zMat);
        rightZ.position.set(2.4, 0, 0);
        rightZ.rotation.z = Math.PI / 2;
        group.add(rightZ);

        // Actin thin filaments
        const actMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.4 });
        for (let i = 0; i < 8; i++) {
          const aGeo = new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8);
          const aMesh = new THREE.Mesh(aGeo, actMat);
          const angle = (i * Math.PI) / 4;
          aMesh.position.set(-1.0, Math.cos(angle) * 1.2, Math.sin(angle) * 1.2);
          aMesh.rotation.z = Math.PI / 2;
          registerMesh('actin_thin_filaments', aMesh);
        }

        // Myosin thick filaments with cross-bridge heads
        const myoMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3 });
        for (let i = 0; i < 4; i++) {
          const mGeo = new THREE.CylinderGeometry(0.12, 0.12, 3.2, 12);
          const mMesh = new THREE.Mesh(mGeo, myoMat);
          const angle = (i * Math.PI) / 2;
          mMesh.position.set(0, Math.cos(angle) * 0.7, Math.sin(angle) * 0.7);
          mMesh.rotation.z = Math.PI / 2;
          registerMesh('myosin_thick_filaments', mMesh);
        }

        // Sarcoplasmic Reticulum sleeve
        const srMat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.4, roughness: 0.3 });
        const srGeo = new THREE.TorusGeometry(1.8, 0.15, 12, 32);
        const srMesh = new THREE.Mesh(srGeo, srMat);
        srMesh.rotation.y = Math.PI / 2;
        registerMesh('sarcoplasmic_reticulum', srMesh);
        break;
      }

      case 'bone_tissue': {
        // Compact Bone Osteon (Haversian System)
        const havMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 });
        const havGeo = new THREE.CylinderGeometry(0.4, 0.4, 5.0, 24);
        const havMesh = new THREE.Mesh(havGeo, havMat);
        registerMesh('haversian_canal', havMesh);

        // Concentric Lamellae rings
        const lamMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
        for (let i = 1; i <= 3; i++) {
          const lGeo = new THREE.CylinderGeometry(0.8 * i, 0.8 * i, 4.8 - i * 0.2, 32, 1, true);
          const lMesh = new THREE.Mesh(lGeo, lamMat);
          registerMesh('concentric_lamellae', lMesh);
        }

        // Osteocytes in lacunae
        const ostMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.3 });
        for (let i = 0; i < 8; i++) {
          const oGeo = new THREE.SphereGeometry(0.18, 12, 12);
          const oMesh = new THREE.Mesh(oGeo, ostMat);
          const angle = (i * Math.PI) / 4;
          oMesh.position.set(Math.cos(angle) * 1.8, (i % 2 === 0 ? 0.8 : -0.8), Math.sin(angle) * 1.8);
          registerMesh('osteocytes_lacunae', oMesh);
        }
        break;
      }

      case 'respiratory': {
        // Trachea & Lungs
        const tracMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.4 });
        const tracGeo = new THREE.CylinderGeometry(0.45, 0.45, 3.2, 24);
        const tracMesh = new THREE.Mesh(tracGeo, tracMat);
        tracMesh.position.set(0, 2.0, 0);
        registerMesh('trachea', tracMesh);

        // Bronchi bifurcations
        const bronMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.4 });
        const leftBronGeo = new THREE.CylinderGeometry(0.3, 0.25, 1.6, 16);
        const leftBron = new THREE.Mesh(leftBronGeo, bronMat);
        leftBron.position.set(-0.8, 0.6, 0);
        leftBron.rotation.z = Math.PI / 4;
        registerMesh('bronchi', leftBron);

        const rightBron = new THREE.Mesh(leftBronGeo, bronMat);
        rightBron.position.set(0.8, 0.6, 0);
        rightBron.rotation.z = -Math.PI / 4;
        group.add(rightBron);

        // Lungs
        const lungMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.6 });
        const leftLungGeo = new THREE.SphereGeometry(1.8, 32, 32);
        leftLungGeo.scale(0.8, 1.4, 0.8);
        const leftLung = new THREE.Mesh(leftLungGeo, lungMat);
        leftLung.position.set(-1.8, -0.6, 0);
        registerMesh('lungs', leftLung);

        const rightLungGeo = new THREE.SphereGeometry(2.0, 32, 32);
        rightLungGeo.scale(0.85, 1.4, 0.85);
        const rightLung = new THREE.Mesh(rightLungGeo, lungMat);
        rightLung.position.set(1.8, -0.6, 0);
        group.add(rightLung);

        // Alveoli
        const alvMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 });
        for (let i = 0; i < 6; i++) {
          const aGeo = new THREE.SphereGeometry(0.28, 12, 12);
          const aMesh = new THREE.Mesh(aGeo, alvMat);
          aMesh.position.set((Math.random() - 0.5) * 3, -1.0 + (Math.random() - 0.5) * 1.5, 0.8);
          registerMesh('alveoli', aMesh);
        }
        break;
      }

      case 'digestive': {
        // Esophagus & Stomach
        const esoMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 });
        const esoGeo = new THREE.CylinderGeometry(0.35, 0.35, 3.0, 16);
        const esoMesh = new THREE.Mesh(esoGeo, esoMat);
        esoMesh.position.set(0, 2.2, 0);
        registerMesh('esophagus', esoMesh);

        // Stomach (Curved j-shape)
        const stomMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
        const stomGeo = new THREE.SphereGeometry(1.6, 28, 28);
        stomGeo.scale(0.8, 1.2, 0.7);
        const stomMesh = new THREE.Mesh(stomGeo, stomMat);
        stomMesh.position.set(-0.6, 0.4, 0.2);
        registerMesh('stomach', stomMesh);

        // Liver (Large wedge)
        const livMat = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.5 });
        const livGeo = new THREE.ConeGeometry(1.6, 2.2, 24);
        const livMesh = new THREE.Mesh(livGeo, livMat);
        livMesh.position.set(1.2, 0.6, -0.2);
        livMesh.rotation.z = Math.PI / 3;
        registerMesh('liver', livMesh);

        // Pancreas
        const panMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.4 });
        const panGeo = new THREE.BoxGeometry(1.8, 0.5, 0.6);
        const panMesh = new THREE.Mesh(panGeo, panMat);
        panMesh.position.set(0.2, 0.1, -0.3);
        registerMesh('pancreas', panMesh);

        // Small Intestine
        const intMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.5 });
        const intGeo = new THREE.TorusGeometry(1.4, 0.4, 16, 32);
        const intMesh = new THREE.Mesh(intGeo, intMat);
        intMesh.position.set(0, -1.2, 0.2);
        registerMesh('small_intestine', intMesh);
        break;
      }

      case 'atom': {
        // Bohr Atom Model
        const nucMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });
        const nucMesh = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 24), nucMat);
        registerMesh('nucleus', nucMesh);

        // Electron Shells (K, L, M)
        const shellConfigs = [
          { id: 'k_shell', r: 2.0, color: 0x3b82f6, electrons: 2 },
          { id: 'l_shell', r: 3.2, color: 0x10b981, electrons: 8 },
          { id: 'm_shell', r: 4.4, color: 0xf59e0b, electrons: 3 }
        ];

        shellConfigs.forEach(sc => {
          const ringGeo = new THREE.TorusGeometry(sc.r, 0.04, 16, 64);
          const ringMat = new THREE.MeshStandardMaterial({ color: sc.color, roughness: 0.3 });
          const ringMesh = new THREE.Mesh(ringGeo, ringMat);
          ringMesh.rotation.x = Math.PI / 2;
          registerMesh(sc.id, ringMesh);

          // Orbiting electrons
          const eMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.8 });
          for (let e = 0; e < sc.electrons; e++) {
            const angle = (e * Math.PI * 2) / sc.electrons;
            const eMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), eMat);
            eMesh.position.set(Math.cos(angle) * sc.r, 0, Math.sin(angle) * sc.r);
            group.add(eMesh);
          }
        });
        break;
      }

      case 'molecule': {
        // Water Molecule H2O (Oxygen & 2 Hydrogens at 104.5°)
        const oxyMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });
        const oxyMesh = new THREE.Mesh(new THREE.SphereGeometry(1.2, 28, 28), oxyMat);
        registerMesh('oxygen_atom', oxyMesh);

        // Two Hydrogens
        const hMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 });
        const angle = (104.5 * Math.PI) / 360;
        const bondDist = 1.8;

        const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 20), hMat);
        h1.position.set(Math.sin(angle) * bondDist, -Math.cos(angle) * bondDist, 0);
        registerMesh('hydrogen_atoms', h1);

        const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 20), hMat);
        h2.position.set(-Math.sin(angle) * bondDist, -Math.cos(angle) * bondDist, 0);
        group.add(h2);

        // Covalent bond cylinders
        const bondMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4 });
        const b1Curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), h1.position]);
        const b1Mesh = new THREE.Mesh(new THREE.TubeGeometry(b1Curve, 12, 0.12, 8, false), bondMat);
        group.add(b1Mesh);

        const b2Curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), h2.position]);
        const b2Mesh = new THREE.Mesh(new THREE.TubeGeometry(b2Curve, 12, 0.12, 8, false), bondMat);
        group.add(b2Mesh);

        // Hydrogen bond bridges (dotted lines to nearby molecule)
        const hbMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });
        const hbMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 8), hbMat);
        hbMesh.position.set(0, 1.4, 0);
        registerMesh('hydrogen_bonds', hbMesh);
        break;
      }

      case 'projectile': {
        // Projectile Motion Trajectory & Vectors
        const launchMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 });
        const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 1.2, 16), launchMat);
        cannon.position.set(-4.0, -1.8, 0);
        cannon.rotation.z = -Math.PI / 4;
        registerMesh('launch_vector', cannon);

        // Parabolic arc curve
        const trajMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });
        const points: THREE.Vector3[] = [];
        for (let x = -4.0; x <= 4.0; x += 0.2) {
          const y = -1.8 + 4.0 * (1 - (x * x) / 16);
          points.push(new THREE.Vector3(x, y, 0));
        }
        const trajCurve = new THREE.CatmullRomCurve3(points);
        const trajMesh = new THREE.Mesh(new THREE.TubeGeometry(trajCurve, 64, 0.1, 12, false), trajMat);
        registerMesh('trajectory_parabola', trajMesh);

        // Apex Vertex Marker
        const apexMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2 });
        const apexMesh = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), apexMat);
        apexMesh.position.set(0, 2.2, 0);
        registerMesh('peak_vertex', apexMesh);

        // Impact point marker
        const impMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });
        const impMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.2, 16), impMat);
        impMesh.position.set(4.0, -1.8, 0);
        registerMesh('impact_range', impMesh);
        break;
      }

      case 'waves': {
        // Wave Optics: Transverse wave into triangular prism
        const waveMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.3 });
        const wavePts: THREE.Vector3[] = [];
        for (let x = -5.0; x <= -0.5; x += 0.1) {
          wavePts.push(new THREE.Vector3(x, Math.sin(x * 3) * 0.8, 0));
        }
        const waveCurve = new THREE.CatmullRomCurve3(wavePts);
        const waveMesh = new THREE.Mesh(new THREE.TubeGeometry(waveCurve, 64, 0.08, 10, false), waveMat);
        registerMesh('wave_crest_trough', waveMesh);

        // Triangular Prism (Glass)
        const prismMat = new THREE.MeshStandardMaterial({
          color: 0x8b5cf6,
          transparent: true,
          opacity: 0.6,
          roughness: 0.1
        });
        const prismGeo = new THREE.CylinderGeometry(1.8, 1.8, 2.4, 3);
        const prismMesh = new THREE.Mesh(prismGeo, prismMat);
        prismMesh.position.set(0.5, 0, 0);
        registerMesh('refraction_prism', prismMesh);

        // Dispersed Spectrum fan (ROYGBIV)
        const colors = [0xef4444, 0xf97316, 0xfacc15, 0x10b981, 0x06b6d4, 0x8b5cf6];
        colors.forEach((col, idx) => {
          const specMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 });
          const specPts = [
            new THREE.Vector3(1.4, 0, 0),
            new THREE.Vector3(4.5, 1.2 - idx * 0.5, 0)
          ];
          const specCurve = new THREE.CatmullRomCurve3(specPts);
          const specMesh = new THREE.Mesh(new THREE.TubeGeometry(specCurve, 12, 0.06, 8, false), specMat);
          registerMesh('spectral_dispersion', specMesh);
        });
        break;
      }

      case 'circuit': {
        // Electric Circuit Loop with Battery, Resistor & Switch
        const wireMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4 });

        // Battery
        const batMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });
        const batMesh = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.8, 0.8), batMat);
        batMesh.position.set(-3.0, 0, 0);
        registerMesh('dc_voltage_source', batMesh);

        // Resistor
        const resMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3 });
        const resMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.6, 16), resMat);
        resMesh.position.set(0, 1.8, 0);
        resMesh.rotation.z = Math.PI / 2;
        registerMesh('resistor_load', resMesh);

        // Switch
        const swMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 });
        const swMesh = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.3, 0.3), swMat);
        swMesh.position.set(0, -1.8, 0);
        registerMesh('switch_control', swMesh);

        // Conductive Wire loop
        const loopPts = [
          new THREE.Vector3(-3.0, 0, 0),
          new THREE.Vector3(-3.0, 1.8, 0),
          new THREE.Vector3(3.0, 1.8, 0),
          new THREE.Vector3(3.0, -1.8, 0),
          new THREE.Vector3(-3.0, -1.8, 0),
          new THREE.Vector3(-3.0, 0, 0)
        ];
        const loopCurve = new THREE.CatmullRomCurve3(loopPts);
        const loopMesh = new THREE.Mesh(new THREE.TubeGeometry(loopCurve, 64, 0.06, 8, true), wireMat);
        group.add(loopMesh);

        // Electron particles circulating loop
        const eCount = 60;
        const eGeo = new THREE.BufferGeometry();
        const ePos = new Float32Array(eCount * 3);
        for (let i = 0; i < eCount; i++) {
          const t = i / eCount;
          const pt = loopCurve.getPoint(t);
          ePos[i * 3] = pt.x;
          ePos[i * 3 + 1] = pt.y;
          ePos[i * 3 + 2] = pt.z;
        }
        eGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
        const ePtsMat = new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.16 });
        const ePts = new THREE.Points(eGeo, ePtsMat);
        registerMesh('electron_drift_current', ePts);
        particlesRef.current.push(ePts);
        break;
      }

      case 'solar': {
        // Heliocentric Solar System
        const sunMat = new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.7,
          roughness: 0.2
        });
        const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(1.4, 32, 32), sunMat);
        registerMesh('sun_core', sunMesh);

        // Planets configurations
        const planets = [
          { name: 'Mercury', r: 2.2, size: 0.2, color: 0x94a3b8, type: 'terrestrial_planets' },
          { name: 'Venus', r: 2.9, size: 0.35, color: 0xf59e0b, type: 'terrestrial_planets' },
          { name: 'Earth', r: 3.8, size: 0.38, color: 0x38bdf8, type: 'terrestrial_planets' },
          { name: 'Mars', r: 4.6, size: 0.25, color: 0xef4444, type: 'terrestrial_planets' },
          { name: 'Jupiter', r: 5.8, size: 0.9, color: 0xfb923c, type: 'gas_giants' },
          { name: 'Saturn', r: 7.2, size: 0.75, color: 0xfde047, type: 'gas_giants' }
        ];

        planets.forEach(pl => {
          // Orbit line
          const oGeo = new THREE.TorusGeometry(pl.r, 0.02, 8, 64);
          const oMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });
          const oMesh = new THREE.Mesh(oGeo, oMat);
          oMesh.rotation.x = Math.PI / 2;
          group.add(oMesh);

          // Planet sphere
          const pMat = new THREE.MeshStandardMaterial({ color: pl.color, roughness: 0.4 });
          const pMesh = new THREE.Mesh(new THREE.SphereGeometry(pl.size, 16, 16), pMat);
          pMesh.position.set(pl.r, 0, 0);
          registerMesh(pl.type, pMesh);
        });
        break;
      }

      case 'math_geometry': {
        // 3D Geometry: Coordinate axes, Platonic solid & Calculus volume
        const xMat = new THREE.MeshStandardMaterial({ color: 0xef4444 });
        const xMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.0, 12), xMat);
        xMesh.rotation.z = Math.PI / 2;
        registerMesh('cartesian_axes', xMesh);

        const yMat = new THREE.MeshStandardMaterial({ color: 0x10b981 });
        const yMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.0, 12), yMat);
        group.add(yMesh);

        const zMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6 });
        const zMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.0, 12), zMat);
        zMesh.rotation.x = Math.PI / 2;
        group.add(zMesh);

        // Platonic Regular Polyhedron (Icosahedron)
        const icoMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.3, wireframe: false });
        const icoMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 0), icoMat);
        icoMesh.position.set(-1.8, 1.2, 0);
        registerMesh('platonic_solids', icoMesh);

        // Calculus Solid of Revolution (Disk Method parabolic goblet)
        const revMat = new THREE.MeshStandardMaterial({
          color: 0x06b6d4,
          transparent: true,
          opacity: 0.7,
          roughness: 0.2
        });
        const revGeo = new THREE.ConeGeometry(1.4, 2.4, 32, 1, true);
        const revMesh = new THREE.Mesh(revGeo, revMat);
        revMesh.position.set(1.8, -0.6, 0);
        registerMesh('revolution_volume', revMesh);
        break;
      }

      case 'history_timeline': {
        // Historical 3D Globe with Timeline Epoch Rings
        const globeMat = new THREE.MeshStandardMaterial({
          color: 0x1e3a8a,
          roughness: 0.6,
          metalness: 0.1
        });
        const globeGeo = new THREE.SphereGeometry(2.4, 32, 32);
        const globeMesh = new THREE.Mesh(globeGeo, globeMat);
        group.add(globeMesh);

        // Epoch rings & milestone markers
        const milestones = [
          { id: 'indus_valley_milestone', color: 0xf59e0b, pos: [-1.2, 0.4, 1.4], title: 'Indus Valley' },
          { id: 'silk_road_trade', color: 0x06b6d4, pos: [0.8, 0.8, 1.2], title: 'Silk Road' },
          { id: 'renaissance_revolution', color: 0x10b981, pos: [-0.4, 1.2, 0.8], title: 'Renaissance' },
          { id: 'modern_space_era', color: 0x8b5cf6, pos: [0, 0, 1.6], title: 'Modern Era' }
        ];

        milestones.forEach(m => {
          const mMat = new THREE.MeshStandardMaterial({ color: m.color, emissive: m.color, emissiveIntensity: 0.5 });
          const mMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), mMat);
          mMesh.position.set(m.pos[0], m.pos[1], m.pos[2]);
          registerMesh(m.id, mMesh);
        });
        break;
      }
    }

    scene.add(group);
  };

  // Three.js Scene Setup & Render Loop
  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, zoomDistanceRef.current);
    cameraRef.current = camera;

    // 3. Renderer with local clipping support
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.localClippingEnabled = true;
    rendererRef.current = renderer;

    mountRef.current.replaceChildren(renderer.domElement);

    // 4. Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.0);
    dirLight1.position.set(5, 10, 7);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xa855f7, 1.2);
    dirLight2.position.set(-5, -5, -5);
    scene.add(dirLight2);

    // 5. Build 3D Model
    buildModel(scene, modelType);

    // 6. Animation & Projection Loop
    const animate = () => {
      frameIdRef.current = requestAnimationFrame(animate);

      const delta = clockRef.current.getDelta() * speed;

      // Handle Exploded View offsets vs Normal View
      const isExploded = viewMode === 'exploded';
      meshInitialPosMapRef.current.forEach((initPos, id) => {
        const mesh = meshesMapRef.current.get(id);
        const partConfig = config.parts.find(p => p.id === id);
        if (mesh && partConfig) {
          if (isExploded && partConfig.explodedOffset) {
            const target = initPos.clone().add(
              new THREE.Vector3(
                partConfig.explodedOffset[0] * explodeFactor,
                partConfig.explodedOffset[1] * explodeFactor,
                partConfig.explodedOffset[2] * explodeFactor
              )
            );
            mesh.position.lerp(target, 0.1);
          } else {
            mesh.position.lerp(initPos, 0.1);
          }
        }
      });

      // Handle Cross-Section clipping
      if (rendererRef.current) {
        if (viewMode === 'cross_section') {
          rendererRef.current.clippingPlanes = [clipPlaneRef.current];
        } else {
          rendererRef.current.clippingPlanes = [];
        }
      }

      // Smooth Orbit & Pan Updates
      if (dynamicGroupRef.current) {
        // Auto-rotate if playing and not dragging
        if (isPlaying && !isDraggingRef.current && viewMode !== 'quiz') {
          rotationRef.current.y += 0.005 * speed;
        }

        dynamicGroupRef.current.rotation.x = rotationRef.current.x;
        dynamicGroupRef.current.rotation.y = rotationRef.current.y;
        dynamicGroupRef.current.position.x = panOffsetRef.current.x;
        dynamicGroupRef.current.position.y = panOffsetRef.current.y;

        // Model specific dynamic pulses
        if (modelType === 'heart') {
          const beat = Math.sin(Date.now() * 0.006 * speed) * 0.06;
          dynamicGroupRef.current.scale.set(1 + beat, 1 + beat, 1 + beat);
        } else if (modelType === 'respiratory') {
          const breath = Math.sin(Date.now() * 0.003 * speed) * 0.08;
          dynamicGroupRef.current.scale.set(1 + breath, 1 + breath, 1 + breath);
        } else if (modelType === 'atom') {
          particlesRef.current.forEach(p => {
            p.rotation.y += 0.04 * speed;
          });
        }
      }

      // Compute 3D Projected Screen Coordinates for Pins / Leader Lines
      if (cameraRef.current && mountRef.current) {
        const currentPins: Array<{ id: string; name: string; color: string; x: number; y: number; visible: boolean }> = [];
        const canvasRect = mountRef.current.getBoundingClientRect();

        config.parts.forEach(part => {
          const mesh = meshesMapRef.current.get(part.id);
          if (mesh) {
            const worldPos = new THREE.Vector3();
            mesh.getWorldPosition(worldPos);

            const proj = worldPos.clone().project(cameraRef.current!);
            const isVisible = proj.z < 1 && proj.x >= -1.1 && proj.x <= 1.1 && proj.y >= -1.1 && proj.y <= 1.1;

            const x = ((proj.x + 1) * canvasRect.width) / 2;
            const y = ((-proj.y + 1) * canvasRect.height) / 2;

            currentPins.push({
              id: part.id,
              name: part.name,
              color: part.color,
              x,
              y,
              visible: isVisible
            });
          }
        });

        setProjectedPins(currentPins);
      }

      renderer.render(scene, camera);
    };

    animate();

    // 7. Resize Observer
    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (frameIdRef.current) {
        cancelAnimationFrame(frameIdRef.current);
      }
      renderer.dispose();
    };
  }, [modelType, viewMode, speed]);

  // Handle highlighted parts per stage or user click
  useEffect(() => {
    const activeStage = config.stages[currentStageIdx];
    const targetPartId = selectedPartId || activeStage?.highlightedPartId;

    meshesMapRef.current.forEach((obj, id) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        if (id === targetPartId) {
          obj.material.emissive.setHex(0xa855f7);
          obj.material.emissiveIntensity = 0.85;
        } else {
          obj.material.emissive.setHex(0x000000);
          obj.material.emissiveIntensity = 0;
        }
      }
    });
  }, [currentStageIdx, selectedPartId, config]);

  // Pointer Drag & Orbit Events (Left click: orbit, Right click: pan)
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button === 2) {
      isPanningRef.current = true;
    } else {
      isDraggingRef.current = true;
    }
    prevMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const dx = e.clientX - prevMousePosRef.current.x;
    const dy = e.clientY - prevMousePosRef.current.y;
    prevMousePosRef.current = { x: e.clientX, y: e.clientY };

    if (isDraggingRef.current) {
      rotationRef.current.y += dx * 0.01;
      rotationRef.current.x += dy * 0.01;
    } else if (isPanningRef.current) {
      panOffsetRef.current.x += dx * 0.015;
      panOffsetRef.current.y -= dy * 0.015;
    }
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
    isPanningRef.current = false;
  };

  // Raycasting Click to Select 3D Part
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mountRef.current || !cameraRef.current || !sceneRef.current) return;

    const rect = mountRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(x, y), cameraRef.current);

    if (dynamicGroupRef.current) {
      const intersects = raycaster.intersectObjects(dynamicGroupRef.current.children, true);
      if (intersects.length > 0) {
        const hit = intersects[0].object;
        let foundId = hit.name;
        if (!foundId && hit.parent && hit.parent.name) {
          foundId = hit.parent.name;
        }

        if (foundId) {
          // If Quiz Mode is active, check quiz answer
          if (viewMode === 'quiz') {
            handleQuizAnswer(foundId);
          } else {
            handlePartClick(foundId);
          }
        }
      }
    }
  };

  // Interactive 3D Quiz Logic
  const currentQuiz = config.quizQuestions[currentQuizIndex] || config.quizQuestions[0];

  const handleQuizAnswer = (clickedPartId: string) => {
    if (!currentQuiz) return;
    const isCorrect = clickedPartId === currentQuiz.targetPartId;
    setQuizAttempted(prev => prev + 1);

    if (isCorrect) {
      setQuizScore(prev => prev + 1);
      setQuizFeedback({
        isCorrect: true,
        message: currentQuiz.explanation
      });
      setSelectedPartId(clickedPartId);
    } else {
      const clickedPart = config.parts.find(p => p.id === clickedPartId);
      setQuizFeedback({
        isCorrect: false,
        message: `That's the ${clickedPart?.name || 'different part'}. ${currentQuiz.hint}`
      });
      setSelectedPartId(clickedPartId);
    }
  };

  const handleNextQuizQuestion = () => {
    setQuizFeedback(null);
    setShowQuizHint(false);
    setSelectedPartId(null);
    if (currentQuizIndex < config.quizQuestions.length - 1) {
      setCurrentQuizIndex(prev => prev + 1);
    } else {
      setCurrentQuizIndex(0); // Loop or finish
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    zoomDistanceRef.current = Math.min(24, Math.max(4, zoomDistanceRef.current + e.deltaY * 0.015));
    if (cameraRef.current) {
      cameraRef.current.position.z = zoomDistanceRef.current;
    }
  };

  const currentStage = config.stages[currentStageIdx];
  const activePart = config.parts.find(p => p.id === selectedPartId) || config.parts[0];

  // Filtered Parts for Search Drawer
  const filteredParts = useMemo(() => {
    if (!partsSearchQuery.trim()) return config.parts;
    const q = partsSearchQuery.toLowerCase();
    return config.parts.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.category.toLowerCase().includes(q) || 
      p.scientificRole.toLowerCase().includes(q)
    );
  }, [config.parts, partsSearchQuery]);

  return (
    <div className={`relative rounded-3xl overflow-hidden border border-purple-500/30 bg-slate-950 shadow-2xl flex flex-col ${className}`}>
      
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-slate-900/90 border-b border-purple-500/20 backdrop-blur-md z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-600/30 border border-purple-500/50 flex items-center justify-center text-purple-300">
            <Sparkles size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-yellow-950/80 border border-yellow-500/40 text-yellow-300">
                {config.badge}
              </span>
              <span className="text-[10px] font-bold text-slate-400">
                {config.category}
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-black text-white truncate max-w-sm sm:max-w-md">
              {config.title}
            </h3>
          </div>
        </div>

        {/* Model Selector Dropdown & Quick Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {onSelectModel && (
            <select
              value={modelType}
              onChange={(e) => onSelectModel(e.target.value as EducationalModelType)}
              className="bg-slate-950 border border-yellow-500/40 text-xs font-bold text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:border-yellow-400"
            >
              {Object.values(EDUCATIONAL_MODELS).map(m => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          )}

          {/* Parts Inspector Drawer Button */}
          <button
            onClick={() => setIsPartsDrawerOpen(!isPartsDrawerOpen)}
            className={`p-2 rounded-xl border transition text-xs flex items-center gap-1.5 ${
              isPartsDrawerOpen 
                ? 'bg-yellow-400 border-yellow-300 text-slate-950 font-black shadow-lg shadow-yellow-500/25' 
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-yellow-300'
            }`}
            title="Open Searchable Parts & Tree Inspector"
          >
            <Search size={14} />
            <span className="hidden sm:inline font-bold">Parts ({config.parts.length})</span>
          </button>

          <button
            onClick={() => setShowLabels(!showLabels)}
            className={`p-2 rounded-xl border transition text-xs flex items-center gap-1.5 ${
              showLabels 
                ? 'bg-yellow-950/80 border-yellow-500 text-yellow-300 font-bold' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
            title="Toggle 3D anatomical labels"
          >
            {showLabels ? <Eye size={14} /> : <EyeOff size={14} />}
            <span className="hidden sm:inline font-bold">Labels</span>
          </button>

          <button
            onClick={() => setCameraView('reset')}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition text-xs"
            title="Reset 3D View"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* Mandatory 6-Mode Switcher Bar */}
      <div className="px-5 py-2.5 bg-slate-950/90 border-b border-yellow-500/20 flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-black uppercase tracking-wider text-yellow-400 mr-1 flex items-center gap-1">
            <Layers size={12} />
            Mode:
          </span>

          <button
            onClick={() => setViewMode('labeled')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 border ${
              viewMode === 'labeled'
                ? 'bg-yellow-400 border-yellow-300 text-slate-950 font-black shadow-md shadow-yellow-500/20'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-yellow-300'
            }`}
          >
            <Eye size={12} />
            <span>Labeled Model</span>
          </button>

          <button
            onClick={() => setViewMode('unlabeled')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 border ${
              viewMode === 'unlabeled'
                ? 'bg-yellow-400 border-yellow-300 text-slate-950 font-black shadow-md shadow-yellow-500/20'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-yellow-300'
            }`}
          >
            <HelpCircle size={12} />
            <span>Unlabeled Practice</span>
          </button>

          <button
            onClick={() => setViewMode('cross_section')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 border ${
              viewMode === 'cross_section'
                ? 'bg-yellow-400 border-yellow-300 text-slate-950 font-black shadow-md shadow-yellow-500/20'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-yellow-300'
            }`}
          >
            <Scissors size={12} />
            <span>Cross-Section</span>
          </button>

          <button
            onClick={() => setViewMode('exploded')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 border ${
              viewMode === 'exploded'
                ? 'bg-yellow-400 border-yellow-300 text-slate-950 font-black shadow-md shadow-yellow-500/20'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-yellow-300'
            }`}
          >
            <Box size={12} />
            <span>Exploded View</span>
          </button>

          <button
            onClick={() => setViewMode('animation')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 border ${
              viewMode === 'animation'
                ? 'bg-yellow-400 border-yellow-300 text-slate-950 font-black shadow-md shadow-yellow-500/20'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-yellow-300'
            }`}
          >
            <Play size={12} />
            <span>Animation</span>
          </button>

          <button
            onClick={() => setViewMode('quiz')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 border ${
              viewMode === 'quiz'
                ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-black shadow-md shadow-emerald-600/30'
                : 'bg-slate-900 border-slate-800 text-emerald-400 hover:text-white'
            }`}
          >
            <Trophy size={12} />
            <span>3D Quiz Mode</span>
          </button>
        </div>

        {/* Camera Angle Presets */}
        <div className="flex items-center gap-1 bg-slate-900/80 border border-slate-800 rounded-xl p-1 text-[10px] font-bold">
          <span className="text-slate-500 px-1 uppercase tracking-widest text-[9px]">View:</span>
          {(['front', 'top', 'side', 'iso'] as const).map(angle => (
            <button
              key={angle}
              onClick={() => setCameraView(angle)}
              className="px-2 py-0.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 capitalize transition"
            >
              {angle}
            </button>
          ))}
        </div>
      </div>

      {/* Exploded View Slider if active */}
      {viewMode === 'exploded' && (
        <div className="px-5 py-2 bg-yellow-950/40 border-b border-yellow-500/20 flex items-center justify-between gap-3 text-xs z-10 animate-in fade-in">
          <span className="font-bold text-yellow-300 flex items-center gap-1.5">
            <Box size={13} />
            Explosion Separation Distance:
          </span>
          <div className="flex items-center gap-3 flex-1 max-w-xs">
            <input
              type="range"
              min="0.2"
              max="2.5"
              step="0.1"
              value={explodeFactor}
              onChange={(e) => setExplodeFactor(parseFloat(e.target.value))}
              className="w-full accent-yellow-400 cursor-pointer"
            />
            <span className="font-mono text-yellow-200 text-xs w-8">{explodeFactor.toFixed(1)}x</span>
          </div>
        </div>
      )}

      {/* 3D Canvas Viewport */}
      <div 
        className="relative flex-1 min-h-[460px] sm:min-h-[540px] w-full cursor-grab active:cursor-grabbing select-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
        onClick={handleCanvasClick}
        onContextMenu={(e) => e.preventDefault()}
      >
        <div ref={mountRef} className="absolute inset-0 w-full h-full" />

        {/* 3D Projected Screen Labels & Leader Lines */}
        {showLabels && viewMode !== 'quiz' && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
            {projectedPins.map(pin => {
              if (!pin.visible) return null;
              const isSelected = selectedPartId === pin.id;
              const isUnlabeled = viewMode === 'unlabeled';
              const isRevealed = revealedPracticeParts[pin.id];

              return (
                <div
                  key={pin.id}
                  style={{
                    left: `${pin.x}px`,
                    top: `${pin.y}px`,
                    transform: 'translate(-50%, -50%)'
                  }}
                  className="absolute pointer-events-auto transition-transform hover:scale-110"
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePartClick(pin.id);
                    }}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black shadow-lg backdrop-blur-md flex items-center gap-1 border transition ${
                      isSelected
                        ? 'bg-yellow-400 border-white text-slate-950 font-black scale-110 ring-2 ring-yellow-300'
                        : isUnlabeled && !isRevealed
                          ? 'bg-slate-900/90 border-yellow-500/50 text-yellow-300 hover:bg-yellow-400 hover:text-slate-950'
                          : 'bg-black/80 border-yellow-500/40 text-slate-200 hover:text-white hover:border-yellow-400'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: pin.color }} />
                    <span>{isUnlabeled && !isRevealed ? '?' : pin.name}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Interactive 3D Quiz HUD Overlay */}
        {viewMode === 'quiz' && currentQuiz && (
          <div className="absolute top-4 left-4 right-4 z-20 pointer-events-auto flex justify-center">
            <div className="max-w-xl w-full p-4 rounded-3xl bg-slate-950/95 border border-emerald-500/50 backdrop-blur-xl shadow-2xl space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-emerald-600/30 border border-emerald-500/50 flex items-center justify-center text-emerald-300">
                    <Trophy size={14} />
                  </div>
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-300">
                    3D Anatomical Challenge: Question {currentQuizIndex + 1} of {config.quizQuestions.length}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-white">
                  <span>Score: {quizScore}/{quizAttempted}</span>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm font-extrabold text-white">
                  {currentQuiz.prompt}
                </p>
                <p className="text-[11px] text-slate-400">
                  Click directly on the corresponding 3D structure or select from the list below.
                </p>
              </div>

              {/* Quiz Feedback Card */}
              {quizFeedback && (
                <div className={`p-3 rounded-2xl border text-xs leading-relaxed animate-in fade-in ${
                  quizFeedback.isCorrect 
                    ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200' 
                    : 'bg-rose-950/80 border-rose-500/50 text-rose-200'
                }`}>
                  <div className="flex items-center gap-1.5 font-bold mb-1">
                    {quizFeedback.isCorrect ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                    <span>{quizFeedback.isCorrect ? 'Correct identification!' : 'Incorrect part!'}</span>
                  </div>
                  <p>{quizFeedback.message}</p>
                </div>
              )}

              {/* Show Hint & Next Controls */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  onClick={() => setShowQuizHint(!showQuizHint)}
                  className="px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-bold text-slate-400 hover:text-white"
                >
                  {showQuizHint ? currentQuiz.hint : 'Need a Hint?'}
                </button>

                {quizFeedback && (
                  <button
                    onClick={handleNextQuizQuestion}
                    className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-emerald-500/30"
                  >
                    <span>Next Challenge</span>
                    <ArrowRight size={13} className="stroke-[3]" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Selected Part Detail Card Overlay */}
        {selectedPartId && activePart && (
          <div className="absolute top-4 right-4 z-20 max-w-xs sm:max-w-sm p-4 rounded-3xl bg-slate-950/95 border border-yellow-500/50 backdrop-blur-xl shadow-2xl text-left space-y-2.5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: activePart.color }} />
                <div>
                  <span className="text-[9px] uppercase tracking-wider font-extrabold text-yellow-400 block">
                    {activePart.category}
                  </span>
                  <h4 className="text-xs sm:text-sm font-black text-white">{activePart.name}</h4>
                </div>
              </div>
              <button
                onClick={() => setSelectedPartId(null)}
                className="text-xs text-slate-400 hover:text-white font-mono p-1 rounded-lg bg-white/5"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1.5 text-[11px] text-slate-300 leading-relaxed">
              <div>
                <span className="font-bold text-slate-200">Definition: </span>
                <span>{activePart.definition}</span>
              </div>
              <div>
                <span className="font-bold text-slate-200">Function: </span>
                <span>{activePart.scientificRole}</span>
              </div>
              <div>
                <span className="font-bold text-slate-200">Location: </span>
                <span>{activePart.location}</span>
              </div>
            </div>

            <div className="p-2.5 rounded-2xl bg-yellow-950/60 border border-yellow-500/30 text-[10px] text-yellow-200 font-mono">
              <span className="font-bold text-yellow-300 block mb-0.5">High-Yield Exam / MDCAT Fact:</span>
              {activePart.formulaOrFact}
            </div>
          </div>
        )}

        {/* Live Synchronized Caption Bar */}
        <div className="absolute bottom-4 left-4 right-4 z-10 pointer-events-none flex justify-center">
          <div className="max-w-2xl px-4 py-2.5 rounded-2xl bg-black/85 border border-yellow-500/40 backdrop-blur-md text-center shadow-2xl pointer-events-auto">
            <span className="text-[10px] font-black uppercase tracking-wider text-yellow-400 block">
              {currentStage?.title}
            </span>
            <p className="text-xs font-medium text-slate-200 mt-0.5 leading-snug">
              {currentStage?.actionDescription}
            </p>
          </div>
        </div>

        {/* Slide-out Searchable Parts Drawer */}
        {isPartsDrawerOpen && (
          <div className="absolute inset-y-0 left-0 w-80 max-w-[85%] bg-slate-950/95 border-r border-yellow-500/30 backdrop-blur-xl z-30 p-4 flex flex-col space-y-3 shadow-2xl animate-in slide-in-from-left">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
              <div className="flex items-center gap-2">
                <BookOpen size={16} className="text-yellow-400" />
                <h4 className="text-xs font-black uppercase tracking-wider text-white">
                  Parts & Subparts Tree
                </h4>
              </div>
              <button
                onClick={() => setIsPartsDrawerOpen(false)}
                className="text-xs text-slate-400 hover:text-white p-1 rounded-lg bg-white/5"
              >
                ✕
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                value={partsSearchQuery}
                onChange={(e) => setPartsSearchQuery(e.target.value)}
                placeholder="Search parts, layers, valves..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-yellow-400"
              />
            </div>

            {/* Hierarchical Parts Tree */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
              {config.hierarchy.map((grp) => {
                const groupParts = config.parts.filter(p => grp.partIds.includes(p.id));
                if (groupParts.length === 0) return null;

                return (
                  <div key={grp.category} className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-yellow-400 block px-1">
                      {grp.category}
                    </span>
                    <div className="space-y-1">
                      {groupParts.map(p => (
                        <button
                          key={p.id}
                          onClick={() => handlePartClick(p.id)}
                          className={`w-full text-left p-2 rounded-xl border transition flex items-center justify-between gap-2 ${
                            selectedPartId === p.id
                              ? 'bg-yellow-400 border-yellow-300 text-slate-950 font-black shadow-md'
                              : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                            <span className="truncate font-bold">{p.name}</span>
                          </div>
                          <ChevronRight size={13} className="text-slate-500 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* Stage Navigation & Voice Controls Bar */}
      <div className="p-4 sm:p-5 bg-slate-900 border-t border-yellow-500/20 space-y-4">
        
        {/* Stage Timeline Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {config.stages.map((stg, idx) => (
            <button
              key={stg.stageNumber}
              onClick={() => {
                setCurrentStageIdx(idx);
                setSelectedPartId(null);
                stopNarration();
              }}
              className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-1 ${
                currentStageIdx === idx
                  ? 'bg-yellow-950/80 border-yellow-500 text-yellow-200 shadow-lg shadow-yellow-950 font-bold'
                  : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:text-yellow-300 hover:bg-slate-800/60'
              }`}
            >
              <span className="text-[10px] uppercase tracking-wider text-yellow-400 font-black">
                Stage {stg.stageNumber}
              </span>
              <span className="text-xs font-semibold truncate w-full">
                {stg.title.split(':')[1] || stg.title}
              </span>
            </button>
          ))}
        </div>

        {/* Player Controls & Narration */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/5">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black transition flex items-center gap-1.5 text-xs shadow-lg shadow-yellow-500/25"
              title={isPlaying ? 'Pause animation' : 'Play animation'}
            >
              {isPlaying ? <Pause size={14} className="stroke-[2.5]" /> : <Play size={14} className="stroke-[2.5]" />}
              <span>{isPlaying ? 'Pause' : 'Resume'}</span>
            </button>

            <button
              onClick={() => {
                setCurrentStageIdx(prev => Math.max(0, prev - 1));
                stopNarration();
              }}
              disabled={currentStageIdx === 0}
              className="p-2.5 rounded-xl bg-slate-800 disabled:opacity-40 text-slate-300 hover:text-white text-xs font-bold transition"
            >
              <ChevronLeft size={14} />
            </button>

            <button
              onClick={() => {
                setCurrentStageIdx(prev => Math.min(config.stages.length - 1, prev + 1));
                stopNarration();
              }}
              disabled={currentStageIdx === config.stages.length - 1}
              className="p-2.5 rounded-xl bg-slate-800 disabled:opacity-40 text-slate-300 hover:text-white text-xs font-bold transition"
            >
              <ChevronRight size={14} />
            </button>

            {/* Speed toggle */}
            <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl p-1 text-[11px] font-bold">
              {[0.5, 1, 1.5].map(s => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  className={`px-2 py-1 rounded-lg transition ${
                    speed === s ? 'bg-yellow-400 text-slate-950 font-black' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>

          {/* AI Voice Narration Button */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePlayNarration}
              className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-2 transition shadow-lg ${
                isSpeaking
                  ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30 animate-pulse'
                  : 'bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 shadow-yellow-500/25'
              }`}
            >
              {isSpeaking ? <VolumeX size={14} /> : <Volume2 size={14} className="stroke-[2.5]" />}
              <span>{isSpeaking ? 'Stop Narration' : 'Play Voice Narration'}</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
