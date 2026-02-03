
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ZoneView } from './components/ZoneView';
import { SettingsModal } from './components/SettingsModal';
import { StatsView } from './components/StatsView';
import { MachineConfig, ProcessingState, CustomZone, StandardDataMap, ProductPreset, ApiKeyConfig, ModelConfig, LogEntry } from './types';
import { Activity, Cpu, Settings, Send, Monitor, ChevronDown, Loader2, Package, RefreshCw, BarChart3, Scan } from 'lucide-react';

const DEFAULT_MODELS: ModelConfig[] = [
  { id: 'gemini-flash-lite-latest', name: 'Flash Lite (Fast)' },
  { id: 'gemini-2.5-flash-lite', name: 'Flash 2.5 (Lite)' },
  { id: 'gemini-3-flash-preview', name: 'Flash 3.0 (Preview)' }
];

const App: React.FC = () => {
  const [activeMainTab, setActiveMainTab] = useState<'monitor' | 'stats'>('monitor');
  const [machines, setMachines] = useState<MachineConfig[]>([]);
  const [activeMachineId, setActiveMachineId] = useState<string | null>(null);
  const [activeZoneId, setActiveZoneId] = useState<string | null>(null);
  
  const [selectedModel, setSelectedModel] = useState<string>('gemini-flash-lite-latest');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const [googleSheetUrl, setGoogleSheetUrl] = useState('');
  const [presets, setPresets] = useState<ProductPreset[]>([]);
  const [currentPresetId, setCurrentPresetId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isRefreshingLogs, setIsRefreshingLogs] = useState(false);

  const [savedKeys, setSavedKeys] = useState<ApiKeyConfig[]>([]);
  const [selectedKeyId, setSelectedKeyId] = useState<string | null>(null);
  const [customModels, setCustomModels] = useState<ModelConfig[]>([]);

  // Load from LocalStorage
  useEffect(() => {
    const savedMachines = localStorage.getItem('ocr_machines');
    const savedActiveMId = localStorage.getItem('ocr_active_machine_id');
    const savedUrl = localStorage.getItem('googleSheetUrl');
    const savedPresets = localStorage.getItem('productPresets');
    const savedCurrentId = localStorage.getItem('currentPresetId');
    const storedKeys = localStorage.getItem('ai_saved_keys');
    const storedKeyId = localStorage.getItem('ai_selected_key_id');
    const storedModels = localStorage.getItem('ai_custom_models');

    if (savedMachines) {
      const parsedMachines = JSON.parse(savedMachines);
      setMachines(parsedMachines);
      if (savedActiveMId && parsedMachines.some((m: any) => m.id === savedActiveMId)) {
        setActiveMachineId(savedActiveMId);
      } else if (parsedMachines.length > 0) {
        setActiveMachineId(parsedMachines[0].id);
      }
    }
    
    if (savedUrl) setGoogleSheetUrl(savedUrl || '');
    if (savedPresets) {
      try { setPresets(JSON.parse(savedPresets)); } catch (e) {}
    }
    if (savedCurrentId) setCurrentPresetId(savedCurrentId);
    if (storedKeys) {
      try { setSavedKeys(JSON.parse(storedKeys)); } catch (e) {}
    }
    if (storedKeyId) setSelectedKeyId(storedKeyId === 'null' ? null : storedKeyId);
    if (storedModels) {
      try { setCustomModels(JSON.parse(storedModels)); } catch (e) {}
    }
  }, []);

  // Sync Logic
  useEffect(() => {
    localStorage.setItem('ocr_machines', JSON.stringify(machines));
    if (activeMachineId) localStorage.setItem('ocr_active_machine_id', activeMachineId);
    localStorage.setItem('googleSheetUrl', googleSheetUrl);
    localStorage.setItem('ai_saved_keys', JSON.stringify(savedKeys));
    localStorage.setItem('ai_selected_key_id', selectedKeyId || 'null');
    localStorage.setItem('ai_custom_models', JSON.stringify(customModels));
    localStorage.setItem('productPresets', JSON.stringify(presets));
    if (currentPresetId) localStorage.setItem('currentPresetId', currentPresetId);
    else localStorage.removeItem('currentPresetId');
  }, [machines, activeMachineId, googleSheetUrl, savedKeys, selectedKeyId, customModels, currentPresetId, presets]);

  const fetchLogs = useCallback(async () => {
    if (!googleSheetUrl) return;
    setIsRefreshingLogs(true);
    try {
      const response = await fetch(`${googleSheetUrl}?action=get_logs&t=${Date.now()}`);
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) setLogs(data);
      }
    } catch (e) {
      console.error("Lỗi lấy nhật ký:", e);
    } finally {
      setIsRefreshingLogs(false);
    }
  }, [googleSheetUrl]);

  // Hàm tải cấu hình máy móc từ Cloud
  const fetchMachinesFromCloud = useCallback(async () => {
    if (!googleSheetUrl) return alert("Vui lòng cấu hình URL Cloud trước.");
    setIsRefreshing(true);
    try {
      const response = await fetch(`${googleSheetUrl}?action=get_machines&t=${Date.now()}`);
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          setMachines(data);
          alert(`Đã tải ${data.length} máy từ Cloud.`);
        } else {
          alert("Không tìm thấy cấu hình máy trên Cloud.");
        }
      }
    } catch (e) {
      alert("Lỗi tải cấu hình máy.");
    } finally {
      setIsRefreshing(false);
    }
  }, [googleSheetUrl]);

  // Hàm lưu toàn bộ cấu hình máy móc lên Cloud
  const saveMachinesToCloud = useCallback(async () => {
    if (!googleSheetUrl) return alert("Vui lòng cấu hình URL Cloud trước.");
    if (machines.length === 0) return alert("Không có dữ liệu máy để đồng bộ.");
    
    setIsRefreshing(true);
    try {
      const payload = {
        action: "save_machines",
        machines: machines
      };
      await fetch(googleSheetUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      alert("Đã đồng bộ toàn bộ cấu hình máy lên Cloud thành công!");
    } catch (e) {
      alert("Lỗi đồng bộ cấu hình.");
    } finally {
      setIsRefreshing(false);
    }
  }, [googleSheetUrl, machines]);

  useEffect(() => {
    if (activeMainTab === 'stats') {
      fetchLogs();
    }
  }, [activeMainTab, fetchLogs]);

  const activeMachine = useMemo(() => {
    return machines.find(m => m.id === activeMachineId) || null;
  }, [machines, activeMachineId]);

  useEffect(() => {
    if (activeMachine) {
      const isZoneStillValid = activeMachine.zones.some(z => z.id === activeZoneId);
      if (!isZoneStillValid) {
        setActiveZoneId(activeMachine.zones[0]?.id || null);
      }
    }
  }, [activeMachine, activeZoneId]);

  const activeZone = useMemo(() => {
    return activeMachine?.zones.find(z => z.id === activeZoneId) || activeMachine?.zones[0] || null;
  }, [activeMachine, activeZoneId]);

  const availableModels = useMemo(() => [...DEFAULT_MODELS, ...customModels], [customModels]);
  const activeApiKey = useMemo(() => {
    if (!selectedKeyId) return undefined;
    return savedKeys.find(k => k.id === selectedKeyId)?.key;
  }, [selectedKeyId, savedKeys]);

  const fetchPresets = useCallback(async () => {
    if (!googleSheetUrl) return;
    setIsRefreshing(true);
    try {
      const separator = googleSheetUrl.includes('?') ? '&' : '?';
      const noCacheUrl = `${googleSheetUrl}${separator}t=${new Date().getTime()}`;
      const response = await fetch(noCacheUrl, { redirect: 'follow' });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setPresets(data);
        }
      }
    } catch (e) { console.error("Sync failed", e); }
    finally { setIsRefreshing(false); }
  }, [googleSheetUrl]);

  const filteredPresetsByMachine = useMemo(() => {
    return presets.filter(p => !p.machineId || p.machineId === activeMachineId);
  }, [presets, activeMachineId]);

  const currentPreset = useMemo(() => presets.find(p => p.id === currentPresetId), [currentPresetId, presets]);
  const standardData: StandardDataMap = useMemo(() => currentPreset?.data || {}, [currentPreset]);

  const [zoneResults, setZoneResults] = useState<Record<string, any>>({});
  const [zoneUiStates, setZoneUiStates] = useState<Record<string, ProcessingState>>({});

  const setZResult = (zId: string, data: any) => {
    setZoneResults(prev => ({ ...prev, [zId]: data }));
  };

  const setZUiState = (zId: string, state: ProcessingState) => {
    setZoneUiStates(prev => ({ ...prev, [zId]: state }));
  };

  const handleUpload = async () => {
    if (!googleSheetUrl) return setIsSettingsOpen(true);
    if (!activeMachine) return alert("Vui lòng chọn máy trước.");
    if (!currentPreset) return alert("Vui lòng chọn sản phẩm đang chạy.");

    const structuredData: Record<string, { act: number | null, std: number | null, diff: number | null }> = {};
    
    activeMachine.zones.forEach(zone => {
      const res = zoneResults[zone.id];
      if (res) {
        zone.fields.forEach(field => {
          const actualValue = res[field.key];
          if (actualValue !== undefined) {
            const standardValue = standardData[field.key] || null;
            const diffValue = (actualValue !== null && standardValue !== null) 
              ? parseFloat((actualValue - standardValue).toFixed(2)) 
              : null;

            structuredData[field.label] = {
              act: actualValue,
              std: standardValue,
              diff: diffValue
            };
          }
        });
      }
    });

    if (Object.keys(structuredData).length === 0) {
      return alert("Chưa có dữ liệu nào được trích xuất.");
    }

    setIsUploading(true);
    try {
      const payload = {
        action: "save_log",
        machineId: activeMachine.id,
        machineName: activeMachine.name,
        productName: currentPreset.productName,
        structure: currentPreset.structure,
        data: structuredData
      };

      await fetch(googleSheetUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });

      alert(`Kết quả đo máy [${activeMachine.name}] đã lưu thành công!`);
    } catch (e) {
      alert("Lỗi kết nối Cloud.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveStandardToCloud = async (preset: ProductPreset) => {
    if (!googleSheetUrl) return alert("Vui lòng cấu hình URL Cloud trước.");
    try {
      const payload = {
        action: "save_standard",
        machineId: activeMachineId,
        machineName: activeMachine?.name || "Unknown",
        ...preset
      };
      await fetch(googleSheetUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      alert("Đã gửi chuẩn lên Cloud!");
    } catch (e) {
      alert("Lỗi lưu chuẩn.");
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100 font-sans selection:bg-blue-500/30">
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        machines={machines}
        setMachines={setMachines}
        googleSheetUrl={googleSheetUrl}
        setGoogleSheetUrl={setGoogleSheetUrl}
        presets={presets}
        setPresets={setPresets}
        currentPresetId={currentPresetId}
        setCurrentPresetId={setCurrentPresetId}
        onRefreshPresets={fetchPresets}
        onSaveStandardToCloud={handleSaveStandardToCloud}
        onSaveMachinesToCloud={saveMachinesToCloud}
        onFetchMachinesFromCloud={fetchMachinesFromCloud}
        isRefreshing={isRefreshing}
        savedKeys={savedKeys}
        setSavedKeys={setSavedKeys}
        selectedKeyId={selectedKeyId}
        setSelectedKeyId={setSelectedKeyId}
        customModels={customModels}
        setCustomModels={setCustomModels}
      />

      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-xl border-b border-slate-800 sticky top-0 z-50 px-4 py-3 shadow-lg">
        <div className="max-w-5xl mx-auto flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2.5 rounded-xl shadow-lg shadow-blue-600/20">
               <Activity className="text-white" size={20} />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">VISION HMI</span>
              <div className="flex items-center gap-2">
                <select 
                   value={activeMachineId || ''} 
                   onChange={(e) => setActiveMachineId(e.target.value)}
                   className="bg-transparent text-lg font-black text-white outline-none cursor-pointer hover:text-blue-400 transition-colors border-none p-0 appearance-none"
                >
                  {machines.map(m => <option key={m.id} value={m.id} className="bg-slate-900 text-white font-bold">{m.name}</option>)}
                </select>
                <ChevronDown size={14} className="text-slate-500" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
             <div className="flex items-center bg-slate-800/50 rounded-xl p-1 border border-slate-700/50">
                <div className="flex items-center gap-2 px-3 py-1.5 border-r border-slate-700/50">
                   <Cpu size={14} className="text-slate-400" />
                   <select value={selectedModel} onChange={e => setSelectedModel(e.target.value)} className="bg-transparent text-[11px] font-black py-0 px-0 outline-none uppercase tracking-tighter">
                     {availableModels.map(m => <option key={m.id} value={m.id} className="bg-slate-900">{m.name}</option>)}
                   </select>
                </div>
                <button onClick={() => setIsSettingsOpen(true)} className="p-2 text-slate-400 hover:text-white"><Settings size={18} /></button>
             </div>
             
             {activeMainTab === 'monitor' && (
               <button 
                  onClick={handleUpload} 
                  disabled={isUploading}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-xl text-sm font-black flex items-center gap-2 shadow-lg shadow-blue-600/20 active:scale-95 transition-all disabled:opacity-50"
               >
                  {isUploading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />} 
                  <span>LƯU KẾT QUẢ</span>
               </button>
             )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 pb-32">
        {activeMainTab === 'monitor' ? (
          <>
            <div className="bg-slate-900/50 p-4 rounded-3xl border border-slate-800 mb-6 flex flex-wrap items-center gap-4">
               <div className="flex items-center gap-3 flex-1 min-w-[250px]">
                  <Package size={16} className="text-slate-500" />
                  <select 
                    value={currentPresetId || ''} 
                    onChange={(e) => setCurrentPresetId(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs font-bold text-blue-400 outline-none focus:border-blue-500/50"
                  >
                    <option value="" className="bg-slate-900 text-slate-500">-- Chọn sản phẩm đang chạy --</option>
                    {filteredPresetsByMachine.map(p => (
                      <option key={p.id} value={p.id} className="bg-slate-900 text-white">{p.productName} [{p.structure}]</option>
                    ))}
                  </select>
                  <button onClick={fetchPresets} disabled={isRefreshing} className="p-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-500 hover:text-blue-400 disabled:opacity-50">
                    <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
                  </button>
               </div>
               {currentPreset && (
                  <div className="flex flex-col items-end">
                     <span className="text-[9px] text-slate-600 font-black uppercase tracking-widest">Cấu trúc</span>
                     <span className="text-xs font-mono font-bold text-slate-400">{currentPreset.structure}</span>
                  </div>
               )}
            </div>

            {activeMachine && (
              <div className="bg-slate-900/50 rounded-3xl border border-slate-800 mb-6 overflow-x-auto no-scrollbar">
                 <div className="flex p-1">
                    {activeMachine.zones.map((zone) => (
                        <button
                            key={zone.id}
                            onClick={() => setActiveZoneId(zone.id)}
                            className={`flex-1 min-w-[120px] py-3 px-4 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all duration-300 ${activeZoneId === zone.id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                            <span className="text-[11px] font-black uppercase tracking-widest">{zone.label}</span>
                            {zoneResults[zone.id] && <div className={`w-1.5 h-1.5 rounded-full ${activeZoneId === zone.id ? 'bg-white' : 'bg-green-500'}`}></div>}
                        </button>
                    ))}
                 </div>
              </div>
            )}

            {activeMachine && activeZone ? (
              <div key={`${activeMachine.id}-${activeZone.id}`} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                <ZoneView 
                  zone={activeZone}
                  data={zoneResults[activeZone.id] || null}
                  standardData={standardData}
                  setData={(d) => setZResult(activeZone.id, d)}
                  state={zoneUiStates[activeZone.id] || { isAnalyzing: false, error: null, imageUrl: null }}
                  setState={(s) => setZUiState(activeZone.id, s)}
                  modelName={selectedModel}
                  customApiKey={activeApiKey}
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-32 text-slate-600 gap-4">
                <Scan size={48} className="opacity-20" />
                <p className="font-bold text-sm uppercase tracking-widest">Vui lòng cấu hình máy trong cài đặt</p>
              </div>
            )}
          </>
        ) : (
          <StatsView 
            logs={logs} 
            machines={machines} 
            onRefresh={fetchLogs} 
            isRefreshing={isRefreshingLogs} 
          />
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-xl border-t border-slate-800 p-3 z-50 flex items-center justify-around">
          <button 
            onClick={() => setActiveMainTab('monitor')}
            className={`flex flex-col items-center gap-1 transition-all ${activeMainTab === 'monitor' ? 'text-blue-500' : 'text-slate-500'}`}
          >
            <Scan size={24} className={activeMainTab === 'monitor' ? 'scale-110' : ''} />
            <span className="text-[10px] font-black uppercase tracking-widest">GIÁM SÁT</span>
          </button>

          <button 
            onClick={() => setActiveMainTab('stats')}
            className={`flex flex-col items-center gap-1 transition-all ${activeMainTab === 'stats' ? 'text-blue-500' : 'text-slate-500'}`}
          >
            <BarChart3 size={24} className={activeMainTab === 'stats' ? 'scale-110' : ''} />
            <span className="text-[10px] font-black uppercase tracking-widest">THỐNG KÊ</span>
          </button>
      </nav>
    </div>
  );
};

export default App;
