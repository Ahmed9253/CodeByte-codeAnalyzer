# CodeByte - AI Code Analyzer

An AI-powered code analysis tool powered by **Google Gemini**, designed to inspect, explain, and review code snippets quickly and efficiently.

This project was built for learning, testing, and exploring AI API integrations. Feel free to clone, modify, and use this code however you like!

---

## Features

- AI-driven code analysis, bug detection, and explanations using Google Gemini
- Configurable AI model selection (defaults to `gemini-2.0-flash`)
- Secure environment variable management for API keys
- Lightweight local backend server

---

## Getting Started

### Prerequisites
- Node.js installed on your machine
- A valid API key from [Google AI Studio](https://google.com "Google AI Studio API Key")

### Installation & Setup

1. Clone the repository:
   ```bash
   git clone https://github.com<your-username>/CodeByte-codeAnalyzer.git
   cd CodeByte-codeAnalyzer
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up your environment variables by copying `.env-example` to `.env`:
   ```bash
   cp .env-example .env
   ```

4. Open `.env` and add your Google API key:
   ```env
   # Gemini API key (required)
   GOOGLE_API_KEY=your_google_api_key_here

   # Optional: override model
   # GEMINI_MODEL=gemini-2.0-flash

   # Local backend port
   PORT=3000
   ```

5. Start the application:
   ```bash
   npm start
   ```
   Open `http://localhost:3000` in your browser to use the analyzer.

---

## Disclaimer

This software is free to use, modify, and distribute for both **personal and commercial purposes**. However, it is provided "as is" without warranty of any kind. The author assumes no responsibility or liability for how this code is used, deployed, or modified by third parties, and strictly disclaims any association with or responsibility for any illegal, criminal, or unauthorized activities conducted using this software. Users are solely responsible for securing their own API keys, managing associated usage costs, and complying with all applicable laws.

---

## Support

If you find this project helpful or interesting, please consider giving it a **star** ⭐ — it is greatly appreciated!
