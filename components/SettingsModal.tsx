
import React, { useState, useEffect, useMemo } from 'react';
import { X, Plus, Trash2, Check, Key, BrainCircuit, Eye, EyeOff, Search, Monitor, Layout, FileText, Settings2, Save, RefreshCw, UploadCloud, DownloadCloud } from 'lucide-react';
import { MachineConfig, CustomZone, CustomField, StandardDataMap, ProductPreset, ApiKeyConfig, ModelConfig } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  machines: MachineConfig[];
  setMachines: (m: MachineConfig[]) => void;
  googleSheetUrl: string;
  setGoogleSheetUrl: (url: string) => void;
  presets: ProductPreset[];
  setPresets: (p: ProductPreset[]) => void;
  currentPresetId: string | null;
  setCurrentPresetId: (id: string | null) => void;
  onRefreshPresets: () => Promise<void>;
  onSaveStandardToCloud: (p: ProductPreset) => Promise<void>;
  onSaveMachinesToCloud: () => Promise<void>;
  onFetchMachinesFromCloud: () => Promise<void>;
  isRefreshing: boolean;
  savedKeys: ApiKeyConfig[];
  setSavedKeys: (keys: ApiKeyConfig[]) => void;
  selectedKeyId: string | null;
  setSelectedKeyId: (id: string | null) => void;
  customModels: ModelConfig[];
  setCustomModels: (models: ModelConfig[]) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen, onClose, machines, setMachines, googleSheetUrl, setGoogleSheetUrl, 
  presets, setPresets, currentPresetId, setCurrentPresetId, onRefreshPresets, onSaveStandardToCloud, 
  onSaveMachinesToCloud, onFetchMachinesFromCloud, isRefreshing,
  savedKeys, setSavedKeys, selectedKeyId, setSelectedKeyId, customModels, setCustomModels
}) => {
  const [activeTab, setActiveTab] = useState<'machines' | 'products' | 'ai' | 'url'>('machines');
  const [editingMachineId, setEditingMachineId] = useState<string | null>(null);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [localUrl, setLocalUrl] = useState(googleSheetUrl);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyValue, setNewKeyValue] = useState('');
  const [showKey, setShowKey] = useState(false);

  useEffect(() => { if (isOpen) setLocalUrl(googleSheetUrl); }, [googleSheetUrl, isOpen]);

  if (!isOpen) return null;

  const handleAddMachine = () => {
    const newM: MachineConfig = {
      id: Date.now().toString(),
      name: "Máy mới",
      zones: [{ id: 'z1', label: 'Vùng 1', prompt: '', fields: [{ key: 'field1', label: 'Thông số 1' }] }]
    };
    setMachines([...machines, newM]);
    setEditingMachineId(newM.id);
  };

  const updateMachine = (id: string, updates: Partial<MachineConfig>) => {
    setMachines(machines.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const handleAddProduct = () => {
    const newP: ProductPreset = {
      id: Date.now().toString(),
      productName: "Sản phẩm mới",
      structure: "Cấu trúc mới",
      data: {}
    };
    setPresets([...presets, newP]);
    setEditingProductId(newP.id);
  };

  const updateProduct = (id: string, updates: Partial<ProductPreset>) => {
    setPresets(presets.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const filteredPresets = presets.filter(p => 
    p.productName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.structure.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-4xl max-h-[90vh] rounded-3xl flex flex-col shadow-2xl overflow-hidden text-slate-100">
        
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-900/50">
          <h2 className="text-xl font-black text-white flex items-center gap-3">
             <Settings2 className="text-blue-500" /> CÀI ĐẶT HỆ THỐNG
          </h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white p-2 hover:bg-slate-800 rounded-full transition-all">
             <X size={24} />
          </button>
        </div>

        <div className="flex bg-slate-950 border-b border-slate-800 overflow-x-auto no-scrollbar">
           <TabBtn id="machines" label="Quản lý Máy" active={activeTab} set={setActiveTab} Icon={Monitor} />
           <TabBtn id="products" label="Sản Phẩm" active={activeTab} set={setActiveTab} Icon={Layout} />
           <TabBtn id="ai" label="AI Gemini" active={activeTab} set={setActiveTab} Icon={BrainCircuit} />
           <TabBtn id="url" label="Kết nối Cloud" active={activeTab} set={setActiveTab} Icon={Save} />
        </div>

        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-slate-900/20">
           
           {activeTab === 'machines' && (
             <div className="space-y-6">
                {!editingMachineId ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                       <button onClick={onSaveMachinesToCloud} disabled={isRefreshing} className="py-4 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 rounded-2xl font-black flex items-center justify-center gap-2 border border-emerald-500/20 transition-all disabled:opacity-50">
                          <UploadCloud size={20} /> LƯU CLOUD
                       </button>
                       <button onClick={onFetchMachinesFromCloud} disabled={isRefreshing} className="py-4 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 rounded-2xl font-black flex items-center justify-center gap-2 border border-blue-500/20 transition-all disabled:opacity-50">
                          <DownloadCloud size={20} /> TẢI TỪ CLOUD
                       </button>
                    </div>

                    <button onClick={handleAddMachine} className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black flex items-center justify-center gap-2 shadow-xl shadow-blue-600/20 transition-all">
                      <Plus size={20} /> THÊM MÁY MỚI (LOCAL)
                    </button>

                    <div className="grid grid-cols-1 gap-3">
                      {machines.map(m => (
                        <div key={m.id} className="bg-slate-800/40 border border-slate-700 p-4 rounded-2xl flex items-center justify-between hover:border-slate-500 transition-all group">
                           <div>
                             <h4 className="font-bold text-white group-hover:text-blue-400 transition-colors">{m.name}</h4>
                             <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">{m.zones.length} VÙNG CHỤP • {m.zones.reduce((acc, z) => acc + z.fields.length, 0)} THÔNG SỐ</p>
                           </div>
                           <div className="flex gap-2">
                             <button onClick={() => setEditingMachineId(m.id)} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-xs font-bold transition-all">SỬA</button>
                             <button onClick={() => setMachines(machines.filter(x => x.id !== m.id))} className="p-2.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-xl"><Trash2 size={18} /></button>
                           </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <MachineEditor 
                    machine={machines.find(m => m.id === editingMachineId)!} 
                    onBack={() => setEditingMachineId(null)}
                    onUpdate={(updates) => updateMachine(editingMachineId, updates)}
                  />
                )}
             </div>
           )}

           {activeTab === 'products' && (
             <div className="space-y-6">
                {!editingProductId ? (
                  <div className="space-y-4">
                    <div className="flex gap-2">
                       <div className="relative flex-1">
                          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                          <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Tìm kiếm sản phẩm..." className="w-full bg-slate-950 border border-slate-700 rounded-2xl py-3.5 pl-12 pr-4 text-white font-bold outline-none focus:ring-2 focus:ring-blue-500/50" />
                       </div>
                       <button onClick={handleAddProduct} className="aspect-square bg-blue-600 hover:bg-blue-500 text-white rounded-2xl flex items-center justify-center p-3 shadow-lg shadow-blue-600/20"><Plus size={24} /></button>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                       {filteredPresets.map(p => (
                         <div 
                            key={p.id} 
                            className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${currentPresetId === p.id ? 'bg-blue-600/10 border-blue-500 shadow-md' : 'bg-slate-800/40 border-slate-700 hover:border-slate-500'}`}
                         >
                            <div className="text-left flex-1 cursor-pointer" onClick={() => setCurrentPresetId(p.id)}>
                              <h4 className={`font-bold ${currentPresetId === p.id ? 'text-blue-400' : 'text-white'}`}>{p.productName}</h4>
                              <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">{p.structure}</p>
                              {p.machineId && (
                                <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded mt-1 inline-block uppercase font-bold">Máy: {machines.find(m => m.id === p.machineId)?.name || 'Unknown'}</span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                               <button onClick={() => setEditingProductId(p.id)} className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 rounded-lg text-[10px] font-black transition-all">SỬA CHUẨN</button>
                               <button onClick={() => setPresets(presets.filter(x => x.id !== p.id))} className="p-2 text-slate-500 hover:text-red-400"><Trash2 size={16} /></button>
                            </div>
                         </div>
                       ))}
                    </div>

                    <button onClick={onRefreshPresets} disabled={isRefreshing} className="w-full py-4 bg-slate-800 text-slate-300 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-700 disabled:opacity-50 border border-slate-700">
                       <RefreshCw size={18} className={isRefreshing ? 'animate-spin' : ''} /> TẢI LẠI DANH MỤC TỪ CLOUD
                    </button>
                  </div>
                ) : (
                  <ProductEditor 
                    product={presets.find(p => p.id === editingProductId)!}
                    machines={machines}
                    onBack={() => setEditingProductId(null)}
                    onUpdate={(updates) => updateProduct(editingProductId, updates)}
                    onSyncCloud={() => onSaveStandardToCloud(presets.find(p => p.id === editingProductId)!)}
                  />
                )}
             </div>
           )}

           {activeTab === 'ai' && (
             <div className="space-y-8">
                <section className="space-y-4">
                   <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2"><Key size={14} /> Quản lý API Key</h3>
                   <div className="bg-slate-950/50 border border-slate-800 p-4 rounded-2xl space-y-3">
                      <input type="text" value={newKeyName} onChange={e => setNewKeyName(e.target.value)} placeholder="Tên gợi nhớ" className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs" />
                      <div className="flex gap-2">
                        <input type={showKey ? "text" : "password"} value={newKeyValue} onChange={e => setNewKeyValue(e.target.value)} placeholder="Dán API Key..." className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs" />
                        <button onClick={() => setShowKey(!showKey)} className="p-2 bg-slate-800 rounded-lg">{showKey ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                        <button onClick={() => { if(newKeyName&&newKeyValue) setSavedKeys([...savedKeys, {id: Date.now().toString(), name: newKeyName, key: newKeyValue}]); setNewKeyName(''); setNewKeyValue(''); }} className="bg-blue-600 px-4 rounded-lg font-bold text-xs">THÊM</button>
                      </div>
                   </div>
                   <div className="space-y-2">
                      <button onClick={() => setSelectedKeyId(null)} className={`w-full p-3 rounded-xl border flex items-center justify-between text-left transition-all ${selectedKeyId === null ? 'bg-blue-600/10 border-blue-500' : 'bg-slate-900/40 border-slate-800'}`}>
                        <div className="text-sm font-bold">Mặc định hệ thống</div>
                        {selectedKeyId === null && <Check size={16} className="text-blue-400" />}
                      </button>
                      {savedKeys.map(k => (
                        <div key={k.id} className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all ${selectedKeyId === k.id ? 'bg-blue-600/10 border-blue-500' : 'bg-slate-900/40 border-slate-800'}`}>
                           <button onClick={() => setSelectedKeyId(k.id)} className="flex-1 text-left">
                              <div className="text-sm font-bold">{k.name}</div>
                              <div className="text-[10px] text-slate-500 font-mono">••••••••{k.key.slice(-4)}</div>
                           </button>
                           <button onClick={() => setSavedKeys(savedKeys.filter(x => x.id !== k.id))} className="text-slate-500 hover:text-red-400 p-1"><Trash2 size={16} /></button>
                        </div>
                      ))}
                   </div>
                </section>
             </div>
           )}

           {activeTab === 'url' && (
             <div className="space-y-4">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Google Apps Script Endpoint</h3>
                <input type="text" value={localUrl} onChange={e => setLocalUrl(e.target.value)} placeholder="https://script.google.com/..." className="w-full bg-slate-950 border border-slate-700 rounded-2xl p-4 text-white font-mono text-xs focus:ring-2 focus:ring-blue-500/50 outline-none" />
                <button onClick={() => { setGoogleSheetUrl(localUrl); alert("Đã lưu!"); }} className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-500/20">LƯU CẤU HÌNH KẾT NỐI</button>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

const ProductEditor = ({ product, machines, onBack, onUpdate, onSyncCloud }: { product: ProductPreset, machines: MachineConfig[], onBack: () => void, onUpdate: (u: Partial<ProductPreset>) => void, onSyncCloud: () => void }) => {
  const currentMachine = useMemo(() => machines.find(m => m.id === product.machineId), [machines, product.machineId]);
  const machineFields = useMemo(() => {
    if (!currentMachine) return [];
    const fields = new Map<string, string>();
    currentMachine.zones.forEach(z => {
      z.fields.forEach(f => {
        fields.set(f.key, f.label);
      });
    });
    return Array.from(fields.entries());
  }, [currentMachine]);

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
           <button onClick={onBack} className="p-2 bg-slate-800 rounded-xl hover:bg-slate-700 transition-colors">←</button>
           <h3 className="text-lg font-black text-blue-400 uppercase tracking-tighter">Sửa thông số chuẩn</h3>
        </div>
        <button onClick={onSyncCloud} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg shadow-emerald-600/20 transition-all">
           <UploadCloud size={16} /> GỬI LÊN CLOUD
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
         <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Gán vào máy</label>
            <select value={product.machineId || ''} onChange={e => onUpdate({ machineId: e.target.value })} className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white font-bold outline-none focus:border-blue-500">
              <option value="">-- Chọn máy --</option>
              {machines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
         </div>
         <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Tên sản phẩm</label>
            <input type="text" value={product.productName} onChange={e => onUpdate({ productName: e.target.value })} className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white font-bold outline-none focus:border-blue-500" />
         </div>
         <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Cấu trúc</label>
            <input type="text" value={product.structure} onChange={e => onUpdate({ structure: e.target.value })} className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white font-bold outline-none focus:border-blue-500" />
         </div>
      </div>
      <div className="space-y-4">
         <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2">Giá trị chuẩn {currentMachine ? `cho ${currentMachine.name}` : '(Vui lòng chọn máy trước)'}</h4>
         {currentMachine ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {machineFields.map(([key, label]) => (
                <div key={key} className="bg-slate-800/40 p-3 rounded-2xl border border-slate-700 flex flex-col gap-1.5">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter truncate">{label}</span>
                    <input type="number" step="0.1" value={product.data[key] ?? ''} placeholder="Chưa có chuẩn" onChange={e => {
                        const newData = { ...product.data };
                        const val = parseFloat(e.target.value);
                        if (isNaN(val)) delete newData[key];
                        else newData[key] = val;
                        onUpdate({ data: newData });
                      }} className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm font-mono font-bold text-blue-400 text-center outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
              ))}
            </div>
         ) : (
           <div className="text-center py-10 bg-slate-950/30 rounded-3xl border border-dashed border-slate-800">
              <p className="text-slate-500 text-xs italic">Sản phẩm này chưa được gán vào máy nào. Vui lòng chọn máy ở trên để bắt đầu nhập chuẩn.</p>
           </div>
         )}
      </div>
    </div>
  );
};

const MachineEditor = ({ machine, onBack, onUpdate }: { machine: MachineConfig, onBack: () => void, onUpdate: (u: Partial<MachineConfig>) => void }) => {
  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 bg-slate-800 rounded-xl hover:bg-slate-700 transition-colors">←</button>
        <h3 className="text-lg font-black text-blue-400 uppercase tracking-tighter">Cấu hình: {machine.name}</h3>
      </div>
      <div className="space-y-4">
         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Tên máy móc</label>
         <input type="text" value={machine.name} onChange={e => onUpdate({ name: e.target.value })} className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-white font-bold outline-none focus:border-blue-500" />
      </div>
      <div className="space-y-6">
         <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h4 className="text-sm font-black text-white uppercase">Vùng chụp & Prompt ({machine.zones.length})</h4>
            <button onClick={() => onUpdate({ zones: [...machine.zones, { id: 'z'+Date.now(), label: 'Vùng '+ (machine.zones.length+1), prompt: '', fields: [{key: 'f1', label: 'Thông số'}] }] })} className="text-xs font-bold text-blue-500 hover:text-blue-400">
              + THÊM VÙNG
            </button>
         </div>
         {machine.zones.map((zone, zIdx) => (
           <div key={zone.id} className="bg-slate-800/30 border border-slate-700 p-5 rounded-3xl space-y-4 relative">
              <button onClick={() => onUpdate({ zones: machine.zones.filter(z => z.id !== zone.id) })} className="absolute top-4 right-4 text-slate-600 hover:text-red-400"><Trash2 size={16} /></button>
              <div className="flex flex-col gap-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Tên vùng</label>
                 <input type="text" value={zone.label} onChange={e => {
                      const newZ = [...machine.zones];
                      newZ[zIdx].label = e.target.value;
                      onUpdate({ zones: newZ });
                    }} className="bg-transparent border-b border-blue-500/30 text-blue-400 font-black text-sm py-1 outline-none focus:border-blue-500" />
              </div>
              <div className="flex flex-col gap-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                   <FileText size={12} /> Prompt hướng dẫn AI
                 </label>
                 <textarea value={zone.prompt} onChange={e => {
                      const newZ = [...machine.zones];
                      newZ[zIdx].prompt = e.target.value;
                      onUpdate({ zones: newZ });
                    }} placeholder="Mô tả cách đọc số ở vùng này cho Gemini... VD: Chỉ đọc số màu xanh lá cây ở góc trên bên trái..." className="w-full h-32 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 font-mono leading-relaxed outline-none focus:border-blue-500/50" />
              </div>
              <div className="space-y-3">
                 <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Thông số cần trích xuất</label>
                    <button onClick={() => {
                         const newZ = [...machine.zones];
                         newZ[zIdx].fields.push({ key: 'field_'+Date.now(), label: 'Thông số mới' });
                         onUpdate({ zones: newZ });
                       }} className="text-[10px] font-black text-blue-500 hover:underline">
                      + THÊM THÔNG SỐ
                    </button>
                 </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {zone.fields.map((f, fIdx) => (
                      <div key={fIdx} className="flex gap-1 items-center bg-slate-950/50 p-2 rounded-lg border border-slate-800">
                         <input type="text" value={f.label} onChange={e => {
                              const newZ = [...machine.zones];
                              newZ[zIdx].fields[fIdx].label = e.target.value;
                              newZ[zIdx].fields[fIdx].key = e.target.value.toLowerCase().replace(/\s+/g, '_').normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                              onUpdate({ zones: newZ });
                            }} className="flex-1 bg-transparent text-[11px] text-white outline-none" />
                         <button onClick={() => {
                           const newZ = [...machine.zones];
                           newZ[zIdx].fields.splice(fIdx, 1);
                           onUpdate({ zones: newZ });
                         }} className="text-slate-600 hover:text-red-500 p-1"><X size={14} /></button>
                      </div>
                    ))}
                 </div>
              </div>
           </div>
         ))}
      </div>
    </div>
  );
};

const TabBtn = ({ id, label, active, set, Icon }: any) => (
  <button onClick={() => set(id)} className={`flex-1 flex flex-col items-center justify-center py-4 gap-1 transition-all border-b-2 ${active === id ? 'border-blue-500 bg-blue-500/5 text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
    <Icon size={18} className={active === id ? 'animate-pulse' : ''} />
    <span className="text-[10px] font-black uppercase tracking-tighter">{label}</span>
  </button>
);
