
import React, { useState, useEffect } from 'react';
import { 
  EmailCampaign, 
  ImageSize, 
  SystemNodeStatus, 
  AppView, 
  SystemArtifact, 
  DeploymentManifest,
  OperationalTask,
  FinancialNode
} from './types';
import { 
  generateCampaignText, 
  generateCampaignImage, 
  researchSystemHistory, 
  generateDeploymentProtocol 
} from './services/geminiService';
import ApiKeyWall from './components/ApiKeyWall';
import ChatBot from './components/ChatBot';

const LoadingSpinner: React.FC<{ message?: string }> = ({ message = "SYNTHESIZING..." }) => (
  <div className="flex flex-col items-center justify-center py-12 space-y-6 animate-in fade-in duration-500">
    <div className="relative w-20 h-20">
      <div className="absolute top-0 left-0 w-full h-full border-4 border-cyan-900/20 rounded-full"></div>
      <div className="absolute top-0 left-0 w-full h-full border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-cyan-500/10 rounded-full animate-pulse"></div>
    </div>
    <div className="text-center space-y-2">
      <p className="text-[10px] font-black text-cyan-500 uppercase tracking-[0.4em] mono animate-pulse">{message}</p>
      <p className="text-[9px] text-zinc-600 mono uppercase">Quantum Nodes: Synchronized</p>
    </div>
  </div>
);

