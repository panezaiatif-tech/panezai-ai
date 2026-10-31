// Comprehensive Scientific & Historical 3D Educational Lab Data
// Complies with PANEZAI AI Science Lab Standards & MDCAT / PMDC / University Curricula

export type EducationalModelType = 
  | 'heart'
  | 'brain'
  | 'cell'
  | 'plant_cell'
  | 'mitosis'
  | 'dna'
  | 'kidney'
  | 'neuron'
  | 'muscle_tissue'
  | 'bone_tissue'
  | 'respiratory'
  | 'digestive'
  | 'atom'
  | 'molecule'
  | 'projectile'
  | 'waves'
  | 'circuit'
  | 'solar'
  | 'math_geometry'
  | 'history_timeline';

export interface EducationalPart {
  id: string;
  name: string;
  category: string;
  scientificRole: string;
  definition: string;
  location: string;
  importance: string;
  formulaOrFact: string;
  color: string;
  subparts?: string[];
  meshPosition?: [number, number, number];
  explodedOffset?: [number, number, number];
}

export interface ModelHierarchyGroup {
  category: string;
  description: string;
  partIds: string[];
}

export interface ModelStage {
  stageNumber: number;
  title: string;
  actionDescription: string;
  narrationText: string;
  highlightedPartId?: string;
}

export interface ModelQuizQuestion {
  id: number;
  prompt: string;
  targetPartId: string;
  hint: string;
  explanation: string;
}

export interface EducationalModelConfig {
  id: EducationalModelType;
  title: string;
  subject: string;
  category: 'Biology & Medical' | 'Physics & Chemistry' | 'Math & Astronomy' | 'History & Social';
  badge: string;
  shortDescription: string;
  overviewSummary: string;
  parts: EducationalPart[];
  hierarchy: ModelHierarchyGroup[];
  stages: ModelStage[];
  quizQuestions: ModelQuizQuestion[];
}

