
import React from 'react';

interface ApiKeyWallProps {
  onKeySelected: () => void;
}

const ApiKeyWall: React.FC<ApiKeyWallProps> = ({ onKeySelected }) => {
  const handleSelectKey = async () => {
    try {
      // Fixed: Added optional chaining to handle potentially undefined aistudio
      await window.aistudio?.openSelectKey();
      onKeySelected();
    } catch (error) {
      console.error("Authentication failed", error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#09090b] p-4 font-mono">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-10 max-w-md w-full text-center shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-cyan-600"></div>
        <div className="mb-8 flex justify-center">
          <div className="w-16 h-16 bg-cyan-900/20 text-cyan-500 rounded-2xl flex items-center justify-center shadow-inner">
             <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 00-2 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
          </div>
        </div>
        <h1 className="text-xl font-black text-zinc-100 mb-4 uppercase tracking-tighter">Sovereign Access Required</h1>
        <p className="text-zinc-500 text-xs mb-8 leading-relaxed">
          The NEOXZ Quantum Engine requires a verified GCP project API key to initialize the DSS Protocol and Bank AI integrations.
        </p>
        <button
          onClick={handleSelectKey}
          className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-black py-4 px-6 rounded-2xl transition-all shadow-lg shadow-cyan-900/40 uppercase text-xs tracking-widest"
        >
          AUTHENTICATE KEY
        </button>
        <div className="mt-8 text-[10px] text-zinc-600 uppercase tracking-widest">
          <p>Reference: <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-cyan-600 underline">GCP_BILLING_PROTOCOLS</a></p>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyWall;