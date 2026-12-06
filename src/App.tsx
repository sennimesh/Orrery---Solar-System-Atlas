import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  Search,
  FlaskConical,
  X,
  Compass,
  Info,
  Scale,
  Orbit,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Crosshair,
  Telescope,
  Eye,
  Menu
} from 'lucide-react';

// ============================================================================
// 1. SCIENTIFIC & RENDERING DATA ARCHITECTURE
// ============================================================================

export type CelestialId =
  | 'sun'
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune';

export type DistanceUnit = 'km' | 'au';
export type MassUnit = 'kg' | 'earthMass';
export type DiameterUnit = 'km' | 'earthDiameter';

export interface ScientificData {
  classification: string;
  spectralOrAtmosphere: string;
  diameterKm: number;
  earthDiameters: number;
  massKg: string;
  earthMasses: number;
  meanDensityGcm3: number;
  surfaceGravityMs2: number;
  avgTempC: string;
  avgTempK: string;
  knownMoons: number | null;
  notableMoons?: string[];
  distanceFromSunKm: number;
  distanceFromSunAU: number;
  orbitalPeriodDays: number;
  orbitalPeriodLabel: string;
  orbitalVelocityKms: number;
  rotationPeriodHours: number;
  rotationPeriodLabel: string;
  axialTiltDeg: number;
  eccentricity: number;
  overview: string;
  keyHighlights: string[];
  scientificFacts: string[];
}

export interface VisualParams {
  visualRadius: number;
  visualOrbitRadius: number;
  initialAngle: number;
  orbitInclinationDeg: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  atmosphereColor?: string;
  hasRings?: boolean;
  ringType?: 'saturn' | 'uranus';
  hasClouds?: boolean;
  cameraDistanceMultiplier: number;
}

export interface CelestialBodyData {
  id: CelestialId;
  name: string;
  symbol: string;
  order: number;
  scientific: ScientificData;
  visual: VisualParams;
}

export const CELESTIAL_BODIES: CelestialBodyData[] = [
  {
    id: 'sun',
    name: 'Sun',
    symbol: '☉',
    order: 0,
    scientific: {
      classification: 'G-Type Main-Sequence Star (G2V)',
      spectralOrAtmosphere: 'Hydrogen (~73.5%), Helium (~24.9%), Heavy Elements (~1.6%)',
      diameterKm: 1392700,
      earthDiameters: 109.2,
      massKg: '1.9885 × 10³⁰ kg',
      earthMasses: 332946,
      meanDensityGcm3: 1.408,
      surfaceGravityMs2: 274.0,
      avgTempC: '5,500 °C (Photosphere) / 1.5×10⁷ °C (Core)',
      avgTempK: '5,778 K (Photosphere)',
      knownMoons: null,
      distanceFromSunKm: 0,
      distanceFromSunAU: 0,
      orbitalPeriodDays: 0,
      orbitalPeriodLabel: '~230 Million Years (Galactic Center)',
      orbitalVelocityKms: 220,
      rotationPeriodHours: 609.12,
      rotationPeriodLabel: '25.38 Earth days (equatorial)',
      axialTiltDeg: 7.25,
      eccentricity: 0,
      overview:
        'At the heart of our cosmic neighborhood sits a restless G2V main-sequence star holding 99.86% of the Solar System’s entire mass. Deep within its core, crushing gravity fuses roughly 600 million tons of hydrogen into helium every second, radiating the light and warmth that drives Earth’s oceans, weather, and life.',
      keyHighlights: [
        'G2V Yellow Dwarf Star',
        '99.86% of Total System Mass',
        'Thermonuclear Core Fusion',
        '11-Year Magnetic Sunspot Cycle'
      ],
      scientificFacts: [
        'Sunlight takes just 8 minutes and 20 seconds to cross the 150 million kilometers to Earth, yet a single photon born in the Sun’s core spends over 100,000 years bouncing through its dense interior before reaching the surface.',
        'Every 11 years, the Sun’s magnetic poles completely flip—triggering heightened sunspot activity, looping solar prominences, and coronal mass ejections.',
        'Because the Sun is a ball of superheated plasma rather than solid rock, its equator spins once every 25.4 days while its poles lag behind at over 34 days.'
      ]
    },
    visual: {
      visualRadius: 5.2,
      visualOrbitRadius: 0,
      initialAngle: 0,
      orbitInclinationDeg: 0,
      primaryColor: '#FDB813',
      secondaryColor: '#FF6B00',
      accentColor: '#FFE87C',
      cameraDistanceMultiplier: 3.1
    }
  },
  {
    id: 'mercury',
    name: 'Mercury',
    symbol: '☿',
    order: 1,
    scientific: {
      classification: 'Terrestrial Planet',
      spectralOrAtmosphere: 'Ultra-thin Exosphere (O₂, Na, H₂, He, K)',
      diameterKm: 4879,
      earthDiameters: 0.383,
      massKg: '3.301 × 10²³ kg',
      earthMasses: 0.0553,
      meanDensityGcm3: 5.427,
      surfaceGravityMs2: 3.7,
      avgTempC: '167 °C (Range: -180 °C to 430 °C)',
      avgTempK: '440 K',
      knownMoons: 0,
      distanceFromSunKm: 57909050,
      distanceFromSunAU: 0.387,
      orbitalPeriodDays: 87.97,
      orbitalPeriodLabel: '87.97 Earth days',
      orbitalVelocityKms: 47.36,
      rotationPeriodHours: 1407.6,
      rotationPeriodLabel: '58.65 Earth days (3:2 spin-orbit)',
      axialTiltDeg: 0.03,
      eccentricity: 0.2056,
      overview:
        'Scorched by the nearby Sun and scarred by billions of years of impacts, Mercury is a dense, iron-cored world barely larger than Earth’s Moon. Without a thick atmosphere to trap heat or soften the glare, its cratered plains swing wildly between blistering daytime highs and frigid polar nights.',
      keyHighlights: [
        'Oversized Iron-Nickel Core',
        'Closest Orbit to the Sun (0.39 AU)',
        '610 °C Day-to-Night Swing',
        'Swift 88-Day Year'
      ],
      scientificFacts: [
        'Mercury is caught in a 3:2 spin-orbit resonance, rotating three times on its axis for every two trips around the Sun—meaning a single sunrise-to-sunrise day lasts 176 Earth days.',
        'Even though sunlit plains reach 430 °C, radar observations reveal water ice preserved inside permanently shadowed craters at Mercury’s poles.',
        'Mercury’s metallic core takes up roughly 85% of the planet’s radius, making it nearly as dense as Earth despite its small size.'
      ]
    },
    visual: {
      visualRadius: 0.72,
      visualOrbitRadius: 9.5,
      initialAngle: 0.6,
      orbitInclinationDeg: 3.4,
      primaryColor: '#A8A29E',
      secondaryColor: '#78716C',
      accentColor: '#D6D3D1',
      cameraDistanceMultiplier: 3.8
    }
  },
  {
    id: 'venus',
    name: 'Venus',
    symbol: '♀',
    order: 2,
    scientific: {
      classification: 'Terrestrial Planet',
      spectralOrAtmosphere: '96.5% CO₂, 3.5% N₂, Sulfuric Acid (H₂SO₄) Clouds',
      diameterKm: 12104,
      earthDiameters: 0.949,
      massKg: '4.867 × 10²⁴ kg',
      earthMasses: 0.815,
      meanDensityGcm3: 5.243,
      surfaceGravityMs2: 8.87,
      avgTempC: '464 °C (Hottest Planetary Surface)',
      avgTempK: '737 K',
      knownMoons: 0,
      distanceFromSunKm: 108208000,
      distanceFromSunAU: 0.723,
      orbitalPeriodDays: 224.7,
      orbitalPeriodLabel: '224.70 Earth days',
      orbitalVelocityKms: 35.02,
      rotationPeriodHours: -5832.5,
      rotationPeriodLabel: '243.02 Earth days (Retrograde)',
      axialTiltDeg: 177.36,
      eccentricity: 0.0067,
      overview:
        'Often called Earth’s twin in size and bulk density, Venus followed a radically different path. Trapped beneath an unbroken veil of sulfuric acid clouds and a crushing carbon dioxide atmosphere, a runaway greenhouse effect bakes its volcanic plains at 464 °C—hotter than Mercury.',
      keyHighlights: [
        'Crushing 92-Bar CO₂ Atmosphere',
        'Extreme Runaway Greenhouse',
        '464 °C Surface Temperature',
        'Backward (Retrograde) Spin'
      ],
      scientificFacts: [
        'Venus spins backward relative to most planets, so the Sun rises in the west and sets in the east—and one Venusian day (243 Earth days) lasts longer than its year (224.7 Earth days).',
        'Standing on the surface of Venus would feel like diving 900 meters beneath Earth’s oceans due to its immense atmospheric pressure.',
        'High-altitude winds whip Venus’s upper cloud deck completely around the planet every 4 Earth days at speeds topping 360 km/h.'
      ]
    },
    visual: {
      visualRadius: 1.15,
      visualOrbitRadius: 13.8,
      initialAngle: 2.1,
      orbitInclinationDeg: 1.9,
      primaryColor: '#FDE68A',
      secondaryColor: '#D97706',
      accentColor: '#FEF3C7',
      atmosphereColor: '#FBBF24',
      cameraDistanceMultiplier: 3.4
    }
  },
  {
    id: 'earth',
    name: 'Earth',
    symbol: '⊕',
    order: 3,
    scientific: {
      classification: 'Terrestrial Planet',
      spectralOrAtmosphere: '78.1% N₂, 20.9% O₂, 0.93% Ar, 0.04% CO₂, H₂O vapor',
      diameterKm: 12742,
      earthDiameters: 1.0,
      massKg: '5.972 × 10²⁴ kg',
      earthMasses: 1.0,
      meanDensityGcm3: 5.514,
      surfaceGravityMs2: 9.807,
      avgTempC: '15 °C (Range: -89 °C to 56.7 °C)',
      avgTempK: '288 K',
      knownMoons: 1,
      notableMoons: ['Luna (The Moon)'],
      distanceFromSunKm: 149598023,
      distanceFromSunAU: 1.0,
      orbitalPeriodDays: 365.256,
      orbitalPeriodLabel: '365.26 Earth days (1 Sidereal Year)',
      orbitalVelocityKms: 29.78,
      rotationPeriodHours: 23.934,
      rotationPeriodLabel: '23h 56m 04s (Sidereal Day)',
      axialTiltDeg: 23.44,
      eccentricity: 0.0167,
      overview:
        'Our home world is an ocean-covered oasis suspended in a narrow habitable zone where liquid water persists across 71% of the surface. Shielded by a dipolar magnetic field and a nitrogen-oxygen sky, Earth’s shifting tectonic plates and dynamic climate sustain the only biosphere known in the universe.',
      keyHighlights: [
        '71% Liquid-Water Oceans',
        'Protective Geomagnetic Shield',
        'Nitrogen-Oxygen Atmosphere',
        'Active Plate Tectonics & Life'
      ],
      scientificFacts: [
        'Earth’s magnetic field channels charged solar wind particles toward the poles, protecting our atmosphere from erosion and igniting shimmering auroras.',
        'Our 23.44° axial tilt gives rise to Earth’s seasons—and the gravitational pull of the Moon keeps that tilt remarkably steady over millions of years.',
        'Gravitational compression of its iron-nickel core makes Earth the densest planet in the Solar System at 5.514 g/cm³.'
      ]
    },
    visual: {
      visualRadius: 1.25,
      visualOrbitRadius: 18.8,
      initialAngle: 3.6,
      orbitInclinationDeg: 0.0,
      primaryColor: '#2563EB',
      secondaryColor: '#16A34A',
      accentColor: '#60A5FA',
      atmosphereColor: '#38BDF8',
      hasClouds: true,
      cameraDistanceMultiplier: 3.3
    }
  },
  {
    id: 'mars',
    name: 'Mars',
    symbol: '♂',
    order: 4,
    scientific: {
      classification: 'Terrestrial Planet',
      spectralOrAtmosphere: '95.3% CO₂, 2.6% N₂, 1.9% Ar, trace O₂ & H₂O',
      diameterKm: 6779,
      earthDiameters: 0.532,
      massKg: '6.417 × 10²³ kg',
      earthMasses: 0.107,
      meanDensityGcm3: 3.933,
      surfaceGravityMs2: 3.721,
      avgTempC: '-63 °C (Range: -140 °C to 20 °C)',
      avgTempK: '210 K',
      knownMoons: 2,
      notableMoons: ['Phobos', 'Deimos'],
      distanceFromSunKm: 227939366,
      distanceFromSunAU: 1.524,
      orbitalPeriodDays: 686.98,
      orbitalPeriodLabel: '686.98 Earth days (1.88 Earth years)',
      orbitalVelocityKms: 24.07,
      rotationPeriodHours: 24.623,
      rotationPeriodLabel: '24h 37m 22s (1 Martian Sol)',
      axialTiltDeg: 25.19,
      eccentricity: 0.0934,
      overview:
        'Colored rust-red by iron oxide dust, Mars is a cold desert world with a thin carbon dioxide atmosphere and seasonal polar ice caps. Dried river valleys, ancient lakebeds, and towering extinct volcanoes tell the story of a warmer, wetter past now explored by orbital probes and surface rovers.',
      keyHighlights: [
        'Iron-Oxide Crimson Regolith',
        'Thin CO₂ Atmosphere',
        'Polar Water & Dry-Ice Caps',
        'Ancient Riverbeds & Rover Missions'
      ],
      scientificFacts: [
        'Olympus Mons rises nearly 22 kilometers above the Martian plains—almost two and a half times the height of Mount Everest above sea level.',
        'Valles Marineris slashes more than 4,000 kilometers across the Martian equator, dwarfing Earth’s Grand Canyon in both length and depth.',
        'A Martian day (24 hours, 37 minutes) and axial tilt (25.19°) closely echo Earth’s, creating familiar seasonal rhythms that last nearly twice as long.'
      ]
    },
    visual: {
      visualRadius: 0.92,
      visualOrbitRadius: 24.0,
      initialAngle: 5.0,
      orbitInclinationDeg: 1.85,
      primaryColor: '#DC2626',
      secondaryColor: '#9A3412',
      accentColor: '#F87171',
      atmosphereColor: '#FB923C',
      cameraDistanceMultiplier: 3.5
    }
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    symbol: '♃',
    order: 5,
    scientific: {
      classification: 'Gas Giant',
      spectralOrAtmosphere: '89.8% H₂, 10.2% He, trace CH₄, NH₃, H₂O',
      diameterKm: 139820,
      earthDiameters: 10.97,
      massKg: '1.898 × 10²⁷ kg',
      earthMasses: 317.8,
      meanDensityGcm3: 1.326,
      surfaceGravityMs2: 24.79,
      avgTempC: '-110 °C (1-bar Cloud Level)',
      avgTempK: '165 K',
      knownMoons: 95,
      notableMoons: ['Io', 'Europa', 'Ganymede', 'Callisto'],
      distanceFromSunKm: 778479000,
      distanceFromSunAU: 5.204,
      orbitalPeriodDays: 4332.59,
      orbitalPeriodLabel: '11.86 Earth years',
      orbitalVelocityKms: 13.07,
      rotationPeriodHours: 9.925,
      rotationPeriodLabel: '9h 55m 30s (Fastest Planetary Spin)',
      axialTiltDeg: 3.13,
      eccentricity: 0.0489,
      overview:
        'More than twice as massive as every other planet combined, Jupiter is a swirling colossus of hydrogen and helium. Its rapid ten-hour spin stretches clouds into contrasting amber zones and dark belts, punctuated by the Great Red Spot and orbited by a miniature solar system of 95 moons.',
      keyHighlights: [
        '318× Earth’s Mass',
        'Banded Hydrogen-Helium Clouds',
        'The Great Red Spot Vortex',
        'Four Large Galilean Moons'
      ],
      scientificFacts: [
        'Completing a full rotation in under 10 hours, Jupiter bulges noticeably at its equator and drives jet streams roaring faster than 540 km/h.',
        'The Great Red Spot is a towering anticyclonic storm wider than Earth that astronomers have tracked for centuries.',
        'Jupiter’s moon Ganymede is larger than the planet Mercury, while icy Europa hides a global saltwater ocean beneath its fractured crust.'
      ]
    },
    visual: {
      visualRadius: 2.75,
      visualOrbitRadius: 31.5,
      initialAngle: 1.2,
      orbitInclinationDeg: 1.3,
      primaryColor: '#D97706',
      secondaryColor: '#92400E',
      accentColor: '#FDE68A',
      cameraDistanceMultiplier: 3.1
    }
  },
  {
    id: 'saturn',
    name: 'Saturn',
    symbol: '♄',
    order: 6,
    scientific: {
      classification: 'Gas Giant',
      spectralOrAtmosphere: '96.3% H₂, 3.25% He, trace NH₃, CH₄, C₂H₆',
      diameterKm: 116460,
      earthDiameters: 9.14,
      massKg: '5.683 × 10²⁶ kg',
      earthMasses: 95.16,
      meanDensityGcm3: 0.687,
      surfaceGravityMs2: 10.44,
      avgTempC: '-140 °C (1-bar Cloud Level)',
      avgTempK: '134 K',
      knownMoons: 146,
      notableMoons: ['Titan', 'Enceladus', 'Rhea', 'Iapetus', 'Mimas'],
      distanceFromSunKm: 1433530000,
      distanceFromSunAU: 9.582,
      orbitalPeriodDays: 10759.22,
      orbitalPeriodLabel: '29.45 Earth years',
      orbitalVelocityKms: 9.68,
      rotationPeriodHours: 10.656,
      rotationPeriodLabel: '10h 39m 22s',
      axialTiltDeg: 26.73,
      eccentricity: 0.0565,
      overview:
        'Crowned by a dazzling system of icy rings spanning 280,000 kilometers across—yet in places barely ten meters thick—Saturn is a golden gas giant with an average density lower than water. Around it orbits a rich family of 146 moons, from haze-wrapped Titan to geyser-spouting Enceladus.',
      keyHighlights: [
        'Expansive Water-Ice Ring System',
        'Lower Mean Density Than Water',
        'North Polar Hexagonal Jet Stream',
        '146 Moons Including Titan'
      ],
      scientificFacts: [
        'Saturn’s A, B, and C rings are composed of countless particles of 99.9% pure water ice, ranging from microscopic dust grains to house-sized boulders.',
        'A persistent six-sided jet stream—Saturn’s Hexagon—circles the planet’s north pole, spanning roughly 29,000 kilometers across.',
        'Saturn’s largest moon, Titan, features a thick nitrogen atmosphere and liquid methane lakes, rivers, and rain.'
      ]
    },
    visual: {
      visualRadius: 2.3,
      visualOrbitRadius: 40.5,
      initialAngle: 2.8,
      orbitInclinationDeg: 2.48,
      primaryColor: '#F59E0B',
      secondaryColor: '#B45309',
      accentColor: '#FEF08A',
      hasRings: true,
      ringType: 'saturn',
      cameraDistanceMultiplier: 3.6
    }
  },
  {
    id: 'uranus',
    name: 'Uranus',
    symbol: '♅',
    order: 7,
    scientific: {
      classification: 'Ice Giant',
      spectralOrAtmosphere: '82.5% H₂, 15.2% He, 2.3% CH₄ (Methane)',
      diameterKm: 50724,
      earthDiameters: 4.01,
      massKg: '8.681 × 10²⁵ kg',
      earthMasses: 14.54,
      meanDensityGcm3: 1.27,
      surfaceGravityMs2: 8.69,
      avgTempC: '-195 °C (Coldest Planetary Atmosphere)',
      avgTempK: '76 K',
      knownMoons: 28,
      notableMoons: ['Titania', 'Oberon', 'Umbriel', 'Ariel', 'Miranda'],
      distanceFromSunKm: 2870972000,
      distanceFromSunAU: 19.201,
      orbitalPeriodDays: 30688.5,
      orbitalPeriodLabel: '84.02 Earth years',
      orbitalVelocityKms: 6.8,
      rotationPeriodHours: -17.24,
      rotationPeriodLabel: '17h 14m (Retrograde / Sideways)',
      axialTiltDeg: 97.77,
      eccentricity: 0.0472,
      overview:
        'Knocked onto its side early in Solar System history, Uranus orbits the Sun tilted at 97.77°—rolling along its path like a giant cyan marble. Beneath its serene methane-tinted atmosphere lies a dense mantle of hot, high-pressure water, ammonia, and methane ices.',
      keyHighlights: [
        'Water-Ammonia-Methane Ice Giant',
        'Methane-Tinted Aquamarine Sky',
        'Extreme 97.77° Sideways Tilt',
        '21-Year Polar Seasons'
      ],
      scientificFacts: [
        'Because Uranus spins nearly on its side, each pole endures 42 continuous years of summer sunlight followed by 42 years of winter darkness.',
        'Despite sitting closer to the Sun than Neptune, Uranus records the coldest atmospheric temperatures of any planet, dipping to -224 °C.',
        'Uranus’s magnetic field is tipped 59° from its spin axis and offset from the planet’s center, tumbling wildly as the planet rotates.'
      ]
    },
    visual: {
      visualRadius: 1.65,
      visualOrbitRadius: 49.0,
      initialAngle: 4.3,
      orbitInclinationDeg: 0.77,
      primaryColor: '#22D3EE',
      secondaryColor: '#0891B2',
      accentColor: '#A5F3FC',
      hasRings: true,
      ringType: 'uranus',
      cameraDistanceMultiplier: 3.4
    }
  },
  {
    id: 'neptune',
    name: 'Neptune',
    symbol: '♆',
    order: 8,
    scientific: {
      classification: 'Ice Giant',
      spectralOrAtmosphere: '80.0% H₂, 19.0% He, 1.5% CH₄, trace HD & C₂H₆',
      diameterKm: 49244,
      earthDiameters: 3.88,
      massKg: '1.024 × 10²⁶ kg',
      earthMasses: 17.15,
      meanDensityGcm3: 1.638,
      surfaceGravityMs2: 11.15,
      avgTempC: '-200 °C (1-bar Cloud Level)',
      avgTempK: '72 K',
      knownMoons: 16,
      notableMoons: ['Triton', 'Proteus', 'Nereid', 'Larissa'],
      distanceFromSunKm: 4498400000,
      distanceFromSunAU: 30.047,
      orbitalPeriodDays: 60195.0,
      orbitalPeriodLabel: '164.8 Earth years',
      orbitalVelocityKms: 5.43,
      rotationPeriodHours: 16.11,
      rotationPeriodLabel: '16h 06m 36s',
      axialTiltDeg: 28.32,
      eccentricity: 0.0086,
      overview:
        'Out at 30 Astronomical Units, where midday sunlight is 900 times fainter than on Earth, deep-cobalt Neptune is swept by the fastest sustained winds in the Solar System. Driven by potent internal heat, supersonic methane storms streak across its vivid azure atmosphere.',
      keyHighlights: [
        'Vivid Cobalt-Blue Atmosphere',
        'Supersonic 2,100 km/h Winds',
        '164.8-Year Distant Orbit',
        'Cryovolcanic Moon Triton'
      ],
      scientificFacts: [
        'Neptune was discovered in 1846 not by chance sky scanning, but by mathematical deduction after perturbations were noticed in Uranus’s orbit.',
        'Neptune radiates more than twice as much heat as it absorbs from the distant Sun, powering ferocious storms across its upper atmosphere.',
        'Its largest moon, Triton, orbits backward and erupts with nitrogen geysers—clear evidence it was captured from the Kuiper Belt.'
      ]
    },
    visual: {
      visualRadius: 1.6,
      visualOrbitRadius: 56.5,
      initialAngle: 5.7,
      orbitInclinationDeg: 1.77,
      primaryColor: '#2563EB',
      secondaryColor: '#1E3A8A',
      accentColor: '#93C5FD',
      cameraDistanceMultiplier: 3.4
    }
  }
];

