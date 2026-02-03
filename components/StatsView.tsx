
import React, { useState, useMemo } from 'react';
import { BarChart3, List, Calendar, TrendingDown, TrendingUp, Filter, RefreshCw, ChevronRight, Activity } from 'lucide-react';
import { LogEntry, MachineConfig } from '../types';

interface StatsViewProps {
  logs: LogEntry[];
  machines: MachineConfig[];
  onRefresh: () => void;
  isRefreshing: boolean;
}

export const StatsView: React.FC<StatsViewProps> = ({ logs, machines, onRefresh, isRefreshing }) => {
  const [selectedMachine, setSelectedMachine] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<string>('all');
  const [selectedField, setSelectedField] = useState<string>('');

  // Lọc dữ liệu theo máy và sản phẩm
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchMachine = selectedMachine === 'all' || log.machineName === selectedMachine;
      const matchProduct = selectedProduct === 'all' || log.productName === selectedProduct;
      return matchMachine && matchProduct;
    }).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [logs, selectedMachine, selectedProduct]);

  // Các sản phẩm có sẵn cho máy đang chọn
  const availableProducts = useMemo(() => {
    const products = new Set<string>();
    logs.forEach(log => {
      if (selectedMachine === 'all' || log.machineName === selectedMachine) {
        products.add(log.productName);
      }
    });
    return Array.from(products);
  }, [logs, selectedMachine]);

  // Các trường dữ liệu có sẵn để vẽ biểu đồ
  const availableFields = useMemo(() => {
    const fields = new Set<string>();
    filteredLogs.forEach(log => {
      Object.keys(log.data).forEach(f => fields.add(f));
    });
    const fieldList = Array.from(fields);
    if (fieldList.length > 0 && !selectedField) {
      setSelectedField(fieldList[0]);
    }
    return fieldList;
  }, [filteredLogs, selectedField]);

  // Chuẩn bị dữ liệu cho biểu đồ (lấy tối đa 20 điểm cuối)
  const chartPoints = useMemo(() => {
    if (!selectedField || filteredLogs.length === 0) return [];
    return filteredLogs.map(log => ({
      value: log.data[selectedField]?.act ?? 0,
      label: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })).slice(-20); 
  }, [filteredLogs, selectedField]);

  // Cấu hình kích thước biểu đồ SVG
  const width = 800;
  const height = 300;
  const padding = 60;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const maxVal = chartPoints.length > 0 ? Math.max(...chartPoints.map(p => p.value)) : 100;
  const minVal = chartPoints.length > 0 ? Math.min(...chartPoints.map(p => p.value)) : 0;
  const range = (maxVal - minVal) === 0 ? 10 : (maxVal - minVal) * 1.2;
  const baseline = minVal - (range * 0.1);

  const getY = (val: number) => padding + chartHeight - ((val - baseline) / range) * chartHeight;
  const getX = (index: number) => padding + (index * (chartWidth / (chartPoints.length - 1 || 1)));

  const pointsPath = chartPoints.map((p, i) => `${getX(i)},${getY(p.value)}`).join(' ');

  return (
    <div className="space-y-6 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Bộ lọc */}
      <div className="bg-slate-900/50 p-4 rounded-3xl border border-slate-800 flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl">
          <Filter size={14} className="text-slate-500" />
          <select 
            value={selectedMachine} 
            onChange={(e) => setSelectedMachine(e.target.value)}
            className="bg-transparent text-xs font-bold outline-none border-none text-blue-400"
          >
            <option value="all">Tất cả máy</option>
            {machines.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl">
          <select 
            value={selectedProduct} 
            onChange={(e) => setSelectedProduct(e.target.value)}
            className="bg-transparent text-xs font-bold outline-none border-none text-blue-400"
          >
            <option value="all">Tất cả sản phẩm</option>
            {availableProducts.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        <button 
          onClick={onRefresh}
          disabled={isRefreshing}
          className="ml-auto p-2.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/20 transition-all flex items-center gap-2 text-xs font-black"
        >
          <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
          {isRefreshing ? 'ĐANG TẢI...' : 'LÀM MỚI'}
        </button>
      </div>

      {/* Biểu đồ xu hướng */}
      <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-white flex items-center gap-2 uppercase tracking-tight">
            <Activity size={18} className="text-blue-500" />
            Biểu đồ xu hướng thông số
          </h3>
          <div className="bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-lg flex items-center gap-2">
             <span className="text-[10px] text-slate-500 font-bold uppercase">Thông số:</span>
             <select 
                value={selectedField}
                onChange={(e) => setSelectedField(e.target.value)}
                className="bg-transparent text-xs font-black text-blue-400 outline-none border-none uppercase"
             >
                {availableFields.map(f => <option key={f} value={f}>{f}</option>)}
             </select>
          </div>
        </div>

        <div className="w-full overflow-x-auto no-scrollbar pt-8">
          <div className="min-w-[700px]">
            {chartPoints.length > 1 ? (
              <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
                {/* Lưới ngang */}
                {[0, 0.5, 1].map((tick, i) => {
                  const y = getY(baseline + tick * range);
                  return (
                    <line key={i} x1={padding} y1={y} x2={width - padding} y2={y} stroke="#1e293b" strokeWidth="1" strokeDasharray="4" />
                  );
                })}

                {/* Đường biểu đồ */}
                <polyline
                  points={pointsPath}
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                />

                {/* Điểm nút và Nhãn số liệu */}
                {chartPoints.map((p, i) => {
                  const x = getX(i);
                  const y = getY(p.value);
                  return (
                    <g key={i}>
                      <circle cx={x} cy={y} r="4" fill="#3b82f6" stroke="#0f172a" strokeWidth="2" />
                      
                      {/* Bong bóng số liệu phía trên điểm đo */}
                      <g transform={`translate(${x}, ${y - 12})`}>
                        <rect x="-18" y="-16" width="36" height="16" rx="4" fill="#1e293b" className="opacity-90" />
                        <text 
                          x="0" 
                          y="-4" 
                          fill="white" 
                          fontSize="10" 
                          textAnchor="middle" 
                          fontWeight="black"
                          className="font-mono"
                        >
                          {p.value}
                        </text>
                        <path d="M-4,0 L0,4 L4,0 Z" fill="#1e293b" />
                      </g>

                      {/* Nhãn thời gian trục X */}
                      <text x={x} y={height - 20} fill="#64748b" fontSize="9" textAnchor="middle" fontWeight="bold">
                        {p.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            ) : (
              <div className="h-[200px] flex flex-col items-center justify-center text-slate-600 gap-3 border-2 border-dashed border-slate-800 rounded-2xl">
                <BarChart3 size={32} className="opacity-20" />
                <p className="text-xs font-bold uppercase tracking-widest italic">Cần thêm dữ liệu để hiển thị biểu đồ</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lịch sử bảng */}
      <div className="bg-slate-900/50 rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-black text-white flex items-center gap-2 uppercase">
            <List size={18} className="text-blue-500" />
            Nhật ký đo gần đây
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-500 font-black uppercase tracking-widest border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Thời gian</th>
                <th className="px-6 py-4">Máy / Sản phẩm</th>
                <th className="px-6 py-4 text-center">Thông số & Độ lệch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredLogs.slice().reverse().map((log, i) => (
                <tr key={i} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-white font-bold">{new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                    <div className="text-[10px] text-slate-500">{new Date(log.timestamp).toLocaleDateString()}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-blue-400 font-black uppercase tracking-tighter">{log.machineName}</div>
                    <div className="text-slate-400 text-[10px]">{log.productName}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1.5 justify-center">
                      {Object.entries(log.data).map(([key, val], idx) => (
                        <div key={idx} className={`px-2 py-0.5 rounded text-[9px] font-bold border ${Math.abs(val.diff) > 2 ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-green-500/10 border-green-500/30 text-green-400'}`}>
                          {key}: {val.act} ({val.diff > 0 ? '+' : ''}{val.diff})
                        </div>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
