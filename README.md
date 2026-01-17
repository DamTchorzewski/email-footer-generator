# Email Footer Generator

A professional email signature generator built by **Damian Tchorzewski**. Create customized, email-client-compatible HTML signatures with your photo, contact details, and company branding.

## Features

- **Three Signature Variants**:
  - With Photo: Full signature with a 110x110px professional photo
  - No Photo: Complete signature without photo
  - Text Only: Minimal text-based signature

- **Customization Options**:
  - Multiple language support (PL, EN, DE)
  - Personal details (Name, Position, Phone, Email)
  - Photo upload with built-in cropper (zoom & fit controls)
  - Text color selection (Black with red accents or All Blue)
  - Dark/Light theme toggle

- **Email Client Compatible**:
  - Embedded base64 images for maximum compatibility
  - Inline CSS styling
  - Works with Outlook, Gmail, and other major email clients

- **User-Friendly Interface**:
  - Real-time signature preview
  - One-click HTML copy to clipboard
  - Installation instructions for Outlook and Gmail
  - Fully responsive design (desktop, tablet, mobile)

## Tech Stack

- **React 19** - Modern UI library with hooks
- **TypeScript 5** - Type-safe development
- **Vite 7** - Fast build tool and dev server
- **CSS Variables** - Dynamic theming system
- **Canvas API** - Image cropping and base64 conversion

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/YourUsername/email-footer-generator.git
cd email-footer-generator
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser at `http://localhost:5173`

## Building for Production

```bash
npm run build
```

The production-ready files will be in the `dist` folder.

## Deploying to GitHub Pages

This project includes automated GitHub Actions deployment to GitHub Pages.

### Setup Instructions

1. **Update Configuration**:
   - Open `vite.config.ts`
   - Set `base` to your repository name: `base: '/email-footer-generator/'`

2. **Enable GitHub Pages**:
   - Go to your repository on GitHub
   - Navigate to **Settings** → **Pages**
   - Under **Source**, select **GitHub Actions**

3. **Deploy**:
   - Push your code to the `main` branch
   - The GitHub Actions workflow will automatically build and deploy
   - Your app will be available at: `https://yourusername.github.io/email-footer-generator/`

### Manual Deployment

If you prefer manual deployment:

```bash
npm run build
npm run preview  # Test the build locally
```

Then upload the contents of the `dist` folder to your hosting service.

## Usage Guide

1. **Select Language**: Choose between Polish, English, or German
2. **Fill in Details**: Enter your name, position, phone, and email
3. **Upload Photo** (optional): Click to upload and crop your photo
4. **Choose Text Color**: Select between black or blue text style
5. **Select Variant**: Choose your preferred signature layout
6. **Copy HTML**: Click "Skopiuj podpis" to copy the HTML code
7. **Install**: Click "Jak wgrać podpis" for step-by-step installation instructions

## Project Structure

```
src/
├── components/
│   ├── CopyHTMLButton.tsx    # Clipboard copy with installation modal
│   ├── Form.tsx               # Signature data input form
│   ├── ImageCropper.tsx       # Photo upload and cropping tool
│   ├── Preview.tsx            # Real-time signature preview
│   └── VariantSelector.tsx    # Signature variant selector
├── templates/
│   ├── withPhoto.ts           # Full signature with photo
│   ├── noPhoto.ts             # Signature without photo
│   └── textOnly.ts            # Minimal text signature
├── utils/
│   ├── generateHTML.ts        # Template selection logic
│   └── imageToBase64.ts       # Image conversion utility
├── App.tsx                     # Main application component
└── types.ts                    # TypeScript interfaces

```

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Author

**Damian Tchorzewski** - Professional business solutions

---

© 2026 Damian Tchorzewski. All rights reserved.
