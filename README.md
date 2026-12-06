# Interactive 3D Solar System Explorer

An interactive, browser-based solar system visualization built with React, TypeScript, and Three.js. Explore the Sun and eight planets through a real-time 3D environment, animated orbits, scientific telemetry, and comparative planetary data.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-3D-black?logo=three.js)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-Ready-black?logo=vercel)

## Features

- Interactive 3D visualization of the Sun and all eight planets.
- Animated planetary orbits and axial rotation.
- Camera orbit, zoom, and celestial body focusing.
- Procedurally generated planetary textures, rings, and atmospheric effects.
- Scientific information panels with planetary properties and orbital data.
- Telemetry mode with switchable distance, mass, and diameter units.
- Celestial body search and planetary comparison table.
- Play, pause, simulation reset, and camera reset controls.
- Responsive interface with animated panels.
- Client-side operation without a backend, database, or API keys.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| React | User interface and state management |
| TypeScript | Typed application development |
| Three.js | WebGL rendering and 3D visualization |
| Vite | Development server and production bundling |
| Tailwind CSS | Responsive styling |
| Framer Motion | UI animations |
| Lucide React | Interface icons |
| Vercel | Deployment platform |

## Getting Started

### Prerequisites

- Node.js 22.x (22.12 or newer)
- npm
- A modern browser with WebGL 2 support

Download or clone this repository, then open a terminal in the folder containing `package.json`.

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser, or use the URL shown in the terminal.

### Production Build

```bash
npm run build
npm run preview
```

The production files are generated in `dist/`. To run separate TypeScript diagnostics, use `npm run typecheck`.

## Project Structure

```text
.
├── public/
│   └── favicon.svg
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.cjs
├── postcss.config.cjs
├── tsconfig.json
├── vercel.json
└── README.md
```

## Deployment

This project is configured for deployment on [Vercel](https://vercel.com/).

1. Push the project files to a GitHub repository.
2. Import the repository into Vercel.
3. Confirm the following build settings and deploy.

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Node.js | 22.x |
| Install command | `npm install` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variables | None required |

## Scientific Scope

The explorer is intended for educational visualization and interactive astronomy learning. Planet sizes, orbital distances, and animation speeds are visually scaled rather than represented at their true physical proportions. It is not a precision orbital mechanics or N-body simulation. Scientific data and approximate values should be independently verified before research use.

## Future Improvements

- Real-time planetary ephemeris integration.
- Interactive moons and minor celestial bodies.
- Physically accurate orbital mechanics and gravitational simulations.
- Additional astronomical datasets and visualization modes.

## Development Status

The Vercel configuration is included. A successful dependency installation, production build, and live deployment have not yet been independently verified. Run the build locally before publishing.

## Author

**Induwara Imesh Senavirathna**
