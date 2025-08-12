/*
------------------------------------------------------------------
File: src/LandingPage.jsx (NEW FILE)
Description: A new component for the welcome/landing page.
It explains the features and has a button to enter the main app.
------------------------------------------------------------------
*/
import React from 'react';
import { BrainCircuit, Mic, FileText, Send, ArrowRight, MessageSquare } from 'lucide-react';

// CORRECTED: The 'icon' prop is now correctly destructured and renamed to 'Icon'.
const FeatureCard = ({ icon: Icon, title, description }) => (
  <div className="bg-white p-6 rounded-xl shadow-lg transform hover:-translate-y-1 transition-transform duration-300">
    <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-4">
      <Icon className="w-6 h-6 text-blue-600" />
    </div>
    <h3 className="text-xl font-semibold text-slate-800 mb-2">{title}</h3>
    <p className="text-slate-600">{description}</p>
  </div>
);

export default function LandingPage({ onEnter }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      <div className="container mx-auto px-6 py-16 text-center">
        <BrainCircuit className="mx-auto h-20 w-20 text-blue-600" />
        <h1 className="mt-6 text-5xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
          Welcome to MediScribe AI
        </h1>
        <p className="mt-6 max-w-2xl mx-auto text-xl text-slate-600">
          Your intelligent assistant for clinical documentation. Streamline your workflow by transcribing, summarizing, and analyzing patient notes effortlessly.
        </p>
        <div className="mt-10">
          <button
            onClick={onEnter}
            className="inline-flex items-center justify-center px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all text-lg"
          >
            Enter App
            <ArrowRight className="ml-2 h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="bg-slate-100 py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-slate-900 mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={Mic}
              title="Dictate or Type"
              description="Use your voice to dictate patient notes in real-time or simply type them into the editor."
            />
            <FeatureCard
              icon={FileText}
              title="Summarize History"
              description="Get a concise, AI-generated summary of the entire patient history with a single click."
            />
            <FeatureCard
              icon={Send}
              title="Extract Key Features"
              description="Instantly pull out structured information like symptoms, medications, and diagnoses."
            />
            <FeatureCard
              icon={MessageSquare}
              title="Ask Questions"
              description="Chat with the patient history to quickly find specific details without re-reading."
            />
          </div>
        </div>
      </div>
       <footer className="text-center py-8 bg-slate-100">
        <p className="text-slate-500">&copy; {new Date().getFullYear()} MediScribe AI. All Rights Reserved.</p>
      </footer>
    </div>
  );
}
