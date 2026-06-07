# AXIOM

### Challenge Every Assumption.

AXIOM is an AI-powered voice debate platform that enables users to engage in real-time spoken debates with an intelligent AI opponent. The system listens to user arguments, generates context-aware counterarguments using a large language model, responds through natural-sounding voice synthesis, and provides a post-debate analysis report.

---

## Features

* Real-time voice debates
* AI-generated counterarguments
* Natural voice responses using ElevenLabs
* Live debate transcript
* AI interruption handling
* Debate analytics and scoring
* Configurable debate durations
* Multiple debate personas

  * Philosopher
  * Scientist
  * Psychologist
  * Lawyer
  * Aggressive Debater

---

## Tech Stack

### Frontend

* React.js
* Vite
* Framer Motion
* Tailwind CSS

### AI & NLP

* Groq API
* Llama 3.3 70B Versatile

### Speech Technologies

* Web Speech API
* ElevenLabs Text-to-Speech

---

## Architecture

Voice Input

↓
Speech Recognition

↓
Context-Aware Prompt Construction

↓
Llama 3.3 70B (Groq)

↓
AI Counterargument Generation

↓
ElevenLabs TTS

↓
Voice Response

↓
Debate Analysis & Scoring

---

## Key Capabilities

### Real-Time Debate Engine

Maintains conversational context throughout the debate and generates intelligent counterarguments based on previous discussion history.

### AI Interruption System

Allows users to interrupt the AI mid-response, creating a natural conversational experience.

### Debate Analytics

Generates:

* Debate summary
* Strongest user argument
* Weakest user argument
* Strongest AI counterpoint
* Debate winner prediction
* User performance score

### Dynamic AI States

Tracks:

* Listening
* Thinking
* Speaking
* Idle

---

## Installation

Clone the repository:

```bash
git clone https://github.com/Aryanior/axiom-ai.git
```

Navigate to the project:

```bash
cd axiom-ai
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
VITE_GROQ_API_KEY=your_groq_api_key
VITE_ELEVENLABS_API_KEY=your_elevenlabs_api_key
```

Start the development server:

```bash
npm run dev
```

---

## Future Improvements

* Multi-user debate rooms
* AI difficulty levels
* Debate leaderboards
* Emotion-aware voice responses
* Real-time fact checking
* Debate history storage
* Personalized AI debating styles

---

## Author

Aryan Mathuriya

AI & Data Science Engineering Student

Prestige Engineering College
