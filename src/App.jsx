import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Groq from "groq-sdk";

function App() {

  // =========================
  // CORE STATE
  // =========================

  const [topic, setTopic] = useState("");
  const [screen, setScreen] = useState("home");

  const [time, setTime] = useState(180);
  const [selectedTime, setSelectedTime] = useState(180);

  const [transcript, setTranscript] = useState([]);
  const [summary, setSummary] = useState("");

  const [mode, setMode] = useState("Philosopher");

  // =========================
  // AI STATE
  // =========================

  const [aiState, setAiState] = useState("idle");
  // idle
  // listening
  // thinking
  // speaking

  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);

  // =========================
  // UI STATE
  // =========================

  const [showTranscript, setShowTranscript] = useState(false);

  const [debateFinished, setDebateFinished] =
    useState(false);

  // =========================
  // STATS
  // =========================

  const [stats, setStats] = useState({
    userArguments: 0,
    aiResponses: 0,
    score: 0,
  });

  // =========================
  // REFS
  // =========================

const recognitionRef = useRef(null);

const processingRef = useRef(false);

const transcriptRef = useRef(null);

const audioRef = useRef(null);

  // =========================
  // GEMINI
  // =========================

  const groq = new Groq({
    apiKey: import.meta.env.VITE_GROQ_API_KEY,
    dangerouslyAllowBrowser: true,
  });

  // =========================
  // AUTO SCROLL
  // =========================

  useEffect(() => {

    if (transcriptRef.current) {

      transcriptRef.current.scrollTop =
        transcriptRef.current.scrollHeight;

    }

  }, [transcript]);

  // =========================
  // TIMER
  // =========================

  useEffect(() => {

    let interval;

    if (
      screen === "debate" &&
      time > 0 &&
      !debateFinished
    ) {

      interval = setInterval(() => {

        setTime((prev) => prev - 1);

      }, 1000);

    }

    if (
      time === 0 &&
      screen === "debate" &&
      !debateFinished
    ) {

      endDebate();

    }

    return () => clearInterval(interval);

  }, [time, screen, debateFinished]);

  // =========================
  // FORMAT TIMER
  // =========================

  const formatTime = () => {

    const minutes = Math.floor(time / 60);

    const seconds = time % 60;

    return `${minutes}:${
      seconds < 10 ? "0" : ""
    }${seconds}`;

  };

  // =========================
  // CALCULATE SCORE
  // =========================

  const calculateScore = (text) => {

    let score = 0;

    score += Math.min(
      text.length / 20,
      5
    );

    if (text.includes("because"))
      score += 1;

    if (text.includes("therefore"))
      score += 1;

    if (text.includes("however"))
      score += 1;

    if (text.includes("evidence"))
      score += 1;

    return Math.min(
      Math.round(score * 10) / 10,
      10
    );

  };

  // =========================
  // SPEAK
  // =========================