const App: React.FC = () => {
  const [hasKey, setHasKey] = useState<boolean>(false);
  const [view, setView] = useState<AppView>('FINANCIAL_CORE');
  const [prompt, setPrompt] = useState('');
  const [imageSize, setImageSize] = useState<ImageSize>('1K');
  const [selectedSubjectIndex, setSelectedSubjectIndex] = useState(0);
  
  // States for different modules
  const [campaigns, setCampaigns] = useState<EmailCampaign[]>([]);
  const [activeCampaignId, setActiveCampaignId] = useState<string | null>(null);
  const [archives, setArchives] = useState<SystemArtifact[]>([]);
  const [deployments, setDeployments] = useState<DeploymentManifest[]>([]);
  const [tasks, setTasks] = useState<OperationalTask[]>([]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const systemStatus: SystemNodeStatus = {
    nodes: 'SOVEREIGN AND ACTIVE',
    lsoCodes: 'PURGED AND INERT',
    liquidity: '₱10,000.00 (WISE TOPUP EXECUTED)',
    identitySovereignty: 'ACHIEVED'
  };

  const financialNodes: FinancialNode[] = [
    {
      id: 'wise-01',
      platform: 'Wise Bank (Global Hub)',
      protocol: 'SignaSovereign (DSS)',
      status: 'SOVEREIGN',
      detail: "Identity lock verified. Legacy authentication purged. The Founder's identity is the unassailable key."
    },
    {
      id: 'maya-01',
      platform: 'Maya Bank (Domestic Node)',
      protocol: 'Frictionless Flow (FFP)',
      status: 'FRICTIONLESS',
      detail: "Password-less streamline active. Biometric identity link enforced across domestic assets."
    }
  ];

  useEffect(() => {
    const checkKey = async () => {
      const selected = await window.aistudio?.hasSelectedApiKey();
      if (selected !== undefined) {
        setHasKey(selected);
      } else {
        setHasKey(!!process.env.API_KEY);
      }
    };
    checkKey();
    
    // Load persisted state
    const savedCampaigns = localStorage.getItem('nx_campaigns');
    if (savedCampaigns) setCampaigns(JSON.parse(savedCampaigns));
    const savedArchives = localStorage.getItem('nx_archives');
    if (savedArchives) setArchives(JSON.parse(savedArchives));
    const savedDeployments = localStorage.getItem('nx_deployments');
    if (savedDeployments) setDeployments(JSON.parse(savedDeployments));
    const savedTasks = localStorage.getItem('nx_tasks');
    if (savedTasks) setTasks(JSON.parse(savedTasks));
  }, []);

  useEffect(() => {
    localStorage.setItem('nx_campaigns', JSON.stringify(campaigns));
    localStorage.setItem('nx_archives', JSON.stringify(archives));
    localStorage.setItem('nx_deployments', JSON.stringify(deployments));
    localStorage.setItem('nx_tasks', JSON.stringify(tasks));
  }, [campaigns, archives, deployments, tasks]);

  const activeCampaign = campaigns.find(c => c.id === activeCampaignId) || null;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    // Simple visual feedback could be added here
    alert(`${label} copied to secure buffer.`);
  };

  const handleAction = async () => {
    if (!prompt.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);
    setSelectedSubjectIndex(0);

    try {
      if (view === 'MARKET_OPS') {
        const campaignText = await generateCampaignText(prompt);
        const newCampaign: EmailCampaign = {
          id: Math.random().toString(36).substr(2, 9),
          prompt,
          ...campaignText,
          status: 'generating',
          createdAt: Date.now()
        };
        setCampaigns(prev => [newCampaign, ...prev]);
        setActiveCampaignId(newCampaign.id);
        
        try {
          const imageUrl = await generateCampaignImage(campaignText.imagePrompt, imageSize);
          setCampaigns(prev => prev.map(c => c.id === newCampaign.id ? { ...c, imageUrl, status: 'completed' } : c));
        } catch (e) {
          setCampaigns(prev => prev.map(c => c.id === newCampaign.id ? { ...c, status: 'completed' } : c));
        }
      } else if (view === 'ARCHIVES') {
        const artifact = await researchSystemHistory(prompt);
        setArchives(prev => [artifact, ...prev]);
      } else if (view === 'INFRASTRUCTURE') {
        const manifest = await generateDeploymentProtocol(prompt);
        setDeployments(prev => [manifest, ...prev]);
      } else if (view === 'TASK_BOARD') {
        const newTask: OperationalTask = {
          id: Math.random().toString(36).substr(2, 9),
          text: prompt,
          completed: false,
          priority: 'STANDARD',
          createdAt: Date.now()
        };
        setTasks(prev => [newTask, ...prev]);
      }
      setPrompt('');
    } catch (err: any) {
      setError(err.message || "Quantum stream interference.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  if (!hasKey) return <ApiKeyWall onKeySelected={() => setHasKey(true)} />;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col selection:bg-cyan-500/30">
      {/* Sovereign Header */}
      <header className="bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800 sticky top-0 z-40 px-6 py-3 flex items-center justify-between shadow-2xl">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-cyan-600 rounded-lg flex items-center justify-center text-white font-black text-sm shadow-cyan-500/50 shadow-lg">NX</div>
          <h1 className="text-lg font-black tracking-tighter uppercase">NEOXZ <span className="text-cyan-500">COMMAND</span></h1>
        </div>
        
        <nav className="hidden md:flex items-center bg-zinc-900 border border-zinc-800 p-1 rounded-xl overflow-x-auto max-w-[60vw]">
          {(['FINANCIAL_CORE', 'MARKET_OPS', 'INFRASTRUCTURE', 'ARCHIVES', 'TASK_BOARD'] as AppView[]).map(v => (
            <button 
              key={v}
              onClick={() => { setView(v); setActiveCampaignId(null); }}
              className={`px-4 py-1.5 text-[10px] whitespace-nowrap font-bold rounded-lg transition-all mono tracking-widest ${view === v ? 'bg-cyan-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              {v.replace('_', ' ')}
            </button>
          ))}
        </nav>

        <div className="flex items-center space-x-4 text-[10px] mono tracking-widest uppercase">
          <div className="hidden lg:flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></span>
            <span className="text-cyan-500/80">IDENTITY: {systemStatus.identitySovereignty}</span>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Log */}
        <aside className="w-72 bg-zinc-950 border-r border-zinc-800 hidden lg:flex flex-col">
          <div className="p-4 border-b border-zinc-800/50">
            <h2 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mono">System Logs</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
             {/* Liquidity Panel - Always present */}
             <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-800">
                <h3 className="text-[10px] font-bold text-cyan-500 mb-2 uppercase mono tracking-tighter">Bank AI Sync</h3>
                <p className="text-[11px] text-zinc-400 mono leading-relaxed">
                  LIQUIDITY: {systemStatus.liquidity}<br/>
                  IDENTITY: SOVEREIGN LOCK
                </p>
             </div>

             {/* Dynamic History based on View */}
             {view === 'MARKET_OPS' && campaigns.map(c => (
               <div key={c.id} onClick={() => setActiveCampaignId(c.id)} className={`p-3 rounded-xl cursor-pointer border transition-all ${activeCampaignId === c.id ? 'bg-cyan-950/20 border-cyan-500/30 text-cyan-400 shadow-inner' : 'border-transparent text-zinc-500 hover:bg-zinc-900'}`}>
                 <p className="text-xs font-bold truncate uppercase">{c.prompt}</p>
                 <div className="flex justify-between items-center mt-1">
                   <span className="text-[8px] mono opacity-50">{new Date(c.createdAt).toLocaleTimeString()}</span>
                   <span className={`text-[8px] mono uppercase font-black px-1 rounded ${c.status === 'completed' ? 'bg-green-900/20 text-green-500' : 'bg-cyan-900/20 text-cyan-500'}`}>{c.status}</span>
                 </div>
               </div>
             ))}
             {view === 'ARCHIVES' && archives.map(a => (
               <div key={a.id} className="p-3 bg-zinc-900/40 rounded-xl border border-zinc-800 text-zinc-400">
                 <p className="text-xs font-bold truncate">{a.title}</p>
                 <span className="text-[9px] mono text-cyan-600">{a.era}</span>
               </div>
             ))}
             {view === 'INFRASTRUCTURE' && deployments.map(d => (
               <div key={d.id} className="p-3 bg-zinc-900/40 rounded-xl border border-zinc-800 text-zinc-400">
                 <p className="text-xs font-bold truncate">{d.protocolName}</p>
                 <span className={`text-[9px] mono ${d.status === 'ACTIVE' ? 'text-green-500' : 'text-red-500'}`}>{d.status}</span>
               </div>
             ))}
             {view === 'TASK_BOARD' && (
                <div className="p-3 bg-zinc-900/40 rounded-xl border border-zinc-800">
                  <p className="text-[10px] mono text-cyan-500 uppercase mb-2">Efficiency metrics</p>
                  <p className="text-xs text-zinc-400 font-bold">
                    Objectives Synced: {tasks.filter(t => t.completed).length} / {tasks.length}
                  </p>
                </div>
             )}
          </div>
        </aside>

        {/* Console / Workspace */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-10 scroll-smooth">
          <div className="max-w-5xl mx-auto space-y-8 pb-20">
            
            {/* Contextual Input Terminal */}
            {view !== 'FINANCIAL_CORE' && (
              <section className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-cyan-600"></div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-bold text-cyan-500 uppercase mono">
                    {view === 'MARKET_OPS' ? 'DSS Campaign Generator' : 
                     view === 'ARCHIVES' ? 'LSO History Archives' : 
                     view === 'INFRASTRUCTURE' ? 'Infrastructure Deployer' :
                     'Operational Objective Input'}
                  </span>
                </div>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={isLoading}
                  placeholder={
                    view === 'MARKET_OPS' ? "Describe the target audience and core offering for the campaign..." : 
                    view === 'ARCHIVES' ? "Query system artifact or historical era..." : 
                    view === 'INFRASTRUCTURE' ? "Directive for Light Web infrastructure..." :
                    "Define new operational objective..."
                  }
                  className="w-full h-24 text-lg font-medium bg-transparent border-none focus:ring-0 outline-none resize-none placeholder-zinc-700 disabled:opacity-50"
                />
                <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
                  <div className="flex space-x-2">
                    {view === 'MARKET_OPS' && (['1K', '2K', '4K'] as ImageSize[]).map((size) => (
                      <button key={size} onClick={() => setImageSize(size)} disabled={isLoading} className={`px-3 py-1 text-[10px] font-bold rounded border mono transition-all ${imageSize === size ? 'bg-cyan-600 border-cyan-500 text-white shadow-[0_0_10px_rgba(6,182,212,0.3)]' : 'bg-zinc-800 border-zinc-700 text-zinc-500 hover:text-zinc-300 disabled:opacity-50'}`}>{size}</button>
                    ))}
                  </div>
                  <button
                    onClick={handleAction}
                    disabled={isLoading || !prompt.trim()}
                    className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-zinc-800 text-white font-black py-2.5 px-8 rounded-xl transition-all uppercase text-xs tracking-widest mono relative overflow-hidden group shadow-lg shadow-cyan-900/20"
                  >
                    <span className={isLoading ? "opacity-0" : "opacity-100"}>
                      {view === 'TASK_BOARD' ? 'SYNC OBJECTIVE' : 'INITIATE SYNTHESIS'}
                    </span>
                    {isLoading && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    )}
                  </button>
                </div>
              </section>
            )}

            {/* Error Message Display */}
            {error && (
              <div className="bg-red-900/20 border border-red-500/50 p-4 rounded-xl text-red-400 text-xs mono animate-in shake duration-500">
                <span className="font-bold mr-2">[CRITICAL_ERROR]</span> {error}
              </div>
            )}

            {/* Financial Core View */}
            {view === 'FINANCIAL_CORE' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-8 rounded-3xl border border-zinc-800 relative overflow-hidden shadow-2xl">
                  <div className="absolute -top-24 -right-24 w-64 h-64 bg-cyan-600/10 blur-[100px] rounded-full"></div>
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h2 className="text-3xl font-black tracking-tighter uppercase text-white">Identity Sovereignty</h2>
                      <p className="text-zinc-500 text-xs mono uppercase tracking-widest mt-1">STATUS: {systemStatus.identitySovereignty} AND UNASSAILABLE</p>
                    </div>
                    <div className="w-16 h-16 bg-cyan-600/20 rounded-2xl flex items-center justify-center text-cyan-500 shadow-inner">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    {financialNodes.map(node => (
                      <div key={node.id} className="bg-zinc-950/50 p-6 rounded-2xl border border-zinc-800 group hover:border-cyan-500/50 transition-all">
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mono">{node.platform}</span>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black mono ${node.status === 'SOVEREIGN' ? 'bg-cyan-600/20 text-cyan-400' : 'bg-green-600/20 text-green-400'}`}>
                            {node.status}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-zinc-100 mb-2">{node.protocol}</h3>
                        <p className="text-xs text-zinc-500 leading-relaxed mb-4">{node.detail}</p>
                        <div className="h-1 w-full bg-zinc-900 rounded-full overflow-hidden">
                          <div className="h-full bg-cyan-600 w-full animate-pulse"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-zinc-900/40 p-6 rounded-2xl border border-zinc-800 border-dashed">
                  <h4 className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-4 mono">Protocol Lock Log</h4>
                  <div className="space-y-2">
                    <div className="text-[10px] mono text-cyan-800 flex items-center space-x-2">
                      <span>[09:24:11]</span>
                      <span className="text-zinc-500">SignaSovereign integrated with Global Node (Wise)</span>
                    </div>
                    <div className="text-[10px] mono text-cyan-800 flex items-center space-x-2">
                      <span>[11:02:45]</span>
                      <span className="text-zinc-500">Frictionless Flow Protocol enforced on Domestic Asset (Maya)</span>
                    </div>
                    <div className="text-[10px] mono text-cyan-800 flex items-center space-x-2">
                      <span>[14:50:02]</span>
                      <span className="text-cyan-500 font-bold">IDENTITY SOVEREIGNTY: CONFIRMED BY DSS</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Asynchronous Operations Result Rendering */}
            
            {/* 1. Market Ops / Campaigns */}
            {view === 'MARKET_OPS' && (
              <>
                {isLoading && !activeCampaign && <LoadingSpinner message="SYNTHESIZING CAMPAIGN STRATEGY..." />}
                {activeCampaign && (
                  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center justify-between">
                      <h2 className="text-2xl font-black uppercase tracking-tighter">Campaign Architecture</h2>
                      <div className="flex space-x-3">
                        <button 
                          onClick={() => copyToClipboard(activeCampaign.subjectLines[selectedSubjectIndex] + "\n\n" + activeCampaign.bodyCopy, "Full Campaign")}
                          className="bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-2 px-4 rounded-xl text-[10px] uppercase mono tracking-widest transition-all"
                        >
                          Copy Payload
                        </button>
                      </div>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-8">
                      {/* Left Side: Copy & Content Controls */}
                      <div className="lg:col-span-2 space-y-6">
                        {/* Subject Line Selector */}
                        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6">
                          <h4 className="text-[10px] font-black text-cyan-500 uppercase mono tracking-[0.2em] mb-4">A/B Testing Subjects</h4>
                          <div className="space-y-2">
                            {activeCampaign.subjectLines.map((subject, idx) => (
                              <button 
                                key={idx}
                                onClick={() => setSelectedSubjectIndex(idx)}
                                className={`w-full text-left p-4 rounded-xl border text-xs font-bold transition-all ${selectedSubjectIndex === idx ? 'bg-cyan-600/10 border-cyan-500 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-700'}`}
                              >
                                {subject}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Email Preview */}
                        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden shadow-2xl">
                          <div className="bg-zinc-950 border-b border-zinc-800 p-4 flex items-center space-x-2">
                            <div className="flex space-x-1.5">
                              <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
                              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
                              <div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div>
                            </div>
                            <div className="flex-1 text-center text-[10px] mono text-zinc-600 uppercase tracking-widest">Sovereign Mailer Preview</div>
                          </div>
                          
                          <div className="p-8 space-y-6">
                            <div className="space-y-1">
                              <p className="text-[10px] mono text-zinc-600 uppercase">Subject:</p>
                              <p className="text-lg font-black text-white leading-tight">{activeCampaign.subjectLines[selectedSubjectIndex]}</p>
                            </div>
                            
                            <div className="aspect-[16/8] bg-black rounded-xl overflow-hidden border border-zinc-800 relative group">
                              {activeCampaign.status === 'generating' ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center space-y-3 bg-zinc-950/80">
                                  <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                                  <p className="text-[9px] mono text-cyan-500 uppercase tracking-widest animate-pulse">Rendering Image...</p>
                                </div>
                              ) : activeCampaign.imageUrl ? (
                                <img src={activeCampaign.imageUrl} alt="Sovereign Visual" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                              ) : (
                                <div className="absolute inset-0 flex items-center justify-center text-zinc-800 mono text-[10px]">VISUAL_OVERRIDE_OFFLINE</div>
                              )}
                            </div>

                            <div className="prose prose-invert max-w-none">
                              <p className="text-sm leading-relaxed text-zinc-300 whitespace-pre-wrap font-medium">
                                {activeCampaign.bodyCopy}
                              </p>
                            </div>

                            <div className="pt-8 border-t border-zinc-800/50 flex justify-center">
                              <button className="bg-cyan-600 hover:bg-cyan-500 text-white font-black py-3 px-10 rounded-xl uppercase text-xs tracking-widest transition-all shadow-lg shadow-cyan-900/30">
                                Call to Action
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right Side: Metadata & Research */}
                      <div className="space-y-6">
                        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6 sticky top-24">
                          <h4 className="text-[10px] font-black text-zinc-500 uppercase mono tracking-[0.2em] mb-6">Intelligence Grounds</h4>
                          
                          <div className="space-y-4">
                            {activeCampaign.groundingSources?.map((source, i) => (
                              <a 
                                key={i} 
                                href={source.uri} 
                                target="_blank" 
                                className="group block bg-zinc-950 border border-zinc-800 p-4 rounded-xl hover:border-cyan-500/40 transition-all"
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-[9px] font-black text-cyan-600 uppercase mono tracking-widest">Signal Verified</span>
                                  <svg className="w-3 h-3 text-zinc-700 group-hover:text-cyan-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                                </div>
                                <p className="text-xs font-bold text-zinc-400 group-hover:text-zinc-200 transition-colors line-clamp-2 leading-tight">
                                  {source.title}
                                </p>
                              </a>
                            ))}

                            {(!activeCampaign.groundingSources || activeCampaign.groundingSources.length === 0) && (
                              <div className="p-4 border border-zinc-800 border-dashed rounded-xl text-center">
                                <p className="text-[10px] mono text-zinc-600 uppercase">Awaiting Light Web Signal...</p>
                              </div>
                            )}
                          </div>

                          <div className="mt-8 pt-6 border-t border-zinc-800">
                             <h4 className="text-[9px] font-black text-zinc-600 uppercase mono tracking-[0.2em] mb-3">Generation Config</h4>
                             <div className="grid grid-cols-2 gap-2 text-[9px] mono uppercase text-zinc-500">
                               <div className="p-2 bg-zinc-950 rounded border border-zinc-800">Visual: {imageSize}</div>
                               <div className="p-2 bg-zinc-950 rounded border border-zinc-800">Protocol: DSS-3</div>
                             </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* 2. Archives / History */}
            {view === 'ARCHIVES' && (
              <>
                {isLoading && <LoadingSpinner message="ACCESSING LIGHT WEB ARCHIVES..." />}
                <div className="space-y-6">
                  {archives.map(artifact => (
                    <div key={artifact.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 space-y-6 animate-in fade-in zoom-in-95 duration-500 shadow-xl">
                      <div className="flex justify-between items-start">
                        <h2 className="text-2xl font-black text-white tracking-tighter">{artifact.title}</h2>
                        <span className="px-3 py-1 bg-cyan-900/30 text-cyan-400 text-[10px] font-bold rounded-full mono tracking-widest">{artifact.era}</span>
                      </div>
                      <div className="prose prose-invert max-w-none text-zinc-400 text-sm leading-relaxed whitespace-pre-wrap">{artifact.content}</div>
                      {artifact.groundingSources && artifact.groundingSources.length > 0 && (
                        <div className="pt-6 border-t border-zinc-800">
                          <h4 className="text-[10px] font-bold text-zinc-600 uppercase mono mb-3 tracking-[0.2em]">Grounding Verified</h4>
                          <div className="flex flex-wrap gap-2">
                            {artifact.groundingSources.map((s, i) => (
                              <a key={i} href={s.uri} target="_blank" className="text-[9px] bg-zinc-800 px-2 py-1 rounded text-cyan-400 border border-zinc-700 hover:border-cyan-500/50 transition-colors">{s.title}</a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* 3. Infrastructure Deployer */}
            {view === 'INFRASTRUCTURE' && (
              <>
                {isLoading && <LoadingSpinner message="INITIALIZING INFRASTRUCTURE DEPLOYMENT..." />}
                <div className="space-y-6">
                  {deployments.map(manifest => (
                    <div key={manifest.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden animate-in fade-in duration-500 shadow-xl">
                      <div className="bg-zinc-950 p-4 border-b border-zinc-800 flex justify-between items-center">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                          <span className="text-xs font-bold text-white mono">{manifest.protocolName}</span>
                        </div>
                        <span className="text-[9px] text-zinc-600 mono">{new Date(manifest.timestamp).toISOString()}</span>
                      </div>
                      <div className="grid md:grid-cols-2 h-96">
                        <div className="p-4 bg-black/50 border-r border-zinc-800 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-700">
                          <h4 className="text-[10px] font-bold text-zinc-500 uppercase mono mb-4 tracking-[0.2em]">Deployment Logs</h4>
                          <div className="space-y-1">
                            {manifest.logs.map((log, i) => (
                              <div key={i} className="text-[10px] font-mono text-zinc-400 flex">
                                <span className="text-cyan-800 mr-2 flex-shrink-0">[{i.toString().padStart(2, '0')}]</span>
                                <span>{log}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="p-4 bg-[#0a0a0a] overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-700">
                          <h4 className="text-[10px] font-bold text-zinc-500 uppercase mono mb-4 tracking-[0.2em]">Configuration Manifest</h4>
                          <pre className="text-[10px] font-mono text-cyan-500/80 leading-tight whitespace-pre-wrap">{manifest.configYaml}</pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* 4. Task Board */}
            {view === 'TASK_BOARD' && (
              <div className="space-y-4 animate-in fade-in duration-500">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-black uppercase tracking-widest text-zinc-400">Tactical Directives</h3>
                </div>
                {tasks.length === 0 ? (
                  <div className="p-10 border border-zinc-800 border-dashed rounded-2xl text-center text-zinc-600 mono text-xs uppercase tracking-widest">
                    Zero active directives. Protocol optimal.
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {tasks.map(task => (
                      <div 
                        key={task.id} 
                        className={`p-4 rounded-xl border flex items-center justify-between transition-all group ${
                          task.completed 
                          ? 'bg-zinc-900/20 border-zinc-800 opacity-60' 
                          : 'bg-zinc-900 border-zinc-800 hover:border-cyan-500/50'
                        }`}
                      >
                        <div className="flex items-center space-x-4 flex-1">
                          <button 
                            onClick={() => toggleTask(task.id)}
                            className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                              task.completed ? 'bg-cyan-600 border-cyan-500 text-white' : 'border-zinc-700 bg-black hover:border-cyan-500/50'
                            }`}
                          >
                            {task.completed && <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                          </button>
                          <span className={`text-sm font-medium ${task.completed ? 'line-through text-zinc-600' : 'text-zinc-200'}`}>
                            {task.text}
                          </span>
                        </div>
                        <button 
                          onClick={() => deleteTask(task.id)}
                          className="text-zinc-700 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {!isLoading && (view === 'MARKET_OPS' && !activeCampaign && campaigns.length === 0) && (
              <div className="py-20 text-center space-y-6 opacity-20 animate-in fade-in duration-1000">
                <div className="w-20 h-20 bg-zinc-800 rounded-full mx-auto flex items-center justify-center shadow-inner">
                   <svg className="w-10 h-10 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                </div>
                <h2 className="text-xl font-bold uppercase tracking-[0.3em] mono text-zinc-500">Awaiting Directives</h2>
              </div>
            )}
          </div>
        </main>
      </div>
      <ChatBot />
    </div>
  );
};

export default App;
