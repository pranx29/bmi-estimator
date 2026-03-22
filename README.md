# BMI Estimator

Estimate your BMI from two quick photos — front and side. No data stored, everything stays on your device.

## Setup

```bash
npm install
cp .env.example .env
```

Add your API key to `.env`:

```env
# Anthropic
VITE_ANTHROPIC_API_KEY=sk-ant-...

# or OpenRouter
VITE_OPENROUTER_API_KEY=sk-or-...
```

```bash
npm run dev
```

## Requirements

- Node.js 18+
- Chrome, Edge, or Brave (required for camera + pose detection)
- API key from [Anthropic](https://console.anthropic.com/settings/keys) or [OpenRouter](https://openrouter.ai/keys)

## Usage

1. Open settings ⚙ and select your API provider
2. Stand in front of your camera — shoulders and hips in frame
3. The app captures automatically when your pose is aligned
4. Repeat for the side photo
5. View your BMI result

---

> For informational purposes only. Not a medical measurement.
