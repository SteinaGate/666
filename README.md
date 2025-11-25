# FlatLay Pro - Studio Edition

This is a professional AI-powered tool for converting model photos into technical flat-lay assets.

## Prerequisites

- [Node.js](https://nodejs.org/) (Version 18 or higher recommended)
- A Google Cloud Project with Gemini API enabled and an API Key.

## Installation

1.  **Download the source code** to a local directory.
2.  **Install dependencies**:
    ```bash
    npm install
    ```

## Configuration

1.  Create a file named `.env` in the root directory.
2.  Add your Gemini API Key to it:
    ```env
    API_KEY=AIzaSy...YourKeyHere
    ```

## Running Locally

Start the development server:

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:5173`.

## Features

- **Split Composition**: Automatically separates tops and bottoms into a strict left/right layout.
- **Unfolded Logic**: Enforces fully extended sleeves and legs for technical clarity.
- **Texture Cloning**: Preserves the exact material and fabric of the original photo.
- **Studio Export**: White background and adjustable aspect ratios.

## Technologies

- React 18
- Vite
- Google GenAI SDK
- Tailwind CSS (via CDN)
