# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is the **TalkingHead (3D)** project - a browser JavaScript library for 3D avatars that can speak and lip-sync in real-time. The project uses Three.js/WebGL for 3D rendering and supports Ready Player Me and PlayerZero full-body avatars with Mixamo animations.

## Architecture

### Core Components

- **TalkingHead Class** (`modules/talkinghead.mjs`): Main class that handles 3D avatar rendering, lip-sync, text-to-speech integration, and animation
- **Lip-sync Modules** (`modules/lipsync-*.mjs`): Language-specific modules for converting text to visemes:
  - `lipsync-en.mjs` - English (rule-based, ~80% accuracy)
  - `lipsync-fi.mjs` - Finnish (direct grapheme-to-phoneme, >99.9% accuracy)
  - `lipsync-fr.mjs` - French
  - `lipsync-de.mjs` - German
  - `lipsync-lt.mjs` - Lithuanian
- **Dynamic Bones** (`modules/dynamicbones.mjs`): Physics engine for hair and clothing simulation using spring-damper model and Verlet integration
- **Audio Worklet** (`modules/playback-worklet.js`): Low-latency audio playback for streaming

### Web Application

- **Main App** (`index.html`): Comprehensive test application with TTS integrations (Google, ElevenLabs, Microsoft), AI chat (OpenAI, Gemini, Grok), and UI controls
- **Site Configuration** (`siteconfig.js`): Centralized configuration for avatars, voices, poses, gestures, animations, and audio assets
- **Asset Directories**:
  - `avatars/` - 3D avatar GLB files
  - `animations/` - Mixamo FBX animation files
  - `poses/` - FBX pose files
  - `audio/` - Impulse response files and ambient sounds
  - `views/` - Background images/videos
  - `examples/` - Usage examples and integrations

### Key Features

1. **Real-time Lip-sync**: Converts text to Oculus visemes using language-specific modules
2. **TTS Integration**: Built-in support for Google TTS with word-level timestamps, extensible to other services
3. **3D Animation**: Pose system, gesture library, facial expressions, and mood-based behaviors
4. **Streaming Audio**: Low-latency audio streaming with real-time lip-sync
5. **Dynamic Physics**: Hair and clothing simulation with configurable spring-damper systems
6. **Multi-language Support**: Currently supports 5 languages for lip-sync

## Development Workflow

### Running the Application

Since this is a browser-based JavaScript library, it requires a web server:

```bash
# Serve files locally (any HTTP server works)
python -m http.server 8000
# or
npx serve .
# or
php -S localhost:8000
```

Navigate to `http://localhost:8000` to view the test application.

### File Structure

- **Modules are ES6 modules** using `.mjs` extension
- **No build process required** - files are served directly to browser
- **Three.js dependencies** loaded via CDN or import maps
- **Avatars must be GLB format** with Ready Player Me compatible rig and blend shapes

### Testing Examples

The `examples/` directory contains standalone HTML files demonstrating different use cases:
- `minimal.html` - Basic setup with Google TTS API key
- `azure-blendshapes.html` - Azure TTS with blend shape control
- `azure-audio-streaming.html` - Real-time audio streaming
- `mp3.html` - Playing pre-recorded audio with lip-sync

### Adding New Languages

To add lip-sync support for a new language:

1. Create `modules/lipsync-xx.mjs` (where xx is language code)
2. Implement `LipsyncXx` class with `preProcessText` and `wordsToVisemes` methods
3. Return viseme data compatible with Oculus OVR viseme codes
4. Add language to `lipsyncModules` option when initializing TalkingHead

### Asset Guidelines

- **Avatars**: Use Ready Player Me GLB format with ARKit and Oculus viseme blend shapes
- **Animations**: Mixamo FBX files work directly (scale factor 0.01 for RPM compatibility)
- **Audio**: Support for various formats; PCM 16-bit LE for streaming
- **Textures**: WebP recommended for better compression

### API Integration Patterns

The codebase shows examples of integrating with:
- **Google Cloud TTS**: For text-to-speech with word timestamps
- **ElevenLabs WebSocket API**: For real-time voice synthesis
- **Microsoft Azure Speech SDK**: For multilingual viseme output
- **OpenAI/Gemini/Grok**: For AI chat functionality

### Performance Considerations

- **Lip-sync modules** should prioritize speed over 100% accuracy for real-time use
- **Dynamic bones** use optimized physics with configurable detail levels
- **Audio streaming** uses AudioWorklet for minimal latency
- **3D rendering** targets 30 FPS with configurable quality settings

### Common Customizations

- **Adding poses**: Extend `poseTemplates` object with bone rotations in radians
- **Custom moods**: Define in `animMoods` with animation sequences and probabilities
- **New gestures**: Add to `gestureTemplates` with bone rotation overrides
- **Avatar behavior**: Modify eye contact, head movement, and idle animation parameters

The project emphasizes real-time performance and extensibility, making it suitable for interactive applications, video conferencing, virtual assistants, and educational content.