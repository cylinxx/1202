
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { OtaStatus } from '../types';
import { UpdateIcon, CheckCircleIcon, ExclamationCircleIcon } from './icons';

interface DashboardProps {
  onInitiateUpdate: () => void;
  onViewReports: () => void;
}

const statusData = {
  [OtaStatus.UPDATING]: { count: 78, icon: UpdateIcon, color: 'blue-500' },
  [OtaStatus.COMPLETED]: { count: 1256, icon: CheckCircleIcon, color: 'green-500' },
  [OtaStatus.FAILED]: { count: 32, icon: ExclamationCircleIcon, color: 'red-500' },
};

const successRateData = [
  { name: '7天前', '成功率': 97.5 },
  { name: '6天前', '成功率': 98.1 },
  { name: '5天前', '成功率': 96.9 },
  { name: '4天前', '成功率': 98.5 },
  { name: '3天前', '成功率': 99.2 },
  { name: '2天前', '成功率': 98.8 },
  { name: '昨天', '成功率': 99.5 },
];

const StatusTile: React.FC<{ status: OtaStatus }> = ({ status }) => {
  const data = statusData[status];
  const Icon = data.icon;
  return (
    <div className="bg-slate-50 p-6 rounded-lg shadow-sm flex items-center space-x-4">
      <div className={`p-3 rounded-full bg-${data.color}/10`}>
        <Icon className={`w-8 h-8 text-${data.color}`} />
      </div>
      <div>
        <p className="text-slate-500 text-sm">{status}</p>
        <p className="text-3xl font-bold text-slate-800">{data.count.toLocaleString()}</p>
      </div>
    </div>
  );
};


const Dashboard: React.FC<DashboardProps> = ({ onInitiateUpdate, onViewReports }) => {
  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-800">OTA 更新狀態</h1>
        <div className="flex space-x-4">
          <button
            onClick={onViewReports}
            className="bg-white text-slate-700 font-semibold py-2 px-4 border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 transition-colors"
          >
            檢視詳細報告
          </button>
          <button
            onClick={onInitiateUpdate}
            className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-blue-700 transition-colors"
          >
            發起新更新
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatusTile status={OtaStatus.UPDATING} />
        <StatusTile status={OtaStatus.COMPLETED} />
        <StatusTile status={OtaStatus.FAILED} />
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">最近7天更新成功率</h2>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <LineChart
              data={successRateData}
              margin={{ top: 5, right: 30, left: -10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis dataKey="name" tick={{ fill: '#64748b' }} stroke="#cbd5e1" />
              <YAxis domain={[95, 100]} unit="%" tick={{ fill: '#64748b' }} stroke="#cbd5e1"/>
              <Tooltip
                contentStyle={{ 
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '0.5rem'
                }}
                labelStyle={{ color: '#1e293b', fontWeight: 'bold' }}
              />
              <Legend wrapperStyle={{ color: '#475569' }}/>
              <Line type="monotone" dataKey="成功率" stroke="#3b82f6" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