const speak = async (text) => {

  if (time <= 0) return;

  setAiSpeaking(true);

  setAiState("speaking");

  try {

    const response = await fetch(
      "https://api.elevenlabs.io/v1/text-to-speech/EXAVITQu4vr4xnSDxMaL",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          "xi-api-key":
            import.meta.env
              .VITE_ELEVENLABS_API_KEY,
        },

        body: JSON.stringify({
          text,

          model_id:
            "eleven_flash_v2_5",

          voice_settings: {
            stability: 0.4,
            similarity_boost: 0.8,
          },
        }),
      }
    );

    const blob =
      await response.blob();

    const url =
      URL.createObjectURL(blob);

    const audio =
      new Audio(url);

    audioRef.current = audio;

    audio.onended = () => {

      setAiSpeaking(false);

      setAiState("listening");

      if (
        recognitionRef.current &&
        time > 0
      ) {

        recognitionRef.current.start();

      }

    };

    audio.play();

  } catch (error) {

    console.log(error);

    setAiSpeaking(false);

    setAiState("idle");

  }

};

  // =========================
  // AI RESPONSE
  // =========================

  const generateAIResponse = async (userText) => {

    try {

      const history = transcript
        .map(
          (msg) =>
            `${msg.speaker}: ${msg.text}`
        )
        .join("\n");

      const completion =
        await groq.chat.completions.create({

          model: "llama-3.3-70b-versatile",

          messages: [

            {
              role: "system",
content: `
You are Axiom.

You are an elite debater.

Your goal is to win debates.

Rules:

- Maximum 5 sentences.
- Maximum 50 words.
- Respond in one short argument only.
- Challenge the user's logic.
- Ask one counter-question when possible.
- Never give long explanations.
- Never write paragraphs.
- Speak like a real human.
- Prioritize speed over detail.
`,
            },

            {
              role: "user",

              content: `
  TOPIC:
  ${topic}

  MODE:
  ${mode}

  DEBATE HISTORY:
  ${history}

  USER ARGUMENT:
  ${userText}
  `,
            },

          ],

          temperature: 0.9,

        });

      return completion.choices[0].message.content;

    } catch (error) {

      console.error(error);

      return "I couldn't process that argument.";

    }

  };
  const interruptAI = () => {

    if (audioRef.current) {

      audioRef.current.pause();

      audioRef.current.currentTime = 0;

    }

    setAiSpeaking(false);

    setAiState("idle");

  };

  // =========================
  // SUMMARY
  // =========================

  const endDebate = () => {

  recognitionRef.current?.stop();

  if (audioRef.current) {

    audioRef.current.pause();

    audioRef.current.currentTime = 0;

  }

  setAiSpeaking(false);

  setAiState("idle");

  generateDebateSummary();

  };

  const generateDebateSummary =
  async () => {

    try {

      const history =
        transcript
          .map(
            (msg) =>
              `${msg.speaker}: ${msg.text}`
          )
          .join("\n");

      const completion =
        await groq.chat.completions.create({

          model:
            "llama-3.3-70b-versatile",

          messages: [

            {
              role: "system",

              content:
                "You are a professional debate judge.",
            },

            {
              role: "user",

              content: `
Topic:
${topic}

Debate:
${history}

Provide:

1. Debate Summary
2. Strongest User Argument
3. Weakest User Argument
4. Strongest AI Counterpoint
5. Winner
6. User Score /10
`,
            },

          ],

        });

      setSummary(
        completion.choices[0].message.content
      );

      setDebateFinished(true);

    } catch (error) {

      console.error(error);

    }

  };

  // =========================
  // START DEBATE
  // =========================

  const startDebate = () => {

    if (!topic.trim()) return;

    setDebateFinished(false);

    setTime(selectedTime);

    setScreen("loading");

    setTimeout(() => {

      setScreen("debate");

      const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

      if (!SpeechRecognition) {

        alert(
          "Speech Recognition not supported"
        );

        return;

      }

      const recognition =
        new SpeechRecognition();

      recognition.continuous = true;

      recognition.interimResults =
        false;

      recognition.lang = "en-US";

      recognitionRef.current =
        recognition;

      recognition.onstart = () => {

        interruptAI();

        setIsListening(true);

        setAiState("listening");

      };

      recognition.onerror = (e) => {

        console.log(e.error);

      };

      recognition.onresult =
        async (event) => {

          if (
            processingRef.current
          ) return;

          processingRef.current = true;

          setAiState("thinking");

          const text =
            event.results[
              event.results.length - 1
            ][0].transcript;

          const userScore =
            calculateScore(text);

          setStats((prev) => ({
            ...prev,
            userArguments:
              prev.userArguments + 1,
            score: userScore,
          }));

          setTranscript((prev) => [
            ...prev,
            {
              speaker: "You",
              text,
            },
          ]);

          recognition.stop();

          const aiReply =
            await generateAIResponse(
              text
            );

          setStats((prev) => ({
            ...prev,
            aiResponses:
              prev.aiResponses + 1,
          }));

          setTranscript((prev) => [
            ...prev,
            {
              speaker: "Axiom",
              text: aiReply,
            },
          ]);

          await speak(aiReply);

processingRef.current = false;

};

const opening =
  `Welcome to Axiom. Today we debate on: ${topic}`;

setTranscript([
  {
    speaker: "Axiom",
    text: opening,
  },
]);

speak(opening);

setTimeout(() => {

  recognition.start();

}, 500);

}, 1800);

};

  // =========================
  // PART 2 STARTS HERE
  // =========================

  return (
        <div className="min-h-screen bg-[#050507] text-white overflow-hidden relative">

      {/* =========================
          HOME SCREEN
      ========================= */}

      {screen === "home" && (

        <div className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden">

          <div
            className="absolute top-[-250px] left-1/2 -translate-x-1/2 w-[1000px] h-[1000px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(99,102,241,0.14) 0%, transparent 65%)",
              filter: "blur(140px)",
            }}
          />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative z-10 max-w-5xl w-full"
          >

            <div className="text-center mb-20">

              <h1 className="text-9xl font-semibold tracking-[-0.1em]">
                Axiom
              </h1>

              <p className="text-white/30 mt-5 text-lg">
                AI Voice Debate Platform
              </p>

            </div>

            <div className="bg-white/[0.03] border border-white/[0.05] rounded-[40px] p-10 backdrop-blur-3xl">

              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter debate topic..."
                className="w-full h-44 bg-transparent outline-none resize-none text-4xl placeholder:text-white/20"
              />

              <div className="flex flex-wrap justify-between gap-8 mt-10">

                <div className="flex gap-3 flex-wrap">

                  {[
                    "Philosopher",
                    "Aggressive",
                    "Scientist",
                    "Psychologist",
                    "Lawyer",
                  ].map((m) => (

                    <button
                      key={m}
                      onClick={() => setMode(m)}
                      className={`px-5 py-2 rounded-full ${
                        mode === m
                          ? "bg-white text-black"
                          : "bg-white/[0.04] text-white/50"
                      }`}
                    >
                      {m}
                    </button>

                  ))}

                </div>

                <div className="flex gap-3">

                  {[180, 300, 600].map((t) => (

                    <button
                      key={t}
                      onClick={() => setSelectedTime(t)}
                      className={`px-5 py-2 rounded-full ${
                        selectedTime === t
                          ? "bg-white text-black"
                          : "bg-white/[0.04] text-white/50"
                      }`}
                    >
                      {t === 180
                        ? "3 Min"
                        : t === 300
                        ? "5 Min"
                        : "10 Min"}
                    </button>

                  ))}

                </div>

              </div>

            </div>

            <div className="flex justify-center">

              <button
                onClick={startDebate}
                className="mt-12 px-10 py-4 rounded-full bg-white text-black hover:scale-105 transition"
              >
                Start Debate
              </button>

            </div>

          </motion.div>

        </div>

      )}

      {/* =========================
          LOADING
      ========================= */}

      {screen === "loading" && (

        <div className="min-h-screen flex flex-col items-center justify-center">

          <motion.div
            animate={{
              scale: [1, 1.05, 1],
            }}
            transition={{
              repeat: Infinity,
              duration: 2,
            }}
            className="w-44 h-44 rounded-full border border-white/10"
          />

          <h1 className="mt-12 text-4xl font-light">
            Preparing Debate...
          </h1>

        </div>

      )}

      {/* =========================
          DEBATE SCREEN
      ========================= */}

      {screen === "debate" && (

        <div className="min-h-screen relative">

          {/* TOP BAR */}

          <div className="absolute top-0 left-0 w-full z-30 px-10 py-8 flex justify-between">

            <div>

              <h1 className="text-3xl font-medium">
                <h1>Axiom</h1>
              </h1>

              <p className="text-white/30 mt-1">
                {topic}
              </p>

            </div>

            <div className="text-right">

              <div className="text-white/30 text-sm uppercase tracking-[0.25em]">
                {mode}
              </div>

              <div className="text-4xl font-light mt-2">
                {formatTime()}
              </div>

            </div>

          </div>

          {/* LIVE STATS */}

          <div className="absolute top-32 left-8 z-30">

            <div className="bg-white/[0.03] border border-white/[0.05] rounded-3xl p-5 backdrop-blur-xl">

              <h3 className="text-xs uppercase tracking-[0.25em] text-white/40 mb-4">
                Stats
              </h3>

              <div className="space-y-3 text-sm">

                <p>
                  Arguments:
                  {" "}
                  {stats.userArguments}
                </p>

                <p>
                  Responses:
                  {" "}
                  {stats.aiResponses}
                </p>

                <p>
                  Score:
                  {" "}
                  {stats.score}/10
                </p>

              </div>

            </div>

          </div>

          {/* ORB SECTION */}

          <div className="flex flex-col items-center justify-center min-h-screen">

            <motion.div
              animate={{
                scale:
                  aiState === "speaking"
                    ? [1, 1.08, 1]
                    : aiState === "thinking"
                    ? [1, 1.03, 1]
                    : [1, 1.01, 1],

                y:
                  aiState === "speaking"
                    ? [0, -12, 0]
                    : [0, -4, 0],
              }}
              transition={{
                repeat: Infinity,
                duration: 3,
              }}
              className="relative"
            >

              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(139,92,246,0.18), transparent 70%)",
                  filter: "blur(100px)",
                  width: "500px",
                  height: "500px",
                  left: "-150px",
                  top: "-150px",
                }}
              />

              <div
                className="w-56 h-56 rounded-full"
                style={{
                  background:
                    aiState === "speaking"
                      ? "linear-gradient(135deg,#8b5cf6,#3b82f6)"
                      : aiState === "thinking"
                      ? "linear-gradient(135deg,#f59e0b,#ef4444)"
                      : "linear-gradient(135deg,#374151,#6b7280)",
                }}
              />

            </motion.div>

            {/* STATE */}

            <div className="mt-20 text-center">

              <h2 className="text-3xl font-light">

                {aiState === "speaking" &&
                  "Axiom is speaking"}

                {aiState === "thinking" &&
                  "Axiom is thinking"}

                {aiState === "listening" &&
                  "Listening"}

                {aiState === "idle" &&
                  "Waiting"}

              </h2>

            </div>

            {/* LIVE MESSAGE */}

            {transcript.length > 0 && (

              <div className="mt-20 max-w-3xl text-center px-6">

                <p className="text-2xl leading-relaxed text-white/90">

                  {
                    transcript[
                      transcript.length - 1
                    ]?.text
                  }

                </p>

              </div>

            )}

          </div>

          {/* TRANSCRIPT DRAWER BUTTON */}

          <button
            onClick={() =>
              setShowTranscript(
                !showTranscript
              )
            }
            className="fixed bottom-8 right-8 z-50 bg-white text-black px-5 py-3 rounded-full"
          >
            {showTranscript
              ? "Hide Transcript"
              : "View Transcript"}
          </button>

          {/* TRANSCRIPT DRAWER */}

          <AnimatePresence>

            {showTranscript && (

              <motion.div
                initial={{
                  y: 400,
                }}
                animate={{
                  y: 0,
                }}
                exit={{
                  y: 400,
                }}
                className="fixed bottom-0 left-0 w-full h-[45vh] bg-black/80 backdrop-blur-3xl border-t border-white/10 z-40"
              >

                <div className="p-8 h-full">

                  <h2 className="mb-5 text-xl">
                    Conversation
                  </h2>

                  <div
                    ref={transcriptRef}
                    className="overflow-y-auto h-full pr-4"
                  >

                    {transcript.map(
                      (msg, index) => (

                        <div
                          key={index}
                          className="mb-5"
                        >

                          <div className="text-xs text-white/30 mb-1">
                            {msg.speaker}
                          </div>

                          <div className="text-white/85">
                            {msg.text}
                          </div>

                        </div>

                      )
                    )}

                  </div>

                </div>

              </motion.div>

            )}

          </AnimatePresence>

          {/* END SCREEN */}

          {debateFinished && (

            <div className="fixed inset-0 bg-black/80 backdrop-blur-3xl z-50 flex items-center justify-center p-8">

              <div className="max-w-4xl w-full bg-white/[0.04] border border-white/[0.05] rounded-[40px] p-10">

                <h1 className="text-5xl font-light mb-10">
                  Debate Complete
                </h1>

                <pre className="whitespace-pre-wrap text-white/75 leading-8">
                  {summary}
                </pre>

                <button
                  onClick={() => {
                    setScreen("home");
                    setTranscript([]);
                    setSummary("");
                  }}
                  className="mt-10 bg-white text-black px-6 py-3 rounded-full"
                >
                  Start New Debate
                </button>

              </div>

            </div>

          )}

        </div>

      )}

    </div>

  );

}

export default App;