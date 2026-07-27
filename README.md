# Gesture3D

Gesture3D is a production-quality web application that allows users to upload any 3D model and manipulate it in real-time using hand gestures detected from their webcam. Everything runs **locally in the browser**—no backend, no cloud processing, ensuring a privacy-first experience with zero latency.

## Features

- 🖐 **Real-Time Hand Tracking**: Uses MediaPipe Tasks Vision AI to precisely track 21 hand landmarks at 60 FPS.
- 📦 **Universal 3D Model Support**: Drag-and-drop support for `.glb`, `.gltf`, and `.obj` files. Models are automatically centered and scaled to fit the viewport.
- 🤏 **Intuitive Gestures**:
  - **Pinch & Move**: Bring your index finger and thumb together to grab the model. Move your hand to translate the object in 3D space.
  - **Twist to Rotate**: While grabbing the object, twist your wrist (palm orientation) to rotate the object on its axes.
  - **Stretch to Scale**: While *not* pinching, spread your fingers apart or bring them closer together to smoothly scale the object up or down.
- 🚀 **High Performance**: Built with a reactive Zustand store pattern to prevent unnecessary UI renders, achieving butter-smooth WebGL rendering and AI detection.
- 🎨 **Premium UI**: Modern, responsive, dark glassmorphic interface powered by Tailwind CSS.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS v4, Lucide React
- **3D Engine**: Three.js, React Three Fiber, Drei
- **Computer Vision**: MediaPipe Tasks Vision
- **State Management**: Zustand
- **Utilities**: Leva (Debugging), React Dropzone, React Hot Toast

## Running Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/gesture3d.git
   cd gesture3d
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`. 
5. Click **START** on the webcam tracker, accept camera permissions, and upload a model to begin manipulating it!

## Project Structure

- `/src/components` - React components organized by feature (Viewer, Webcam, Toolbar, etc.)
- `/src/hooks` - Core business logic (`useHandTracking`, `useGestures`)
- `/src/store` - Zustand global state management
- `/src/utils` - Math and 3D interpolation helpers

## Future Improvements
- [ ] Add strict raycasting to require the user's hand to "hover" directly over the 3D model on screen before pinching.
- [ ] Support for two-handed interactions (e.g., pulling apart with both hands to scale).
- [ ] Implement Kalman filtering for even smoother landmark interpolation.

## License
MIT License
