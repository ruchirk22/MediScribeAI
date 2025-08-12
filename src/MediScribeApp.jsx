/*
------------------------------------------------------------------
File: src/MediScribeApp.jsx (NEW FILE)
Description: This file now contains the core application logic,
previously in App.jsx.
------------------------------------------------------------------
*/
import { useState, useEffect, useRef } from 'react';
import { Mic, FileText, Send, Activity, AlertTriangle, Info, X, Brain, MessageSquare, FileUp, Star, Zap } from 'lucide-react';

const APP_TITLE = "MediScribe AI";

const APP_TIERS = {
  FREE: {
    name: "Standard Access",
    modelEndpoint: "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash",
    apiKey: import.meta.env.VITE_GEMINI_API_KEY_FREE,
    icon: <Zap size={18} className="text-green-500" />,
  },
  PRO: {
    name: "Pro Access",
    modelEndpoint: "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-latest",
    apiKey: import.meta.env.VITE_GEMINI_API_KEY_PRO,
    icon: <Star size={18} className="text-yellow-500" />,
  },
};

const CURRENT_APP_TIER_KEY = 'FREE'; 
const currentTierConfig = APP_TIERS[CURRENT_APP_TIER_KEY];

// CORRECTED: The 'icon' prop is now correctly destructured and renamed to 'Icon'.
const IconButton = ({ icon: Icon, onClick, label, className = '', disabled = false }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    className={`p-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 ${className}`}
  >
    <Icon size={20} />
    <span>{label}</span>
  </button>
);