// ============================================================================
// 2. ASTRONOMY FORMATTING & SIMULATION UTILITIES
// ============================================================================

export function formatDistance(
  body: CelestialBodyData,
  unit: DistanceUnit
): string {
  if (body.id === 'sun') return '0 (Barycenter Reference)';
  if (unit === 'au') {
    return `${body.scientific.distanceFromSunAU.toFixed(3)} AU`;
  }
  const millions = body.scientific.distanceFromSunKm / 1_000_000;
  return `${millions.toLocaleString('en-US', {
    maximumFractionDigits: 2
  })} × 10⁶ km`;
}

export function formatDiameter(
  body: CelestialBodyData,
  unit: DiameterUnit
): string {
  if (unit === 'earthDiameter') {
    return `${body.scientific.earthDiameters.toLocaleString('en-US', {
      maximumFractionDigits: 2
    })} D⊕`;
  }
  return `${body.scientific.diameterKm.toLocaleString('en-US')} km`;
}

export function formatMass(body: CelestialBodyData, unit: MassUnit): string {
  if (unit === 'earthMass') {
    return `${body.scientific.earthMasses.toLocaleString('en-US', {
      maximumFractionDigits: 3
    })} M⊕`;
  }
  return body.scientific.massKg;
}

export function getScaledAngularSpeed(orbitalPeriodDays: number): number {
  if (orbitalPeriodDays <= 0) return 0;
  const earthDays = 365.256;
  const baseEarthSpeed = (Math.PI * 2) / 95;
  const ratio = earthDays / orbitalPeriodDays;
  return baseEarthSpeed * Math.pow(ratio, 0.72);
}

export function getScaledSpinSpeed(rotationPeriodHours: number): number {
  if (rotationPeriodHours === 0) return 0;
  const sign = rotationPeriodHours < 0 ? -1 : 1;
  const absHours = Math.abs(rotationPeriodHours);
  const baseSpin = 0.28;
  const ratio = 23.934 / absHours;
  return sign * baseSpin * Math.pow(ratio, 0.38);
}

export function getBodyWorldPosition(
  body: CelestialBodyData,
  simTime: number,
  target = new THREE.Vector3()
): THREE.Vector3 {
  if (body.id === 'sun') {
    return target.set(0, 0, 0);
  }
  const omega = getScaledAngularSpeed(body.scientific.orbitalPeriodDays);
  const angle = body.visual.initialAngle + simTime * omega;
  const r = body.visual.visualOrbitRadius;
  const incRad = THREE.MathUtils.degToRad(body.visual.orbitInclinationDeg);

  const x = Math.cos(angle) * r;
  const zRaw = Math.sin(angle) * r;
  const y = Math.sin(angle) * r * Math.sin(incRad);
  const z = zRaw * Math.cos(incRad);

  return target.set(x, y, z);
}

// ============================================================================
// 3. PROCEDURAL HIGH-RES PLANETARY TEXTURE GENERATOR
// ============================================================================

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface GeneratedTextures {
  map: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
  cloudMap?: THREE.CanvasTexture;
  nightMap?: THREE.CanvasTexture;
  ringMap?: THREE.CanvasTexture;
}

const textureCache = new Map<CelestialId, GeneratedTextures>();

