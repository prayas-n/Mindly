# Mindly 🌿

> An accessible, empowering daily routine & cognitive health web application tailored for seniors and their families. Built with rich Duolingo/Stitch-inspired tactile aesthetics, multi-language voice support (Hindi, Bengali, Assamese, English), and live safety features.

## 🚀 Features

- **Personalized Home Dashboard**: Oversized typography, voice morning note from loved ones, daily goal progress ring, and quick health checks.
- **Cognitive Journey Path**: Winding upward path with unlocked levels, milestone celebrations, canvas confetti, and sound feedback.
- **Cognitive Games**:
  - **Family Recall ("Who is this?")**: High-contrast, tactile photo cards with relation hints, clues, and spoken voice prompts.
  - **Memory Match**: Vibrant tactile tile matching with flip animations.
  - **Hexagonal Hive (Pattern Recall)**: Interactive pattern memory recall.
  - **Word Puzzle**: Spoken clues and letter unscrambling.
- **Comprehensive Multi-Language Localization**: Full UI text and native speech synthesizer support for:
  - 🇮🇳 **Hindi (हिन्दी)**
  - 🇧🇩 **Bengali (বাংলা)**
  - 🌾 **Assamese (অসমীয়া)**
  - 🌐 **English**
- **Family Dashboard & Safety**:
  - **Family Overview**: High-level memory/attention metrics and activity summary.
  - **Live Location Tracker**: Vector city block map, 1.5-mile safe geofence perimeter, animated real-time location pin, one-tap calling, and attention chime alerts.
  - **Routine Manager**: Manage morning, afternoon, and evening tasks for loved ones.

## 🛠️ Tech Stack

- **Framework**: React 18 + Vite
- **Styling**: Tailwind CSS + Custom 3D tactile CSS design system
- **Audio**: Web Speech API + Web Audio API synthesized chimes
- **Animations**: CSS keyframe animations + canvas-confetti
- **Deployment**: Vercel ready (`vercel.json` configured)

## 📦 Getting Started Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## 🌐 Deploy to Vercel

1. Push this repository to GitHub (see commands below).
2. Go to [Vercel Dashboard](https://vercel.com/new).
3. Select **Import Git Repository** and choose this repo.
4. Framework Preset will automatically be detected as **Vite**.
5. Click **Deploy**!