export default function MediScribeApp() {
  const [patientHistory, setPatientHistory] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [output, setOutput] = useState({ type: '', data: null, error: null });
  const [question, setQuestion] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (!currentTierConfig.apiKey) {
        setOutput({ 
            type: 'error', 
            data: null, 
            error: `API Key for "${currentTierConfig.name}" is not configured. Please set VITE_GEMINI_API_KEY_${CURRENT_APP_TIER_KEY} in your .env.local file.` 
        });
    }

    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        setPatientHistory(prev => prev + finalTranscript + interimTranscript.slice(prev.length - (prev + finalTranscript).length));
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setOutput({ type: 'error', data: null, error: `Speech recognition error: ${event.error}. Please ensure microphone access is allowed.` });
        setIsListening(false);
      };

      recognitionRef.current.onend = () => setIsListening(false);
    } else {
      console.warn('Speech Recognition API not supported in this browser.');
    }

    if (localStorage.getItem('darkMode') === 'true' || (!('darkMode' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(prevMode => {
      const newMode = !prevMode;
      if (newMode) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('darkMode', 'true');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('darkMode', 'false');
      }
      return newMode;
    });
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.type === "text/plain" || file.name.endsWith(".txt")) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setPatientHistory(e.target.result);
          setOutput({ type: 'info', data: `File "${file.name}" loaded.`, error: null });
        };
        reader.readAsText(file);
      } else {
        setOutput({ type: 'error', data: null, error: "Unsupported file type. Please upload a .txt file." });
      }
    }
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      setOutput({ type: 'error', data: null, error: 'Speech recognition is not available in this browser.' });
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setOutput({ type: '', data: null, error: null });
      recognitionRef.current.start();
    }
    setIsListening(!isListening);
  };

  const callGeminiApi = async (prompt) => {
    if (!currentTierConfig.apiKey) {
      setOutput({ type: 'error', data: null, error: `API Key for "${currentTierConfig.name}" is not configured. Please contact an administrator.` });
      return null;
    }
    if (!patientHistory.trim()) {
      setOutput({ type: 'error', data: null, error: 'Patient history cannot be empty.' });
      return null;
    }

    setIsLoading(true);
    setOutput({ type: '', data: null, error: null });

    const payload = { contents: [{ role: "user", parts: [{ text: prompt }] }] };
    const apiUrl = `${currentTierConfig.modelEndpoint}:generateContent?key=${currentTierConfig.apiKey}`;

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
      }
      const result = await response.json();
      if (result.candidates?.[0]?.content?.parts?.[0]?.text) {
        return result.candidates[0].content.parts[0].text;
      } else {
        throw new Error('Unexpected response structure from API.');
      }
    } catch (error) {
      console.error('Gemini API call failed:', error);
      setOutput({ type: 'error', data: null, error: `An error occurred: ${error.message}.` });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const handleSummarize = async () => {
    const prompt = `Summarize the following patient history: "${patientHistory}"`;
    const summary = await callGeminiApi(prompt);
    if (summary) setOutput({ type: 'summary', data: summary, error: null });
  };

  const handleExtractFeatures = async () => {
    const prompt = `Extract key medical information (Symptoms, Diagnoses, Medications, Allergies) from: "${patientHistory}"`;
    const features = await callGeminiApi(prompt);
    if (features) setOutput({ type: 'features', data: features, error: null });
  };

  const handleAskQuestion = async () => {
    if (!question.trim()) return;
    const prompt = `Given the history: "${patientHistory}", answer the question: "${question}"`;
    const answer = await callGeminiApi(prompt);
    if (answer) setOutput({ type: 'qa', data: { question, answer }, error: null });
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'dark' : ''} bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 transition-colors duration-300 flex flex-col items-center p-4 font-sans`}>
      {showDisclaimer && (
        <div className="w-full max-w-4xl bg-yellow-100 dark:bg-yellow-700 border-l-4 border-yellow-500 text-yellow-700 dark:text-yellow-100 p-4 mb-6 rounded-md shadow-lg relative">
          <div className="flex">
            <div className="py-1"><AlertTriangle className="h-6 w-6 text-yellow-500 mr-3" /></div>
            <div>
              <p className="font-bold">Disclaimer</p>
              <p className="text-sm">This is a proof-of-concept tool. AI output may be inaccurate. Always verify with a qualified professional.</p>
            </div>
          </div>
          <button onClick={() => setShowDisclaimer(false)} className="absolute top-2 right-2 text-yellow-600 hover:text-yellow-800">
            <X size={20} />
          </button>
        </div>
      )}

      <header className="w-full max-w-4xl mb-8 text-center">
        <div className="flex justify-between items-center mb-2">
            <h1 className="text-4xl font-bold text-blue-600 dark:text-blue-400 flex items-center">
                <Brain size={40} className="mr-3"/>
                {APP_TITLE}
            </h1>
            <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1 p-2 bg-slate-200 dark:bg-slate-700 rounded-lg text-sm">
                    {currentTierConfig.icon}
                    <span className="font-medium text-slate-700 dark:text-slate-200">{currentTierConfig.name}</span>
                </div>
                 <button onClick={toggleDarkMode} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700">
                    {darkMode ? '☀️' : '🌙'}
                </button>
            </div>
        </div>
        <p className="text-slate-600 dark:text-slate-400">Your AI-powered assistant for clinical documentation.</p>
      </header>

      <main className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-xl">
          <h2 className="text-2xl font-semibold mb-4 text-blue-600 dark:text-blue-400">Patient History Input</h2>
          <textarea
            value={patientHistory}
            onChange={(e) => setPatientHistory(e.target.value)}
            placeholder="Type or dictate patient history..."
            rows={12}
            className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-700"
            disabled={isLoading || isListening}
          />
          <div className="mt-4 flex flex-wrap gap-3">
            <IconButton
              icon={Mic}
              onClick={toggleListening}
              label={isListening ? 'Stop' : 'Dictate'}
              className={`${isListening ? 'bg-red-500' : 'bg-green-500'} text-white`}
              disabled={isLoading}
            />
             <label htmlFor="file-upload" className="cursor-pointer p-3 rounded-lg shadow-md hover:shadow-lg flex items-center justify-center space-x-2 bg-purple-500 text-white">
                <FileUp size={20} />
                <span>Upload .txt</span>
            </label>
            <input id="file-upload" type="file" accept=".txt" onChange={handleFileUpload} className="hidden"/>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-xl">
          <h2 className="text-2xl font-semibold mb-4 text-blue-600 dark:text-blue-400">Analysis & Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            <IconButton icon={Activity} onClick={handleSummarize} label="Summarize" className="bg-blue-500 text-white" disabled={isLoading || !patientHistory.trim()} />
            <IconButton icon={FileText} onClick={handleExtractFeatures} label="Extract" className="bg-teal-500 text-white" disabled={isLoading || !patientHistory.trim()} />
          </div>
          <div className="mb-6">
            <h3 className="text-lg font-medium mb-2">Ask a Question</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What is the patient's age?"
                className="flex-grow p-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-700"
                disabled={isLoading || !patientHistory.trim()}
              />
              <IconButton icon={Send} onClick={handleAskQuestion} label="Ask" className="bg-indigo-500 text-white" disabled={isLoading || !patientHistory.trim() || !question.trim()} />
            </div>
          </div>

          {isLoading && <div className="text-center p-6">Processing...</div>}
          {output.error && <div className="mt-4 p-4 bg-red-100 text-red-700 rounded-lg">{output.error}</div>}
          {output.data && !output.error && (
            <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg max-h-96 overflow-y-auto">
              {output.type === 'summary' && <pre className="whitespace-pre-wrap">{output.data}</pre>}
              {output.type === 'features' && <pre className="whitespace-pre-wrap">{output.data}</pre>}
              {output.type === 'qa' && (
                <>
                  <p className="font-bold">Q: {output.data.question}</p>
                  <pre className="whitespace-pre-wrap mt-1">{output.data.answer}</pre>
                </>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}