function generatePlanetTextures(id: CelestialId): GeneratedTextures {
  if (textureCache.has(id)) {
    return textureCache.get(id)!;
  }

  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d')!;

  const rand = seededRandom(
    id.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 17)
  );

  if (id === 'sun') {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#ff8800');
    grad.addColorStop(0.5, '#ffbe1a');
    grad.addColorStop(1, '#ff8800');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 3200; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const r = 3 + rand() * 24;
      const bright = rand() > 0.42;
      const cellGrad = ctx.createRadialGradient(x, y, 0, x, y, r);
      if (bright) {
        cellGrad.addColorStop(0, 'rgba(255, 250, 205, 0.34)');
        cellGrad.addColorStop(0.6, 'rgba(255, 190, 40, 0.14)');
        cellGrad.addColorStop(1, 'rgba(255, 140, 0, 0)');
      } else {
        cellGrad.addColorStop(0, 'rgba(215, 65, 0, 0.28)');
        cellGrad.addColorStop(1, 'rgba(215, 65, 0, 0)');
      }
      ctx.fillStyle = cellGrad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let s = 0; s < 16; s++) {
      const sx = rand() * width;
      const sy = height * (0.28 + rand() * 0.44);
      const sr = 4 + rand() * 9;
      ctx.fillStyle = 'rgba(120, 28, 0, 0.65)';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 245, 180, 0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  } else if (id === 'mercury') {
    ctx.fillStyle = '#8b847d';
    ctx.fillRect(0, 0, width, height);
    bumpCtx.fillStyle = '#808080';
    bumpCtx.fillRect(0, 0, width, height);

    for (let i = 0; i < 1800; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const r = 2 + rand() * 22;
      const tone = Math.floor(110 + rand() * 55);
      ctx.fillStyle = `rgba(${tone}, ${tone - 5}, ${tone - 10}, 0.25)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let c = 0; c < 260; c++) {
      const cx = rand() * width;
      const cy = rand() * height;
      const cr = 3 + Math.pow(rand(), 2) * 26;

      ctx.fillStyle = 'rgba(72, 68, 64, 0.55)';
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(205, 198, 190, 0.48)';
      ctx.lineWidth = Math.max(1, cr * 0.14);
      ctx.beginPath();
      ctx.arc(cx, cy, cr * 1.04, 0, Math.PI * 2);
      ctx.stroke();

      bumpCtx.fillStyle = 'rgba(35, 35, 35, 0.65)';
      bumpCtx.beginPath();
      bumpCtx.arc(cx, cy, cr * 0.9, 0, Math.PI * 2);
      bumpCtx.fill();

      bumpCtx.strokeStyle = 'rgba(235, 235, 235, 0.7)';
      bumpCtx.lineWidth = Math.max(1, cr * 0.16);
      bumpCtx.beginPath();
      bumpCtx.arc(cx, cy, cr * 1.05, 0, Math.PI * 2);
      bumpCtx.stroke();
    }
  } else if (id === 'venus') {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#c98a36');
    grad.addColorStop(0.25, '#eed18a');
    grad.addColorStop(0.5, '#dfb05c');
    grad.addColorStop(0.75, '#f2d996');
    grad.addColorStop(1, '#c58330');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let y = 0; y < height; y += 3) {
      const wave = Math.sin(y * 0.045) * 18;
      const alpha = 0.08 + Math.abs(Math.sin(y * 0.03)) * 0.14;
      ctx.fillStyle =
        y % 6 === 0
          ? `rgba(255, 245, 205, ${alpha})`
          : `rgba(178, 108, 28, ${alpha})`;
      ctx.fillRect(0, y, width, 3 + (wave % 2));
    }

    for (let i = 0; i < 420; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const rx = 25 + rand() * 90;
      const ry = 4 + rand() * 12;
      ctx.fillStyle =
        rand() > 0.5
          ? 'rgba(255, 244, 210, 0.12)'
          : 'rgba(182, 112, 32, 0.12)';
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, (rand() - 0.5) * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'earth') {
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
    oceanGrad.addColorStop(0, '#123e82');
    oceanGrad.addColorStop(0.5, '#0b4ea8');
    oceanGrad.addColorStop(1, '#123e82');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, width, height);

    bumpCtx.fillStyle = '#202020';
    bumpCtx.fillRect(0, 0, width, height);

    const drawLandmass = (
      points: Array<[number, number]>,
      color: string,
      mountainColor: string
    ) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      points.forEach(([px, py], idx) => {
        const x = px * width;
        const y = py * height;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 4;
      ctx.stroke();

      bumpCtx.fillStyle = '#9a9a9a';
      bumpCtx.beginPath();
      points.forEach(([px, py], idx) => {
        const x = px * width;
        const y = py * height;
        if (idx === 0) bumpCtx.moveTo(x, y);
        else bumpCtx.lineTo(x, y);
      });
      bumpCtx.closePath();
      bumpCtx.fill();

      ctx.fillStyle = mountainColor;
      ctx.beginPath();
      points.forEach(([px, py], idx) => {
        const cx = points.reduce((s, p) => s + p[0], 0) / points.length;
        const cy = points.reduce((s, p) => s + p[1], 0) / points.length;
        const x = (cx + (px - cx) * 0.58) * width;
        const y = (cy + (py - cy) * 0.58) * height;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
    };

    drawLandmass(
      [
        [0.12, 0.18],
        [0.26, 0.16],
        [0.31, 0.26],
        [0.25, 0.39],
        [0.22, 0.46],
        [0.18, 0.42],
        [0.14, 0.3]
      ],
      '#2e7d32',
      '#6d5e3c'
    );
    drawLandmass(
      [
        [0.26, 0.5],
        [0.34, 0.55],
        [0.36, 0.68],
        [0.3, 0.84],
        [0.27, 0.78],
        [0.25, 0.6]
      ],
      '#256d2b',
      '#7c6844'
    );
    drawLandmass(
      [
        [0.47, 0.16],
        [0.64, 0.14],
        [0.84, 0.18],
        [0.87, 0.34],
        [0.78, 0.46],
        [0.67, 0.45],
        [0.57, 0.38],
        [0.48, 0.33]
      ],
      '#357a38',
      '#8b7355'
    );
    drawLandmass(
      [
        [0.47, 0.37],
        [0.58, 0.39],
        [0.62, 0.53],
        [0.56, 0.74],
        [0.51, 0.72],
        [0.46, 0.52]
      ],
      '#4d7c32',
      '#b5894c'
    );
    drawLandmass(
      [
        [0.76, 0.6],
        [0.86, 0.61],
        [0.87, 0.73],
        [0.77, 0.74]
      ],
      '#9a6b32',
      '#b45309'
    );

    for (let i = 0; i < 650; i++) {
      const x = rand() * width;
      const y = height * (0.14 + rand() * 0.72);
      const pixel = ctx.getImageData(Math.floor(x), Math.floor(y), 1, 1).data;
      if (pixel[1] > pixel[2]) {
        ctx.fillStyle =
          rand() > 0.5
            ? 'rgba(34, 139, 34, 0.35)'
            : 'rgba(161, 136, 95, 0.35)';
        ctx.beginPath();
        ctx.arc(x, y, 3 + rand() * 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, width, height * 0.065);
    ctx.fillRect(0, height * 0.92, width, height * 0.08);

    const cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = width;
    cloudCanvas.height = height;
    const cloudCtx = cloudCanvas.getContext('2d')!;
    cloudCtx.clearRect(0, 0, width, height);

    for (let i = 0; i < 520; i++) {
      const cx = rand() * width;
      const cy = height * (0.06 + rand() * 0.88);
      const rx = 18 + rand() * 75;
      const ry = 4 + rand() * 14;
      const cGrad = cloudCtx.createRadialGradient(cx, cy, 0, cx, cy, rx);
      cGrad.addColorStop(0, 'rgba(255, 255, 255, 0.62)');
      cGrad.addColorStop(0.55, 'rgba(241, 245, 249, 0.28)');
      cGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      cloudCtx.fillStyle = cGrad;
      cloudCtx.beginPath();
      cloudCtx.ellipse(cx, cy, rx, ry, (rand() - 0.5) * 0.25, 0, Math.PI * 2);
      cloudCtx.fill();
    }

    // Nocturnal city lights map (visible only on Earth's night side away from the Sun)
    const nightCanvas = document.createElement('canvas');
    nightCanvas.width = width;
    nightCanvas.height = height;
    const nightCtx = nightCanvas.getContext('2d')!;
    nightCtx.fillStyle = '#000000';
    nightCtx.fillRect(0, 0, width, height);

    const landImg = ctx.getImageData(0, 0, width, height).data;
    for (let i = 0; i < 1600; i++) {
      const lx = Math.floor(rand() * width);
      const ly = Math.floor(height * (0.14 + rand() * 0.72));
      const idx = (ly * width + lx) * 4;
      const isLand = landImg[idx + 1] > landImg[idx + 2] && landImg[idx] < 220;
      if (isLand) {
        const clusterSize = 1 + Math.floor(rand() * 3);
        for (let c = 0; c < clusterSize; c++) {
          const ox = lx + (rand() - 0.5) * 9;
          const oy = ly + (rand() - 0.5) * 6;
          const rGlow = 1.2 + rand() * 2.4;
          const nGrad = nightCtx.createRadialGradient(ox, oy, 0, ox, oy, rGlow);
          nGrad.addColorStop(0, 'rgba(255, 224, 150, 0.95)');
          nGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.45)');
          nGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
          nightCtx.fillStyle = nGrad;
          nightCtx.beginPath();
          nightCtx.arc(ox, oy, rGlow, 0, Math.PI * 2);
          nightCtx.fill();
        }
      }
    }

    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    const cloudMap = new THREE.CanvasTexture(cloudCanvas);
    cloudMap.colorSpace = THREE.SRGBColorSpace;
    const nightMap = new THREE.CanvasTexture(nightCanvas);
    nightMap.colorSpace = THREE.SRGBColorSpace;

    const result: GeneratedTextures = { map, bumpMap, cloudMap, nightMap };
    textureCache.set(id, result);
    return result;
  } else if (id === 'mars') {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#c2410c');
    grad.addColorStop(0.5, '#d95326');
    grad.addColorStop(1, '#b9380c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    bumpCtx.fillStyle = '#808080';
    bumpCtx.fillRect(0, 0, width, height);

    for (let i = 0; i < 180; i++) {
      const x = rand() * width;
      const y = height * (0.2 + rand() * 0.6);
      const rx = 15 + rand() * 65;
      const ry = 10 + rand() * 35;
      ctx.fillStyle =
        rand() > 0.35
          ? 'rgba(110, 35, 16, 0.34)'
          : 'rgba(234, 118, 68, 0.28)';
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();

      bumpCtx.fillStyle =
        rand() > 0.5 ? 'rgba(195, 195, 195, 0.3)' : 'rgba(55, 55, 55, 0.3)';
      bumpCtx.beginPath();
      bumpCtx.arc(x, y, rx * 0.5, 0, Math.PI * 2);
      bumpCtx.fill();
    }

    ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
    ctx.beginPath();
    ctx.ellipse(width * 0.5, 12, width * 0.6, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(width * 0.5, height - 10, width * 0.55, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'jupiter') {
    const bands = [
      { stop: 0.0, color: '#8f7d6b' },
      { stop: 0.12, color: '#cbb89d' },
      { stop: 0.22, color: '#a85a32' },
      { stop: 0.32, color: '#f3e5cf' },
      { stop: 0.42, color: '#b85328' },
      { stop: 0.5, color: '#f6ebd9' },
      { stop: 0.58, color: '#a64422' },
      { stop: 0.68, color: '#efe0c8' },
      { stop: 0.78, color: '#b5683c' },
      { stop: 0.88, color: '#d4c2a8' },
      { stop: 1.0, color: '#827160' }
    ];
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    bands.forEach((b) => grad.addColorStop(b.stop, b.color));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 650; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const rx = 18 + rand() * 70;
      const ry = 2 + rand() * 6;
      ctx.fillStyle =
        rand() > 0.5
          ? 'rgba(255, 248, 235, 0.16)'
          : 'rgba(138, 52, 22, 0.16)';
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const grsX = width * 0.62;
    const grsY = height * 0.63;
    const grsGrad = ctx.createRadialGradient(grsX, grsY, 4, grsX, grsY, 44);
    grsGrad.addColorStop(0, '#b92b15');
    grsGrad.addColorStop(0.55, '#d94e28');
    grsGrad.addColorStop(0.85, '#f2b885');
    grsGrad.addColorStop(1, 'rgba(242, 184, 133, 0)');
    ctx.fillStyle = grsGrad;
    ctx.beginPath();
    ctx.ellipse(grsX, grsY, 46, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 224, 194, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(grsX, grsY, 28, 14, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (id === 'saturn') {
    const bands = [
      { stop: 0.0, color: '#9c8a66' },
      { stop: 0.16, color: '#d8be86' },
      { stop: 0.3, color: '#eed8a1' },
      { stop: 0.45, color: '#cca562' },
      { stop: 0.54, color: '#f5e4b8' },
      { stop: 0.7, color: '#d4af6a' },
      { stop: 0.85, color: '#e6cf98' },
      { stop: 1.0, color: '#96835e' }
    ];
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    bands.forEach((b) => grad.addColorStop(b.stop, b.color));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let y = 0; y < height; y += 4) {
      ctx.fillStyle =
        y % 8 === 0
          ? 'rgba(255, 250, 230, 0.08)'
          : 'rgba(155, 115, 52, 0.08)';
      ctx.fillRect(0, y, width, 2);
    }

    const ringCanvas = document.createElement('canvas');
    ringCanvas.width = 512;
    ringCanvas.height = 64;
    const rCtx = ringCanvas.getContext('2d')!;
    const rGrad = rCtx.createLinearGradient(0, 0, 512, 0);
    rGrad.addColorStop(0.0, 'rgba(140, 125, 100, 0.0)');
    rGrad.addColorStop(0.08, 'rgba(165, 148, 120, 0.25)');
    rGrad.addColorStop(0.22, 'rgba(235, 212, 165, 0.88)');
    rGrad.addColorStop(0.48, 'rgba(250, 235, 195, 0.95)');
    rGrad.addColorStop(0.56, 'rgba(215, 192, 148, 0.75)');
    rGrad.addColorStop(0.6, 'rgba(30, 25, 20, 0.06)');
    rGrad.addColorStop(0.64, 'rgba(215, 195, 155, 0.78)');
    rGrad.addColorStop(0.86, 'rgba(195, 178, 145, 0.65)');
    rGrad.addColorStop(0.91, 'rgba(30, 25, 20, 0.05)');
    rGrad.addColorStop(0.95, 'rgba(210, 192, 160, 0.45)');
    rGrad.addColorStop(1.0, 'rgba(180, 165, 140, 0.0)');
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(0, 0, 512, 64);

    for (let x = 20; x < 495; x += 3) {
      const alpha = (Math.sin(x * 0.45) + 1) * 0.08;
      rCtx.fillStyle = `rgba(255, 248, 225, ${alpha})`;
      rCtx.fillRect(x, 0, 1.5, 64);
    }

    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const ringMap = new THREE.CanvasTexture(ringCanvas);
    ringMap.colorSpace = THREE.SRGBColorSpace;

    const result: GeneratedTextures = { map, ringMap };
    textureCache.set(id, result);
    return result;
  } else if (id === 'uranus') {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#67e8f9');
    grad.addColorStop(0.3, '#a5f3fc');
    grad.addColorStop(0.5, '#7dd3fc');
    grad.addColorStop(0.7, '#a5f3fc');
    grad.addColorStop(1, '#38bdf8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let y = 0; y < height; y += 6) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fillRect(0, y, width, 3);
    }

    const ringCanvas = document.createElement('canvas');
    ringCanvas.width = 256;
    ringCanvas.height = 32;
    const rCtx = ringCanvas.getContext('2d')!;
    const rGrad = rCtx.createLinearGradient(0, 0, 256, 0);
    rGrad.addColorStop(0.0, 'rgba(165, 243, 252, 0)');
    rGrad.addColorStop(0.35, 'rgba(165, 243, 252, 0.14)');
    rGrad.addColorStop(0.75, 'rgba(186, 230, 253, 0.28)');
    rGrad.addColorStop(0.85, 'rgba(165, 243, 252, 0.08)');
    rGrad.addColorStop(1.0, 'rgba(165, 243, 252, 0)');
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(0, 0, 256, 32);

    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const ringMap = new THREE.CanvasTexture(ringCanvas);
    ringMap.colorSpace = THREE.SRGBColorSpace;

    const result: GeneratedTextures = { map, ringMap };
    textureCache.set(id, result);
    return result;
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#172554');
    grad.addColorStop(0.25, '#1d4ed8');
    grad.addColorStop(0.5, '#2563eb');
    grad.addColorStop(0.75, '#1e40af');
    grad.addColorStop(1, '#172554');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let y = 0; y < height; y += 5) {
      ctx.fillStyle =
        y % 10 === 0
          ? 'rgba(96, 165, 250, 0.14)'
          : 'rgba(15, 23, 42, 0.16)';
      ctx.fillRect(0, y, width, 3);
    }

    const gdsX = width * 0.42;
    const gdsY = height * 0.58;
    ctx.fillStyle = 'rgba(15, 23, 66, 0.72)';
    ctx.beginPath();
    ctx.ellipse(gdsX, gdsY, 34, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 45; i++) {
      const sx = rand() * width;
      const sy = height * (0.2 + rand() * 0.6);
      const sw = 24 + rand() * 68;
      ctx.fillStyle = 'rgba(219, 234, 254, 0.42)';
      ctx.fillRect(sx, sy, sw, 2.2);
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);

  const result: GeneratedTextures = { map, bumpMap };
  textureCache.set(id, result);
  return result;
}

// ============================================================================
// 4. NATIVE THREE.JS 3D SOLAR SYSTEM VIEWPORT (React 19 Compatible)
// ============================================================================

const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 44, 86);
const DEFAULT_TARGET = new THREE.Vector3(0, 0, 0);

interface SolarSystemViewportProps {
  selectedId: CelestialId | null;
  isPlaying: boolean;
  scientificMode: boolean;
  distanceUnit: DistanceUnit;
  focusTrigger: number;
  resetTrigger: number;
  simTimeRef: React.MutableRefObject<number>;
  onSelect: (id: CelestialId) => void;
  onFocus: (id: CelestialId) => void;
}

const SolarSystemViewport: React.FC<SolarSystemViewportProps> = ({
  selectedId,
  isPlaying,
  scientificMode,
  distanceUnit,
  focusTrigger,
  resetTrigger,
  simTimeRef,
  onSelect,
  onFocus
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Partial<Record<CelestialId, HTMLButtonElement | null>>>({});

  // Keep latest reactive props in refs for the 60fps Three.js loop
  const stateRef = useRef({
    selectedId,
    isPlaying,
    scientificMode,
    distanceUnit,
    onSelect,
    onFocus
  });
  stateRef.current = {
    selectedId,
    isPlaying,
    scientificMode,
    distanceUnit,
    onSelect,
    onFocus
  };

  // Camera flight & tracking refs
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const isTransitioningRef = useRef(false);
  const desiredCameraPosRef = useRef(DEFAULT_CAMERA_POS.clone());
  const desiredTargetRef = useRef(DEFAULT_TARGET.clone());
  const prevBodyPosRef = useRef(new THREE.Vector3());
  const hasPrevBodyPosRef = useRef(false);

  // Cursor hover inspection state (floating reticle + quick visit prompt)
  const [hoveredBody, setHoveredBody] = useState<CelestialBodyData | null>(null);
  const hoverCardRef = useRef<HTMLDivElement | null>(null);
  const cursorVisitModeRef = useRef(false);
  const [cursorVisitMode, setCursorVisitMode] = useState(false);
  cursorVisitModeRef.current = cursorVisitMode;

  // Trigger camera fly-to when selectedId or focusTrigger updates
  useEffect(() => {
    if (!selectedId) return;
    const selectedBody = CELESTIAL_BODIES.find((b) => b.id === selectedId);
    if (!selectedBody) return;

    const bodyPos = getBodyWorldPosition(
      selectedBody,
      simTimeRef.current,
      new THREE.Vector3()
    );
    const dist =
      selectedBody.visual.visualRadius *
      selectedBody.visual.cameraDistanceMultiplier;

    // Position camera slightly sun-ward so the illuminated crescent/dayside is always showcased
    const sunDir =
      bodyPos.lengthSq() > 0.01
        ? bodyPos.clone().negate().normalize()
        : new THREE.Vector3(0.45, 0.35, 0.82).normalize();
    const tangentDir = new THREE.Vector3(-sunDir.z, 0, sunDir.x).normalize();

    const offset = new THREE.Vector3()
      .addScaledVector(sunDir, dist * 0.68)
      .addScaledVector(tangentDir, dist * 0.58)
      .add(new THREE.Vector3(0, dist * 0.36, 0));

    desiredTargetRef.current.copy(bodyPos);
    desiredCameraPosRef.current.copy(bodyPos).add(offset);
    isTransitioningRef.current = true;
    prevBodyPosRef.current.copy(bodyPos);
    hasPrevBodyPosRef.current = true;
  }, [selectedId, focusTrigger, simTimeRef]);

  // Trigger camera overview reset
  useEffect(() => {
    if (resetTrigger === 0) return;
    desiredTargetRef.current.copy(DEFAULT_TARGET);
    desiredCameraPosRef.current.copy(DEFAULT_CAMERA_POS);
    isTransitioningRef.current = true;
    hasPrevBodyPosRef.current = false;
  }, [resetTrigger]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene, Camera & WebGLRenderer with ACES Filmic Tone Mapping
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#010206');
    scene.fog = new THREE.FogExp2('#010206', 0.0012);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 1200);
    camera.position.copy(DEFAULT_CAMERA_POS);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // 2. OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.95;
    controls.panSpeed = 0.75;
    controls.minDistance = 2.2;
    controls.maxDistance = 210;
    controls.target.copy(DEFAULT_TARGET);
    controlsRef.current = controls;

    const onControlsStart = () => {
      isTransitioningRef.current = false;
    };
    controls.addEventListener('start', onControlsStart);

    // 3. Deep Space Sky Dome with Milky Way Galactic Dust Band & 6,500-Star Field
    const nebulaCanvas = document.createElement('canvas');
    nebulaCanvas.width = 2048;
    nebulaCanvas.height = 1024;
    const nCtx = nebulaCanvas.getContext('2d')!;
    nCtx.fillStyle = '#010206';
    nCtx.fillRect(0, 0, 2048, 1024);

    // Subtle deep-space nebulae
    [
      { x: 420, y: 390, r: 420, color: 'rgba(23, 37, 84, 0.18)' },
      { x: 1120, y: 540, r: 480, color: 'rgba(59, 7, 100, 0.12)' },
      { x: 1680, y: 360, r: 400, color: 'rgba(12, 74, 110, 0.14)' }
    ].forEach((c) => {
      const g = nCtx.createRadialGradient(c.x, c.y, 10, c.x, c.y, c.r);
      g.addColorStop(0, c.color);
      g.addColorStop(1, 'rgba(1, 2, 6, 0)');
      nCtx.fillStyle = g;
      nCtx.fillRect(0, 0, 2048, 1024);
    });

    // Diagonal Milky Way Galactic Band
    nCtx.save();
    nCtx.translate(1024, 512);
    nCtx.rotate(-0.42);
    const mwGrad = nCtx.createLinearGradient(0, -170, 0, 170);
    mwGrad.addColorStop(0, 'rgba(15, 23, 42, 0)');
    mwGrad.addColorStop(0.32, 'rgba(56, 78, 130, 0.11)');
    mwGrad.addColorStop(0.5, 'rgba(148, 163, 198, 0.17)');
    mwGrad.addColorStop(0.68, 'rgba(56, 78, 130, 0.11)');
    mwGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    nCtx.fillStyle = mwGrad;
    nCtx.fillRect(-1400, -170, 2800, 340);

    // Dark galactic dust rifts inside Milky Way
    const mwRand = seededRandom(99123);
    for (let i = 0; i < 160; i++) {
      const dx = (mwRand() - 0.5) * 2400;
      const dy = (mwRand() - 0.5) * 90;
      const dr = 18 + mwRand() * 55;
      const dGrad = nCtx.createRadialGradient(dx, dy, 0, dx, dy, dr);
      dGrad.addColorStop(0, 'rgba(1, 2, 6, 0.24)');
      dGrad.addColorStop(1, 'rgba(1, 2, 6, 0)');
      nCtx.fillStyle = dGrad;
      nCtx.beginPath();
      nCtx.arc(dx, dy, dr, 0, Math.PI * 2);
      nCtx.fill();
    }
    nCtx.restore();

    const nebulaTexture = new THREE.CanvasTexture(nebulaCanvas);
    nebulaTexture.colorSpace = THREE.SRGBColorSpace;

    const skyGeo = new THREE.SphereGeometry(480, 40, 32);
    const skyMat = new THREE.MeshBasicMaterial({
      map: nebulaTexture,
      side: THREE.BackSide,
      depthWrite: false
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.scale.set(-1, 1, 1);
    scene.add(skyMesh);

    // Multi-spectral Starfield (concentrated gently toward galactic plane)
    const starCount = 6500;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starRand = seededRandom(42077);
    const starPalette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#dbeafe'),
      new THREE.Color('#fef3c7'),
      new THREE.Color('#fed7aa'),
      new THREE.Color('#bae6fd')
    ];

    for (let i = 0; i < starCount; i++) {
      const radius = 210 + starRand() * 240;
      const theta = starRand() * Math.PI * 2;
      const isGalactic = starRand() < 0.38;
      const u = isGalactic ? (starRand() - 0.5) * 0.34 : 2 * starRand() - 1;
      const phi = Math.acos(Math.max(-1, Math.min(1, u)));

      let x = radius * Math.sin(phi) * Math.cos(theta);
      let y = radius * Math.sin(phi) * Math.sin(theta);
      let z = radius * Math.cos(phi);

      if (isGalactic) {
        const tilt = 0.45;
        const ny = y * Math.cos(tilt) - z * Math.sin(tilt);
        const nz = y * Math.sin(tilt) + z * Math.cos(tilt);
        y = ny;
        z = nz;
      }

      starPositions[i * 3] = x;
      starPositions[i * 3 + 1] = y;
      starPositions[i * 3 + 2] = z;

      const c = starPalette[Math.floor(starRand() * starPalette.length)];
      const brightness = 0.45 + starRand() * 0.55;
      starColors[i * 3] = c.r * brightness;
      starColors[i * 3 + 1] = c.g * brightness;
      starColors[i * 3 + 2] = c.b * brightness;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.72,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      sizeAttenuation: true
    });
    scene.add(new THREE.Points(starGeo, starMat));

    // Main Asteroid Belt (InstancedMesh between Mars & Jupiter)
    const asteroidCount = 1100;
    const asteroidGeo = new THREE.DodecahedronGeometry(0.11, 0);
    const asteroidMat = new THREE.MeshStandardMaterial({
      color: '#78716c',
      roughness: 0.9,
      metalness: 0.1
    });
    const asteroidBeltMesh = new THREE.InstancedMesh(
      asteroidGeo,
      asteroidMat,
      asteroidCount
    );
    scene.add(asteroidBeltMesh);

    const astRand = seededRandom(7731);
    const asteroidData: Array<{
      radius: number;
      angle: number;
      y: number;
      speed: number;
      rotSpeed: number;
      scale: THREE.Vector3;
    }> = [];
    const asteroidDummy = new THREE.Object3D();

    for (let i = 0; i < asteroidCount; i++) {
      const r = 26.6 + astRand() * 2.5;
      const angle = astRand() * Math.PI * 2;
      const y = (astRand() - 0.5) * 1.1;
      const speed = 0.032 + astRand() * 0.018;
      const rotSpeed = 0.3 + astRand() * 1.1;
      const s = 0.35 + Math.pow(astRand(), 2.2) * 1.25;
      const scale = new THREE.Vector3(
        s * (0.7 + astRand() * 0.6),
        s * (0.7 + astRand() * 0.6),
        s * (0.7 + astRand() * 0.6)
      );
      asteroidData.push({ radius: r, angle, y, speed, rotSpeed, scale });

      asteroidDummy.position.set(
        Math.cos(angle) * r,
        y,
        Math.sin(angle) * r
      );
      asteroidDummy.scale.copy(scale);
      asteroidDummy.updateMatrix();
      asteroidBeltMesh.setMatrixAt(i, asteroidDummy.matrix);
    }
    asteroidBeltMesh.instanceMatrix.needsUpdate = true;

    // 4. Lighting (Central Solar Radiance + Subtle Zodiacal Dust Scatter)
    const sunLight = new THREE.PointLight('#fff6e5', 4.6, 420, 0.14);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.bias = -0.0004;
    scene.add(sunLight);

    // Subtle warm ecliptic dust scatter emanating from the Sun
    const zodiacalLight = new THREE.PointLight('#ffb74d', 0.42, 160, 0.6);
    scene.add(zodiacalLight);

    const ambientLight = new THREE.AmbientLight('#0f172a', 0.06);
    scene.add(ambientLight);

    // 5. Build Sun & All 8 Planets
    const interactiveMeshes: THREE.Object3D[] = [];
    let hoveredId: CelestialId | null = null;
    let hoverDwellTimer: number | null = null;

    // Sun Group with Custom Animated Solar Convection & Granulation Shader
    const sunData = CELESTIAL_BODIES[0];
    const sunTextures = generatePlanetTextures('sun');
    const sunGroup = new THREE.Group();
    scene.add(sunGroup);

    const sunGeo = new THREE.SphereGeometry(sunData.visual.visualRadius, 72, 72);
    const sunMat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: sunTextures.map },
        uTime: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewDir;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }
        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p *= 2.05;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec2 flowUv1 = vUv * vec2(2.0, 1.0) + vec2(uTime * 0.012, sin(vUv.y * 12.0 + uTime * 0.2) * 0.015);
          vec2 flowUv2 = vUv * vec2(3.0, 1.5) - vec2(uTime * 0.009, uTime * 0.006);
          float plasma = fbm(flowUv1 * 6.0 + fbm(flowUv2 * 5.0));

          vec3 baseTex = texture2D(uMap, vUv + vec2(plasma * 0.025, 0.0)).rgb;
          float mu = max(dot(vNormal, vViewDir), 0.0);
          // Realistic solar limb darkening + incandescent white-gold core
          vec3 limbDark = mix(vec3(0.85, 0.22, 0.02), vec3(1.0, 0.92, 0.72), pow(mu, 0.45));
          vec3 color = baseTex * limbDark * (0.85 + plasma * 0.65);
          color += vec3(1.0, 0.68, 0.18) * smoothstep(0.62, 0.92, plasma) * 0.65;

          gl_FragColor = vec4(color, 1.0);
        }
      `
    });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.userData = { celestialId: 'sun' as CelestialId };
    sunGroup.add(sunMesh);
    interactiveMeshes.push(sunMesh);

    // Invisible generous cursor hit-sphere for effortless cursor targeting
    const sunHitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(sunData.visual.visualRadius * 1.32, 16, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    sunHitMesh.userData = { celestialId: 'sun' as CelestialId };
    sunGroup.add(sunHitMesh);
    interactiveMeshes.push(sunHitMesh);

    // Solar Limb Glow Shader
    const sunLimbMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color('#ff9d00') }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float rim = 1.0 - max(dot(vNormal, vViewDir), 0.0);
          float glow = pow(rim, 2.4) * 0.9;
          gl_FragColor = vec4(uColor, glow);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sunLimbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(sunData.visual.visualRadius * 1.03, 48, 48),
      sunLimbMat
    );
    sunGroup.add(sunLimbMesh);

    // Corona Glow Sprites
    const coronaCanvas = document.createElement('canvas');
    coronaCanvas.width = 256;
    coronaCanvas.height = 256;
    const cCtx = coronaCanvas.getContext('2d')!;
    const cGrad = cCtx.createRadialGradient(128, 128, 18, 128, 128, 128);
    cGrad.addColorStop(0, 'rgba(255, 244, 180, 0.95)');
    cGrad.addColorStop(0.25, 'rgba(253, 184, 19, 0.55)');
    cGrad.addColorStop(0.55, 'rgba(249, 115, 22, 0.22)');
    cGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    cCtx.fillStyle = cGrad;
    cCtx.fillRect(0, 0, 256, 256);
    const coronaTex = new THREE.CanvasTexture(coronaCanvas);
    coronaTex.colorSpace = THREE.SRGBColorSpace;

    const coronaInner = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: coronaTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.85
      })
    );
    const coronaOuter = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: coronaTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.42
      })
    );
    sunGroup.add(coronaInner, coronaOuter);

    // Anamorphic Solar Glare Streak Sprite
    const flareCanvas = document.createElement('canvas');
    flareCanvas.width = 512;
    flareCanvas.height = 128;
    const fCtx = flareCanvas.getContext('2d')!;
    const fGrad = fCtx.createLinearGradient(0, 64, 512, 64);
    fGrad.addColorStop(0.0, 'rgba(255, 220, 150, 0)');
    fGrad.addColorStop(0.35, 'rgba(255, 210, 130, 0.14)');
    fGrad.addColorStop(0.5, 'rgba(255, 250, 235, 0.55)');
    fGrad.addColorStop(0.65, 'rgba(255, 210, 130, 0.14)');
    fGrad.addColorStop(1.0, 'rgba(255, 220, 150, 0)');
    fCtx.fillStyle = fGrad;
    fCtx.beginPath();
    fCtx.ellipse(256, 64, 252, 8, 0, 0, Math.PI * 2);
    fCtx.fill();
    const flareTex = new THREE.CanvasTexture(flareCanvas);
    flareTex.colorSpace = THREE.SRGBColorSpace;
    const solarFlareSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flareTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.7
      })
    );
    solarFlareSprite.scale.set(36, 4.5, 1);
    sunGroup.add(solarFlareSprite);

    const sunReticleMat = new THREE.MeshBasicMaterial({
      color: '#60a5fa',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85
    });
    const sunReticle = new THREE.Mesh(
      new THREE.RingGeometry(
        sunData.visual.visualRadius * 1.24,
        sunData.visual.visualRadius * 1.3,
        64
      ),
      sunReticleMat
    );
    sunReticle.rotation.x = Math.PI / 2;
    sunReticle.visible = false;
    sunGroup.add(sunReticle);

    // Planets Registry
    interface PlanetRuntime {
      body: CelestialBodyData;
      group: THREE.Group;
      planetMesh: THREE.Mesh;
      cloudsMesh?: THREE.Mesh;
      ringMesh?: THREE.Mesh;
      orbitLine: THREE.Line;
      orbitMat: THREE.LineBasicMaterial;
      reticleMesh: THREE.Mesh;
      reticleMat: THREE.MeshBasicMaterial;
      tiltAxisLine: THREE.Line;
      spinSpeed: number;
    }

    const planetRuntimes: PlanetRuntime[] = [];

    CELESTIAL_BODIES.slice(1).forEach((body) => {
      const textures = generatePlanetTextures(body.id);
      const r = body.visual.visualRadius;

      // Orbital Path
      const segments = 160;
      const orbitPts: THREE.Vector3[] = [];
      const orbitR = body.visual.visualOrbitRadius;
      const incRad = THREE.MathUtils.degToRad(body.visual.orbitInclinationDeg);
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        orbitPts.push(
          new THREE.Vector3(
            Math.cos(theta) * orbitR,
            Math.sin(theta) * orbitR * Math.sin(incRad),
            Math.sin(theta) * orbitR * Math.cos(incRad)
          )
        );
      }
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPts);
      const orbitMat = new THREE.LineBasicMaterial({
        color: '#334155',
        transparent: true,
        opacity: 0.35
      });
      const orbitLine = new THREE.Line(orbitGeo, orbitMat);
      scene.add(orbitLine);

      // Planet Root & Axial Tilt Group
      const group = new THREE.Group();
      scene.add(group);

      const tiltGroup = new THREE.Group();
      tiltGroup.rotation.z = THREE.MathUtils.degToRad(body.scientific.axialTiltDeg);
      group.add(tiltGroup);

      // Planet Sphere
      const planetGeo = new THREE.SphereGeometry(r, 64, 64);
      const planetMat = new THREE.MeshStandardMaterial({
        map: textures.map,
        bumpMap: textures.bumpMap,
        bumpScale: body.id === 'mercury' || body.id === 'mars' ? 0.045 : 0.022,
        roughness: body.id === 'earth' ? 0.48 : 0.84,
        metalness: body.id === 'earth' ? 0.08 : 0.03
      });
      const planetMesh = new THREE.Mesh(planetGeo, planetMat);
      planetMesh.castShadow = true;
      planetMesh.receiveShadow = true;
      planetMesh.userData = { celestialId: body.id };
      tiltGroup.add(planetMesh);
      interactiveMeshes.push(planetMesh);

      // Expanded invisible cursor target sphere (makes small/distant planets easy to visit with cursor)
      const hitRadius = Math.max(r * 1.85, 1.45);
      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(hitRadius, 16, 16),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.userData = { celestialId: body.id };
      group.add(hitMesh);
      interactiveMeshes.push(hitMesh);

      // Earth Nocturnal City Lights Shader (illuminates strictly opposite the Sun)
      if (body.id === 'earth' && textures.nightMap) {
        const nightGeo = new THREE.SphereGeometry(r * 1.003, 64, 64);
        const nightMat = new THREE.ShaderMaterial({
          uniforms: {
            uNightMap: { value: textures.nightMap }
          },
          vertexShader: `
            varying vec2 vUv;
            varying vec3 vWorldNormal;
            varying vec3 vWorldPos;
            void main() {
              vUv = uv;
              vec4 worldPos = modelMatrix * vec4(position, 1.0);
              vWorldPos = worldPos.xyz;
              vWorldNormal = normalize(mat3(modelMatrix) * normal);
              gl_Position = projectionMatrix * viewMatrix * worldPos;
            }
          `,
          fragmentShader: `
            uniform sampler2D uNightMap;
            varying vec2 vUv;
            varying vec3 vWorldNormal;
            varying vec3 vWorldPos;
            void main() {
              vec3 toSun = normalize(-vWorldPos);
              float sunDot = dot(vWorldNormal, toSun);
              float nightMask = smoothstep(0.08, -0.22, sunDot);
              vec3 lights = texture2D(uNightMap, vUv).rgb;
              gl_FragColor = vec4(lights * nightMask * 1.35, nightMask * length(lights));
            }
          `,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        planetMesh.add(new THREE.Mesh(nightGeo, nightMat));
      }

      // Earth Cloud Layer + Orbiting Moon (Luna)
      let cloudsMesh: THREE.Mesh | undefined;
      if (body.visual.hasClouds && textures.cloudMap) {
        const cloudGeo = new THREE.SphereGeometry(r * 1.016, 48, 48);
        const cloudMat = new THREE.MeshStandardMaterial({
          map: textures.cloudMap,
          transparent: true,
          opacity: 0.88,
          depthWrite: false,
          roughness: 0.92
        });
        cloudsMesh = new THREE.Mesh(cloudGeo, cloudMat);
        tiltGroup.add(cloudsMesh);
      }

      if (body.id === 'earth') {
        const moonPivot = new THREE.Group();
        moonPivot.name = 'earthMoonPivot';
        const moonMesh = new THREE.Mesh(
          new THREE.SphereGeometry(r * 0.27, 28, 28),
          new THREE.MeshStandardMaterial({
            color: '#cbd5e1',
            roughness: 0.92,
            metalness: 0.02
          })
        );
        moonMesh.position.set(r * 2.35, 0.15, 0);
        moonMesh.castShadow = true;
        moonMesh.receiveShadow = true;
        moonPivot.add(moonMesh);
        group.add(moonPivot);
      }

      // Physically Inspired Fresnel Atmospheric Scattering Halo
      if (body.visual.atmosphereColor) {
        const atmoGeo = new THREE.SphereGeometry(r * 1.055, 48, 48);
        const atmoMat = new THREE.ShaderMaterial({
          uniforms: {
            uColor: { value: new THREE.Color(body.visual.atmosphereColor) }
          },
          vertexShader: `
            varying vec3 vNormal;
            varying vec3 vViewDir;
            varying vec3 vWorldPos;
            void main() {
              vec4 worldPos = modelMatrix * vec4(position, 1.0);
              vWorldPos = worldPos.xyz;
              vec4 mvPos = viewMatrix * worldPos;
              vNormal = normalize(normalMatrix * normal);
              vViewDir = normalize(-mvPos.xyz);
              gl_Position = projectionMatrix * mvPos;
            }
          `,
          fragmentShader: `
            uniform vec3 uColor;
            varying vec3 vNormal;
            varying vec3 vViewDir;
            varying vec3 vWorldPos;
            void main() {
              vec3 sunDir = normalize(-vWorldPos);
              vec3 worldNormal = normalize(vWorldPos);
              float dayFactor = smoothstep(-0.35, 0.55, dot(worldNormal, sunDir));
              float fresnel = pow(1.0 - abs(dot(vNormal, vViewDir)), 3.2);
              float alpha = fresnel * (0.25 + 0.75 * dayFactor) * 0.85;
              gl_FragColor = vec4(uColor, alpha);
            }
          `,
          transparent: true,
          side: THREE.BackSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        tiltGroup.add(new THREE.Mesh(atmoGeo, atmoMat));
      }

      // Rings (Saturn & Uranus) with Proper Radial UV Mapping
      let ringMesh: THREE.Mesh | undefined;
      if (body.visual.hasRings && textures.ringMap) {
        const innerR = body.visual.ringType === 'saturn' ? r * 1.32 : r * 1.48;
        const outerR = body.visual.ringType === 'saturn' ? r * 2.38 : r * 1.88;
        const ringGeo = new THREE.RingGeometry(innerR, outerR, 128);

        // Map UVs radially from inner edge (0) to outer edge (1) so concentric ring bands render accurately
        const posAttr = ringGeo.attributes.position;
        const uvAttr = ringGeo.attributes.uv;
        const v3 = new THREE.Vector3();
        for (let i = 0; i < posAttr.count; i++) {
          v3.fromBufferAttribute(posAttr, i);
          const radialNorm = (v3.length() - innerR) / (outerR - innerR);
          uvAttr.setXY(i, radialNorm, 0.5);
        }

        const ringMat = new THREE.MeshStandardMaterial({
          map: textures.ringMap,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: body.visual.ringType === 'saturn' ? 0.95 : 0.48,
          roughness: 0.72,
          depthWrite: false
        });
        ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2;
        ringMesh.receiveShadow = true;
        ringMesh.userData = { celestialId: body.id };
        tiltGroup.add(ringMesh);
        interactiveMeshes.push(ringMesh);
      }

      // Scientific Mode Axial Tilt Vector
      const axisGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, -r * 1.75, 0),
        new THREE.Vector3(0, r * 1.75, 0)
      ]);
      const axisMat = new THREE.LineBasicMaterial({
        color: '#a855f7',
        transparent: true,
        opacity: 0.8
      });
      const tiltAxisLine = new THREE.Line(axisGeo, axisMat);
      tiltAxisLine.visible = false;
      tiltGroup.add(tiltAxisLine);

      // Selection / Hover Reticle
      const reticleMat = new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9
      });
      const reticleMesh = new THREE.Mesh(
        new THREE.RingGeometry(
          body.visual.ringType === 'saturn' ? r * 2.52 : r * 1.38,
          body.visual.ringType === 'saturn' ? r * 2.62 : r * 1.47,
          64
        ),
        reticleMat
      );
      reticleMesh.rotation.x = Math.PI / 2;
      reticleMesh.visible = false;
      group.add(reticleMesh);

      planetRuntimes.push({
        body,
        group,
        planetMesh,
        cloudsMesh,
        ringMesh,
        orbitLine,
        orbitMat,
        reticleMesh,
        reticleMat,
        tiltAxisLine,
        spinSpeed: getScaledSpinSpeed(body.scientific.rotationPeriodHours)
      });
    });

    // 6. Raycasting for Click, Double-Click & Hover Detection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickBody = (clientX: number, clientY: number): CelestialId | null => {
      updatePointer(clientX, clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) {
        return (hits[0].object.userData.celestialId as CelestialId) || null;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;

      if (hoverCardRef.current) {
        hoverCardRef.current.style.transform = `translate3d(${cx + 18}px, ${cy + 18}px, 0)`;
      }

      const hitId = pickBody(e.clientX, e.clientY);
      if (hitId !== hoveredId) {
        hoveredId = hitId;
        if (hoverDwellTimer !== null) {
          window.clearTimeout(hoverDwellTimer);
          hoverDwellTimer = null;
        }

        const bodyObj = hitId
          ? CELESTIAL_BODIES.find((b) => b.id === hitId) || null
          : null;
        setHoveredBody(bodyObj);

        // When Cursor Visit Mode is enabled, hovering briefly over any planet flies the camera right to it
        if (hitId && cursorVisitModeRef.current) {
          hoverDwellTimer = window.setTimeout(() => {
            stateRef.current.onSelect(hitId);
          }, 260);
        }
      }
      renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
    };

    const onPointerLeave = () => {
      hoveredId = null;
      if (hoverDwellTimer !== null) {
        window.clearTimeout(hoverDwellTimer);
        hoverDwellTimer = null;
      }
      setHoveredBody(null);
    };

    const onPointerUp = (e: PointerEvent) => {
      const moveDist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (moveDist < 6) {
        const hitId = pickBody(e.clientX, e.clientY);
        if (hitId) {
          stateRef.current.onSelect(hitId);
        }
      }
    };

    const onDoubleClick = (e: MouseEvent) => {
      const hitId = pickBody(e.clientX, e.clientY);
      if (hitId) {
        stateRef.current.onFocus(hitId);
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerleave', onPointerLeave);
    domEl.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('dblclick', onDoubleClick);

    // 7. Resize Handling
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // 8. Main Animation & Telemetry Projection Loop
    const clock = new THREE.Clock();
    let animFrameId = 0;
    const tempVec = new THREE.Vector3();

    const animate = () => {
      animFrameId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.elapsedTime;
      const {
        selectedId: curSelectedId,
        isPlaying: curPlaying,
        scientificMode: curSciMode
      } = stateRef.current;

      if (curPlaying) {
        simTimeRef.current += delta;
      }
      const t = simTimeRef.current;

      // Sun rotation, plasma shader evolution & corona pulse
      const sunDt = curPlaying ? delta : delta * 0.25;
      sunMat.uniforms.uTime.value += sunDt;
      sunMesh.rotation.y += sunDt * 0.11;
      const pulse = 1 + Math.sin(elapsed * 2.2) * 0.025;
      coronaInner.scale.setScalar(sunData.visual.visualRadius * 3.1 * pulse);
      coronaOuter.scale.setScalar(
        sunData.visual.visualRadius * 4.7 * (2 - pulse)
      );
      solarFlareSprite.scale.set(34 + Math.sin(elapsed * 1.7) * 2.5, 4.2, 1);
      sunReticle.visible = curSelectedId === 'sun' || hoveredId === 'sun';
      sunReticleMat.color.set(
        curSelectedId === 'sun' ? '#60a5fa' : '#fde047'
      );

      // Update Planets
      for (const p of planetRuntimes) {
        getBodyWorldPosition(p.body, t, p.group.position);
        p.planetMesh.rotation.y = t * p.spinSpeed;
        if (p.cloudsMesh) {
          p.cloudsMesh.rotation.y = t * p.spinSpeed * 1.28;
        }
        if (p.body.id === 'earth') {
          const moonPivot = p.group.getObjectByName('earthMoonPivot');
          if (moonPivot) {
            moonPivot.rotation.y = t * 0.24;
          }
        }
        if (p.ringMesh) {
          p.ringMesh.rotation.z = t * p.spinSpeed * 0.25;
        }

        const isSel = curSelectedId === p.body.id;
        const isHov = hoveredId === p.body.id;
        p.reticleMesh.visible = isSel || isHov;
        p.reticleMat.color.set(isSel ? '#38bdf8' : '#a855f7');

        p.orbitMat.color.set(
          isSel ? '#60a5fa' : curSciMode ? '#38bdf8' : '#1e293b'
        );
        p.orbitMat.opacity = isSel ? 0.85 : curSciMode ? 0.52 : 0.28;
        p.tiltAxisLine.visible = curSciMode;
      }

      // Update Asteroid Belt Orbits
      for (let i = 0; i < asteroidCount; i++) {
        const a = asteroidData[i];
        const ang = a.angle + t * a.speed;
        asteroidDummy.position.set(
          Math.cos(ang) * a.radius,
          a.y,
          Math.sin(ang) * a.radius
        );
        asteroidDummy.rotation.set(
          t * a.rotSpeed,
          t * a.rotSpeed * 0.7,
          0
        );
        asteroidDummy.scale.copy(a.scale);
        asteroidDummy.updateMatrix();
        asteroidBeltMesh.setMatrixAt(i, asteroidDummy.matrix);
      }
      asteroidBeltMesh.instanceMatrix.needsUpdate = true;

      // Smooth Camera Tracking & Transition
      const selectedBodyObj = curSelectedId
        ? CELESTIAL_BODIES.find((b) => b.id === curSelectedId) || null
        : null;
      const currentBodyPos = selectedBodyObj
        ? getBodyWorldPosition(selectedBodyObj, t, new THREE.Vector3())
        : DEFAULT_TARGET.clone();

      if (isTransitioningRef.current) {
        if (selectedBodyObj) {
          const deltaMove = currentBodyPos.clone().sub(prevBodyPosRef.current);
          desiredTargetRef.current.add(deltaMove);
          desiredCameraPosRef.current.add(deltaMove);
          prevBodyPosRef.current.copy(currentBodyPos);
        }

        const lerpFactor = 1 - Math.exp(-delta * 4.2);
        camera.position.lerp(desiredCameraPosRef.current, lerpFactor);
        controls.target.lerp(desiredTargetRef.current, lerpFactor);

        if (
          camera.position.distanceTo(desiredCameraPosRef.current) < 0.08 &&
          controls.target.distanceTo(desiredTargetRef.current) < 0.08
        ) {
          isTransitioningRef.current = false;
        }
      } else if (selectedBodyObj && hasPrevBodyPosRef.current) {
        const deltaMove = currentBodyPos.clone().sub(prevBodyPosRef.current);
        controls.target.add(deltaMove);
        camera.position.add(deltaMove);
        prevBodyPosRef.current.copy(currentBodyPos);
      }

      // Anti-clipping collision guard
      for (const body of CELESTIAL_BODIES) {
        const bPos = getBodyWorldPosition(body, t, tempVec);
        const minSafeDist = body.visual.visualRadius * 1.45;
        const distToBody = camera.position.distanceTo(bPos);
        if (distToBody < minSafeDist) {
          const pushDir = camera.position.clone().sub(bPos).normalize();
          if (pushDir.lengthSq() === 0) pushDir.set(0, 1, 0);
          camera.position.copy(bPos).addScaledVector(pushDir, minSafeDist);
        }
      }

      controls.update();

      // Update projected 2D screen positions for Scientific Mode Labels
      if (curSciMode) {
        const canvasW = renderer.domElement.clientWidth;
        const canvasH = renderer.domElement.clientHeight;
        for (const body of CELESTIAL_BODIES) {
          const el = labelRefs.current[body.id];
          if (!el) continue;
          getBodyWorldPosition(body, t, tempVec);
          tempVec.y +=
            body.visual.visualRadius +
            (body.visual.ringType === 'saturn' ? 1.45 : 0.95);
          tempVec.project(camera);

          if (tempVec.z > 1) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
          } else {
            const sx = (tempVec.x * 0.5 + 0.5) * canvasW;
            const sy = (-tempVec.y * 0.5 + 0.5) * canvasH;
            el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
            el.style.opacity = '1';
            el.style.pointerEvents = 'auto';
          }
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animFrameId);
      if (hoverDwellTimer !== null) window.clearTimeout(hoverDwellTimer);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlsStart);
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerleave', onPointerLeave);
      domEl.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('dblclick', onDoubleClick);
      controls.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [simTimeRef]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />

      {/* Cursor Visit Mode Toggle Pill */}
      <div className="fixed bottom-16 sm:bottom-[4.5rem] left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
        <button
          onClick={() => setCursorVisitMode((v) => !v)}
          className={`flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono backdrop-blur-md border transition-colors shadow-lg ${
            cursorVisitMode
              ? 'bg-amber-400/20 border-amber-300/70 text-amber-100'
              : 'bg-[#090d16]/70 border-stone-800/90 text-stone-400 hover:text-stone-200'
          }`}
          title="When enabled, simply resting your cursor over any planet flies the camera to visit it"
        >
          <Compass className="w-3 h-3 text-amber-300" />
          <span>Cursor Glide: {cursorVisitMode ? 'ON (Hover to Visit)' : 'Click to Visit'}</span>
        </button>
      </div>

      {/* Interactive Cursor Hover Tooltip */}
      <div
        ref={hoverCardRef}
        style={{ left: 0, top: 0 }}
        className={`fixed z-30 pointer-events-none transition-opacity duration-150 ${
          hoveredBody ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {hoveredBody && (
          <div className="bg-[#090d16]/90 backdrop-blur-md border border-amber-300/40 rounded-xl px-3 py-2 shadow-2xl min-w-[165px]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-serif text-sm font-medium text-stone-100">
                {hoveredBody.name}
              </span>
              <span className="text-[11px] font-mono text-amber-300">
                {hoveredBody.symbol}
              </span>
            </div>
            <div className="text-[10px] font-mono text-stone-400 mt-0.5">
              {hoveredBody.id === 'sun'
                ? 'Central Star • 0.00 AU'
                : `${hoveredBody.scientific.distanceFromSunAU.toFixed(2)} AU • ${hoveredBody.scientific.classification}`}
            </div>
            <div className="text-[10px] font-mono text-amber-200/90 mt-1.5 pt-1 border-t border-stone-800/80">
              {cursorVisitMode ? 'Gliding to orbit...' : 'Click cursor to visit →'}
            </div>
          </div>
        )}
      </div>

      {/* Projected 3D Telemetry Labels in Scientific Mode */}
      {scientificMode && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
          {CELESTIAL_BODIES.map((body) => {
            const isSel = selectedId === body.id;
            return (
              <button
                key={body.id}
                ref={(el) => {
                  labelRefs.current[body.id] = el;
                }}
                onClick={() => onSelect(body.id)}
                style={{ left: 0, top: 0, opacity: 0 }}
                className={`absolute px-2.5 py-1 rounded-full text-[11px] font-mono backdrop-blur-md border transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                  body.id === 'sun'
                    ? isSel
                      ? 'bg-amber-500/35 border-amber-300 text-amber-100 shadow-lg shadow-amber-500/20'
                      : 'bg-slate-950/80 border-amber-500/40 text-amber-200 hover:border-amber-300'
                    : isSel
                    ? 'bg-sky-500/35 border-sky-300 text-white shadow-lg shadow-sky-500/25'
                    : 'bg-slate-950/80 border-slate-700/80 text-slate-200 hover:border-sky-400'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full inline-block"
                  style={{ backgroundColor: body.visual.primaryColor }}
                />
                <span className="font-semibold">{body.name.toUpperCase()}</span>
                <span className="text-sky-300/90">
                  {body.id === 'sun'
                    ? 'G2V (0.00 AU)'
                    : distanceUnit === 'au'
                    ? `${body.scientific.distanceFromSunAU.toFixed(2)} AU`
                    : `${(body.scientific.distanceFromSunKm / 1e6).toFixed(0)}M km`}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 5. PLANET PREVIEW THUMBNAIL
// ============================================================================

const PlanetPreviewThumbnail: React.FC<{ body: CelestialBodyData }> = ({
  body
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const size = 144;
    canvas.width = size;
    canvas.height = size;

    const tex = generatePlanetTextures(body.id);
    const sourceCanvas = tex.map.image as HTMLCanvasElement;

    let animId = 0;
    let offset = 0;

    const render = () => {
      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;
      const radius = body.visual.hasRings ? 34 : 48;

      const aura = ctx.createRadialGradient(
        cx,
        cy,
        radius * 0.7,
        cx,
        cy,
        radius * 1.45
      );
      aura.addColorStop(0, `${body.visual.primaryColor}55`);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, size, size);

      if (body.visual.hasRings) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(body.id === 'uranus' ? 1.25 : -0.38);
        ctx.strokeStyle =
          body.id === 'saturn'
            ? 'rgba(235, 205, 145, 0.55)'
            : 'rgba(165, 243, 252, 0.35)';
        ctx.lineWidth = body.id === 'saturn' ? 10 : 3;
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 1.85, radius * 0.52, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      const sx = offset % sourceCanvas.width;
      ctx.drawImage(
        sourceCanvas,
        sx,
        0,
        sourceCanvas.width - sx,
        sourceCanvas.height,
        cx - radius,
        cy - radius,
        ((sourceCanvas.width - sx) / sourceCanvas.width) * radius * 2,
        radius * 2
      );
      if (sx > 0) {
        ctx.drawImage(
          sourceCanvas,
          0,
          0,
          sx,
          sourceCanvas.height,
          cx - radius + ((sourceCanvas.width - sx) / sourceCanvas.width) * radius * 2,
          cy - radius,
          (sx / sourceCanvas.width) * radius * 2,
          radius * 2
        );
      }

      if (body.id !== 'sun') {
        const shade = ctx.createRadialGradient(
          cx - radius * 0.35,
          cy - radius * 0.35,
          radius * 0.1,
          cx,
          cy,
          radius * 1.15
        );
        shade.addColorStop(0, 'rgba(255,255,255,0.14)');
        shade.addColorStop(0.55, 'rgba(0,0,0,0.08)');
        shade.addColorStop(1, 'rgba(2,6,23,0.82)');
        ctx.fillStyle = shade;
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      }
      ctx.restore();

      if (body.visual.hasRings) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(body.id === 'uranus' ? 1.25 : -0.38);
        ctx.strokeStyle =
          body.id === 'saturn'
            ? 'rgba(245, 220, 165, 0.85)'
            : 'rgba(165, 243, 252, 0.55)';
        ctx.lineWidth = body.id === 'saturn' ? 10 : 3;
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 1.85, radius * 0.52, 0, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
      }

      offset += 0.65;
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [body]);

  return (
    <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-slate-950/80 border border-sky-500/25 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
};

// ============================================================================
// 6. UI MODULES: HEADER, NAVIGATION, SEARCH, CONTROLS, INFO PANEL, SCI MODE
// ============================================================================

interface HeaderProps {
  scientificMode: boolean;
  onToggleScientificMode: () => void;
  onOpenSearch: () => void;
  onOpenComparison: () => void;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}

const Header: React.FC<HeaderProps> = ({
  scientificMode,
  onToggleScientificMode,
  onOpenSearch,
  onOpenComparison,
  onToggleSidebar
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-30 pointer-events-none px-4 sm:px-7 pt-4 sm:pt-5">
      <div className="max-w-[1640px] mx-auto flex items-center justify-between gap-3">
        <div className="pointer-events-auto flex items-center gap-3 bg-[#090d16]/75 backdrop-blur-md border border-stone-800/90 px-3.5 py-2 rounded-xl shadow-xl">
          <button
            onClick={onToggleSidebar}
            title="Toggle Planet Directory"
            className="p-1.5 rounded-lg hover:bg-stone-800/80 text-stone-400 hover:text-stone-100 transition-colors"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-stone-800" />

          <div className="flex items-baseline gap-2.5 pr-1">
            <h1 className="font-serif text-base sm:text-lg tracking-tight text-stone-100 font-medium">
              Orrery
            </h1>
            <span className="text-[11px] font-mono text-amber-200/70 tracking-wider uppercase hidden sm:inline">
              Solar System Atlas
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={onOpenSearch}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#090d16]/75 hover:bg-stone-900/90 backdrop-blur-md border border-stone-800/90 hover:border-stone-700 text-stone-300 text-xs transition-colors shadow-lg"
          >
            <Search className="w-3.5 h-3.5 text-amber-300/80" />
            <span className="hidden md:inline">Find body</span>
            <kbd className="hidden md:inline-block text-[10px] font-mono text-stone-500 bg-stone-900 px-1.5 py-0.5 rounded border border-stone-800">
              /
            </kbd>
          </button>

          <button
            onClick={onOpenComparison}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#090d16]/75 hover:bg-stone-900/90 backdrop-blur-md border border-stone-800/90 hover:border-stone-700 text-stone-300 text-xs transition-colors shadow-lg"
          >
            <Scale className="w-3.5 h-3.5 text-stone-400" />
            <span className="hidden lg:inline">Data Table</span>
          </button>

          <button
            onClick={onToggleScientificMode}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl backdrop-blur-md border text-xs font-medium transition-colors shadow-lg ${
              scientificMode
                ? 'bg-amber-500/15 border-amber-400/50 text-amber-100'
                : 'bg-[#090d16]/75 hover:bg-stone-900/90 border-stone-800/90 text-stone-300 hover:text-stone-100'
            }`}
          >
            <FlaskConical
              className={`w-3.5 h-3.5 ${
                scientificMode ? 'text-amber-300' : 'text-stone-400'
              }`}
            />
            <span className="hidden sm:inline">Telemetry</span>
          </button>
        </div>
      </div>
    </header>
  );
};

interface PlanetNavigationProps {
  isOpen: boolean;
  selectedId: CelestialId | null;
  scientificMode: boolean;
  distanceUnit: DistanceUnit;
  onSelect: (id: CelestialId) => void;
  onCloseMobile: () => void;
}

const PlanetNavigation: React.FC<PlanetNavigationProps> = ({
  isOpen,
  selectedId,
  scientificMode,
  distanceUnit,
  onSelect,
  onCloseMobile
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ x: -260, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -260, opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="fixed top-[4.6rem] left-4 sm:left-7 z-20 w-56 max-h-[calc(100vh-10.5rem)] flex flex-col bg-[#090d16]/75 backdrop-blur-md border border-stone-800/90 rounded-xl shadow-2xl overflow-hidden"
        >
          <div className="px-3.5 py-2.5 border-b border-stone-800/80 flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-widest text-stone-400">
              Index (0–VIII)
            </span>
            <button
              onClick={onCloseMobile}
              className="sm:hidden p-1 text-stone-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-y-auto p-1.5 space-y-0.5">
            {CELESTIAL_BODIES.map((body) => {
              const active = selectedId === body.id;
              return (
                <button
                  key={body.id}
                  onClick={() => {
                    onSelect(body.id);
                    if (window.innerWidth < 640) onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition-colors group ${
                    active
                      ? 'bg-stone-800/90 text-amber-100 border border-amber-400/35'
                      : 'hover:bg-stone-900/80 border border-transparent text-stone-300 hover:text-stone-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: body.visual.primaryColor
                      }}
                    />
                    <div className="truncate">
                      <div className="text-[13px] font-medium flex items-center gap-1.5">
                        <span>{body.name}</span>
                        <span className="text-[11px] text-stone-500 font-mono">
                          {body.symbol}
                        </span>
                      </div>
                      {scientificMode && (
                        <div className="text-[10px] font-mono text-stone-400 truncate">
                          {body.id === 'sun'
                            ? '0.00 AU'
                            : distanceUnit === 'au'
                            ? `${body.scientific.distanceFromSunAU.toFixed(2)} AU`
                            : `${(body.scientific.distanceFromSunKm / 1e6).toFixed(0)}M km`}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-stone-500 group-hover:text-stone-300">
                    0{body.order}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (id: CelestialId) => void;
}

const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelect
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CELESTIAL_BODIES;
    return CELESTIAL_BODIES.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.scientific.classification.toLowerCase().includes(q) ||
        b.scientific.overview.toLowerCase().includes(q) ||
        b.scientific.keyHighlights.some((h) => h.toLowerCase().includes(q))
    );
  }, [query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-start justify-center pt-20 sm:pt-28 px-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, y: -12, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: -12, opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-slate-900/95 border border-sky-500/30 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-800">
              <Search className="w-5 h-5 text-sky-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Sun, planets, classification (e.g. Ice Giant, Rings, Methane)..."
                className="w-full bg-transparent text-white placeholder-slate-400 text-sm focus:outline-none"
              />
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 divide-y divide-slate-800/50">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-400">
                  No celestial objects matching "{query}"
                </div>
              ) : (
                filtered.map((body) => (
                  <button
                    key={body.id}
                    onClick={() => {
                      onSelect(body.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-sky-500/15 text-left transition-colors group"
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className="w-4 h-4 rounded-full shrink-0"
                        style={{
                          background: `radial-gradient(circle at 30% 30%, ${body.visual.accentColor}, ${body.visual.primaryColor})`
                        }}
                      />
                      <div>
                        <div className="text-sm font-semibold text-white group-hover:text-sky-300 transition-colors">
                          {body.name}{' '}
                          <span className="text-xs font-mono text-slate-400">
                            ({body.scientific.classification})
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 line-clamp-1">
                          {body.scientific.keyHighlights.join(' • ')}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-mono text-sky-400 shrink-0 ml-2">
                      {body.id === 'sun'
                        ? 'Star'
                        : `${body.scientific.distanceFromSunAU.toFixed(2)} AU`}
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface AnimationControlsProps {
  isPlaying: boolean;
  hasSelection: boolean;
  onTogglePlay: () => void;
  onResetSimulation: () => void;
  onResetCamera: () => void;
  onFocusSelected: () => void;
}

const AnimationControls: React.FC<AnimationControlsProps> = ({
  isPlaying,
  hasSelection,
  onTogglePlay,
  onResetSimulation,
  onResetCamera,
  onFocusSelected
}) => {
  return (
    <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
      <div className="pointer-events-auto bg-[#090d16]/80 backdrop-blur-md border border-stone-800/90 rounded-xl px-2.5 py-2 shadow-2xl flex items-center justify-center gap-1.5">
        <button
          onClick={onTogglePlay}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-300 hover:bg-amber-200 text-stone-950 font-medium text-xs transition-colors"
        >
          {isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5 fill-current" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Resume</span>
            </>
          )}
        </button>

        <div className="h-4 w-px bg-stone-800 mx-0.5" />

        <button
          onClick={onResetSimulation}
          title="Reset Epoch"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-stone-800/80 text-stone-300 hover:text-stone-100 text-xs transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 text-stone-400" />
          <span className="hidden sm:inline">Reset Epoch</span>
        </button>

        {hasSelection && (
          <button
            onClick={onFocusSelected}
            title="Center Selected Body"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-stone-800/90 hover:bg-stone-700/80 text-amber-200 text-xs transition-colors"
          >
            <Crosshair className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">Center</span>
          </button>
        )}

        <button
          onClick={onResetCamera}
          title="Full System View"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-stone-800/80 text-stone-300 hover:text-stone-100 text-xs transition-colors"
        >
          <Eye className="w-3.5 h-3.5 text-stone-400" />
          <span className="hidden sm:inline">System View</span>
        </button>
      </div>
    </div>
  );
};

type InfoTab = 'overview' | 'physical' | 'orbit' | 'facts';

interface PlanetInfoPanelProps {
  body: CelestialBodyData | null;
  distanceUnit: DistanceUnit;
  massUnit: MassUnit;
  diameterUnit: DiameterUnit;
  onChangeDistanceUnit: (u: DistanceUnit) => void;
  onChangeMassUnit: (u: MassUnit) => void;
  onChangeDiameterUnit: (u: DiameterUnit) => void;
  onClose: () => void;
  onSelectNeighbor: (id: CelestialId) => void;
}

const PlanetInfoPanel: React.FC<PlanetInfoPanelProps> = ({
  body,
  distanceUnit,
  massUnit,
  diameterUnit,
  onChangeDistanceUnit,
  onChangeMassUnit,
  onChangeDiameterUnit,
  onClose,
  onSelectNeighbor
}) => {
  const [activeTab, setActiveTab] = useState<InfoTab>('overview');

  if (!body) return null;

  const currentIdx = CELESTIAL_BODIES.findIndex((b) => b.id === body.id);
  const prevBody =
    CELESTIAL_BODIES[
      (currentIdx - 1 + CELESTIAL_BODIES.length) % CELESTIAL_BODIES.length
    ];
  const nextBody =
    CELESTIAL_BODIES[(currentIdx + 1) % CELESTIAL_BODIES.length];

  const tabs: Array<{ id: InfoTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <Info className="w-3.5 h-3.5" /> },
    {
      id: 'physical',
      label: 'Physical',
      icon: <Scale className="w-3.5 h-3.5" />
    },
    { id: 'orbit', label: 'Orbit', icon: <Orbit className="w-3.5 h-3.5" /> },
    { id: 'facts', label: 'Facts', icon: <Sparkles className="w-3.5 h-3.5" /> }
  ];

  return (
    <AnimatePresence mode="wait">
      <motion.aside
        key={body.id}
        initial={{ opacity: 0, x: 24, y: 12 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        exit={{ opacity: 0, x: 24, y: 12 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="fixed z-30 bottom-0 left-0 right-0 sm:bottom-auto sm:top-[4.6rem] sm:left-auto sm:right-7 w-full sm:w-[410px] max-h-[76vh] sm:max-h-[calc(100vh-10.5rem)] flex flex-col bg-[#090d16]/88 backdrop-blur-xl border-t sm:border border-stone-800/95 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden"
      >
        <div
          className="h-1 w-full shrink-0 opacity-85"
          style={{
            backgroundColor: body.visual.primaryColor
          }}
        />

        <div className="p-4 sm:p-5 border-b border-stone-800/80 flex items-start gap-3.5 shrink-0">
          <PlanetPreviewThumbnail body={body} />

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300/90">
                {body.scientific.classification}
              </span>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => onSelectNeighbor(prevBody.id)}
                  title={`Previous: ${prevBody.name}`}
                  className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-stone-100 transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onSelectNeighbor(nextBody.id)}
                  title={`Next: ${nextBody.name}`}
                  className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-stone-100 transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={onClose}
                  title="Close"
                  className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-stone-100 transition-colors ml-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h2 className="font-serif text-2xl sm:text-[28px] font-medium text-stone-100 tracking-tight mt-1 flex items-baseline gap-2">
              <span>{body.name}</span>
              <span className="text-base font-mono text-stone-500">
                {body.symbol}
              </span>
            </h2>

            <p className="text-xs font-mono text-stone-400 mt-1 truncate">
              {body.id === 'sun'
                ? 'System Barycenter • G2V'
                : `Orbit 0${body.order} • ${formatDistance(body, distanceUnit)}`}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1 px-3 py-2 bg-stone-950/60 border-b border-stone-800/80 shrink-0">
          {tabs.map((tab) => {
            const isCurrent = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-medium transition-colors ${
                  isCurrent
                    ? 'bg-stone-800 text-amber-200 border border-stone-700'
                    : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900/60'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-sm text-stone-200">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <p className="leading-relaxed text-stone-300 text-[13.5px]">
                {body.scientific.overview}
              </p>

              <div className="bg-stone-900/60 border border-stone-800/90 rounded-xl p-3.5 space-y-2">
                <div className="text-[10px] font-mono uppercase tracking-widest text-stone-400">
                  Defining Traits
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {body.scientific.keyHighlights.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2.5 text-xs text-stone-200"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: body.visual.primaryColor }}
                      />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-stone-900/40 border border-stone-800/80 rounded-xl p-3.5">
                <div className="text-[10px] font-mono uppercase tracking-widest text-stone-400 mb-1">
                  {body.id === 'sun'
                    ? 'Photosphere Composition'
                    : 'Atmospheric Makeup'}
                </div>
                <div className="text-xs text-stone-300">
                  {body.scientific.spectralOrAtmosphere}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'physical' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-900/70 p-2.5 rounded-xl border border-stone-800">
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400">
                  Scale Units
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() =>
                      onChangeDiameterUnit(
                        diameterUnit === 'km' ? 'earthDiameter' : 'km'
                      )
                    }
                    className="px-2 py-1 rounded-md bg-stone-800 hover:bg-stone-700 text-[11px] font-mono text-stone-200 border border-stone-700"
                  >
                    Size: {diameterUnit === 'km' ? 'km' : 'D⊕'}
                  </button>
                  <button
                    onClick={() =>
                      onChangeMassUnit(massUnit === 'kg' ? 'earthMass' : 'kg')
                    }
                    className="px-2 py-1 rounded-md bg-stone-800 hover:bg-stone-700 text-[11px] font-mono text-stone-200 border border-stone-700"
                  >
                    Mass: {massUnit === 'kg' ? 'kg' : 'M⊕'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-3">
                  <div className="text-[11px] text-stone-400">Diameter</div>
                  <div className="text-sm font-medium text-stone-100 font-mono mt-0.5">
                    {formatDiameter(body, diameterUnit)}
                  </div>
                </div>

                <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-3">
                  <div className="text-[11px] text-stone-400">Mass</div>
                  <div className="text-sm font-medium text-stone-100 font-mono mt-0.5">
                    {formatMass(body, massUnit)}
                  </div>
                </div>

                <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-3">
                  <div className="text-[11px] text-stone-400">Mean Density</div>
                  <div className="text-sm font-medium text-stone-100 font-mono mt-0.5">
                    {body.scientific.meanDensityGcm3} g/cm³
                  </div>
                </div>

                <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-3">
                  <div className="text-[11px] text-stone-400">
                    Surface Gravity
                  </div>
                  <div className="text-sm font-medium text-stone-100 font-mono mt-0.5">
                    {body.scientific.surfaceGravityMs2} m/s²
                  </div>
                </div>
              </div>

              <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-3">
                <div className="text-[11px] text-stone-400">
                  Mean Temperature
                </div>
                <div className="text-sm font-medium text-amber-200 font-mono mt-0.5">
                  {body.scientific.avgTempC}
                </div>
                <div className="text-[11px] text-stone-500 font-mono mt-0.5">
                  Kelvin: {body.scientific.avgTempK}
                </div>
              </div>

              <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-3">
                <div className="text-[11px] text-stone-400">
                  Known Moons
                </div>
                <div className="text-sm font-medium text-stone-100 font-mono mt-0.5">
                  {body.scientific.knownMoons === null
                    ? '— (Central Star)'
                    : body.scientific.knownMoons}
                </div>
                {body.scientific.notableMoons &&
                  body.scientific.notableMoons.length > 0 && (
                    <div className="text-xs text-stone-400 mt-1">
                      Notable: {body.scientific.notableMoons.join(', ')}
                    </div>
                  )}
              </div>
            </div>
          )}

          {activeTab === 'orbit' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between bg-stone-900/70 p-2.5 rounded-xl border border-stone-800">
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400">
                  Distance Unit
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => onChangeDistanceUnit('au')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono ${
                      distanceUnit === 'au'
                        ? 'bg-amber-300 text-stone-950 font-semibold'
                        : 'bg-stone-800 text-stone-300'
                    }`}
                  >
                    AU
                  </button>
                  <button
                    onClick={() => onChangeDistanceUnit('km')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono ${
                      distanceUnit === 'km'
                        ? 'bg-amber-300 text-stone-950 font-semibold'
                        : 'bg-stone-800 text-stone-300'
                    }`}
                  >
                    km
                  </button>
                </div>
              </div>

              <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-3 flex justify-between items-center">
                <span className="text-xs text-stone-400">
                  Mean Solar Distance
                </span>
                <span className="text-xs sm:text-sm font-mono font-medium text-amber-200">
                  {formatDistance(body, distanceUnit)}
                </span>
              </div>

              <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-3 flex justify-between items-center">
                <span className="text-xs text-stone-400">
                  Orbital Period
                </span>
                <span className="text-xs sm:text-sm font-mono font-medium text-stone-100">
                  {body.scientific.orbitalPeriodLabel}
                </span>
              </div>

              <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-3 flex justify-between items-center">
                <span className="text-xs text-stone-400">
                  Orbital Velocity
                </span>
                <span className="text-xs sm:text-sm font-mono font-medium text-stone-100">
                  {body.scientific.orbitalVelocityKms} km/s
                </span>
              </div>

              <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-3 flex justify-between items-center">
                <span className="text-xs text-stone-400">
                  Sidereal Rotation
                </span>
                <span className="text-xs sm:text-sm font-mono font-medium text-stone-200">
                  {body.scientific.rotationPeriodLabel}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-3">
                  <div className="text-[11px] text-stone-400">Axial Tilt</div>
                  <div className="text-sm font-mono font-medium text-stone-100 mt-0.5">
                    {body.scientific.axialTiltDeg}°
                  </div>
                </div>
                <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-3">
                  <div className="text-[11px] text-stone-400">
                    Eccentricity
                  </div>
                  <div className="text-sm font-mono font-medium text-stone-100 mt-0.5">
                    {body.scientific.eccentricity}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'facts' && (
            <div className="space-y-3">
              {body.scientific.scientificFacts.map((fact, idx) => (
                <div
                  key={idx}
                  className="bg-stone-900/60 border border-stone-800 rounded-xl p-3.5 flex gap-3"
                >
                  <span className="font-mono text-xs text-amber-300/80 pt-0.5 shrink-0">
                    0{idx + 1}.
                  </span>
                  <p className="text-xs sm:text-[13px] leading-relaxed text-stone-300">
                    {fact}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.aside>
    </AnimatePresence>
  );
};

interface ComparisonModalProps {
  isOpen: boolean;
  distanceUnit: DistanceUnit;
  massUnit: MassUnit;
  diameterUnit: DiameterUnit;
  onChangeDistanceUnit: (u: DistanceUnit) => void;
  onChangeMassUnit: (u: MassUnit) => void;
  onChangeDiameterUnit: (u: DiameterUnit) => void;
  onClose: () => void;
  onSelectBody: (id: CelestialId) => void;
}

const ComparisonModal: React.FC<ComparisonModalProps> = ({
  isOpen,
  distanceUnit,
  massUnit,
  diameterUnit,
  onChangeDistanceUnit,
  onChangeMassUnit,
  onChangeDiameterUnit,
  onClose,
  onSelectBody
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[86vh] flex flex-col bg-slate-900/95 border border-sky-500/30 rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                  <Telescope className="w-5 h-5 text-sky-400" />
                  <span>Planetary & Solar Telemetry Matrix</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Verified astronomical measurements (independent of 3D non-linear visualization scaling)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() =>
                    onChangeDistanceUnit(distanceUnit === 'au' ? 'km' : 'au')
                  }
                  className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-mono text-sky-300 border border-slate-700"
                >
                  Dist: {distanceUnit.toUpperCase()}
                </button>
                <button
                  onClick={() =>
                    onChangeDiameterUnit(
                      diameterUnit === 'km' ? 'earthDiameter' : 'km'
                    )
                  }
                  className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-mono text-emerald-300 border border-slate-700"
                >
                  Diam: {diameterUnit === 'km' ? 'km' : 'D⊕'}
                </button>
                <button
                  onClick={() =>
                    onChangeMassUnit(massUnit === 'kg' ? 'earthMass' : 'kg')
                  }
                  className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-mono text-purple-300 border border-slate-700"
                >
                  Mass: {massUnit === 'kg' ? 'kg' : 'M⊕'}
                </button>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="overflow-auto p-4">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase">
                    <th className="py-3 px-3">Body</th>
                    <th className="py-3 px-3">Type</th>
                    <th className="py-3 px-3">Distance</th>
                    <th className="py-3 px-3">Diameter</th>
                    <th className="py-3 px-3">Mass</th>
                    <th className="py-3 px-3">Orbital Period</th>
                    <th className="py-3 px-3">Axial Tilt</th>
                    <th className="py-3 px-3">Moons</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {CELESTIAL_BODIES.map((b) => (
                    <tr
                      key={b.id}
                      onClick={() => {
                        onSelectBody(b.id);
                        onClose();
                      }}
                      className="hover:bg-sky-500/10 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-3 font-semibold text-white flex items-center gap-2 whitespace-nowrap">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: b.visual.primaryColor }}
                        />
                        <span>{b.name}</span>
                      </td>
                      <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                        {b.scientific.classification}
                      </td>
                      <td className="py-3 px-3 font-mono text-sky-300 whitespace-nowrap">
                        {b.id === 'sun'
                          ? '0.00'
                          : formatDistance(b, distanceUnit)}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-200 whitespace-nowrap">
                        {formatDiameter(b, diameterUnit)}
                      </td>
                      <td className="py-3 px-3 font-mono text-purple-300 whitespace-nowrap">
                        {formatMass(b, massUnit)}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-300 whitespace-nowrap">
                        {b.scientific.orbitalPeriodLabel}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-300 whitespace-nowrap">
                        {b.scientific.axialTiltDeg}°
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-300 whitespace-nowrap">
                        {b.scientific.knownMoons ?? '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ============================================================================
// 7. MAIN APPLICATION CONTAINER (Interactive 3D Solar System)
// ============================================================================

export function App() {
  const [selectedId, setSelectedId] = useState<CelestialId | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [scientificMode, setScientificMode] = useState<boolean>(false);

  const [distanceUnit, setDistanceUnit] = useState<DistanceUnit>('au');
  const [massUnit, setMassUnit] = useState<MassUnit>('earthMass');
  const [diameterUnit, setDiameterUnit] = useState<DiameterUnit>('km');

  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [comparisonOpen, setComparisonOpen] = useState<boolean>(false);
  const [focusTrigger, setFocusTrigger] = useState<number>(0);
  const [resetTrigger, setResetTrigger] = useState<number>(0);

  const simTimeRef = useRef<number>(0);

  const selectedBody = useMemo(
    () => CELESTIAL_BODIES.find((b) => b.id === selectedId) || null,
    [selectedId]
  );

  const handleSelectBody = useCallback((id: CelestialId) => {
    setSelectedId(id);
    setFocusTrigger((prev) => prev + 1);
  }, []);

  const handleFocusBody = useCallback((id: CelestialId) => {
    setSelectedId(id);
    setFocusTrigger((prev) => prev + 1);
  }, []);

  const handleResetCamera = useCallback(() => {
    setSelectedId(null);
    setResetTrigger((prev) => prev + 1);
  }, []);

  const handleResetSimulation = useCallback(() => {
    simTimeRef.current = 0;
    setIsPlaying(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        if (searchOpen) setSearchOpen(false);
        else if (comparisonOpen) setComparisonOpen(false);
        else if (selectedId) setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, comparisonOpen, selectedId]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#010206] text-slate-100 select-none font-sans">
      {/* Full-Screen 3D WebGL Space Canvas */}
      <div className="absolute inset-0 z-0">
        <SolarSystemViewport
          selectedId={selectedId}
          isPlaying={isPlaying}
          scientificMode={scientificMode}
          distanceUnit={distanceUnit}
          focusTrigger={focusTrigger}
          resetTrigger={resetTrigger}
          simTimeRef={simTimeRef}
          onSelect={handleSelectBody}
          onFocus={handleFocusBody}
        />
      </div>

      {/* Top Minimal Header */}
      <Header
        scientificMode={scientificMode}
        onToggleScientificMode={() => setScientificMode((prev) => !prev)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenComparison={() => setComparisonOpen(true)}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        sidebarOpen={sidebarOpen}
      />

      {/* Scientific Mode Unit Switcher Pill (only shown when Telemetry Mode is active) */}
      {scientificMode && (
        <div className="fixed top-[4.6rem] left-1/2 -translate-x-1/2 z-10 pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/75 backdrop-blur-md border border-sky-400/40 text-[11px] font-mono text-sky-200 shadow-lg">
          <span>Units:</span>
          <button
            onClick={() =>
              setDistanceUnit((u) => (u === 'au' ? 'km' : 'au'))
            }
            className="underline decoration-sky-400 hover:text-white font-semibold"
          >
            {distanceUnit.toUpperCase()}
          </button>
          <span>•</span>
          <button
            onClick={() =>
              setDiameterUnit((u) =>
                u === 'km' ? 'earthDiameter' : 'km'
              )
            }
            className="underline decoration-sky-400 hover:text-white font-semibold"
          >
            {diameterUnit === 'km' ? 'km' : 'D⊕'}
          </button>
          <span>•</span>
          <button
            onClick={() =>
              setMassUnit((u) => (u === 'kg' ? 'earthMass' : 'kg'))
            }
            className="underline decoration-sky-400 hover:text-white font-semibold"
          >
            {massUnit === 'kg' ? 'kg' : 'M⊕'}
          </button>
        </div>
      )}

      {/* Left Celestial Catalog Navigation */}
      <PlanetNavigation
        isOpen={sidebarOpen}
        selectedId={selectedId}
        scientificMode={scientificMode}
        distanceUnit={distanceUnit}
        onSelect={handleSelectBody}
        onCloseMobile={() => setSidebarOpen(false)}
      />

      {/* Right / Bottom Sheet Information Panel */}
      <PlanetInfoPanel
        body={selectedBody}
        distanceUnit={distanceUnit}
        massUnit={massUnit}
        diameterUnit={diameterUnit}
        onChangeDistanceUnit={setDistanceUnit}
        onChangeMassUnit={setMassUnit}
        onChangeDiameterUnit={setDiameterUnit}
        onClose={() => setSelectedId(null)}
        onSelectNeighbor={handleSelectBody}
      />

      {/* Bottom Simulation & Camera Controls */}
      <AnimationControls
        isPlaying={isPlaying}
        hasSelection={selectedId !== null}
        onTogglePlay={() => setIsPlaying((prev) => !prev)}
        onResetSimulation={handleResetSimulation}
        onResetCamera={handleResetCamera}
        onFocusSelected={() => {
          if (selectedId) setFocusTrigger((prev) => prev + 1);
        }}
      />

      {/* Search & Discovery Modal */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelect={handleSelectBody}
      />

      {/* Planetary Comparison Matrix Modal */}
      <ComparisonModal
        isOpen={comparisonOpen}
        distanceUnit={distanceUnit}
        massUnit={massUnit}
        diameterUnit={diameterUnit}
        onChangeDistanceUnit={setDistanceUnit}
        onChangeMassUnit={setMassUnit}
        onChangeDiameterUnit={setDiameterUnit}
        onClose={() => setComparisonOpen(false)}
        onSelectBody={handleSelectBody}
      />
    </div>
  );
}

export default App;