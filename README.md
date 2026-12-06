# Free GIF Editor — Smart GIF Studio

100% client-side GIF editor and Images-to-GIF maker that runs entirely inside your browser. No files are ever uploaded to external servers.

## Features

### 1. Edit GIF (9 Editing Tools + Live Pre-Apply Preview)
- **Resize**: Width/Height sliders (5%–300%), aspect-ratio lock toggle, quick scale presets
- **Crop**: Aspect ratio presets (`1:1`, `4:3`, `16:9`, `9:16`, `3:4`, `4:5`, custom) with **Cover (zoom crop)** or **Contain (solid color fill)**
- **Downsizing**: Combine scale reduction, frame dropping (duration-preserving), and color/quality reduction (`128 / 64 / 32` colors)
- **Format Convert**: Export GIF to **MP4 video** or **JPG images** (single selected frame or all frames as a `.zip`)
- **Rotate & Flip**: `90° / 180° / 270°` clockwise rotation and horizontal/vertical flip
- **Optimize**: Duplicate-frame merging, delta bounding-box transparency compression, and compact Local Color Table encoding
- **Reverse**: Pure reverse playback and Ping-Pong boomerang mode
- **Speed**: Playback speed multiplier (`0.25x–4.0x`) or target FPS (`1–50 FPS`)
- **Cut**: Trim start and end frames with live thumbnail and loop preview

### 2. Images → GIF Maker
- Upload multiple `JPG / PNG / WebP / BMP` images via drag-and-drop or file picker
- Reorder (drag-and-drop or buttons), duplicate, or remove frames
- Configure output dimensions, aspect presets, **Contain (solid color)** / **Cover** fit modes, frame duration, loop/boomerang playback, and **Crossfade (Fade) transitions**
- Real-time animated preview before generating, plus one-click handoff into the 9-tool GIF editor

## Usage

Open `index.html` directly in any modern browser, or host the static files via GitHub Pages / Netlify / Cloudflare Pages. No build step or backend server is required.