export const EDUCATIONAL_MODELS: Record<EducationalModelType, EducationalModelConfig> = {
  heart: {
    id: 'heart',
    title: 'Human Heart: 4 Chambers, Valves & Conduction Pathway',
    subject: 'Biology (Cardiovascular Physiology)',
    category: 'Biology & Medical',
    badge: 'MDCAT / PMDC High-Yield',
    shortDescription: 'Realistic 3D human heart showing systole/diastole, 4 valves, cardiac conduction, and oxygenated vs deoxygenated blood pathways.',
    overviewSummary: 'The human heart is a hollow, muscular, 4-chambered pump located in the middle mediastinum. It circulates 5-6 liters of blood per minute through dual circuits: the pulmonary circuit for oxygenation in the lungs, and the systemic circuit delivering oxygen and vital nutrients to the entire body.',
    parts: [
      {
        id: 'left_ventricle',
        name: 'Left Ventricle',
        category: 'Cardiac Chambers',
        definition: 'The thickest muscular chamber of the heart forming the cardiac apex.',
        scientificRole: 'Generates high systolic pressure (120 mmHg) to pump oxygen-rich blood into the aorta and systemic circulation.',
        location: 'Antero-inferior aspect of the heart, forming the apex and diaphragmatic surface.',
        importance: 'Primary determinant of cardiac output and blood pressure. Myocardial infarction most commonly compromises this chamber.',
        formulaOrFact: 'Wall thickness is 10-15 mm (3x thicker than right ventricle) to overcome total systemic vascular resistance.',
        color: '#ef4444',
        meshPosition: [-0.9, -1.3, 0],
        explodedOffset: [-1.2, -1.0, 0]
      },
      {
        id: 'right_ventricle',
        name: 'Right Ventricle',
        category: 'Cardiac Chambers',
        definition: 'Triangular, thinner-walled chamber that receives venous blood from the right atrium.',
        scientificRole: 'Ejects deoxygenated blood through the pulmonary valve into the pulmonary trunk at low pressure (~25 mmHg).',
        location: 'Anterior-most surface of the heart, immediately posterior to the sternum.',
        importance: 'Essential for pulmonary circulation; hypertrophy occurs in pulmonary hypertension and cor pulmonale.',
        formulaOrFact: 'Crescent-shaped cavity wrapped around the conical left ventricle; wall thickness 3-5 mm.',
        color: '#3b82f6',
        meshPosition: [1.1, -1.0, 0.3],
        explodedOffset: [1.2, -0.8, 0.3]
      },
      {
        id: 'left_atrium',
        name: 'Left Atrium',
        category: 'Cardiac Chambers',
        definition: 'Thin-walled posterior chamber receiving oxygenated pulmonary venous return.',
        scientificRole: 'Collects oxygenated blood from the four pulmonary veins and transfers it across the mitral valve into the left ventricle.',
        location: 'Base of the heart posteriorly, anterior to the esophagus and thoracic aorta.',
        importance: 'Dilatation is frequently caused by mitral stenosis and precipitates atrial fibrillation.',
        formulaOrFact: 'Smooth-walled chamber derived embryologically from the incorporation of pulmonary vein buds.',
        color: '#f87171',
        meshPosition: [-1.0, 1.1, -0.2],
        explodedOffset: [-1.0, 1.2, -0.4]
      },
      {
        id: 'right_atrium',
        name: 'Right Atrium',
        category: 'Cardiac Chambers',
        definition: 'Chamber receiving deoxygenated systemic venous return from the superior and inferior vena cava.',
        scientificRole: 'Serves as venous reservoir; houses the primary cardiac pacemaker (Sinoatrial node).',
        location: 'Right upper border of the cardiac silhouette.',
        importance: 'Houses SA and AV nodes; central venous pressure (CVP) is measured here (normally 2-8 mmHg).',
        formulaOrFact: 'Contains the pectinate muscles, crista terminalis, and the fossa ovalis (remnant of foramen ovale).',
        color: '#60a5fa',
        meshPosition: [1.2, 0.9, -0.1],
        explodedOffset: [1.2, 1.0, -0.2]
      },
      {
        id: 'interventricular_septum',
        name: 'Interventricular Septum',
        category: 'Septal Dividers',
        definition: 'Stout muscular and membranous wall separating the left and right ventricles.',
        scientificRole: 'Prevents mixing of high-pressure oxygenated and low-pressure deoxygenated blood; transmits the bundle of His branches.',
        location: 'Central midline dividing both ventricles.',
        importance: 'Ventricular Septal Defect (VSD) is the most common congenital heart anomaly in newborns.',
        formulaOrFact: 'Composed of a thick muscular inferior part and a thin membranous superior part near aortic root.',
        color: '#f43f5e',
        meshPosition: [0.1, -0.9, 0],
        explodedOffset: [0, -0.4, 0]
      },
      {
        id: 'mitral_valve',
        name: 'Mitral (Bicuspid) Valve',
        category: 'Atrioventricular Valves',
        definition: 'Dual-cusped valve guarding the left atrioventricular orifice.',
        scientificRole: 'Opens during ventricular diastole to allow blood filling; snaps shut during systole to prevent backflow.',
        location: 'Between left atrium and left ventricle.',
        importance: 'Mitral regurgitation and mitral valve prolapse (MVP) produce systolic murmurs heard at cardiac apex.',
        formulaOrFact: 'Only bicuspid valve in normal heart; supported by anterior and posterior papillary muscles.',
        color: '#fb7185',
        meshPosition: [-0.6, 0.1, 0.2],
        explodedOffset: [-0.6, 0.4, 0.4]
      },
      {
        id: 'tricuspid_valve',
        name: 'Tricuspid Valve',
        category: 'Atrioventricular Valves',
        definition: 'Three-cusped atrioventricular valve on the right side of the heart.',
        scientificRole: 'Prevents regurgitation of deoxygenated blood from right ventricle into right atrium during systole.',
        location: 'Between right atrium and right ventricle.',
        importance: 'Endocarditis in IV drug users most frequently attacks the tricuspid valve.',
        formulaOrFact: 'Has anterior, posterior, and septal cusps anchored via chordae tendineae.',
        color: '#93c5fd',
        meshPosition: [0.6, 0.1, 0.3],
        explodedOffset: [0.6, 0.4, 0.5]
      },
      {
        id: 'aortic_valve',
        name: 'Aortic Semilunar Valve',
        category: 'Semilunar Valves',
        definition: 'Tri-leaflet semilunar valve situated at the base of the ascending aorta.',
        scientificRole: 'Opens during left ventricular systole; closes during diastole producing the second heart sound (S2).',
        location: 'Root of ascending aorta, central base of heart.',
        importance: 'Aortic stenosis causes syncope, angina, and dyspnea; calcification is common with advancing age.',
        formulaOrFact: 'Behind its cusps lie the sinuses of Valsalva, from which the left and right coronary arteries originate.',
        color: '#fca5a5',
        meshPosition: [-0.2, 0.7, 0.3],
        explodedOffset: [-0.2, 1.2, 0.6]
      },
      {
        id: 'pulmonary_valve',
        name: 'Pulmonary Semilunar Valve',
        category: 'Semilunar Valves',
        definition: 'Three-leaflet semilunar valve guarding the exit of the right ventricle.',
        scientificRole: 'Prevents backflow from the pulmonary trunk into the right ventricle during diastole.',
        location: 'Apex of the infundibulum (conus arteriosus) of the right ventricle.',
        importance: 'Pulmonary stenosis occurs in Tetralogy of Fallot, reducing pulmonary arterial perfusion.',
        formulaOrFact: 'Lacks chordae tendineae; closure contributes to the pulmonary component of S2 (P2).',
        color: '#67e8f9',
        meshPosition: [0.3, 0.9, 0.5],
        explodedOffset: [0.3, 1.4, 0.8]
      },
      {
        id: 'aorta',
        name: 'Aorta & Major Branches',
        category: 'Great Vessels',
        definition: 'The largest arterial vessel in the human body, arising from the left ventricle.',
        scientificRole: 'Carries oxygenated blood under pulsatile systolic pressure to every capillary bed in the systemic circuit.',
        location: 'Arches superiorly and posteriorly over the pulmonary trunk from the heart base.',
        importance: 'Major branches (Brachiocephalic, Left Common Carotid, Left Subclavian) nourish the brain and upper limbs.',
        formulaOrFact: 'Possesses dense elastic lamellae in tunica media (Windkessel effect) smoothing pulsatile blood velocity.',
        color: '#dc2626',
        meshPosition: [0.1, 2.2, -0.1],
        explodedOffset: [0.1, 2.0, -0.4]
      },
      {
        id: 'pulmonary_artery',
        name: 'Pulmonary Trunk & Arteries',
        category: 'Great Vessels',
        definition: 'Vascular trunk that bifurcates into the left and right pulmonary arteries.',
        scientificRole: 'Carries deoxygenated blood from the right ventricle directly into the alveolar capillary beds for gas exchange.',
        location: 'Arises anterior to ascending aorta, curves beneath aortic arch.',
        importance: 'Only adult artery carrying deoxygenated blood; site of life-threatening saddle pulmonary embolism.',
        formulaOrFact: 'Connected to aortic arch via ligamentum arteriosum (remnant of fetal ductus arteriosus).',
        color: '#2563eb',
        meshPosition: [-0.4, 1.8, 0.3],
        explodedOffset: [-0.6, 1.8, 0.6]
      },
      {
        id: 'superior_vena_cava',
        name: 'Superior & Inferior Vena Cava',
        category: 'Great Vessels',
        definition: 'Massive systemic veins returning deoxygenated blood from the upper and lower body.',
        scientificRole: 'Deliver total systemic venous return into the right atrium without valves.',
        location: 'Superior vena cava enters superior right atrium; IVC penetrates diaphragm into inferior right atrium.',
        importance: 'Obstruction leads to Superior Vena Cava (SVC) syndrome (facial edema and distended neck veins).',
        formulaOrFact: 'SVC receives the azygos vein; IVC is the largest vein in the body by volume.',
        color: '#1d4ed8',
        meshPosition: [1.6, 2.0, -0.3],
        explodedOffset: [1.8, 2.0, -0.5]
      },
      {
        id: 'chordae_tendineae',
        name: 'Chordae Tendineae & Papillary Muscles',
        category: 'Subvalvular Apparatus',
        definition: 'Inelastic fibrous cords connecting ventricular papillary muscles to AV valve leaflets.',
        scientificRole: 'Tethers valve leaflets during ventricular systole to prevent prolapse or eversion into the atria.',
        location: 'Within left and right ventricular lumens attached to muscular trabeculae.',
        importance: 'Rupture following acute myocardial infarction causes catastrophic acute mitral regurgitation and cardiogenic shock.',
        formulaOrFact: 'Commonly known as "heart strings"; withstands peak systolic pressures up to 140 mmHg.',
        color: '#fef08a',
        meshPosition: [-0.4, -0.8, 0.4],
        explodedOffset: [-0.4, -0.8, 0.8]
      },
      {
        id: 'myocardium',
        name: 'Myocardium (Cardiac Muscle Wall)',
        category: 'Heart Wall Layers',
        definition: 'The thick, striated, involuntary muscular middle layer of the heart wall.',
        scientificRole: 'Contains cardiomyocytes with intercalated discs and gap junctions that contract rhythmically as a syncytium.',
        location: 'Sandwiched between inner endocardium and outer visceral pericardium (epicardium).',
        importance: 'Damaged irreversibly during myocardial infarction (heart attack) due to coronary occlusion.',
        formulaOrFact: 'Features spiraling muscle bundles maximizing ejection fraction (normal EF = 55% - 70%).',
        color: '#b91c1c',
        meshPosition: [-1.4, -0.8, -0.2],
        explodedOffset: [-1.8, -1.0, -0.4]
      },
      {
        id: 'coronary_arteries',
        name: 'Coronary Arteries & Cardiac Veins',
        category: 'Vascular Perfusion',
        definition: 'Arterial network originating from aortic sinuses of Valsalva that supplies the heart muscle.',
        scientificRole: 'Supplies high-oxygen arterial blood to the myocardium, mostly during ventricular diastole.',
        location: 'In the atrioventricular and interventricular sulci on epicardial surface.',
        importance: 'Atherosclerotic plaques in the Left Anterior Descending (LAD) "widow maker" artery cause fatal myocardial infarctions.',
        formulaOrFact: 'Heart extracts ~70-80% of arterial oxygen even at rest, far higher than skeletal muscle (~25%).',
        color: '#f59e0b',
        meshPosition: [0.4, -0.2, 0.8],
        explodedOffset: [0.5, -0.2, 1.3]
      },
      {
        id: 'sa_node_conduction',
        name: 'Sinoatrial (SA) Node & Conduction System',
        category: 'Electrical Conduction',
        definition: 'Specialized cardiac pacemaker cells in the right atrium generating spontaneous action potentials.',
        scientificRole: 'Initiates electrical heartbeat (60-100 bpm) through SA node, AV node, bundle of His, and Purkinje fibers.',
        location: 'Junction of superior vena cava and upper right atrium.',
        importance: 'Dysfunction causes sick sinus syndrome or complete heart block requiring an electronic pacemaker.',
        formulaOrFact: 'Phase 4 pacemaker depolarization is driven by "funny" sodium currents (If) and T-type calcium channels.',
        color: '#a855f7',
        meshPosition: [1.3, 1.6, 0.1],
        explodedOffset: [1.5, 1.8, 0.3]
      }
    ],
    hierarchy: [
      { category: 'Cardiac Chambers', description: 'Four muscular chambers powering dual circulation', partIds: ['left_ventricle', 'right_ventricle', 'left_atrium', 'right_atrium'] },
      { category: 'Septal Dividers', description: 'Internal muscular barriers preventing deoxygenated/oxygenated mixing', partIds: ['interventricular_septum'] },
      { category: 'Atrioventricular Valves', description: 'Flaps preventing backflow from ventricles into atria', partIds: ['mitral_valve', 'tricuspid_valve'] },
      { category: 'Semilunar Valves', description: 'Outflow valves opening into great arterial trunks', partIds: ['aortic_valve', 'pulmonary_valve'] },
      { category: 'Great Vessels', description: 'Major vascular conduits entering and exiting the heart', partIds: ['aorta', 'pulmonary_artery', 'superior_vena_cava'] },
      { category: 'Subvalvular Apparatus', description: 'Muscular anchors and fibrous cords stabilizing AV valves', partIds: ['chordae_tendineae'] },
      { category: 'Heart Wall Layers', description: 'Contractile muscular and lining layers of cardiac wall', partIds: ['myocardium'] },
      { category: 'Vascular Perfusion', description: 'Epicardial arterial network feeding cardiomyocytes', partIds: ['coronary_arteries'] },
      { category: 'Electrical Conduction', description: 'Intrinsic pacemaker and rapid Purkinje conduction network', partIds: ['sa_node_conduction'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Ventricular Diastole (Isovolumetric Relaxation & Rapid Filling)',
        actionDescription: 'Ventricles relax; pressure drops below atria. AV valves fly open and blood floods the ventricular chambers.',
        narrationText: 'During ventricular diastole, the myocardium relaxes. Venous blood fills both atria. As atrial pressure exceeds ventricular pressure, the tricuspid and mitral valves open, allowing 70% of ventricular filling to occur passively before atrial kick.',
        highlightedPartId: 'right_atrium'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Atrial Systole & AV Node Delay',
        actionDescription: 'Atria contract, squeezing final 20-30% volume into ventricles. SA node impulse pauses at AV node for 0.1s.',
        narrationText: 'The Sinoatrial node depolarizes both atria. The electrical impulse travels to the Atrioventricular node, where it is briefly delayed by 100 milliseconds to guarantee complete ventricular filling before contraction commences.',
        highlightedPartId: 'sa_node_conduction'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Isovolumetric Ventricular Contraction (S1 "LUB")',
        actionDescription: 'Ventricles begin contracting violently. AV valves snap shut, producing the first heart sound.',
        narrationText: 'Purkinje fibers trigger massive ventricular depolarization. Intraventricular pressure skyrockets. The mitral and tricuspid valves snap shut with the first heart sound, LUB, preventing regurgitation as pressure builds.',
        highlightedPartId: 'mitral_valve'
      },
      {
        stageNumber: 4,
        title: 'Stage 4: Ventricular Systolic Ejection & Semilunar Closure (S2 "DUB")',
        actionDescription: 'Aortic and pulmonary valves open; blood surges into aorta and pulmonary arteries. Semilunars shut producing S2.',
        narrationText: 'Left ventricular pressure surpasses 80 mmHg aortic pressure. The aortic and pulmonary semilunar valves open, ejecting blood into systemic and pulmonary circulation. As ventricles relax, backpressure snaps semilunar valves shut with heart sound S2, DUB.',
        highlightedPartId: 'aorta'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the thickest muscular chamber responsible for pumping oxygen-rich blood into the aorta.',
        targetPartId: 'left_ventricle',
        hint: 'Look for the thick apex chamber on the anatomical left side.',
        explanation: 'Correct! The Left Ventricle has a muscular wall 10-15 mm thick to generate 120 mmHg systolic pressure for the entire body.'
      },
      {
        id: 2,
        prompt: 'Click on the intrinsic natural pacemaker of the heart that initiates rhythmic action potentials.',
        targetPartId: 'sa_node_conduction',
        hint: 'Located in the superior wall of the right atrium near the entrance of the superior vena cava.',
        explanation: 'Correct! The Sinoatrial (SA) Node fires spontaneous action potentials at 60-100 beats per minute.'
      },
      {
        id: 3,
        prompt: 'Select the valve with only two cusps that guards the left atrioventricular orifice.',
        targetPartId: 'mitral_valve',
        hint: 'Also known as the bicuspid valve, situated between the left atrium and left ventricle.',
        explanation: 'Correct! The Mitral (bicuspid) valve prevents backflow of oxygenated blood into the left atrium during ventricular systole.'
      },
      {
        id: 4,
        prompt: 'Locate the great arterial trunk carrying deoxygenated blood from the right ventricle toward the lungs.',
        targetPartId: 'pulmonary_artery',
        hint: 'Blue-colored arterial trunk crossing anteriorly to the aorta.',
        explanation: 'Correct! The Pulmonary Trunk is the only adult artery carrying oxygen-poor blood.'
      }
    ]
  },

  brain: {
    id: 'brain',
    title: 'Human Brain: Functional Lobes, Deep Nuclei & Brainstem',
    subject: 'Neuroscience & Human Anatomy',
    category: 'Biology & Medical',
    badge: 'Neuroscience Core',
    shortDescription: 'Interactive 3D model of the human brain highlighting cerebral lobes, cerebellum, brainstem, thalamus, and ventricles.',
    overviewSummary: 'The human brain contains approximately 86 billion neurons and trillions of synaptic connections. It is divided into the cerebrum (telencephalon), diencephalon (thalamus/hypothalamus), cerebellum, and brainstem (midbrain, pons, medulla oblongata), orchestrating conscious thought, motor control, sensory processing, and autonomic life support.',
    parts: [
      {
        id: 'frontal_lobe',
        name: 'Frontal Lobe & Prefrontal Cortex',
        category: 'Cerebral Lobes',
        definition: 'Anterior-most region of the cerebral hemispheres extending back to the central sulcus.',
        scientificRole: 'Governs executive cognition, reasoning, working memory, voluntary motor execution (precentral gyrus), and speech production (Broca area).',
        location: 'Anterior cranial fossa, superior to the orbits.',
        importance: 'Damage causes personality alterations, disinhibition, executive dysfunction, or expressive (Broca) aphasia.',
        formulaOrFact: 'Comprises approximately 35% of the total human cerebral cortex volume, larger than in any other primate.',
        color: '#a855f7',
        meshPosition: [0, 0.9, 1.4],
        explodedOffset: [0, 0.8, 1.2]
      },
      {
        id: 'parietal_lobe',
        name: 'Parietal Lobe & Somatosensory Strip',
        category: 'Cerebral Lobes',
        definition: 'Superior-posterior cortical region behind the central sulcus and above the lateral fissure.',
        scientificRole: 'Integrates somatosensory information (tactile sensation, proprioception, temperature, pain) and spatial 3D awareness.',
        location: 'Underneath the parietal bones between the frontal and occipital lobes.',
        importance: 'Houses the primary somatosensory homunculus; non-dominant lesions cause contralateral hemispatial neglect.',
        formulaOrFact: 'Essential for stereognosis (identifying objects by touch) and spatial navigation.',
        color: '#06b6d4',
        meshPosition: [0, 1.7, -0.4],
        explodedOffset: [0, 1.4, -0.3]
      },
      {
        id: 'temporal_lobe',
        name: 'Temporal Lobe & Auditory Cortex',
        category: 'Cerebral Lobes',
        definition: 'Lateral cortical lobe lying inferior to the Sylvian (lateral) fissure.',
        scientificRole: 'Processes auditory signals, receptive language comprehension (Wernicke area), facial recognition, and episodic memory.',
        location: 'Middle cranial fossa, lateral to the sphenoid wing.',
        importance: 'Damage to dominant Wernicke area causes receptive aphasia; medial temporal lobe houses the hippocampus.',
        formulaOrFact: 'Contains primary auditory cortex (Brodmann areas 41 & 42) organized tonotopically by sound frequencies.',
        color: '#eab308',
        meshPosition: [1.7, -0.3, 0.4],
        explodedOffset: [1.6, -0.2, 0.3]
      },
      {
        id: 'occipital_lobe',
        name: 'Occipital Lobe & Visual Cortex',
        category: 'Cerebral Lobes',
        definition: 'Posterior-most cortical region dedicated exclusively to visual computation.',
        scientificRole: 'Decodes visual input: orientation, retinotopic mapping, edge detection, color processing, and motion vectors.',
        location: 'Overlying the tentorium cerebelli in the posterior cranial fossa.',
        importance: 'Lesions cause contralateral homonymous hemianopia or cortical blindness with macular sparing.',
        formulaOrFact: 'Contains the calcarine sulcus housing the primary visual cortex (Brodmann area 17, V1, striate cortex).',
        color: '#ec4899',
        meshPosition: [0, 0.6, -1.9],
        explodedOffset: [0, 0.5, -1.5]
      },
      {
        id: 'cerebellum',
        name: 'Cerebellum ("Little Brain")',
        category: 'Hindbrain & Balance',
        definition: 'Cauliflower-like structure situated postero-inferior to the cerebral hemispheres.',
        scientificRole: 'Calibrates fine motor coordination, timing, balance, smooth pursuit, and learned procedural muscle memory.',
        location: 'Posterior cranial fossa beneath the tentorium cerebelli.',
        importance: 'Cerebellar strokes cause ipsilateral ataxia, intention tremor, dysdiadochokinesia, and nystagmus.',
        formulaOrFact: 'Houses over 50% of the entire brain neurons (chiefly granule and Purkinje cells) despite occupying only 10% of brain volume.',
        color: '#10b981',
        meshPosition: [0, -1.4, -1.2],
        explodedOffset: [0, -1.2, -1.0]
      },
      {
        id: 'brainstem',
        name: 'Brainstem (Midbrain, Pons, Medulla)',
        category: 'Life Support & Conduction',
        definition: 'Central stalk linking the diencephalon and cerebrum directly to the spinal cord.',
        scientificRole: 'Houses cranial nerve nuclei (III to XII) and autonomic centers controlling respiration, heart rate, and blood pressure.',
        location: 'Anterior to cerebellum, sitting atop the clivus.',
        importance: 'Brainstem death equals legal death; herniation through the foramen magnum compresses the respiratory center in medulla.',
        formulaOrFact: 'Consists of midbrain (superior/inferior colliculi), pons (bridge), and medulla oblongata (pyramids with corticospinal decussation).',
        color: '#f97316',
        meshPosition: [0, -2.4, -0.3],
        explodedOffset: [0, -1.8, 0]
      },
      {
        id: 'thalamus_hypothalamus',
        name: 'Thalamus & Hypothalamus',
        category: 'Deep Nuclei & Endocrine',
        definition: 'Deep paired ovoid masses surrounding the third ventricle.',
        scientificRole: 'Thalamus acts as the sensory relay switchboard for all senses except olfaction; hypothalamus regulates autonomic homeostasis and pituitary hormones.',
        location: 'Central core of the brain between the cerebral cortex and midbrain.',
        importance: 'Hypothalamus controls temperature, thirst, hunger, circadian rhythm (suprachiasmatic nucleus), and stress responses.',
        formulaOrFact: 'Hypothalamus releases releasing hormones (GnRH, TRH, CRH) controlling the anterior pituitary gland via hypophyseal portal system.',
        color: '#8b5cf6',
        meshPosition: [0, 0.1, 0],
        explodedOffset: [0, 0, 0.4]
      },
      {
        id: 'corpus_callosum',
        name: 'Corpus Callosum & Ventricles',
        category: 'Interhemispheric & Fluid',
        definition: 'Thick C-shaped white matter commissural tract connecting both cerebral hemispheres.',
        scientificRole: 'Permits bidirectional interhemispheric communication; arches over the cerebrospinal fluid (CSF) filled lateral ventricles.',
        location: 'Deep longitudinal fissure linking left and right hemispheres.',
        importance: 'Surgical transection (callosotomy) in refractory epilepsy produces "split-brain" syndrome.',
        formulaOrFact: 'Contains over 200 million myelinated axonal fibers; choroid plexus in ventricles produces 500 mL of CSF daily.',
        color: '#38bdf8',
        meshPosition: [0, 0.5, 0.2],
        explodedOffset: [0, 0.7, 0]
      }
    ],
    hierarchy: [
      { category: 'Cerebral Lobes', description: 'Four major telencephalic lobes responsible for higher cognition and sensory perception', partIds: ['frontal_lobe', 'parietal_lobe', 'temporal_lobe', 'occipital_lobe'] },
      { category: 'Hindbrain & Balance', description: 'Dense arborized center fine-tuning motor balance and timing', partIds: ['cerebellum'] },
      { category: 'Life Support & Conduction', description: 'Ascending/descending tracts and vital autonomic cardiorespiratory centers', partIds: ['brainstem'] },
      { category: 'Deep Nuclei & Endocrine', description: 'Central sensory switchboard and master neuroendocrine homeostatic regulator', partIds: ['thalamus_hypothalamus'] },
      { category: 'Interhemispheric & Fluid', description: 'White matter bridging tracts and internal ventricular cavities', partIds: ['corpus_callosum'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Sensory Inflow & Thalamic Gating',
        actionDescription: 'Sensory stimuli travel through spinal tracts and brainstem into the thalamic relay nuclei.',
        narrationText: 'External visual, auditory, and tactile sensations enter the brainstem and pass into the thalamus. The thalamus filters and gates the signals, routing relevant sensory data directly to the appropriate cortical processing lobes.',
        highlightedPartId: 'thalamus_hypothalamus'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Primary Sensory & Spatial Integration',
        actionDescription: 'Occipital and parietal lobes compute spatial geometry, visual motion, and somatosensory maps.',
        narrationText: 'Photons processed in the occipital visual cortex combine with spatial coordinates computed in the parietal lobe, generating an instantaneous 3D map of the surrounding environment.',
        highlightedPartId: 'occipital_lobe'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Temporal Memory Retrieval & Emotional Appraisal',
        actionDescription: 'Temporal lobe hippocampal circuits cross-reference stimuli with stored memories.',
        narrationText: 'Incoming patterns are compared against past experiences stored in the temporal lobe and hippocampus. Emotional significance is assigned, enabling language comprehension and pattern recognition.',
        highlightedPartId: 'temporal_lobe'
      },
      {
        stageNumber: 4,
        title: 'Stage 4: Frontal Executive Decision & Cerebellar Motor Tuning',
        actionDescription: 'Prefrontal cortex selects motor plans; cerebellum fine-tunes smooth muscular trajectory.',
        narrationText: 'The prefrontal cortex evaluates options, executes a conscious decision, and fires motor pathways down the pyramidal tracts, smoothed and balanced by cerebellar Purkinje feedback loops.',
        highlightedPartId: 'frontal_lobe'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the lobe responsible for visual perception and image processing.',
        targetPartId: 'occipital_lobe',
        hint: 'Located at the posterior-most pole of the brain above the cerebellum.',
        explanation: 'Correct! The Occipital Lobe houses Brodmann area 17 (V1 striate cortex) for visual decoding.'
      },
      {
        id: 2,
        prompt: 'Select the structure housing respiratory and cardiac life-support centers connecting the brain to spinal cord.',
        targetPartId: 'brainstem',
        hint: 'Inferior stalk consisting of midbrain, pons, and medulla oblongata.',
        explanation: 'Correct! The Brainstem controls vital autonomic functions such as breathing, blood pressure, and swallowing.'
      },
      {
        id: 3,
        prompt: 'Locate the structure containing over 50% of the neurons in the brain that coordinates motor balance.',
        targetPartId: 'cerebellum',
        hint: 'Cauliflower-shaped structure posterior and inferior to cerebrum.',
        explanation: 'Correct! The Cerebellum fine-tunes voluntary movements, postural balance, and motor learning.'
      }
    ]
  },

  cell: {
    id: 'cell',
    title: 'Eukaryotic Animal Cell: Organelles & Cytoskeleton',
    subject: 'Cell Biology & Histology',
    category: 'Biology & Medical',
    badge: 'MDCAT Core Biology',
    shortDescription: 'Interactive 3D model of an animal cell showing the nucleus, mitochondria, rough/smooth ER, Golgi, lysosomes, and cytoskeleton.',
    overviewSummary: 'The eukaryotic animal cell is compartmentalized by endomembranes. Organelles collaborate to synthesize proteins, transcribe genetic information, produce ATP via oxidative phosphorylation, and maintain structural integrity via the dynamic cytoskeleton.',
    parts: [
      {
        id: 'cell_membrane',
        name: 'Plasma Membrane (Phospholipid Bilayer)',
        category: 'Membrane Envelope',
        definition: 'Selectively permeable fluid-mosaic bilayer composed of amphipathic phospholipids and cholesterol.',
        scientificRole: 'Regulates ionic gradients (Na+/K+ ATPase), cellular signaling receptors, endocytosis, and exocytosis.',
        location: 'Outer boundary encompassing the entire cell.',
        importance: 'Maintains resting membrane potential (-70 mV in neurons) and houses transport channels.',
        formulaOrFact: 'Hydrophilic phosphate heads face aqueous compartments; hydrophobic fatty acyl tails create the central dielectric core.',
        color: '#38bdf8',
        meshPosition: [0, 0, 0],
        explodedOffset: [0, 0, 0]
      },
      {
        id: 'nucleus',
        name: 'Nucleus & Nuclear Envelope',
        category: 'Genetic Control Center',
        definition: 'Double-membrane bound organelle housing genomic DNA and chromatin.',
        scientificRole: 'Site of DNA replication, transcription of pre-mRNA, and nuclear pore transport regulation.',
        location: 'Central or eccentric position within the cytoplasm.',
        importance: 'The control center of eukaryotic life; mutations here alter genetic expression or lead to oncogenesis.',
        formulaOrFact: 'Nuclear envelope is perforated by nuclear pore complexes (NPCs) that transport macromolecules exceeding 40 kDa via importins/exportins.',
        color: '#8b5cf6',
        meshPosition: [-0.6, 0.4, 0],
        explodedOffset: [-1.2, 0.8, 0]
      },
      {
        id: 'nucleolus',
        name: 'Nucleolus',
        category: 'Genetic Control Center',
        definition: 'Dense, non-membrane bound subnuclear structure formed around ribosomal DNA (rDNA) repeats.',
        scientificRole: 'Transcribes ribosomal RNA (rRNA) and assembles large and small ribosomal subunits.',
        location: 'Inside the nucleoplasm.',
        importance: 'Hypertrophied in malignant cancer cells with rapid protein synthesis demands.',
        formulaOrFact: 'Site where RNA Polymerase I synthesizes 45S pre-rRNA.',
        color: '#ec4899',
        meshPosition: [-0.4, 0.5, 0.3],
        explodedOffset: [-0.8, 0.9, 0.5]
      },
      {
        id: 'mitochondria',
        name: 'Mitochondria ("Powerhouse of the Cell")',
        category: 'Metabolic Energy',
        definition: 'Double-membraned organelle with folded inner cristae and internal matrix.',
        scientificRole: 'Generates cellular ATP through the Krebs citric acid cycle and oxidative phosphorylation electron transport chain.',
        location: 'Dispersed throughout the cytoplasm, concentrated in metabolically active sites.',
        importance: 'Contains maternal circular mtDNA; releases cytochrome c to trigger apoptosis.',
        formulaOrFact: 'Generates 30-32 ATP molecules per oxidized glucose molecule via chemiosmotic proton gradient (F0F1-ATP synthase).',
        color: '#f59e0b',
        meshPosition: [1.8, -1.2, 0.6],
        explodedOffset: [2.5, -1.6, 0.8]
      },
      {
        id: 'rough_er',
        name: 'Rough Endoplasmic Reticulum (RER)',
        category: 'Protein Synthesis & Folding',
        definition: 'Interconnected network of flattened membrane cisternae studded with membrane-bound 80S ribosomes.',
        scientificRole: 'Synthesizes secretory proteins, lysosomal enzymes, and transmembrane proteins; initiates N-linked glycosylation.',
        location: 'Continuous with outer nuclear membrane in the perinuclear zone.',
        importance: 'Prominent in plasma cells (antibodies) and pancreatic acinar cells (digestive enzymes).',
        formulaOrFact: 'Ribosomes dock onto translocons via Signal Recognition Particle (SRP) receptor.',
        color: '#06b6d4',
        meshPosition: [-0.6, 0.4, 0],
        explodedOffset: [-1.0, 0.8, 0.4]
      },
      {
        id: 'golgi_apparatus',
        name: 'Golgi Apparatus (Dictyosome)',
        category: 'Sorting & Packaging',
        definition: 'Stack of flattened, polarized membrane-bound cisternae (cis-Golgi network to trans-Golgi network).',
        scientificRole: 'Post-translational modification (O-glycosylation, phosphorylation, sulfation), sorting, and packaging proteins into vesicles.',
        location: 'Adjacent to RER and centrosome.',
        importance: 'Adds mannose-6-phosphate tags directing hydrolases into lysosomes; failure causes I-cell disease.',
        formulaOrFact: 'Cis face receives COPII-coated transport vesicles from ER; trans face buds secretory granules.',
        color: '#10b981',
        meshPosition: [1.4, -1.2, 0.5],
        explodedOffset: [2.0, -1.5, 0.8]
      },
      {
        id: 'lysosomes',
        name: 'Lysosomes & Peroxisomes',
        category: 'Degradation & Detoxification',
        definition: 'Acidic, membrane-bound digestive vesicles packed with over 40 acid hydrolases.',
        scientificRole: 'Degrades endocytosed pathogens, damaged organelles (autophagy), and cellular macromolecules at pH 4.5-5.0.',
        location: 'Dispersed in cytoplasm.',
        importance: 'Deficiencies in specific hydrolases cause lysosomal storage diseases (e.g. Tay-Sachs, Gaucher).',
        formulaOrFact: 'Internal low pH is maintained by vacuolar H+-ATPase proton pumps consuming ATP.',
        color: '#ef4444',
        meshPosition: [-1.4, -1.4, 0.8],
        explodedOffset: [-2.0, -1.8, 1.0]
      },
      {
        id: 'centrosome',
        name: 'Centrosome & Centrioles',
        category: 'Cytoskeleton & Division',
        definition: 'Microtubule Organizing Center (MTOC) containing a pair of orthogonal barrel-shaped centrioles.',
        scientificRole: 'Nucleates mitotic spindle fibers during cell division and anchors basal bodies for cilia.',
        location: 'Near the nucleus in interphase cells.',
        importance: 'Duplicates during S phase; abnormal centrosome numbers cause aneuploidy and cancer.',
        formulaOrFact: 'Each centriole consists of 9 microtubule triplets arranged in a cartwheel 9+0 cylinder.',
        color: '#a855f7',
        meshPosition: [-1.5, 1.2, 0.2],
        explodedOffset: [-2.2, 1.8, 0.3]
      }
    ],
    hierarchy: [
      { category: 'Membrane Envelope', description: 'Fluid mosaic lipid bilayer barrier', partIds: ['cell_membrane'] },
      { category: 'Genetic Control Center', description: 'Genomic storage, replication, and ribosomal synthesis', partIds: ['nucleus', 'nucleolus'] },
      { category: 'Metabolic Energy', description: 'Aerobic ATP production via electron transport chain', partIds: ['mitochondria'] },
      { category: 'Protein Synthesis & Folding', description: 'Translation of secretable and membrane-bound proteins', partIds: ['rough_er'] },
      { category: 'Sorting & Packaging', description: 'Post-translational modification and vesicle distribution', partIds: ['golgi_apparatus'] },
      { category: 'Degradation & Detoxification', description: 'Acidic enzymatic recycling of debris and autophagy', partIds: ['lysosomes'] },
      { category: 'Cytoskeleton & Division', description: 'Spindle fiber nucleation and mechanical scaffolding', partIds: ['centrosome'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Genomic Transcription & Ribosome Assembly',
        actionDescription: 'DNA is transcribed to mRNA in nucleus; ribosomes assemble in nucleolus.',
        narrationText: 'Within the nucleus, RNA polymerase transcribes genetic code into messenger RNA. In the nucleolus, ribosomal RNA combines with proteins to form ribosomal subunits, which exit through nuclear pores into the cytoplasm.',
        highlightedPartId: 'nucleus'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Translation & Folding in Rough ER',
        actionDescription: 'Ribosomes dock onto RER cisternae; nascent polypeptide is threaded into the lumen.',
        narrationText: 'Ribosomes synthesize polypeptide chains directly into the lumen of the Rough Endoplasmic Reticulum, where chaperone proteins facilitate folding and initial glycosylation.',
        highlightedPartId: 'rough_er'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Golgi Processing & Vesicular Trafficking',
        actionDescription: 'Proteins travel to Golgi cisternae for chemical tagging and secretory packaging.',
        narrationText: 'Transport vesicles fuse with the cis-Golgi network. Enzymes modify the carbohydrate chains and sort proteins for export, membrane insertion, or delivery to digestive lysosomes.',
        highlightedPartId: 'golgi_apparatus'
      },
      {
        stageNumber: 4,
        title: 'Stage 4: Mitochondrial ATP Generation & Cellular Homeostasis',
        actionDescription: 'Mitochondria utilize oxygen to drive ATP synthase, powering cellular work.',
        narrationText: 'Mitochondria consume pyruvate and fatty acids to drive the Krebs cycle and the electron transport chain, pumping protons to fuel ATP synthase and provide metabolic energy for the entire cell.',
        highlightedPartId: 'mitochondria'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the organelle responsible for generating the majority of cellular ATP via oxidative phosphorylation.',
        targetPartId: 'mitochondria',
        hint: 'Capsule-shaped organelle with folded inner cristae.',
        explanation: 'Correct! Mitochondria produce over 90% of cellular ATP via the electron transport chain.'
      },
      {
        id: 2,
        prompt: 'Select the dense subnuclear region where ribosomal RNA (rRNA) is transcribed and ribosomes assemble.',
        targetPartId: 'nucleolus',
        hint: 'Dark spherical core located inside the nucleus.',
        explanation: 'Correct! The nucleolus is the factory that manufactures ribosomal subunits.'
      },
      {
        id: 3,
        prompt: 'Click on the organelle that sorts, modifies, and packages proteins into secretory vesicles.',
        targetPartId: 'golgi_apparatus',
        hint: 'Stacked, curved membranous cisternae near the cell periphery.',
        explanation: 'Correct! The Golgi apparatus acts as the post office of the cell, sorting and tagging proteins.'
      }
    ]
  },

  plant_cell: {
    id: 'plant_cell',
    title: 'Plant Cell: Cell Wall, Chloroplasts & Central Vacuole',
    subject: 'Plant Physiology & Botany',
    category: 'Biology & Medical',
    badge: 'Botany High-Yield',
    shortDescription: 'Detailed 3D model of a plant cell featuring the cellulose cell wall, chloroplasts with thylakoids, large central vacuole, and plasmodesmata.',
    overviewSummary: 'Plant cells differ from animal cells by possessing a rigid cellulose cell wall, chloroplasts for oxygenic photosynthesis, a large central vacuole generating turgor pressure, and plasmodesmata channels that form a continuous symplastic network across plant tissues.',
    parts: [
      {
        id: 'cell_wall',
        name: 'Cellulose Cell Wall & Middle Lamella',
        category: 'Protective Envelopes',
        definition: 'Rigid outer layer composed of crystalline cellulose microfibrils embedded in pectin and hemicellulose.',
        scientificRole: 'Provides tensile strength, withstands high internal turgor pressure (preventing osmotic lysis), and defines cell morphology.',
        location: 'Extracellular layer exterior to the plant plasma membrane.',
        importance: 'Forms wood, fiber, and structural framework of all terrestrial plants; cemented by calcium pectate in middle lamella.',
        formulaOrFact: 'Tensile strength of cellulose microfibrils equals that of high-grade steel (~1000 MPa).',
        color: '#16a34a',
        meshPosition: [0, 0, 0],
        explodedOffset: [0, 0, 0]
      },
      {
        id: 'chloroplasts',
        name: 'Chloroplasts (Thylakoids & Stroma)',
        category: 'Photosynthetic Plastids',
        definition: 'Double-membrane plastids containing green chlorophyll pigment in stacked thylakoid grana.',
        scientificRole: 'Conducts oxygenic photosynthesis: light reactions on thylakoid membranes produce ATP/NADPH; Calvin cycle in stroma fixes CO2.',
        location: 'Abundant in mesophyll cells of plant leaves.',
        importance: 'Primary source of chemical energy and atmospheric oxygen for the biosphere; contains endosymbiotic circular cpDNA.',
        formulaOrFact: 'Photosynthesis equation: 6CO2 + 6H2O + light -> C6H12O6 + 6O2 catalyzed by RuBisCO.',
        color: '#22c55e',
        meshPosition: [-1.6, 1.4, 0.7],
        explodedOffset: [-2.2, 1.8, 1.0]
      },
      {
        id: 'central_vacuole',
        name: 'Large Central Vacuole & Tonoplast',
        category: 'Osmoregulation & Storage',
        definition: 'Huge central fluid-filled compartment bounded by a single selective membrane (tonoplast).',
        scientificRole: 'Stores water, hydrolytic enzymes, ions, and pigments; creates turgor pressure pressing cytoplasm against cell wall.',
        location: 'Occupies 80-90% of the interior volume of mature plant cells.',
        importance: 'Loss of vacuolar turgor causes plant wilting; stores anthocyanin pigments giving flowers vibrant colors.',
        formulaOrFact: 'Maintains internal hydrostatic pressure of 0.5 to 1.5 MPa (5 to 15 atmospheres).',
        color: '#38bdf8',
        meshPosition: [0.5, -0.4, 0],
        explodedOffset: [0.8, -0.6, 0]
      },
      {
        id: 'plant_nucleus',
        name: 'Plant Nucleus & Chromatin',
        category: 'Genetic Control',
        definition: 'Membrane-bound genetic control center pushed to the periphery by the massive central vacuole.',
        scientificRole: 'Stores nuclear plant genome, transcribing genes necessary for plant development, photomorphogenesis, and defense.',
        location: 'Peripheral cytoplasm pressed against the cell wall.',
        importance: 'Regulates phytochrome and hormone (auxin, cytokinin, gibberellin) responsive gene expression.',
        formulaOrFact: 'Many angiosperms have polyploid genomes (e.g. hexaploid wheat).',
        color: '#8b5cf6',
        meshPosition: [-1.4, -1.2, 0.3],
        explodedOffset: [-2.0, -1.6, 0.4]
      },
      {
        id: 'plasmodesmata',
        name: 'Plasmodesmata Channels',
        category: 'Intercellular Conduits',
        definition: 'Microscopic cytoplasmic channels traversing plant cell walls containing a central desmotubule.',
        scientificRole: 'Enables direct symplastic transport of water, sugars, transcription factors, and microRNAs between adjacent plant cells.',
        location: 'Pores perforating the cellulose cell wall.',
        importance: 'Creates a unified plant symplast; utilized by plant viruses (e.g. TMV) for systemic tissue spread.',
        formulaOrFact: 'Desmotubule is a continuous tubular extension of the smooth endoplasmic reticulum.',
        color: '#facc15',
        meshPosition: [1.8, 1.2, 0.2],
        explodedOffset: [2.4, 1.6, 0.3]
      }
    ],
    hierarchy: [
      { category: 'Protective Envelopes', description: 'Cellulose structural wall preventing osmotic bursting', partIds: ['cell_wall'] },
      { category: 'Photosynthetic Plastids', description: 'Solar energy converters and glucose synthesizers', partIds: ['chloroplasts'] },
      { category: 'Osmoregulation & Storage', description: 'Turgor pressure generator occupying up to 90% of cell volume', partIds: ['central_vacuole'] },
      { category: 'Genetic Control', description: 'Peripheral nuclear compartment housing plant chromosomes', partIds: ['plant_nucleus'] },
      { category: 'Intercellular Conduits', description: 'Symplastic cytoplasmic tunnels linking adjoining cells', partIds: ['plasmodesmata'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Light Reactions in Thylakoids',
        actionDescription: 'Chlorophyll in thylakoid grana absorbs photons, photolyzing H2O into O2 and creating ATP/NADPH.',
        narrationText: 'Within chloroplast grana, chlorophyll pigments absorb sunlight. Water molecules are split to release oxygen, while electrons travel down the photosynthetic electron transport chain to generate ATP and NADPH.',
        highlightedPartId: 'chloroplasts'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Calvin Cycle Sugar Synthesis in Stroma',
        actionDescription: 'RuBisCO fixes atmospheric CO2 into phosphoglycerate, synthesizing glucose.',
        narrationText: 'In the fluid chloroplast stroma, the enzyme RuBisCO fixes carbon dioxide in the light-independent Calvin cycle, consuming ATP and NADPH to manufacture triose phosphates and glucose.',
        highlightedPartId: 'chloroplasts'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Vacuolar Turgor & Symplastic Transport',
        actionDescription: 'Water enters central vacuole via aquaporins, creating mechanical turgor pressure.',
        narrationText: 'Water moves into the large central vacuole by osmosis. The resulting turgor pressure keeps the herbaceous plant upright, while plasmodesmata conduits transport glucose across the symplast.',
        highlightedPartId: 'central_vacuole'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the rigid outer layer composed of cellulose that prevents the plant cell from bursting under high osmotic turgor.',
        targetPartId: 'cell_wall',
        hint: 'Green box-like outer perimeter of the plant cell.',
        explanation: 'Correct! The Cellulose Cell Wall provides exceptional tensile strength and maintains plant structural rigidity.'
      },
      {
        id: 2,
        prompt: 'Select the organelle containing green chlorophyll where oxygenic photosynthesis takes place.',
        targetPartId: 'chloroplasts',
        hint: 'Oval green organelle with stacked thylakoid grana inside.',
        explanation: 'Correct! Chloroplasts harvest light energy to synthesize carbohydrates and release oxygen.'
      },
      {
        id: 3,
        prompt: 'Click on the massive fluid-filled compartment that maintains internal turgor pressure to prevent plant wilting.',
        targetPartId: 'central_vacuole',
        hint: 'Large blue-tinted chamber taking up the majority of the plant cell interior.',
        explanation: 'Correct! The Large Central Vacuole stores water and solutes, exerting vital outward turgor pressure.'
      }
    ]
  },

  mitosis: {
    id: 'mitosis',
    title: 'Cell Division: Mitosis Stages & Cytokinesis',
    subject: 'Cytogenetics & Cell Division',
    category: 'Biology & Medical',
    badge: 'MDCAT Core Biology',
    shortDescription: 'Animated 3D simulation of eukaryotic cell mitosis: Prophase, Metaphase, Anaphase, Telophase, and Cytokinesis with spindle fibers.',
    overviewSummary: 'Mitosis is the process of nuclear division in eukaryotic cells that ensures equal distribution of replicated chromosomes into two genetically identical daughter cells. It is divided into Prophase, Prometaphase, Metaphase, Anaphase, and Telophase, followed by Cytokinesis.',
    parts: [
      {
        id: 'chromosomes_chromatids',
        name: 'Sister Chromatids & Centromere',
        category: 'Genetic Material',
        definition: 'Pairs of identical replicated DNA molecules condensed into X-shaped chromosomes linked by cohesin.',
        scientificRole: 'Ensures equal segregation of genomic DNA so each daughter cell inherits an exact 2n diploid complement.',
        location: 'Aligned at the cell center during metaphase.',
        importance: 'Non-disjunction during division leads to aneuploidies such as Down syndrome (trisomy 21).',
        formulaOrFact: 'Kinetochore protein complex on centromere acts as the mechanical docking site for spindle microtubules.',
        color: '#ec4899',
        meshPosition: [0, 0, 0],
        explodedOffset: [0, 0.4, 0]
      },
      {
        id: 'spindle_fibers',
        name: 'Mitotic Spindle Fibers (Microtubules)',
        category: 'Division Apparatus',
        definition: 'Bipolar array of dynamic alpha/beta-tubulin polymers radiating from opposite centrosome poles.',
        scientificRole: 'Attaches to kinetochores, aligns chromosomes at the metaphase plate, and pulls sister chromatids to opposite poles.',
        location: 'Spans between the two centrosomal poles.',
        importance: 'Targeted by anticancer chemotherapy drugs (e.g. paclitaxel, vincristine) to freeze mitosis and induce cancer cell death.',
        formulaOrFact: 'Consists of kinetochore microtubules, interpolar microtubules, and astral microtubules.',
        color: '#06b6d4',
        meshPosition: [0, 0, 0],
        explodedOffset: [0, 0, 0]
      },
      {
        id: 'centrosome_poles',
        name: 'Centrosome Spindle Poles',
        category: 'Division Apparatus',
        definition: 'Opposite microtubule organizing centers (MTOCs) that established the bipolar mitotic axis.',
        scientificRole: 'Anchors the minus ends of spindle fibers and coordinates spindle checkpoint progression.',
        location: 'Opposite poles of the dividing cell (left and right).',
        importance: 'Supernumerary centrosomes cause multipolar spindles, a hallmark of malignant aggressive tumors.',
        formulaOrFact: 'Contain gamma-tubulin ring complexes (gamma-TuRC) that nucleate microtubule polymerization.',
        color: '#a855f7',
        meshPosition: [2.6, 0, 0],
        explodedOffset: [3.4, 0, 0]
      },
      {
        id: 'cleavage_furrow',
        name: 'Cleavage Furrow & Contractile Ring',
        category: 'Cytokinesis',
        definition: 'Equatorial indentation of the plasma membrane powered by an actomyosin contractile ring.',
        scientificRole: 'Pinches the parent cell into two separate daughter cells during cytokinesis in animal cells.',
        location: 'Cell equator dividing the two emerging daughter nuclei.',
        importance: 'Failure of cytokinesis leads to binucleate or tetraploid cells.',
        formulaOrFact: 'Driven by myosin II motor walking along anti-parallel actin microfilaments.',
        color: '#f97316',
        meshPosition: [0, 1.8, 0],
        explodedOffset: [0, 2.4, 0]
      }
    ],
    hierarchy: [
      { category: 'Genetic Material', description: 'Replicated paired chromatids carrying hereditary blueprints', partIds: ['chromosomes_chromatids'] },
      { category: 'Division Apparatus', description: 'Tubulin spindle framework and organizing poles', partIds: ['spindle_fibers', 'centrosome_poles'] },
      { category: 'Cytokinesis', description: 'Actomyosin ring splitting cytoplasm into daughter cells', partIds: ['cleavage_furrow'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Prophase & Prometaphase',
        actionDescription: 'Chromatin condenses into visible chromosomes; nuclear envelope disintegrates; spindle forms.',
        narrationText: 'During prophase, diffuse chromatin condenses into distinct chromosomes. Centrosomes migrate to opposite poles, nucleating mitotic spindle fibers. The nuclear envelope breaks down so spindle microtubules can capture kinetochores.',
        highlightedPartId: 'chromosomes_chromatids'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Metaphase (Equatorial Alignment)',
        actionDescription: 'Chromosomes line up along the metaphase plate under bidirectional spindle tension.',
        narrationText: 'Kinetochore microtubules pull and push sister chromatids until they align precisely along the metaphase equatorial plate. The spindle assembly checkpoint verifies that every single kinetochore is attached before allowing anaphase.',
        highlightedPartId: 'chromosomes_chromatids'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Anaphase (Chromatid Separation)',
        actionDescription: 'Separase cleaves cohesin; sister chromatids are pulled toward opposite spindle poles.',
        narrationText: 'The enzyme separase is activated, cleaving cohesin rings. Sister chromatids abruptly part and are reeled in toward opposite centrosome poles as kinetochore microtubules depolymerize.',
        highlightedPartId: 'spindle_fibers'
      },
      {
        stageNumber: 4,
        title: 'Stage 4: Telophase & Cytokinesis',
        actionDescription: 'Daughter nuclei reform; contractile ring pinches cleavage furrow, yielding two daughter cells.',
        narrationText: 'In telophase, nuclear envelopes reassemble around the two identical sets of chromosomes. An actomyosin contractile ring constricts the plasma membrane, completing cytokinesis to yield two genetically identical diploid daughter cells.',
        highlightedPartId: 'cleavage_furrow'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the mitotic stage where replicated chromosomes align strictly along the equatorial plate of the cell.',
        targetPartId: 'chromosomes_chromatids',
        hint: 'Occurs immediately before sister chromatids separate in anaphase.',
        explanation: 'Correct! In Metaphase, chromosomes align along the metaphase plate under balanced tension.'
      },
      {
        id: 2,
        prompt: 'Select the dynamic microtubule structures that physically pull chromosomes toward the opposite poles.',
        targetPartId: 'spindle_fibers',
        hint: 'Cyan-colored fibers stretching across the dividing cell.',
        explanation: 'Correct! Mitotic spindle microtubules attach to kinetochores and pull sister chromatids apart.'
      },
      {
        id: 3,
        prompt: 'Locate the equatorial contractile structure that pinches the animal cell into two separate daughter cells during cytokinesis.',
        targetPartId: 'cleavage_furrow',
        hint: 'Actin-myosin furrow indenting the center of the cell membrane.',
        explanation: 'Correct! The cleavage furrow constricts via an actomyosin ring to divide the cytoplasm.'
      }
    ]
  },

  dna: {
    id: 'dna',
    title: 'DNA Double Helix & Semi-Conservative Replication',
    subject: 'Molecular Genetics & Biochemistry',
    category: 'Biology & Medical',
    badge: 'MDCAT / PMDC Core',
    shortDescription: 'Interactive 3D model of DNA double helix showing antiparallel strands, base pairing (A-T, G-C), and the semi-conservative replication fork.',
    overviewSummary: 'DNA is a right-handed double helix composed of two antiparallel polynucleotide chains held together by complementary hydrogen bonds (A=T with 2 bonds, G≡C with 3 bonds). During semi-conservative replication, DNA helicase unwinds the double helix, and DNA polymerase III synthesizes leading and lagging strands using original templates.',
    parts: [
      {
        id: 'sugar_phosphate',
        name: 'Sugar-Phosphate Backbone & Phosphodiester Bonds',
        category: 'Helical Scaffold',
        definition: 'Alternating chain of 2-deoxyribose sugar rings and negatively charged phosphate groups.',
        scientificRole: 'Forms the structural hydrophilic outer scaffold; 3′-to-5′ phosphodiester bonds confer exceptional chemical stability.',
        location: 'Exterior perimeter of the double helix.',
        importance: 'Negative charge makes DNA soluble and enables binding to basic histone proteins in nucleosomes.',
        formulaOrFact: 'Phosphodiester bond connects 3′-OH of one deoxyribose to 5′-phosphate of adjacent nucleotide.',
        color: '#10b981',
        meshPosition: [0, 0, 0],
        explodedOffset: [0, 0, 0]
      },
      {
        id: 'adenine_thymine',
        name: 'Adenine–Thymine (A–T) Base Pair',
        category: 'Nitrogenous Base Pairs',
        definition: 'Complementary pairing between purine Adenine and pyrimidine Thymine.',
        scientificRole: 'Stores genetic codons; forms 2 hydrogen bonds, making A-T rich regions easier to denature at replication origins.',
        location: 'Interior core of the double helix rungs.',
        importance: 'Origins of replication (e.g. TATA box in promoters) are A-T rich so helicase can easily separate the strands.',
        formulaOrFact: 'Held together by exactly 2 hydrogen bonds (bond energy ~8-12 kJ/mol each).',
        color: '#ef4444',
        meshPosition: [0, 1.0, 0],
        explodedOffset: [0, 1.2, 0]
      },
      {
        id: 'guanine_cytosine',
        name: 'Guanine–Cytosine (G–C) Base Pair',
        category: 'Nitrogenous Base Pairs',
        definition: 'Complementary pairing between purine Guanine and pyrimidine Cytosine.',
        scientificRole: 'Forms 3 hydrogen bonds, providing greater thermal and structural stability than A-T pairs.',
        location: 'Interior core of the double helix rungs.',
        importance: 'High G-C content increases the melting temperature (Tm) of DNA and is enriched in CpG regulatory islands.',
        formulaOrFact: 'Held together by 3 hydrogen bonds; higher stability dictates PCR primer design criteria.',
        color: '#3b82f6',
        meshPosition: [0, -1.0, 0],
        explodedOffset: [0, -1.2, 0]
      },
      {
        id: 'antiparallel_strands',
        name: 'Antiparallel 5′ and 3′ Strands',
        category: 'Orientation & Grooves',
        definition: 'The two strands run in opposite orientations: one 5′ to 3′, the other 3′ to 5′.',
        scientificRole: 'Ensures optimal hydrogen bond geometry and creates alternating major and minor grooves for protein binding.',
        location: 'Throughout the entire double helix.',
        importance: 'Because DNA Polymerase can ONLY synthesize in the 5′ -> 3′ direction, replication requires leading and lagging strands.',
        formulaOrFact: 'Major groove is 22 Å wide; minor groove is 12 Å wide; DNA pitch is 34 Å per 10.5 base pairs.',
        color: '#a855f7',
        meshPosition: [0, 0, 0],
        explodedOffset: [0, 0, 0]
      },
      {
        id: 'replication_fork_enzymes',
        name: 'Replication Fork & DNA Polymerase / Helicase',
        category: 'Semi-Conservative Replication',
        definition: 'Y-shaped active unwinding zone where helicase separates parental strands and DNA polymerase synthesizes daughter strands.',
        scientificRole: 'DNA helicase unzips hydrogen bonds; primase synthesizes RNA primers; DNA Pol III synthesizes leading strand continuously and lagging strand discontinuously as Okazaki fragments.',
        location: 'Active replication fork along unwinding chromosome.',
        importance: 'Semi-conservative mechanism proved by Meselson-Stahl experiment (each daughter duplex retains one parental strand).',
        formulaOrFact: 'DNA Ligase seals nicked phosphodiester backbones between Okazaki fragments via ATP consumption.',
        color: '#f59e0b',
        meshPosition: [0, 0, 1.2],
        explodedOffset: [0, 0, 2.0]
      }
    ],
    hierarchy: [
      { category: 'Helical Scaffold', description: 'Deoxyribose and phosphate repeating backbone', partIds: ['sugar_phosphate'] },
      { category: 'Nitrogenous Base Pairs', description: 'Complementary hydrogen-bonded genetic rungs', partIds: ['adenine_thymine', 'guanine_cytosine'] },
      { category: 'Orientation & Grooves', description: 'Antiparallel directionality and major/minor grooves', partIds: ['antiparallel_strands'] },
      { category: 'Semi-Conservative Replication', description: 'Helicase, polymerase, Okazaki fragments, and fork enzymes', partIds: ['replication_fork_enzymes'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Double Helix Architecture & Watson-Crick Pairing',
        actionDescription: 'Right-handed B-DNA double helix with complementary A-T and G-C hydrogen bonds.',
        narrationText: 'DNA is a right-handed double helix. Two antiparallel strands are stabilized by hydrophobic base stacking and complementary base pairs: Adenine pairs with Thymine via two hydrogen bonds, and Guanine pairs with Cytosine via three hydrogen bonds.',
        highlightedPartId: 'adenine_thymine'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Helicase Unwinding & Replication Fork',
        actionDescription: 'DNA Helicase breaks hydrogen bonds; Topoisomerase relieves supercoiling tension.',
        narrationText: 'At the replication origin, DNA Helicase breaks hydrogen bonds to unzip the duplex, creating a Y-shaped replication fork. Topoisomerase cuts and reseals strands to prevent supercoiling, while Single-Strand Binding proteins protect single strands.',
        highlightedPartId: 'replication_fork_enzymes'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Leading & Lagging Strand Synthesis (Okazaki Fragments)',
        actionDescription: 'DNA Pol III synthesizes leading strand continuously and lagging strand discontinuously.',
        narrationText: 'Because DNA Polymerase can only extend in the 5-prime to 3-prime direction, the leading strand is copied continuously toward the fork. The lagging strand is synthesized discontinuously away from the fork in short Okazaki fragments, later sealed by DNA Ligase.',
        highlightedPartId: 'replication_fork_enzymes'
      },
      {
        stageNumber: 4,
        title: 'Stage 4: Semi-Conservative Duplication Complete',
        actionDescription: 'Two identical daughter DNA helices formed, each containing one old and one new strand.',
        narrationText: 'Semi-conservative replication yields two identical daughter double helices. Each daughter molecule contains one conserved parental strand and one newly synthesized strand, ensuring flawless transmission of hereditary information.',
        highlightedPartId: 'sugar_phosphate'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the base pair held together by exactly three hydrogen bonds, conferring higher thermal stability.',
        targetPartId: 'guanine_cytosine',
        hint: 'Blue-colored rungs in the center of the helix.',
        explanation: 'Correct! Guanine and Cytosine form 3 hydrogen bonds, requiring higher temperature to denature than A-T pairs.'
      },
      {
        id: 2,
        prompt: 'Select the outer structural scaffold composed of alternating deoxyribose sugar rings and phosphate groups.',
        targetPartId: 'sugar_phosphate',
        hint: 'Green spiral bands forming the outer railings of the double helix.',
        explanation: 'Correct! The Sugar-Phosphate backbone forms the structural spine of nucleic acids.'
      },
      {
        id: 3,
        prompt: 'Locate the replication fork enzymes including DNA Helicase and DNA Polymerase that synthesize daughter strands.',
        targetPartId: 'replication_fork_enzymes',
        hint: 'Active enzymatic complex unzipping and copying the DNA strands.',
        explanation: 'Correct! The replication fork complex orchestrates semi-conservative synthesis of leading and lagging strands.'
      }
    ]
  },

  kidney: {
    id: 'kidney',
    title: 'Human Kidney: Renal Cortex, Medulla & Microscopic Nephron',
    subject: 'Renal Physiology & Nephrology',
    category: 'Biology & Medical',
    badge: 'MDCAT / PMDC High-Yield',
    shortDescription: '3D anatomical model of the human kidney showing renal cortex, medullary pyramids, renal pelvis, and the functional nephron unit.',
    overviewSummary: 'The human kidneys filter ~180 liters of blood plasma daily, excreting metabolic wastes like urea, creatinine, and uric acid while precisely regulating blood pressure, extracellular fluid volume, electrolyte balance, and acid-base homeostasis through nephrons.',
    parts: [
      {
        id: 'renal_cortex',
        name: 'Renal Cortex',
        category: 'Kidney Gross Anatomy',
        definition: 'Outer granular band of renal tissue containing glomeruli and convoluted tubules.',
        scientificRole: 'Houses ~85% of all nephrons (cortical nephrons); site of primary ultrafiltration and proximal reabsorption.',
        location: 'Immediately beneath the renal capsule, extending between pyramids as renal columns of Bertin.',
        importance: 'Produces erythropoietin (EPO) in response to hypoxia and converts calcidiol to active calcitriol (vitamin D3).',
        formulaOrFact: 'Receives ~90% of total renal blood flow (1.1 L/min, ~20-25% of resting cardiac output).',
        color: '#dc2626',
        meshPosition: [-0.6, 0.4, 0],
        explodedOffset: [-1.2, 0.6, 0]
      },
      {
        id: 'renal_medulla_pyramids',
        name: 'Renal Medulla & Medullary Pyramids',
        category: 'Kidney Gross Anatomy',
        definition: 'Inner striated triangular tissue zones containing loops of Henle and collecting ducts.',
        scientificRole: 'Creates and maintains the high medullary hyperosmolar gradient (up to 1200 mOsm/kg) via countercurrent multiplication.',
        location: 'Deep to the renal cortex, bases face outward, papillae project into minor calyces.',
        importance: 'Target of loop diuretics (furosemide) and antidiuretic hormone (ADH/vasopressin) for water conservation.',
        formulaOrFact: 'Composed of 8 to 18 renal pyramids terminating at the cribriform area of the renal papilla.',
        color: '#991b1b',
        meshPosition: [0.2, 0.1, 0],
        explodedOffset: [0.4, 0.2, 0]
      },
      {
        id: 'renal_pelvis',
        name: 'Renal Pelvis & Ureter',
        category: 'Collecting & Conduction',
        definition: 'Funnel-shaped sac formed by the union of major calyces transitioning into the ureter.',
        scientificRole: 'Collects final concentrated urine from calyces and propels it by peristaltic contractions down the ureter to the bladder.',
        location: 'Renal sinus exiting through the renal hilum.',
        importance: 'Site where kidney stones (nephrolithiasis) lodge, causing severe colicky flank pain.',
        formulaOrFact: 'Minor calyces merge into 2-3 major calyces, which combine into the single renal pelvis.',
        color: '#facc15',
        meshPosition: [1.2, -0.4, 0],
        explodedOffset: [1.8, -0.6, 0]
      },
      {
        id: 'glomerulus_capsule',
        name: 'Glomerulus & Bowman\'s Capsule (Renal Corpuscle)',
        category: 'Nephron Microanatomy',
        definition: 'High-pressure capillary tuft enveloped by double-walled Bowman\'s capsule.',
        scientificRole: 'Performs non-selective plasma ultrafiltration across the trilaminar filtration barrier (endothelium, GBM, podocyte slit diaphragms).',
        location: 'Situated entirely within the renal cortex.',
        importance: 'Glomerular Filtration Rate (GFR normal ~120 mL/min) is the clinical gold standard of kidney function.',
        formulaOrFact: 'Net Filtration Pressure (NFP) = Glomerular Hydrostatic Pressure (55) - Bowman Capsule Pressure (15) - Colloid Osmotic Pressure (30) = ~10 mmHg.',
        color: '#ef4444',
        meshPosition: [-1.4, 1.2, 0.5],
        explodedOffset: [-2.0, 1.8, 0.8]
      },
      {
        id: 'loop_of_henle',
        name: 'Loop of Henle & Countercurrent Multiplier',
        category: 'Nephron Microanatomy',
        definition: 'Hairpin-shaped nephron loop extending from cortex into deep medulla.',
        scientificRole: 'Descending limb is permeable to water (concentrating tubular fluid); ascending limb actively pumps Na+/K+/2Cl- into interstitium.',
        location: 'Extends deep into renal medullary pyramids.',
        importance: 'Enables humans to excrete hypertonic urine up to 4x plasma concentration (1200 vs 300 mOsm/L).',
        formulaOrFact: 'Inhibited by loop diuretics (e.g. furosemide) blocking the Na+-K+-2Cl- symporter in the thick ascending limb.',
        color: '#3b82f6',
        meshPosition: [-0.2, -1.2, 0.4],
        explodedOffset: [-0.3, -1.8, 0.6]
      },
      {
        id: 'collecting_duct',
        name: 'Collecting Duct & ADH Regulation',
        category: 'Nephron Microanatomy',
        definition: 'Terminal tubular conduit running through medullary pyramids to the renal papilla.',
        scientificRole: 'Final site of water reabsorption: Antidiuretic Hormone (ADH) inserts aquaporin-2 channels into apical membrane to conserve water.',
        location: 'Spans cortex through full depth of medulla to papillary tip.',
        importance: 'Absence of ADH or receptor resistance causes diabetes insipidus (excretion of up to 20 L of dilute urine daily).',
        formulaOrFact: 'Aldosterone acts on principal cells here to reabsorb Na+ and secrete K+ via ENaC channels.',
        color: '#10b981',
        meshPosition: [0.6, -1.0, 0.3],
        explodedOffset: [0.9, -1.5, 0.5]
      }
    ],
    hierarchy: [
      { category: 'Kidney Gross Anatomy', description: 'Macroscopic filtration bands and medullary pyramid zones', partIds: ['renal_cortex', 'renal_medulla_pyramids'] },
      { category: 'Collecting & Conduction', description: 'Funnel drainage into the ureter', partIds: ['renal_pelvis'] },
      { category: 'Nephron Microanatomy', description: 'Microscopic functional filtration and countercurrent loops', partIds: ['glomerulus_capsule', 'loop_of_henle', 'collecting_duct'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Glomerular Ultrafiltration in Renal Corpuscle',
        actionDescription: 'Blood enters afferent arteriole; 180 L of fluid is filtered across podocyte slits into Bowman\'s space daily.',
        narrationText: 'Under high hydrostatic pressure in the glomerulus, water, electrolytes, glucose, and urea are forced across the fenestrated endothelium and podocyte filtration slits into Bowman\'s space, while large proteins and blood cells are retained.',
        highlightedPartId: 'glomerulus_capsule'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Obligatory Tubular Reabsorption in Proximal Tubule',
        actionDescription: 'PCT reabsorbs 65% of water, 100% of filtered glucose and amino acids via Na+-coupled symporters.',
        narrationText: 'In the proximal convoluted tubule, high concentrations of Na-K-ATPase pumps drive the complete reabsorption of glucose and amino acids, along with two-thirds of filtered sodium and water, returning them to the peritubular capillaries.',
        highlightedPartId: 'renal_cortex'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Countercurrent Multiplier in Loop of Henle',
        actionDescription: 'Ascending limb pumps salt; descending limb draws out water, building a 1200 mOsm medullary gradient.',
        narrationText: 'The Loop of Henle acts as a countercurrent multiplier. The thick ascending limb pumps sodium and chloride into the medullary interstitium, creating a hyperosmotic gradient that pulls water out of the descending limb and collecting ducts.',
        highlightedPartId: 'loop_of_henle'
      },
      {
        stageNumber: 4,
        title: 'Stage 4: ADH-Dependent Fine Tuning & Pelvic Excretion',
        actionDescription: 'ADH inserts aquaporin-2 channels into collecting ducts; concentrated urine enters renal pelvis.',
        narrationText: 'In response to dehydration, Antidiuretic Hormone (ADH) stimulates insertion of aquaporin-2 channels into collecting duct cells, allowing water to be reabsorbed into medullary capillaries. Final concentrated urine flows through the calyces into the renal pelvis.',
        highlightedPartId: 'collecting_duct'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the functional filtration unit consisting of a high-pressure capillary tuft and Bowman\'s capsule.',
        targetPartId: 'glomerulus_capsule',
        hint: 'Spherical microvascular tuft located in the renal cortex.',
        explanation: 'Correct! The Glomerulus filters ~180 liters of plasma daily to produce raw glomerular filtrate.'
      },
      {
        id: 2,
        prompt: 'Select the hairpin-shaped loop that establishes the hyperosmotic medullary gradient via countercurrent multiplication.',
        targetPartId: 'loop_of_henle',
        hint: 'U-shaped tubule dipping deep into the medullary pyramids.',
        explanation: 'Correct! The Loop of Henle multiplies interstitial osmolarity up to 1200 mOsm/kg in the renal medulla.'
      },
      {
        id: 3,
        prompt: 'Locate the funnel-shaped drainage chamber that receives urine from major calyces and transitions into the ureter.',
        targetPartId: 'renal_pelvis',
        hint: 'Central golden-colored funnel exiting the renal hilum.',
        explanation: 'Correct! The Renal Pelvis collects urine and channels it into the ureter toward the urinary bladder.'
      }
    ]
  },

  neuron: {
    id: 'neuron',
    title: 'Neuron & Synapse: Action Potential & Neurotransmitters',
    subject: 'Neurophysiology & Cellular Biology',
    category: 'Biology & Medical',
    badge: 'Neuroscience MDCAT',
    shortDescription: 'Interactive 3D model of a multipolar neuron showing the soma, dendrites, myelinated axon, nodes of Ranvier, and the chemical synapse.',
    overviewSummary: 'Neurons are electrically excitable cells that transmit information via action potentials and neurotransmitters. An impulse travels saltatorily down the myelinated axon to the presynaptic terminal, triggering calcium influx and vesicle exocytosis across the 20 nm synaptic cleft.',
    parts: [
      {
        id: 'soma_dendrites',
        name: 'Soma (Cell Body) & Dendritic Arbor',
        category: 'Receptive Zone',
        definition: 'Metabolic center containing the nucleus, Nissl bodies (RER), and branched dendritic processes.',
        scientificRole: 'Receives excitatory and inhibitory postsynaptic potentials (EPSPs/IPSPs) and conducts graded potentials toward the axon hillock.',
        location: 'Grey matter of the central and peripheral nervous system.',
        importance: 'Dendritic spines provide structural plasticity essential for learning and long-term potentiation (LTP).',
        formulaOrFact: 'Nissl substance consists of dense rough ER and free ribosomes responsible for intense neurotransmitter synthesis.',
        color: '#a855f7',
        meshPosition: [-1.6, 0.4, 0],
        explodedOffset: [-2.2, 0.6, 0]
      },
      {
        id: 'axon_hillock',
        name: 'Axon Hillock (Trigger Zone)',
        category: 'Action Potential Trigger',
        definition: 'Conical region of the soma where the axon originates, devoid of Nissl substance.',
        scientificRole: 'Integrates all incoming graded potentials; if sum exceeds threshold (-55 mV), fires an all-or-none action potential.',
        location: 'Junction between the soma and the initial axon segment.',
        importance: 'Contains highest density of voltage-gated sodium channels (Nav1.6) in the entire neuron.',
        formulaOrFact: 'Threshold equation: Em > -55 mV triggers rapid voltage-gated Na+ channel opening.',
        color: '#f97316',
        meshPosition: [-0.8, 0.1, 0],
        explodedOffset: [-1.1, 0.2, 0]
      },
      {
        id: 'myelin_nodes',
        name: 'Myelin Sheath & Nodes of Ranvier',
        category: 'Axonal Conduction',
        definition: 'Lipid-rich insulation formed by Schwann cells (PNS) or oligodendrocytes (CNS) interrupted by periodic nodes of Ranvier.',
        scientificRole: 'Increases membrane resistance, prevents ionic leakage, and enables rapid saltatory conduction up to 120 m/s.',
        location: 'Surrounds the longitudinal length of the axon.',
        importance: 'Demyelinating autoimmune destruction causes Multiple Sclerosis (CNS) or Guillain-Barré syndrome (PNS).',
        formulaOrFact: 'Conduction velocity in myelinated A-alpha fibers reaches 70-120 m/s compared to 0.5-2 m/s in unmyelinated C fibers.',
        color: '#38bdf8',
        meshPosition: [0.6, 0, 0],
        explodedOffset: [0.9, 0, 0]
      },
      {
        id: 'synaptic_terminal',
        name: 'Axon Terminal & Synaptic Cleft',
        category: 'Neurotransmission',
        definition: 'Swollen bouton terminating adjacent to a postsynaptic dendritic spine separated by a 20-40 nm cleft.',
        scientificRole: 'Action potential triggers voltage-gated Ca2+ channels; Ca2+ influx causes SNARE-mediated vesicle fusion and neurotransmitter release.',
        location: 'Distal end of the axon contacting target neurons, muscles, or glands.',
        importance: 'Site of neuromodulation, antidepressant action (SSRIs), and neuromuscular junction transmission (acetylcholine).',
        formulaOrFact: 'Neurotransmitters (glutamate, GABA, ACh, dopamine) diffuse across the 20 nm cleft in less than 0.5 milliseconds.',
        color: '#ec4899',
        meshPosition: [2.2, -0.4, 0],
        explodedOffset: [3.0, -0.6, 0]
      }
    ],
    hierarchy: [
      { category: 'Receptive Zone', description: 'Metabolic center and branched signal-gathering dendrites', partIds: ['soma_dendrites'] },
      { category: 'Action Potential Trigger', description: 'High-density voltage-gated sodium channel decision zone', partIds: ['axon_hillock'] },
      { category: 'Axonal Conduction', description: 'Lipid insulation and periodic nodes enabling saltatory velocity', partIds: ['myelin_nodes'] },
      { category: 'Neurotransmission', description: 'Calcium-mediated vesicular exocytosis across the synaptic gap', partIds: ['synaptic_terminal'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Dendritic Summation & Axon Hillock Threshold',
        actionDescription: 'EPSPs summate at the axon hillock; reaching -55 mV threshold triggers voltage-gated Na+ channels.',
        narrationText: 'Synaptic inputs arriving at dendrites travel across the soma. At the axon hillock, if spatial and temporal summation depolarizes the membrane past -55 millivolts, voltage-gated sodium channels burst open, initiating an all-or-none action potential.',
        highlightedPartId: 'axon_hillock'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Saltatory Conduction along Nodes of Ranvier',
        actionDescription: 'Electrical impulse leaps from node to node, propagating at speeds up to 120 m/s.',
        narrationText: 'Because myelin acts as an electrical insulator, ions cannot leak across the internodes. The action potential jumps instantaneously from one Node of Ranvier to the next, propagating rapidly down the axon via saltatory conduction.',
        highlightedPartId: 'myelin_nodes'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Synaptic Influx & Vesicular Exocytosis',
        actionDescription: 'Depolarization opens voltage-gated Ca2+ channels; neurotransmitters diffuse across cleft.',
        narrationText: 'Upon reaching the presynaptic terminal, depolarization triggers voltage-gated calcium channels. Inrushing calcium activates SNARE complex proteins, causing synaptic vesicles to fuse with the presynaptic membrane and release neurotransmitters into the synaptic cleft.',
        highlightedPartId: 'synaptic_terminal'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the decision trigger zone where all graded potentials summate to fire an action potential.',
        targetPartId: 'axon_hillock',
        hint: 'Cone-shaped neck where the axon leaves the soma.',
        explanation: 'Correct! The Axon Hillock has the highest density of Nav channels and sets the threshold for firing.'
      },
      {
        id: 2,
        prompt: 'Select the lipid insulating sheath that accelerates electrical impulse conduction down the axon.',
        targetPartId: 'myelin_nodes',
        hint: 'Segmented cyan sleeves wrapped along the axon.',
        explanation: 'Correct! The Myelin Sheath enables saltatory conduction, increasing impulse speed up to 100-fold.'
      },
      {
        id: 3,
        prompt: 'Locate the presynaptic terminal where calcium influx triggers neurotransmitter release into the synaptic cleft.',
        targetPartId: 'synaptic_terminal',
        hint: 'Swollen bulb at the distal tip of the axon.',
        explanation: 'Correct! The Synaptic Terminal contains neurotransmitter vesicles that fuse upon calcium entry.'
      }
    ]
  },

  muscle_tissue: {
    id: 'muscle_tissue',
    title: 'Skeletal Muscle Tissue: Myofibril & Sarcomere Sliding Filament',
    subject: 'Musculoskeletal Physiology',
    category: 'Biology & Medical',
    badge: 'Physiology Core',
    shortDescription: '3D microscopic model of striated muscle sarcomere displaying actin thin filaments, myosin thick filaments, Z-discs, and the cross-bridge cycle.',
    overviewSummary: 'Skeletal muscle is composed of multinucleated fibers packed with parallel myofibrils. The sarcomere—spanning from Z-disc to Z-disc—is the smallest functional contractile unit. During contraction, myosin cross-bridge heads pull actin filaments toward the M-line, shortening the sarcomere.',
    parts: [
      {
        id: 'sarcomere_z_discs',
        name: 'Z-Discs & Sarcomere Boundaries',
        category: 'Structural Framework',
        definition: 'Dense protein discs (primarily alpha-actinin) anchoring the plus ends of actin thin filaments.',
        scientificRole: 'Defines the structural boundary of each sarcomere; bisects the I-band and transmits contractile tension.',
        location: 'Transverse partitions along the length of myofibrils.',
        importance: 'Distance between Z-discs shortens during muscular contraction from ~2.5 um at rest to ~1.8 um contracted.',
        formulaOrFact: 'Sarcomere length = distance between adjacent Z-discs; anchored to sarcolemma via costameres and dystrophin.',
        color: '#f43f5e',
        meshPosition: [-2.0, 0, 0],
        explodedOffset: [-2.8, 0, 0]
      },
      {
        id: 'actin_thin_filaments',
        name: 'Actin Thin Filaments (Tropomyosin & Troponin)',
        category: 'Contractile Filaments',
        definition: 'Double-helical F-actin polymers wound with regulatory tropomyosin and troponin complexes (TnC, TnI, TnT).',
        scientificRole: 'When Ca2+ binds Troponin C, tropomyosin shifts to expose myosin-binding sites on actin, enabling cross-bridge formation.',
        location: 'Extends inward from Z-discs toward the center of the sarcomere.',
        importance: 'Cardiac Troponin I and T are clinical blood biomarkers used to diagnose acute myocardial infarction.',
        formulaOrFact: 'Filament diameter is ~7-8 nm; TnC binds up to 4 Ca2+ ions to trigger cooperative conformational change.',
        color: '#06b6d4',
        meshPosition: [-0.8, 0.4, 0],
        explodedOffset: [-1.2, 0.8, 0]
      },
      {
        id: 'myosin_thick_filaments',
        name: 'Myosin Thick Filaments (Cross-Bridge Heads)',
        category: 'Contractile Filaments',
        definition: 'Bipolar bundles of ~300 myosin II motor proteins with globular ATPase heads projecting outward.',
        scientificRole: 'Hydrolyzes ATP (myosin ATPase) to undergo the power stroke, pulling actin filaments inward toward the M-line.',
        location: 'Occupies the central A-band of the sarcomere.',
        importance: 'Absence of ATP prevents detachment of myosin heads from actin, causing rigor mortis after death.',
        formulaOrFact: 'Filament diameter ~15 nm; power stroke generates ~3-5 piconewtons of force per individual head cycle.',
        color: '#f59e0b',
        meshPosition: [0, 0, 0],
        explodedOffset: [0, -0.4, 0]
      },
      {
        id: 'sarcoplasmic_reticulum',
        name: 'Sarcoplasmic Reticulum & T-Tubules',
        category: 'Excitation-Contraction Coupling',
        definition: 'Specialized smooth endoplasmic reticulum network wrapping myofibrils with terminal cisternae and transverse T-tubules.',
        scientificRole: 'Stores intracellular calcium; depolarization through DHP receptors in T-tubules opens ryanodine (RyR1) channels, flooding cytoplasm with Ca2+.',
        location: 'Surrounds each individual myofibril inside the muscle fiber.',
        importance: 'Mutations in RyR1 cause malignant hyperthermia when exposed to volatile general anesthetics.',
        formulaOrFact: 'SERCA pumps (sarco/endoplasmic reticulum Ca2+-ATPase) actively re-sequester Ca2+ consuming ATP to allow relaxation.',
        color: '#8b5cf6',
        meshPosition: [0.8, -0.6, 0.4],
        explodedOffset: [1.2, -0.9, 0.6]
      }
    ],
    hierarchy: [
      { category: 'Structural Framework', description: 'Z-disc anchor plates demarcating contractile sarcomeres', partIds: ['sarcomere_z_discs'] },
      { category: 'Contractile Filaments', description: 'Actin and myosin proteins interacting via ATP-driven cross bridges', partIds: ['actin_thin_filaments', 'myosin_thick_filaments'] },
      { category: 'Excitation-Contraction Coupling', description: 'Calcium storage and T-tubular voltage sensing', partIds: ['sarcoplasmic_reticulum'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Action Potential & Calcium Release',
        actionDescription: 'Sarcolemmal depolarization travels down T-tubules; RyR channels open, releasing Ca2+ from SR.',
        narrationText: 'An action potential sweeps along the sarcolemma and deep into T-tubules. Voltage-sensitive dihydropyridine receptors open ryanodine channels in the sarcoplasmic reticulum, flooding the sarcoplasm with calcium ions.',
        highlightedPartId: 'sarcoplasmic_reticulum'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Troponin Binding & Active Site Unmasking',
        actionDescription: 'Calcium binds Troponin C; tropomyosin shifts away to expose myosin-binding sites on actin.',
        narrationText: 'Calcium binds to Troponin C. This triggers a conformational shift that rolls tropomyosin out of the groove, exposing the active binding sites on the actin thin filaments.',
        highlightedPartId: 'actin_thin_filaments'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Cross-Bridge Power Stroke & Sarcomere Shortening',
        actionDescription: 'Myosin heads bind actin, release ADP/Pi, and pull thin filaments inward toward the M-line.',
        narrationText: 'Energized myosin heads bind actin and perform the power stroke, pivoting forward and pulling actin filaments toward the center of the sarcomere. Z-discs are drawn closer together as the entire muscle fiber contracts.',
        highlightedPartId: 'myosin_thick_filaments'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the structural protein plates that mark the boundaries of each individual sarcomere.',
        targetPartId: 'sarcomere_z_discs',
        hint: 'Transverse boundary discs anchoring the thin filaments.',
        explanation: 'Correct! The Z-discs anchor actin filaments and mark the boundaries of each contractile sarcomere.'
      },
      {
        id: 2,
        prompt: 'Select the thick motor filaments whose globular heads hydrolyze ATP to drive the contractile power stroke.',
        targetPartId: 'myosin_thick_filaments',
        hint: 'Central gold-colored filaments occupying the A-band.',
        explanation: 'Correct! Myosin thick filaments perform the cross-bridge cycle, pulling actin filaments inward.'
      },
      {
        id: 3,
        prompt: 'Locate the specialized organelle network that stores and releases calcium ions to trigger muscle contraction.',
        targetPartId: 'sarcoplasmic_reticulum',
        hint: 'Purple membranous network wrapping around the myofibril.',
        explanation: 'Correct! The Sarcoplasmic Reticulum stores Ca2+ and releases it upon T-tubule depolarization.'
      }
    ]
  },

  bone_tissue: {
    id: 'bone_tissue',
    title: 'Compact Bone Tissue: Osteon Architecture & Haversian System',
    subject: 'Histology & Orthopedic Anatomy',
    category: 'Biology & Medical',
    badge: 'MDCAT / Histology High-Yield',
    shortDescription: '3D microscopic model of compact cortical bone showing the cylindrical osteon (Haversian system), lamellae, osteocytes, and canaliculi.',
    overviewSummary: 'Compact bone is organized into cylindrical structural units called osteons (Haversian systems). Concentric lamellae of mineralized collagen surround a central neurovascular Haversian canal, while osteocytes housed in lacunae communicate via microscopic dendritic canaliculi.',
    parts: [
      {
        id: 'haversian_canal',
        name: 'Haversian (Central) Canal & Neurovascular Bundle',
        category: 'Vascular Core',
        definition: 'Longitudinal central channel running parallel to the long axis of the bone.',
        scientificRole: 'Houses capillary blood vessels, venules, and unmyelinated nerve fibers supplying bone cells.',
        location: 'Core center of each cylindrical osteon.',
        importance: 'Connected transversely to periosteum and medullary cavity by Volkmann (perforating) canals.',
        formulaOrFact: 'Provides vital nutrient diffusion to mineralized tissue that otherwise cannot permit free fluid diffusion.',
        color: '#dc2626',
        meshPosition: [0, 0, 0],
        explodedOffset: [0, 0, 0]
      },
      {
        id: 'concentric_lamellae',
        name: 'Concentric Lamellae (Mineralized Bone Matrix)',
        category: 'Mineralized Architecture',
        definition: 'Concentric cylindrical rings of calcified extracellular matrix consisting of type I collagen and hydroxyapatite.',
        scientificRole: 'Provides exceptional compressive strength (calcium phosphate) and tensile flexibility (collagen fibers).',
        location: 'Arranged concentrically around the central Haversian canal.',
        importance: 'Collagen fibers in alternating lamellae run in opposing helical directions to resist torsional and twisting forces.',
        formulaOrFact: 'Bone mineral is hydroxyapatite: Ca10(PO4)6(OH)2; compressive strength exceeds 130-190 MPa.',
        color: '#facc15',
        meshPosition: [0.8, 0.4, 0],
        explodedOffset: [1.4, 0.6, 0]
      },
      {
        id: 'osteocytes_lacunae',
        name: 'Osteocytes within Lacunae',
        category: 'Bone Cells',
        definition: 'Mature bone cells trapped in tiny ellipsoidal cavities (lacunae) within the calcified matrix.',
        scientificRole: 'Maintains mineralized bone matrix and acts as mechanosensory transducers sensing fluid shear stress to guide bone remodeling.',
        location: 'Sandwiched between adjacent concentric lamellae.',
        importance: 'Communicate with lining cells and osteoclasts via RANKL and sclerostin to regulate bone density (Wolff\'s law).',
        formulaOrFact: 'Derived from osteoblasts; comprise over 90-95% of all cells in adult bone tissue.',
        color: '#a855f7',
        meshPosition: [1.4, -0.6, 0.4],
        explodedOffset: [2.0, -0.9, 0.6]
      },
      {
        id: 'canaliculi_network',
        name: 'Canaliculi Microscopic Network',
        category: 'Cellular Communication',
        definition: 'Sub-micron radiating tunnels penetrating the calcified matrix linking lacunae to the Haversian canal.',
        scientificRole: 'Houses osteocyte dendritic processes connected by gap junctions for nutrient diffusion and biochemical signaling.',
        location: 'Radiates like spokes on a wheel between lacunae and central canal.',
        importance: 'Essential for osteocyte survival, as mineralized matrix prevents passive diffusion beyond ~0.2 mm.',
        formulaOrFact: 'Fluid flow through canaliculi generates shear stress that stimulates osteocyte nitric oxide and prostaglandin production.',
        color: '#38bdf8',
        meshPosition: [0.5, 0.8, 0.3],
        explodedOffset: [0.8, 1.2, 0.5]
      }
    ],
    hierarchy: [
      { category: 'Vascular Core', description: 'Central canal transporting blood vessels and nerve fibers', partIds: ['haversian_canal'] },
      { category: 'Mineralized Architecture', description: 'Helical concentric rings resisting twisting and compression', partIds: ['concentric_lamellae'] },
      { category: 'Bone Cells', description: 'Mechanosensory master regulatory cells in lacunae cavities', partIds: ['osteocytes_lacunae'] },
      { category: 'Cellular Communication', description: 'Radiating micro-tunnels for nutrient exchange and gap junctions', partIds: ['canaliculi_network'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Central Neurovascular Perfusion',
        actionDescription: 'Blood circulates through central Haversian canal, supplying osteons.',
        narrationText: 'At the heart of every osteon, the Haversian canal carries arterial blood, venules, and nerve fibers. Volkmann canals link this central system to the outer periosteum and the inner bone marrow cavity.',
        highlightedPartId: 'haversian_canal'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Alternating Lamellar Strength',
        actionDescription: 'Concentric hydroxyapatite-collagen rings resist bending and torsional stress.',
        narrationText: 'Surrounding the central canal are concentric lamellae. Collagen fibers in neighboring lamellae run in opposite diagonal directions, creating plywood-like structural resistance against twisting and shear forces.',
        highlightedPartId: 'concentric_lamellae'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Osteocyte Mechanosensation & Canalicular Exchange',
        actionDescription: 'Osteocytes sense mechanical load, communicating through canaliculi gap junctions.',
        narrationText: 'Trapped in lacunae, osteocytes extend delicate dendritic processes through radiating canaliculi. When physical exercise stresses the bone, interstitial fluid flow through canaliculi stimulates osteocytes to direct bone remodeling.',
        highlightedPartId: 'osteocytes_lacunae'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the central longitudinal channel housing blood vessels and nerves in the center of the osteon.',
        targetPartId: 'haversian_canal',
        hint: 'Red-colored central core channel of the cylindrical osteon.',
        explanation: 'Correct! The Haversian (Central) Canal supplies oxygen and nutrients to the dense compact bone.'
      },
      {
        id: 2,
        prompt: 'Select the mature bone cells that reside inside lacunae and sense mechanical shear stress.',
        targetPartId: 'osteocytes_lacunae',
        hint: 'Purple cells embedded between concentric lamellar rings.',
        explanation: 'Correct! Osteocytes maintain the bone matrix and sense mechanical loading.'
      },
      {
        id: 3,
        prompt: 'Locate the tiny radiating micro-tunnels connecting osteocytes with the central blood supply.',
        targetPartId: 'canaliculi_network',
        hint: 'Spoke-like microscopic microcanals radiating between lacunae.',
        explanation: 'Correct! Canaliculi allow nutrient exchange and gap junction communication across mineralized bone.'
      }
    ]
  },

  respiratory: {
    id: 'respiratory',
    title: 'Respiratory System: Trachea, Bronchi & Alveolar Gas Exchange',
    subject: 'Respiratory Physiology & Pulmonology',
    category: 'Biology & Medical',
    badge: 'MDCAT / PMDC Core',
    shortDescription: '3D model of the human respiratory tree showing trachea, primary/secondary bronchi, lung lobes, and microscopic alveolar capillary gas exchange.',
    overviewSummary: 'The respiratory system conducts air from the trachea through 23 generations of branching airways into ~300 million microscopic alveoli, where oxygen diffuses down its partial pressure gradient into pulmonary capillaries and CO2 is expelled.',
    parts: [
      {
        id: 'trachea',
        name: 'Trachea (Windpipe)',
        category: 'Conduction Airways',
        definition: 'Flexible cartilaginous tube extending from larynx to carina (C6 to T4/T5 vertebrae).',
        scientificRole: 'Conducts, warms, and humidifies inspired air; ciliated pseudostratified columnar epithelium powers the mucociliary escalator.',
        location: 'Anterior to the esophagus in the superior and middle mediastinum.',
        importance: 'C-shaped hyaline cartilage rings prevent tracheal collapse during high negative inspiratory pressure.',
        formulaOrFact: 'Bifurcates at the carina into left and right mainstem bronchi; carina mucosa is exceptionally sensitive, triggering the cough reflex.',
        color: '#06b6d4',
        meshPosition: [0, 2.0, 0],
        explodedOffset: [0, 2.5, 0]
      },
      {
        id: 'bronchi',
        name: 'Bronchial Tree (Mainstem & Segmental Bronchi)',
        category: 'Conduction Airways',
        definition: 'Branching airway conduits transitioning from main bronchi down to terminal and respiratory bronchioles.',
        scientificRole: 'Distributes air into lung segments; smooth muscle in bronchiole walls regulates airway resistance.',
        location: 'Branching from carina into lung hila.',
        importance: 'Right main bronchus is wider, shorter, and more vertical, making it the most frequent site of aspirated foreign bodies.',
        formulaOrFact: 'Bronchoconstriction in asthma attacks occurs via parasympathetic muscarinic activation of airway smooth muscle.',
        color: '#3b82f6',
        meshPosition: [-0.8, 0.6, 0],
        explodedOffset: [-1.2, 0.8, 0]
      },
      {
        id: 'lungs',
        name: 'Lungs & Visceral/Parietal Pleura',
        category: 'Respiratory Organs',
        definition: 'Paired spongy conical thoracic organs divided into lobes (3 right, 2 left).',
        scientificRole: 'Houses the alveolar-capillary exchange surface; elastic recoil facilitates passive exhalation.',
        location: 'Thoracic cavity, flanking the middle mediastinum and heart.',
        importance: 'Pleural space maintains negative intrapleural pressure (-5 cmH2O) preventing lung collapse (atelectasis/pneumothorax).',
        formulaOrFact: 'Total alveolar surface area equals ~70-100 m² (equivalent to half a tennis court) packed into thoracic volume.',
        color: '#f43f5e',
        meshPosition: [-1.8, -0.6, 0],
        explodedOffset: [-2.4, -0.8, 0]
      },
      {
        id: 'alveoli',
        name: 'Alveoli & Blood-Air Barrier',
        category: 'Gas Exchange Unit',
        definition: 'Microscopic sac-like outpocketings lined by type I pneumocytes and surfactant-secreting type II pneumocytes.',
        scientificRole: 'Primary site of external respiration: O2 diffuses across thin 0.5 um barrier into erythrocytes; CO2 diffuses out.',
        location: 'Terminal ends of respiratory bronchioles and alveolar ducts.',
        importance: 'Lack of pulmonary surfactant in premature infants causes Infant Respiratory Distress Syndrome (IRDS).',
        formulaOrFact: 'Diffusion obeys Fick\'s law: V_gas = (A * D * (P1 - P2)) / T; thickness T is only ~0.2 to 0.5 micrometers.',
        color: '#10b981',
        meshPosition: [1.2, -1.0, 0.8],
        explodedOffset: [1.8, -1.4, 1.2]
      }
    ],
    hierarchy: [
      { category: 'Conduction Airways', description: 'Cartilaginous windpipe and branching bronchial network', partIds: ['trachea', 'bronchi'] },
      { category: 'Respiratory Organs', description: 'Paired thoracic lungs bounded by negative-pressure pleura', partIds: ['lungs'] },
      { category: 'Gas Exchange Unit', description: 'Microscopic thin-walled alveoli and pulmonary capillaries', partIds: ['alveoli'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Negative Pressure Inhalation',
        actionDescription: 'Diaphragm contracts and flattens; thoracic volume expands, dropping alveolar pressure below atmospheric.',
        narrationText: 'During inhalation, the diaphragm contracts and descends, while external intercostal muscles elevate the ribcage. Intrathoracic volume increases, lowering alveolar pressure below atmospheric pressure to draw fresh air through the trachea.',
        highlightedPartId: 'trachea'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Bronchial Conduction & Warming',
        actionDescription: 'Inspired air travels through carina into bronchial tree; smooth muscle regulates airflow.',
        narrationText: 'Air passes the carina and enters the left and right bronchial trees. Ciliated epithelia filter dust and pathogens, while extensive mucosal vascular networks warm and humidify the airstream to 37 degrees Celsius.',
        highlightedPartId: 'bronchi'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Alveolar Capillary Gas Exchange',
        actionDescription: 'O2 diffuses across 0.5 um blood-air barrier into hemoglobin; CO2 diffuses into alveoli for exhalation.',
        narrationText: 'In the microscopic alveoli, oxygen diffuses across the ultrathin 0.5 micrometer respiratory membrane into pulmonary capillary erythrocytes, binding to hemoglobin. Simultaneously, carbon dioxide diffuses down its gradient to be exhaled.',
        highlightedPartId: 'alveoli'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the cartilaginous windpipe featuring C-shaped hyaline rings that conducts air from the larynx to the lungs.',
        targetPartId: 'trachea',
        hint: 'Vertical cyan tube situated above the lungs.',
        explanation: 'Correct! The Trachea conducts inspired air and prevents airway collapse with its C-shaped cartilage rings.'
      },
      {
        id: 2,
        prompt: 'Select the microscopic sac-like structures where oxygen diffuses into blood and carbon dioxide is expelled.',
        targetPartId: 'alveoli',
        hint: 'Green clustered grape-like sacs in the lung periphery.',
        explanation: 'Correct! Alveoli provide ~100 square meters of surface area across which external gas exchange occurs.'
      }
    ]
  },

  digestive: {
    id: 'digestive',
    title: 'Digestive System: Alimentary Canal & Accessory Digestive Organs',
    subject: 'Gastroenterology & Human Physiology',
    category: 'Biology & Medical',
    badge: 'MDCAT / PMDC Core',
    shortDescription: '3D model of the human gastrointestinal tract including esophagus, stomach rugae, liver, pancreas, duodenum, and intestines.',
    overviewSummary: 'The human digestive system converts ingested food into bioavailable nutrients through mechanical mastication, gastric acid hydrolysis, enzymatic breakdown, and small intestinal absorption across microscopic villi.',
    parts: [
      {
        id: 'esophagus',
        name: 'Esophagus & Lower Esophageal Sphincter',
        category: 'Upper GI Tract',
        definition: 'Muscular conduit (25 cm long) propelling food bolus from pharynx to stomach via coordinated peristalsis.',
        scientificRole: 'Transports food; Lower Esophageal Sphincter (LES) maintains tonic closure to prevent gastric acid reflux.',
        location: 'Posterior mediastinum, pierces diaphragm at T10 hiatus.',
        importance: 'Incompetence of the LES causes Gastroesophageal Reflux Disease (GERD) and Barrett esophagus.',
        formulaOrFact: 'Upper third is striated skeletal muscle; middle third is mixed; lower third is smooth muscle.',
        color: '#f97316',
        meshPosition: [0, 2.2, 0],
        explodedOffset: [0, 2.6, 0]
      },
      {
        id: 'stomach',
        name: 'Stomach (Rugae & Acidic Hydrolysis)',
        category: 'Upper GI Tract',
        definition: 'J-shaped muscular reservoir bounded by cardiac orifice and pyloric sphincter.',
        scientificRole: 'Parietal cells secrete HCl (pH 1.5-2.0) and intrinsic factor; chief cells secrete pepsinogen for protein digestion.',
        location: 'Left upper quadrant (epigastric and left hypochondriac regions).',
        importance: 'Loss of intrinsic factor causes pernicious anemia (vitamin B12 deficiency); H. pylori infection causes peptic ulcers.',
        formulaOrFact: 'Parietal cell proton pumps (H+/K+ ATPase) pump H+ against a million-fold concentration gradient.',
        color: '#ef4444',
        meshPosition: [-0.6, 0.4, 0.2],
        explodedOffset: [-1.2, 0.6, 0.4]
      },
      {
        id: 'liver',
        name: 'Liver (Hepatic Lobules & Bile Synthesis)',
        category: 'Accessory Digestive Organs',
        definition: 'The largest internal visceral organ (1.5 kg) divided into right, left, caudate, and quadrate lobes.',
        scientificRole: 'Produces bile salts for lipid emulsification; metabolizes drugs; synthesizes albumin and clotting factors; stores glycogen.',
        location: 'Right hypochondrium and epigastric region directly under diaphragm.',
        importance: 'Receives 75% of blood from the portal vein carrying absorbed nutrients from intestines; cirrhosis causes portal hypertension.',
        formulaOrFact: 'Hepatocytes process amino acids, detoxify ammonia into urea, and regulate systemic glucose homeostasis.',
        color: '#854d0e',
        meshPosition: [1.2, 0.6, -0.2],
        explodedOffset: [1.8, 0.9, -0.3]
      },
      {
        id: 'pancreas',
        name: 'Pancreas (Endocrine & Exocrine Acini)',
        category: 'Accessory Digestive Organs',
        definition: 'Elongated retroperitoneal gland lying transversely across posterior abdominal wall behind the stomach.',
        scientificRole: 'Exocrine acini secrete alkaline bicarbonate and digestive enzymes (trypsin, amylase, lipase); islets secrete insulin and glucagon.',
        location: 'Retroperitoneal C-loop of duodenum extending toward splenic hilum.',
        importance: 'Destruction of beta cells causes type 1 diabetes mellitus; duct obstruction leads to acute necrotizing pancreatitis.',
        formulaOrFact: 'Secretin stimulates pancreatic ductal bicarbonate secretion; cholecystokinin (CCK) stimulates acinar enzyme release.',
        color: '#eab308',
        meshPosition: [0.2, 0.1, -0.3],
        explodedOffset: [0.3, 0.2, -0.6]
      },
      {
        id: 'small_intestine',
        name: 'Small Intestine (Duodenum, Jejunum, Ileum)',
        category: 'Lower GI Tract',
        definition: '6-meter coiled tubular organ with circular plicae, microscopic villi, and brush-border microvilli.',
        scientificRole: 'Absorbs 90% of all ingested nutrients, amino acids, monosaccharides, fatty acids, water, and vitamins.',
        location: 'Central and lower abdomen bounded by large intestine frame.',
        importance: 'Celiac disease causes autoimmune destruction of small intestinal villi, causing widespread malabsorption.',
        formulaOrFact: 'Surface area is multiplied 600-fold by plicae circulares, villi, and microvilli, reaching ~250 m².',
        color: '#ec4899',
        meshPosition: [0, -1.2, 0.2],
        explodedOffset: [0, -1.8, 0.4]
      }
    ],
    hierarchy: [
      { category: 'Upper GI Tract', description: 'Peristaltic conduit and acidic gastric reservoir', partIds: ['esophagus', 'stomach'] },
      { category: 'Accessory Digestive Organs', description: 'Bile production, detoxification, and enzymatic secretion', partIds: ['liver', 'pancreas'] },
      { category: 'Lower GI Tract', description: 'High-surface-area nutrient absorption across mucosal villi', partIds: ['small_intestine'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Gastric Acidification & Chyme Formation',
        actionDescription: 'Stomach churns bolus; parietal cells secrete HCl (pH 1.5) and pepsinogen hydrolyzes proteins.',
        narrationText: 'The stomach churns food with gastric juice. Hydrochloric acid denatures proteins and destroys ingested bacteria, while pepsin breaks peptide bonds. The resulting acidic semi-liquid chyme is metered through the pylorus into the duodenum.',
        highlightedPartId: 'stomach'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Biliary & Pancreatic Neutralization',
        actionDescription: 'Bile from liver emulsifies fats; pancreatic bicarbonate neutralizes acid; enzymes digest polymers.',
        narrationText: 'In the duodenum, bile salts synthesized by the liver emulsify lipid droplets. The pancreas releases bicarbonate to neutralize stomach acid, along with lipase, amylase, and proteases to break macromolecules down into absorbable monomers.',
        highlightedPartId: 'liver'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Intestinal Brush Border Nutrient Absorption',
        actionDescription: 'Microvilli absorb glucose, amino acids, and fats into mesenteric veins and lacteals.',
        narrationText: 'Across the vast surface area of intestinal villi and microvilli, active transport channels absorb amino acids, vitamins, and monosaccharides into mesenteric blood vessels, which travel via the hepatic portal vein directly to the liver.',
        highlightedPartId: 'small_intestine'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the acidic J-shaped organ where parietal cells secrete hydrochloric acid to begin protein hydrolysis.',
        targetPartId: 'stomach',
        hint: 'Red-colored muscular pouch in the left upper quadrant.',
        explanation: 'Correct! The Stomach secretes HCl and pepsin to churn food into chyme.'
      },
      {
        id: 2,
        prompt: 'Select the large metabolic gland that synthesizes bile salts and detoxifies portal blood arriving from the intestines.',
        targetPartId: 'liver',
        hint: 'Large brown organ situated under the right side of the diaphragm.',
        explanation: 'Correct! The Liver synthesizes bile for fat emulsification and processes absorbed nutrients.'
      }
    ]
  },

  atom: {
    id: 'atom',
    title: 'Atomic Structure: Bohr Model & Quantum Energy Levels',
    subject: 'Chemistry & Quantum Physics',
    category: 'Physics & Chemistry',
    badge: 'MDCAT / ECAT Chemistry',
    shortDescription: 'Interactive 3D model of atomic structure with a proton-neutron nucleus and orbiting electron shells (K, L, M) demonstrating photon transitions.',
    overviewSummary: 'The atom consists of a dense, positively charged nucleus (protons and neutrons) surrounded by negatively charged electrons occupying quantized energy levels (principal quantum numbers n = 1, 2, 3...). Photon absorption excites electrons; relaxation releases discrete spectral lines.',
    parts: [
      {
        id: 'nucleus',
        name: 'Atomic Nucleus (Protons & Neutrons)',
        category: 'Subatomic Core',
        definition: 'Extremely dense central core bound together by the strong nuclear force.',
        scientificRole: 'Contains 99.9% of total atomic mass; proton number (atomic number Z) defines chemical element identity.',
        location: 'Exact geometric center of the atom.',
        importance: 'Nuclear fission and fusion release binding energy based on Einstein mass-energy equivalence (E = mc²).',
        formulaOrFact: 'Nuclear radius is ~10^-15 m (femtometers), 10,000 times smaller than the overall atomic radius (10^-10 m).',
        color: '#ef4444',
        meshPosition: [0, 0, 0],
        explodedOffset: [0, 0, 0]
      },
      {
        id: 'k_shell',
        name: 'K Shell (n = 1 Ground State)',
        category: 'Electron Shells',
        definition: 'Innermost quantized electron orbit closest to the nucleus.',
        scientificRole: 'Holds a maximum of 2 electrons in the 1s spherical orbital; lowest potential energy and highest binding energy.',
        location: 'Innermost orbit around the nucleus.',
        importance: 'Electrons here experience least shielding and highest effective nuclear charge (Z_eff).',
        formulaOrFact: 'Maximum electrons per shell = 2n²; for n=1, capacity is exactly 2 electrons.',
        color: '#3b82f6',
        meshPosition: [0, 0, 0],
        explodedOffset: [0, 0, 0]
      },
      {
        id: 'l_shell',
        name: 'L Shell (n = 2 First Excited Shell)',
        category: 'Electron Shells',
        definition: 'Second principal energy level comprising 2s and three 2p orbitals.',
        scientificRole: 'Holds up to 8 electrons (octet rule); governs covalent bonding across Period 2 elements (C, N, O, F).',
        location: 'Intermediate orbit concentric to K shell.',
        importance: 'Fulfilling the 8-electron octet in the L shell confers noble gas neon configuration stability.',
        formulaOrFact: 'For n = 2, max electron capacity = 2(2)² = 8 electrons.',
        color: '#10b981',
        meshPosition: [0, 0, 0],
        explodedOffset: [0, 0, 0]
      },
      {
        id: 'm_shell',
        name: 'M Shell (n = 3 Valence Shell)',
        category: 'Electron Shells',
        definition: 'Third principal energy level containing 3s, 3p, and 3d subshells.',
        scientificRole: 'Houses valence electrons participating in chemical bonding and redox reactions; max capacity 18 electrons.',
        location: 'Outermost orbit shown.',
        importance: 'Can expand octet in Period 3 elements like phosphorus (PCl5) and sulfur (SF6) using vacant 3d orbitals.',
        formulaOrFact: 'Rydberg formula: 1/lambda = R_H * (1/n1² - 1/n2²) predicts spectral emission wavelengths.',
        color: '#f59e0b',
        meshPosition: [0, 0, 0],
        explodedOffset: [0, 0, 0]
      }
    ],
    hierarchy: [
      { category: 'Subatomic Core', description: 'Central mass containing positive protons and neutral neutrons', partIds: ['nucleus'] },
      { category: 'Electron Shells', description: 'Quantized energy orbits following 2n² capacity rules', partIds: ['k_shell', 'l_shell', 'm_shell'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Ground State Configuration & Nuclear Strong Force',
        actionDescription: 'Electrons orbit in lowest available energy levels obeying the Aufbau principle.',
        narrationText: 'In the atomic ground state, electrons occupy the lowest available energy levels according to the Aufbau principle and Pauli exclusion principle. The nucleus is held firmly together by the strong nuclear force overcoming proton electrostatic repulsion.',
        highlightedPartId: 'nucleus'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Photon Absorption & Quantum Electron Excitation',
        actionDescription: 'Incoming photon energy promotes electron to higher shell (n=1 to n=3).',
        narrationText: 'When the atom absorbs a photon whose energy precisely matches the quantum gap Delta E = h * nu, an electron absorbs the energy and instantly leaps to a higher principal quantum shell.',
        highlightedPartId: 'm_shell'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Spectral Emission & Photon Release',
        actionDescription: 'Electron drops back down; emits photon with characteristic wavelength.',
        narrationText: 'The excited state is unstable. The electron falls back down to a lower energy shell, releasing a photon of electromagnetic radiation with an exact frequency corresponding to the atomic emission spectrum.',
        highlightedPartId: 'k_shell'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the dense central core where 99.9% of atomic mass is concentrated in protons and neutrons.',
        targetPartId: 'nucleus',
        hint: 'Red cluster in the exact center of the atom.',
        explanation: 'Correct! The Nucleus contains the protons and neutrons bound by the strong force.'
      },
      {
        id: 2,
        prompt: 'Select the innermost quantized electron shell (n = 1) with a maximum capacity of two electrons.',
        targetPartId: 'k_shell',
        hint: 'Blue concentric orbital closest to the nucleus.',
        explanation: 'Correct! The K shell (n = 1) holds a maximum of 2 electrons in the 1s orbital.'
      }
    ]
  },

  molecule: {
    id: 'molecule',
    title: 'Chemical Bonding: Covalent Molecules & Intermolecular Dipoles',
    subject: 'Inorganic & Physical Chemistry',
    category: 'Physics & Chemistry',
    badge: 'Chemistry Core',
    shortDescription: '3D molecular model showing covalent shared electron pairs, polar bond dipoles (H2O), and intermolecular hydrogen bonding.',
    overviewSummary: 'Chemical bonds form when atoms share (covalent) or transfer (ionic) valence electrons to achieve stable octet noble gas configurations. In water (H2O), polar covalent O-H bonds create a net dipole moment of 1.85 Debye, enabling hydrogen bonding.',
    parts: [
      {
        id: 'oxygen_atom',
        name: 'Central Electronegative Atom (Oxygen)',
        category: 'Atoms & Nuclei',
        definition: 'High-electronegativity central atom (Pauling EN = 3.44) with two lone electron pairs.',
        scientificRole: 'Attracts shared electron density strongly, generating a partial negative charge (delta-negative).',
        location: 'Center of the bent molecular geometry.',
        importance: 'Lone pair repulsion compresses the H-O-H bond angle from the ideal tetrahedral 109.5° down to 104.5°.',
        formulaOrFact: 'sp3 hybridized oxygen possesses two bonded pairs and two non-bonding lone pairs.',
        color: '#ef4444',
        meshPosition: [0, 0, 0],
        explodedOffset: [0, 0, 0]
      },
      {
        id: 'hydrogen_atoms',
        name: 'Hydrogen Atoms & Shared Covalent Pairs',
        category: 'Atoms & Nuclei',
        definition: 'Lightest atomic elements sharing single electron pairs with the central atom.',
        scientificRole: 'Relinquishes electron density to oxygen, developing partial positive charges (delta-positive).',
        location: 'Attached at 104.5 degree angles.',
        importance: 'Exposed bare proton nucleus enables strong intermolecular hydrogen bonding with neighboring molecules.',
        formulaOrFact: 'Bond energy of covalent O-H bond is ~464 kJ/mol, requiring high energy to dissociate.',
        color: '#e2e8f0',
        meshPosition: [1.2, -0.8, 0],
        explodedOffset: [1.8, -1.2, 0]
      },
      {
        id: 'hydrogen_bonds',
        name: 'Intermolecular Hydrogen Bonds & Dipoles',
        category: 'Intermolecular Forces',
        definition: 'Electrostatic attraction between delta-positive hydrogen and lone pairs of adjacent electronegative atoms.',
        scientificRole: 'Gives water anomalously high boiling point, surface tension, heat capacity, and lower solid density (ice floats).',
        location: 'Bridges between neighboring water molecules.',
        importance: 'Stabilizes DNA double helix base pairing, protein secondary structures (alpha-helices), and enzymatic active sites.',
        formulaOrFact: 'Hydrogen bond energy is ~20 kJ/mol, roughly 5-10% the strength of a covalent bond.',
        color: '#38bdf8',
        meshPosition: [0, 1.4, 0],
        explodedOffset: [0, 2.0, 0]
      }
    ],
    hierarchy: [
      { category: 'Atoms & Nuclei', description: 'Central electronegative and peripheral bonded atoms', partIds: ['oxygen_atom', 'hydrogen_atoms'] },
      { category: 'Intermolecular Forces', description: 'Dipolar electrostatic bonds connecting separate molecules', partIds: ['hydrogen_bonds'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Covalent Electron Sharing & VSEPR Geometry',
        actionDescription: 'Oxygen shares valence electrons with two hydrogens; lone pairs dictate bent 104.5° shape.',
        narrationText: 'According to Valence Shell Electron Pair Repulsion (VSEPR) theory, two lone pairs on the central oxygen atom repel bonding electron pairs, bending the H-O-H angle to 104.5 degrees and establishing a permanent molecular dipole.',
        highlightedPartId: 'oxygen_atom'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Permanent Dipole Moment & Hydrogen Bonding',
        actionDescription: 'Delta-positive hydrogen attracts lone pairs on adjacent molecules, forming a hydrogen bond network.',
        narrationText: 'Because oxygen is far more electronegative than hydrogen, it pulls electron density toward itself. The partially positive hydrogen of one molecule is electrostatically attracted to the partially negative oxygen of an adjacent molecule, forming a resilient hydrogen bond network.',
        highlightedPartId: 'hydrogen_bonds'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the central electronegative atom in water that carries a partial negative charge.',
        targetPartId: 'oxygen_atom',
        hint: 'Red central sphere in the water molecule.',
        explanation: 'Correct! Oxygen has an electronegativity of 3.44 and pulls electron density away from hydrogen.'
      },
      {
        id: 2,
        prompt: 'Select the intermolecular electrostatic attraction responsible for water high boiling point and DNA base pairing.',
        targetPartId: 'hydrogen_bonds',
        hint: 'Cyan dotted bridges connecting separate molecules.',
        explanation: 'Correct! Hydrogen bonds form between delta-positive hydrogen and electronegative lone pairs.'
      }
    ]
  },

  projectile: {
    id: 'projectile',
    title: 'Kinematics: 2D Projectile Trajectory & Parabolic Motion',
    subject: 'Classical Physics & Mechanics',
    category: 'Physics & Chemistry',
    badge: 'ECAT / MDCAT Physics',
    shortDescription: '3D simulation of projectile motion under gravitational acceleration, displaying horizontal velocity Vx, vertical velocity Vy, peak height, and range.',
    overviewSummary: 'Projectile motion is two-dimensional motion under constant gravitational acceleration (g = 9.8 m/s² downwards). The horizontal velocity Vx remains constant (neglecting air resistance), while the vertical velocity Vy decreases to zero at peak height and reverses downwards.',
    parts: [
      {
        id: 'launch_vector',
        name: 'Launch Velocity Vector & Launch Angle Theta',
        category: 'Initial Parameters',
        definition: 'Initial velocity vector V0 resolved into orthogonal components: V0x = V0 cos(theta) and V0y = V0 sin(theta).',
        scientificRole: 'Determines the total flight time, maximum apex height, and horizontal range of the projectile.',
        location: 'Origin of launch trajectory.',
        importance: 'Maximum range in vacuum occurs at a launch angle of 45 degrees; complementary angles (e.g. 30° and 60°) achieve identical range.',
        formulaOrFact: 'V0x = V0 * cos(theta); V0y = V0 * sin(theta).',
        color: '#10b981',
        meshPosition: [-4.0, -1.8, 0],
        explodedOffset: [-4.5, -2.0, 0]
      },
      {
        id: 'trajectory_parabola',
        name: 'Parabolic Flight Path & Gravity Vector',
        category: 'Trajectory Path',
        definition: 'Symmetric parabolic curve traced by the projectile under constant downward gravitational acceleration g.',
        scientificRole: 'Demonstrates independence of perpendicular vector motions in classical Newtonian mechanics.',
        location: 'Traced through 2D vertical-horizontal plane.',
        importance: 'Trajectory equation: y = x*tan(theta) - (g * x²) / (2 * V0² * cos²(theta)).',
        formulaOrFact: 'Horizontal acceleration ax = 0; vertical acceleration ay = -9.8 m/s².',
        color: '#38bdf8',
        meshPosition: [0, 0.5, 0],
        explodedOffset: [0, 0.8, 0]
      },
      {
        id: 'peak_vertex',
        name: 'Apex / Maximum Height (H_max)',
        category: 'Kinematic Milestones',
        definition: 'Highest vertical position along the trajectory where vertical velocity Vy momentarily equals 0.',
        scientificRole: 'At this point, kinetic energy is at minimum (E_k = 0.5 * m * Vx²) and gravitational potential energy is maximum.',
        location: 'Vertex midpoint of the parabola.',
        importance: 'Formula: H_max = (V0² * sin²(theta)) / (2 * g).',
        formulaOrFact: 'Time to reach maximum height t_up = (V0 * sin(theta)) / g.',
        color: '#f59e0b',
        meshPosition: [0, 2.2, 0],
        explodedOffset: [0, 2.6, 0]
      },
      {
        id: 'impact_range',
        name: 'Impact Point & Maximum Horizontal Range (R)',
        category: 'Kinematic Milestones',
        definition: 'Horizontal distance traversed from launch origin to landing point at initial elevation.',
        scientificRole: 'Total flight distance achieved during total air time t_flight = 2 * (V0 * sin(theta)) / g.',
        location: 'Landing site at right end of trajectory.',
        importance: 'Range formula: R = (V0² * sin(2 * theta)) / g.',
        formulaOrFact: 'Air resistance distorts ideal parabola into asymmetric trajectory, shortening range.',
        color: '#ef4444',
        meshPosition: [4.0, -1.8, 0],
        explodedOffset: [4.5, -2.0, 0]
      }
    ],
    hierarchy: [
      { category: 'Initial Parameters', description: 'Launch speed and angle resolution into vectors', partIds: ['launch_vector'] },
      { category: 'Trajectory Path', description: 'Symmetric parabolic arc under downward gravity', partIds: ['trajectory_parabola'] },
      { category: 'Kinematic Milestones', description: 'Apex peak where Vy = 0 and final horizontal landing range', partIds: ['peak_vertex', 'impact_range'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Launch Vector Resolution',
        actionDescription: 'Initial velocity V0 is resolved into constant horizontal component Vx and vertical component Vy.',
        narrationText: 'At launch, initial velocity V0 is split into independent orthogonal components. Horizontal velocity remains constant throughout flight because no horizontal force acts, while gravity constantly accelerates the object downwards.',
        highlightedPartId: 'launch_vector'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Apex Vertex (Vy = 0)',
        actionDescription: 'Vertical velocity drops to zero at the peak; potential energy reaches its maximum.',
        narrationText: 'As the projectile climbs, gravity decelerates vertical motion until vertical velocity Vy momentarily hits zero at the peak vertex. Maximum potential energy is achieved before downward acceleration begins.',
        highlightedPartId: 'peak_vertex'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Downward Acceleration & Target Range Impact',
        actionDescription: 'Gravity accelerates vertical velocity downwards, landing at total range R.',
        narrationText: 'The projectile falls with increasing vertical speed, striking the ground at total horizontal range R. Flight time is determined strictly by initial vertical velocity, demonstrating the independence of perpendicular kinematic vectors.',
        highlightedPartId: 'impact_range'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the highest trajectory point where vertical velocity Vy momentarily equals zero.',
        targetPartId: 'peak_vertex',
        hint: 'Golden vertex marker at the very top of the parabolic flight path.',
        explanation: 'Correct! At maximum height, vertical velocity Vy = 0, leaving only horizontal velocity Vx.'
      },
      {
        id: 2,
        prompt: 'Select the parameter that remains constant throughout the entire projectile flight in the absence of air resistance.',
        targetPartId: 'launch_vector',
        hint: 'Horizontal velocity component Vx.',
        explanation: 'Correct! Horizontal velocity Vx = V0 cos(theta) remains constant because horizontal acceleration ax = 0.'
      }
    ]
  },

  waves: {
    id: 'waves',
    title: 'Wave Optics: Transverse Light Waves, Refraction & Dispersion',
    subject: 'Wave Physics & Optics',
    category: 'Physics & Chemistry',
    badge: 'Physics High-Yield',
    shortDescription: '3D model of transverse electromagnetic waves showing wavelength, amplitude, Snell law refraction, and prism dispersion into rainbow spectrum.',
    overviewSummary: 'Electromagnetic light waves are transverse oscillations of perpendicular electric and magnetic fields traveling at c = 3 x 10^8 m/s in vacuum. When light enters a denser optical medium, its velocity decreases, bending light toward the normal (Snell law) and dispersing white light into component wavelengths.',
    parts: [
      {
        id: 'wave_crest_trough',
        name: 'Wave Crests, Troughs & Wavelength (Lambda)',
        category: 'Wave Properties',
        definition: 'Periodic spatial variation: crests are peak positive displacements; troughs are minimum negative displacements.',
        scientificRole: 'Wavelength lambda is the spatial distance between two consecutive in-phase crests; frequency f is cycles per second.',
        location: 'Along the undulating sinusoidal wave train.',
        importance: 'Wave speed formula: v = f * lambda; in vacuum, c = 299,792,458 m/s.',
        formulaOrFact: 'Visible light spectrum spans wavelengths from 380 nm (violet) to 750 nm (red).',
        color: '#06b6d4',
        meshPosition: [-2.0, 0, 0],
        explodedOffset: [-2.5, 0, 0]
      },
      {
        id: 'refraction_prism',
        name: 'Dispersive Triangular Prism (Snell\'s Law)',
        category: 'Optical Media',
        definition: 'Transparent optical medium with higher refractive index n than ambient air (n_glass ~ 1.5 vs n_air = 1.0).',
        scientificRole: 'Refracts light at non-parallel interfaces according to Snell law: n1 * sin(theta1) = n2 * sin(theta2).',
        location: 'Central triangular prism in optical beam path.',
        importance: 'Because refractive index n varies inversely with wavelength (Cauchy equation), shorter violet wavelengths bend more than longer red wavelengths.',
        formulaOrFact: 'Dispersion splits white light into the continuous spectrum: Red, Orange, Yellow, Green, Blue, Indigo, Violet.',
        color: '#8b5cf6',
        meshPosition: [0.5, 0, 0],
        explodedOffset: [0.8, 0, 0]
      },
      {
        id: 'spectral_dispersion',
        name: 'Dispersed Visible Spectrum (ROYGBIV)',
        category: 'Refracted Output',
        definition: 'Fan-shaped spread of spectral colors exiting the second prism interface.',
        scientificRole: 'Visual demonstration that white light is a polychromatic superposition of electromagnetic frequencies.',
        location: 'Exiting the right facet of the prism.',
        importance: 'Explains natural rainbows (internal reflection + dispersion in raindrops) and optical spectroscopy.',
        formulaOrFact: 'Red light (700 nm) has lowest frequency and refracts least; Violet light (400 nm) has highest frequency and refracts most.',
        color: '#f43f5e',
        meshPosition: [3.0, 0, 0],
        explodedOffset: [3.8, 0, 0]
      }
    ],
    hierarchy: [
      { category: 'Wave Properties', description: 'Sinusoidal wavelength, frequency, and transverse oscillations', partIds: ['wave_crest_trough'] },
      { category: 'Optical Media', description: 'Triangular glass refracting interface obeying Snell law', partIds: ['refraction_prism'] },
      { category: 'Refracted Output', description: 'Wavelength-dependent separation into rainbow colors', partIds: ['spectral_dispersion'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Transverse Wave Propagation',
        actionDescription: 'Sinusoidal wave propagates toward prism; wavelength and amplitude are clearly mapped.',
        narrationText: 'Light travels as a transverse electromagnetic wave with wavelength lambda and frequency f. In air, all visible wavelengths travel at virtually the speed of light, c.',
        highlightedPartId: 'wave_crest_trough'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Refraction at Prism Boundary (Snell\'s Law)',
        actionDescription: 'Beam strikes glass; light slows down and bends toward the normal according to n1*sin(1)=n2*sin(2).',
        narrationText: 'Upon entering the denser glass prism, the light wave slows down. According to Snell law, the ray bends toward the surface normal. Shorter wavelengths experience higher refractive indices and deviate more sharply.',
        highlightedPartId: 'refraction_prism'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Spectral Rainbow Dispersion',
        actionDescription: 'Beam exits second face; polychromatic light spreads into full ROYGBIV rainbow spectrum.',
        narrationText: 'Exiting the second facet, the different colors deviate further, separating white light into its constituent rainbow spectrum from least-deflected red to most-deflected violet.',
        highlightedPartId: 'spectral_dispersion'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the transparent optical object that separates polychromatic white light into rainbow colors via dispersion.',
        targetPartId: 'refraction_prism',
        hint: 'Purple triangular prism in the center of the beam.',
        explanation: 'Correct! The triangular prism disperses light because refractive index varies with wavelength.'
      },
      {
        id: 2,
        prompt: 'Select the color of visible light that undergoes the greatest angle of deviation when passing through a glass prism.',
        targetPartId: 'spectral_dispersion',
        hint: 'Violet light at the bottom of the dispersed rainbow.',
        explanation: 'Correct! Violet light has the shortest visible wavelength and highest refractive index, bending the most.'
      }
    ]
  },

  circuit: {
    id: 'circuit',
    title: 'Electric Circuits: Ohm\'s Law, Current & Resistance',
    subject: 'Electromagnetism & Electronics',
    category: 'Physics & Chemistry',
    badge: 'Physics Core',
    shortDescription: 'Interactive 3D electric circuit showing DC battery, conductive wiring, resistor load, switch, and flowing electron current (I = V / R).',
    overviewSummary: 'An electric circuit is a closed conducting loop through which electric charge flows. Ohm law (V = I * R) establishes the fundamental relationship: electrical current I (amperes) is directly proportional to electromotive potential difference V (volts) and inversely proportional to resistance R (ohms).',
    parts: [
      {
        id: 'dc_voltage_source',
        name: 'DC Voltage Source (Battery / EMF)',
        category: 'Power Supply',
        definition: 'Electrochemical cell providing electromotive force (EMF) and continuous electric potential difference.',
        scientificRole: 'Drives electrons through the external circuit by maintaining a potential gradient between positive and negative terminals.',
        location: 'Left side of the circuit loop.',
        importance: 'Chemical redox reactions maintain constant terminal voltage V = EMF - I * r (internal resistance).',
        formulaOrFact: 'Electric potential V = Work done per unit charge (Joules / Coulomb = Volts).',
        color: '#ef4444',
        meshPosition: [-3.0, 0, 0],
        explodedOffset: [-3.8, 0, 0]
      },
      {
        id: 'resistor_load',
        name: 'Resistor Load (Ohmic Resistance)',
        category: 'Circuit Load',
        definition: 'Component that resists electric charge flow, converting electrical energy into thermal heat via Joule heating.',
        scientificRole: 'Limits current in the loop according to Ohm law: I = V / R; power dissipated P = I² * R = V * I.',
        location: 'Top branch of the circuit.',
        importance: 'Resistance formula: R = rho * (L / A), where rho is material resistivity, L is length, and A is cross-sectional area.',
        formulaOrFact: 'Joule heating law: Heat generated Q = I² * R * t.',
        color: '#f59e0b',
        meshPosition: [0, 1.8, 0],
        explodedOffset: [0, 2.4, 0]
      },
      {
        id: 'switch_control',
        name: 'Circuit Switch (Closed / Open)',
        category: 'Control Element',
        definition: 'Mechanical contact mechanism that completes or interrupts the conductive path.',
        scientificRole: 'Closed switch allows continuous charge flow (zero resistance); open switch creates infinite air gap resistance (I = 0).',
        location: 'Bottom branch of the circuit.',
        importance: 'Prevents unwanted power drain or protects components during circuit maintenance.',
        formulaOrFact: 'In closed state, current continuity obeys Kirchhoff Current Law (KCL): sum of currents entering a node equals sum leaving.',
        color: '#10b981',
        meshPosition: [0, -1.8, 0],
        explodedOffset: [0, -2.4, 0]
      },
      {
        id: 'electron_drift_current',
        name: 'Drift Velocity & Electron Current Flow',
        category: 'Charge Transport',
        definition: 'Stream of mobile conduction electrons drifting through copper crystalline lattice toward the positive terminal.',
        scientificRole: 'Actual electron flow is negative to positive; conventional current is defined in the opposite direction (positive to negative).',
        location: 'Flowing throughout the copper wires.',
        importance: 'Drift velocity vd is remarkably slow (~1 mm/s), but the electromagnetic field propagates at near the speed of light.',
        formulaOrFact: 'Current formula: I = n * A * q * vd, where n is electron density and vd is drift velocity.',
        color: '#38bdf8',
        meshPosition: [2.0, 0, 0],
        explodedOffset: [2.8, 0, 0]
      }
    ],
    hierarchy: [
      { category: 'Power Supply', description: 'Electrochemical battery providing potential difference', partIds: ['dc_voltage_source'] },
      { category: 'Circuit Load', description: 'Resistive element dissipating electrical power as heat', partIds: ['resistor_load'] },
      { category: 'Control Element', description: 'Mechanical switch closing or breaking the loop', partIds: ['switch_control'] },
      { category: 'Charge Transport', description: 'Drift velocity of mobile electrons through conductor', partIds: ['electron_drift_current'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Potential Difference & Battery EMF',
        actionDescription: 'Battery sets up an electric potential gradient across the conductive wires.',
        narrationText: 'The battery maintains an electrochemical potential difference between its terminals. When the circuit is closed, an electric field permeates the conductor at near light speed, exerting force on free electrons.',
        highlightedPartId: 'dc_voltage_source'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Electron Drift Flow (Ohm\'s Law)',
        actionDescription: 'Electrons drift through the loop; current magnitude I is determined by I = V / R.',
        narrationText: 'Free electrons drift through the copper wire. The net rate of charge flow constitutes electric current I, governed strictly by Ohm law: current is proportional to voltage and inversely proportional to resistance.',
        highlightedPartId: 'electron_drift_current'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Resistive Power Dissipation (Joule Heating)',
        actionDescription: 'Resistor converts electrical energy into heat (P = I² * R).',
        narrationText: 'Passing through the resistor, drifting electrons collide with lattice ions, converting electrical potential energy into thermal kinetic vibration via Joule heating (Power P = I² * R).',
        highlightedPartId: 'resistor_load'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the component that maintains an electrical potential difference to drive current around the loop.',
        targetPartId: 'dc_voltage_source',
        hint: 'Red-colored battery cell on the left side of the circuit.',
        explanation: 'Correct! The battery provides electromotive force (EMF) creating a voltage gradient.'
      },
      {
        id: 2,
        prompt: 'Select the component that resists electric charge flow and dissipates electrical power as heat.',
        targetPartId: 'resistor_load',
        hint: 'Gold-colored load on the top wire.',
        explanation: 'Correct! The resistor limits current according to Ohm law (V = I * R) and dissipates heat.'
      }
    ]
  },

  solar: {
    id: 'solar',
    title: 'Solar System: Heliocentric Planetary Orbits & Kepler\'s Laws',
    subject: 'Astronomy & Astrophysics',
    category: 'Math & Astronomy',
    badge: 'Astronomy Core',
    shortDescription: '3D heliocentric model of the Solar System showing the Sun, inner terrestrial planets, asteroid belt, gas giants, and elliptical Keplerian orbits.',
    overviewSummary: 'The Solar System formed 4.6 billion years ago from a gravitational collapse of a giant interstellar molecular cloud. It features the central Sun containing 99.86% of system mass, four inner rocky terrestrial planets, the asteroid belt, four outer gas and ice giants, and Keplerian elliptical orbits.',
    parts: [
      {
        id: 'sun_core',
        name: 'The Sun (G-Type Main Sequence Star)',
        category: 'Central Star',
        definition: 'Yellow dwarf star generating energy via proton-proton chain nuclear fusion in its 15,000,000 K core.',
        scientificRole: 'Dominates gravitational potential of the solar system, keeping all planets, asteroids, and comets in bound orbits.',
        location: 'Center of the heliocentric system.',
        importance: 'Converts 600 million tons of hydrogen into helium every second, radiating solar irradiance sustaining life on Earth.',
        formulaOrFact: 'Mass is ~1.989 x 10^30 kg (333,000 times Earth mass); diameter ~1.39 million km (109 Earth diameters).',
        color: '#facc15',
        meshPosition: [0, 0, 0],
        explodedOffset: [0, 0, 0]
      },
      {
        id: 'terrestrial_planets',
        name: 'Inner Terrestrial Planets (Mercury, Venus, Earth, Mars)',
        category: 'Rocky Worlds',
        definition: 'Four dense rocky planets with silicate mantles and iron metallic cores located within the inner frost line.',
        scientificRole: 'Orbit with short orbital periods (88 days to 687 days) with high orbital velocities.',
        location: 'Within 1.5 Astronomical Units (AU) from the Sun.',
        importance: 'Earth resides in the circumstellar habitable zone ("Goldilocks zone") where liquid surface water can exist stably.',
        formulaOrFact: '1 Astronomical Unit (AU) = average Earth-Sun distance = ~149.6 million kilometers.',
        color: '#38bdf8',
        meshPosition: [1.8, 0, 0],
        explodedOffset: [2.4, 0, 0]
      },
      {
        id: 'gas_giants',
        name: 'Gas & Ice Giants (Jupiter, Saturn, Uranus, Neptune)',
        category: 'Outer Planets',
        definition: 'Massive planets formed beyond the frost line, composed primarily of hydrogen, helium, water, ammonia, and methane ice.',
        scientificRole: 'Houses extensive moon systems (e.g. Galilean moons, Titan, Enceladus) and planetary ring systems.',
        location: 'From 5.2 AU (Jupiter) to 30.1 AU (Neptune).',
        importance: 'Jupiter mass (318 Earth masses) protects the inner solar system by deflecting cometary impacts.',
        formulaOrFact: 'Kepler Third Law: T² is proportional to a³, where T is orbital period and a is semi-major axis.',
        color: '#fb923c',
        meshPosition: [3.8, 0, 0],
        explodedOffset: [5.0, 0, 0]
      }
    ],
    hierarchy: [
      { category: 'Central Star', description: 'Massive nuclear fusion star anchoring heliocentric gravity', partIds: ['sun_core'] },
      { category: 'Rocky Worlds', description: 'Dense inner rocky planets inside the frost line', partIds: ['terrestrial_planets'] },
      { category: 'Outer Planets', description: 'Massive gas and ice giants with long orbital periods', partIds: ['gas_giants'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Sun Core Nuclear Fusion & Gravitational Well',
        actionDescription: 'The Sun fuses hydrogen into helium, anchoring planetary orbits with deep gravity well.',
        narrationText: 'In the core of the Sun, extreme pressure and temperature fuse hydrogen nuclei into helium, releasing radiant energy. The massive gravity of the Sun holds all planetary bodies in stable elliptical orbits.',
        highlightedPartId: 'sun_core'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Inner Terrestrial Orbits & Habitable Zone',
        actionDescription: 'Mercury, Venus, Earth, and Mars orbit with high velocities; Earth orbits in Goldilocks zone.',
        narrationText: 'The rocky inner planets orbit rapidly. Mercury completes an orbit in just 88 days, while Earth circles at 1 AU in the habitable zone where liquid water enables life.',
        highlightedPartId: 'terrestrial_planets'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Outer Giant Orbits & Kepler\'s Third Law',
        actionDescription: 'Jupiter, Saturn, Uranus, and Neptune trace vast orbits obeying Kepler T² proportional to a³.',
        narrationText: 'Beyond the asteroid belt, the massive gas and ice giants take decades to complete a single orbit. According to Kepler third law, orbital period squared is proportional to semi-major axis cubed: Neptune takes 165 Earth years for one orbit.',
        highlightedPartId: 'gas_giants'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the central G-type star containing 99.86% of the total mass of the solar system.',
        targetPartId: 'sun_core',
        hint: 'Large glowing yellow star in the center.',
        explanation: 'Correct! The Sun provides the gravitational anchor and radiant energy for the entire solar system.'
      },
      {
        id: 2,
        prompt: 'Select the group of dense rocky planets with metallic cores that orbit within the inner frost line.',
        targetPartId: 'terrestrial_planets',
        hint: 'Inner orbits containing Mercury, Venus, Earth, and Mars.',
        explanation: 'Correct! The Terrestrial planets are dense, rocky worlds orbiting close to the Sun.'
      }
    ]
  },

  math_geometry: {
    id: 'math_geometry',
    title: '3D Geometry & Calculus: Volumes of Revolution & Platonic Solids',
    subject: 'Pure & Applied Mathematics',
    category: 'Math & Astronomy',
    badge: 'ECAT / College Math',
    shortDescription: '3D visualization of Euclidean space, coordinate axes (X,Y,Z), Platonic polyhedra, and integral calculus disk method volume revolution.',
    overviewSummary: 'Solid geometry explores three-dimensional Euclidean space R³. Integral calculus calculates volumes of solid revolution using the disk method (V = pi * integral [f(x)]² dx) and cylindrical shell method, bridging algebraic functions with geometric manifolds.',
    parts: [
      {
        id: 'cartesian_axes',
        name: '3D Cartesian Coordinate Axes (X, Y, Z)',
        category: 'Coordinate Framework',
        definition: 'Three mutually perpendicular axes intersecting at the origin (0,0,0) forming a right-handed coordinate frame.',
        scientificRole: 'Defines spatial vectors, dot products, cross products, and 3D Euclidean metric space.',
        location: 'Center of 3D mathematical space.',
        importance: 'Right-hand rule defines cross product vector direction: A x B = |A||B| sin(theta) n_hat.',
        formulaOrFact: 'Distance formula between points (x1,y1,z1) and (x2,y2,z2) is d = sqrt((x2-x1)² + (y2-y1)² + (z2-z1)²).',
        color: '#ef4444',
        meshPosition: [0, 0, 0],
        explodedOffset: [0, 0, 0]
      },
      {
        id: 'platonic_solids',
        name: 'Platonic Regular Polyhedra (Icosahedron & Dodecahedron)',
        category: 'Euclidean Solids',
        definition: 'Convex polyhedra whose faces are congruent regular polygons with same number of faces meeting at each vertex.',
        scientificRole: 'Exemplifies 3D spatial symmetry; exactly five Platonic solids exist in Euclidean space.',
        location: 'Hovering in coordinate quadrants.',
        importance: 'Euler polyhedron characteristic formula: Vertices - Edges + Faces = 2 (V - E + F = 2).',
        formulaOrFact: 'The 5 Platonic solids are Tetrahedron, Cube, Octahedron, Dodecahedron, and Icosahedron.',
        color: '#a855f7',
        meshPosition: [-1.8, 1.2, 0],
        explodedOffset: [-2.4, 1.8, 0]
      },
      {
        id: 'revolution_volume',
        name: 'Calculus Solid of Revolution (Disk Method)',
        category: 'Calculus & Integration',
        definition: '3D solid formed by rotating a 2D curve y = f(x) 360 degrees around the coordinate axis.',
        scientificRole: 'Demonstrates definite Riemann integration: slicing the volume into infinitely thin cylindrical disks of radius f(x).',
        location: 'Rotated about the horizontal X axis.',
        importance: 'Disk method formula: Volume V = pi * integral from a to b of [f(x)]² dx.',
        formulaOrFact: 'Washer method handles hollow solids: V = pi * integral of ([R_outer(x)]² - [r_inner(x)]²) dx.',
        color: '#06b6d4',
        meshPosition: [1.8, -0.6, 0],
        explodedOffset: [2.5, -0.9, 0]
      }
    ],
    hierarchy: [
      { category: 'Coordinate Framework', description: 'Perpendicular X, Y, Z axes establishing 3D metric space', partIds: ['cartesian_axes'] },
      { category: 'Euclidean Solids', description: 'Highly symmetrical regular Platonic polyhedra', partIds: ['platonic_solids'] },
      { category: 'Calculus & Integration', description: 'Volume generated by rotating curves about axes', partIds: ['revolution_volume'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: 3D Metric Coordinate Space & Vectors',
        actionDescription: 'Orthogonal X, Y, Z axes establish right-handed coordinate frame for 3D mathematics.',
        narrationText: 'Three mutually perpendicular axes meet at the origin to define 3D Euclidean space. Vectors in this space are manipulated through vector addition, dot products for projection, and cross products for surface normals.',
        highlightedPartId: 'cartesian_axes'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Platonic Solids & Euler Characteristic',
        actionDescription: 'Regular polyhedra demonstrate spatial symmetry obeying Euler formula V - E + F = 2.',
        narrationText: 'The Platonic solids represent maximum regular symmetry in three dimensions. For every convex polyhedron, the number of vertices minus edges plus faces always equals exactly two (V - E + F = 2).',
        highlightedPartId: 'platonic_solids'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Calculus Disk Method Volume Integration',
        actionDescription: 'Rotating a continuous curve f(x) creates a 3D solid with volume V = pi * integral [f(x)]² dx.',
        narrationText: 'In calculus, rotating a curve y = f(x) around an axis produces a solid of revolution. By integrating circular cross-sectional disks of radius f(x), we compute the precise three-dimensional volume.',
        highlightedPartId: 'revolution_volume'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the orthogonal axes (X, Y, Z) establishing the right-handed 3D Cartesian metric space.',
        targetPartId: 'cartesian_axes',
        hint: 'Intersecting red, green, and blue coordinate axes at the center.',
        explanation: 'Correct! The 3D Cartesian coordinate axes define orthogonal space.'
      },
      {
        id: 2,
        prompt: 'Select the solid of revolution whose volume is calculated by integrating cylindrical disks (V = pi * integral [f(x)]² dx).',
        targetPartId: 'revolution_volume',
        hint: 'Cyan curved volume generated by revolving a function around an axis.',
        explanation: 'Correct! The Disk Method slices a solid of revolution into thin circular disks to compute volume.'
      }
    ]
  },

  history_timeline: {
    id: 'history_timeline',
    title: 'World History & Civilizations: Epochs, Trade Routes & Milestones',
    subject: 'World History & Archaeology',
    category: 'History & Social',
    badge: 'World Civilizations Core',
    shortDescription: '3D interactive globe with historical timeline milestones from the Indus Valley Civilization to the Silk Road and the Modern Scientific Era.',
    overviewSummary: 'Human history traces the development of complex societies, urban planning, legal codes, trade networks, and scientific revolutions across Afro-Eurasia and the Americas, beginning with ancient river valley civilizations and culminating in the globalized modern era.',
    parts: [
      {
        id: 'indus_valley_milestone',
        name: 'Indus Valley Civilization (Mohenjo-Daro & Harappa, 2600–1900 BCE)',
        category: 'Ancient Bronze Age',
        definition: 'One of the earliest urban civilizations of the ancient world, located along the Indus and Ghaggar-Hakra river basin.',
        scientificRole: 'Renowned for sophisticated urban planning, standardized baked brick weights, advanced drainage networks, and Great Bath.',
        location: 'South Asia (modern-day Pakistan and northwestern India).',
        importance: 'Demonstrated advanced civic municipal governance, metallurgy, and maritime trade with Mesopotamia without evidence of monarchies.',
        formulaOrFact: 'Over 1,000 settlements discovered; famous for undeciphered Indus script and iconic "Dancing Girl" bronze statuette.',
        color: '#f59e0b',
        meshPosition: [-1.2, 0.4, 1.4],
        explodedOffset: [-1.6, 0.6, 1.8]
      },
      {
        id: 'silk_road_trade',
        name: 'The Ancient Silk Road & Maritime Routes (130 BCE–1453 CE)',
        category: 'Eurasian Trade Networks',
        definition: 'Trans-Eurasian network of caravan trails linking China, Central Asia, Persia, Arabia, and the Mediterranean.',
        scientificRole: 'Facilitated commerce in silk, spices, porcelain, paper, mathematics, astronomy, and medical treatises.',
        location: 'Across Eurasia connecting Chang\'an (Xi\'an) to Baghdad, Constantinople, and Rome.',
        importance: 'Bridged Eastern and Western intellectual traditions, carrying algebra, compass navigation, and paper manufacturing.',
        formulaOrFact: 'Caravanserais situated every ~30 km provided fortified resting stations for merchant caravans.',
        color: '#06b6d4',
        meshPosition: [0.8, 0.8, 1.2],
        explodedOffset: [1.2, 1.1, 1.6]
      },
      {
        id: 'renaissance_revolution',
        name: 'Scientific Revolution & Islamic Golden Age (8th–17th Centuries)',
        category: 'Intellectual Epochs',
        definition: 'Periods of rapid empirical discovery, algebra formulation, optics, and the Copernican heliocentric paradigm shift.',
        scientificRole: 'Transition from scholastic tradition to empirical testing, calculus, Newtonian gravity, and telescopic observation.',
        location: 'House of Wisdom (Bayt al-Hikma, Baghdad), Al-Andalus, and European universities.',
        importance: 'Pioneers like Al-Khwarizmi (algebra), Ibn al-Haytham (scientific optics), Galileo, and Newton founded modern physics.',
        formulaOrFact: 'Ibn al-Haytham\'s Book of Optics (Kitab al-Manazir) established empirical testing as the cornerstone of the scientific method.',
        color: '#10b981',
        meshPosition: [-0.4, 1.2, 0.8],
        explodedOffset: [-0.6, 1.6, 1.1]
      },
      {
        id: 'modern_space_era',
        name: 'Industrial Revolution to Modern Digital & Space Era',
        category: 'Modern Era',
        definition: 'Rapid acceleration of steam power, electrical engineering, computing, space exploration, and artificial intelligence.',
        scientificRole: 'Transformed human communication through global telecommunications, semiconductors, genome sequencing, and rocketry.',
        location: 'Global interconnected planet.',
        importance: 'Created the modern technological infrastructure supporting satellites, internet connectivity, and advanced medical imaging.',
        formulaOrFact: 'Apollo 11 landed humans on the Moon in 1969; modern microchips pack tens of billions of transistors into a few square millimeters.',
        color: '#8b5cf6',
        meshPosition: [0, 0, 1.6],
        explodedOffset: [0, 0, 2.2]
      }
    ],
    hierarchy: [
      { category: 'Ancient Bronze Age', description: 'Early urban river valley civilizations with advanced drainage', partIds: ['indus_valley_milestone'] },
      { category: 'Eurasian Trade Networks', description: 'Transcontinental commercial and cultural exchange routes', partIds: ['silk_road_trade'] },
      { category: 'Intellectual Epochs', description: 'Birth of algebra, optics, and empirical scientific method', partIds: ['renaissance_revolution'] },
      { category: 'Modern Era', description: 'Industrial, digital, and space exploration milestones', partIds: ['modern_space_era'] }
    ],
    stages: [
      {
        stageNumber: 1,
        title: 'Stage 1: Urban Planning in the Indus Valley',
        actionDescription: 'Mohenjo-Daro and Harappa pioneer grid layout cities and standardized municipal sanitation.',
        narrationText: 'Along the Indus river basin around 2600 BCE, the Indus Valley Civilization pioneered master-planned cities with grid street systems, covered brick sewers, standardized weights, and extensive maritime trade.',
        highlightedPartId: 'indus_valley_milestone'
      },
      {
        stageNumber: 2,
        title: 'Stage 2: Silk Road Transcontinental Connectivity',
        actionDescription: 'Caravan trails connect East and West, carrying silk, spices, paper, and mathematics.',
        narrationText: 'The Silk Road connected China with the Mediterranean world, transporting not only high-value silk and spices, but also revolutionary technologies like paper-making, zero and Arabic numerals, and astronomical charts.',
        highlightedPartId: 'silk_road_trade'
      },
      {
        stageNumber: 3,
        title: 'Stage 3: Scientific Revolution & Modern Knowledge Synthesis',
        actionDescription: 'Scholars synthesize mathematics, empirical optics, and Newtonian physics into modern science.',
        narrationText: 'From Baghdad House of Wisdom to European academies, scholars formalized algebra, empirical optical testing, and laws of gravity, laying the foundation for modern physics, computing, and global space exploration.',
        highlightedPartId: 'renaissance_revolution'
      }
    ],
    quizQuestions: [
      {
        id: 1,
        prompt: 'Identify the ancient South Asian Bronze Age civilization famed for grid-planned cities, standardized bricks, and covered sewers.',
        targetPartId: 'indus_valley_milestone',
        hint: 'Located along the Indus river basin in Mohenjo-Daro and Harappa.',
        explanation: 'Correct! The Indus Valley Civilization pioneered advanced urban planning and drainage over 4,500 years ago.'
      },
      {
        id: 2,
        prompt: 'Select the trans-Eurasian trade network that carried silk, spices, algebra, and papermaking between East and West.',
        targetPartId: 'silk_road_trade',
        hint: 'Caravan route network stretching across Central Asia.',
        explanation: 'Correct! The Silk Road connected civilizations, carrying goods, science, and philosophical manuscripts.'
      }
    ]
  }
};
