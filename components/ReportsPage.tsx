
import React, { useState, useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { OtaTask, OtaStatus, FailureReason, DeviceStatus, StatusHistory } from '../types';
import { CheckCircleIcon, ExclamationCircleIcon, UpdateIcon, ClockIcon } from './icons';

const mockTasks: OtaTask[] = [
  {
    id: 'OTA-2025-01-15-A',
    releaseDate: '2025-01-15',
    version: 'v2.4.0',
    description: 'Major feature update for all devices.',
    targetCount: 1500,
    successCount: 0,
    failureCount: 0,
    deviceStatuses: Array.from({ length: 1500 }, (_, i) => ({
      device: { id: `DEV-${4000 + i}`, name: `Device ${4000 + i}`, group: 'All', tags: ['v2.4-rollout'] },
      status: OtaStatus.PENDING,
      lastUpdate: 'N/A'
    })),
    history: [
      { status: OtaStatus.PENDING, timestamp: '2024-07-23 10:00:00 UTC', note: '任務已排程' }
    ],
  },
  {
    id: 'OTA-2024-07-21-A',
    releaseDate: '2024-07-21',
    version: 'v2.3.1',
    description: 'Quarterly security update and performance improvements for front-facing cameras.',
    targetCount: 500,
    successCount: 489,
    failureCount: 11,
    deviceStatuses: Array.from({ length: 500 }, (_, i) => ({
      device: { id: `DEV-${1000 + i}`, name: `Device ${1000 + i}`, group: i % 5 === 0 ? 'Retail Kiosks' : 'Warehouse Scanners', tags: ['Q3-Update'] },
      status: i < 489 ? OtaStatus.COMPLETED : (i < 500 ? OtaStatus.FAILED : OtaStatus.UPDATING),
      reason: i >= 489 && i < 492 ? FailureReason.DOWNLOAD_FAILED : (i >= 492 && i < 500 ? FailureReason.HASH_MISMATCH : undefined),
      lastUpdate: '2024-07-21 10:30 UTC'
    })),
    history: [
      { status: OtaStatus.PENDING, timestamp: '2024-07-21 09:00:00 UTC', note: '任務已建立' },
      { status: OtaStatus.UPDATING, timestamp: '2024-07-21 10:00:00 UTC', note: '更新已開始' },
      { status: OtaStatus.FAILED, timestamp: '2024-07-21 10:30:00 UTC', note: '部分設備更新失敗' }
    ],
  },
  {
    id: 'OTA-2024-07-20-D',
    releaseDate: '2024-07-20',
    version: 'v2.3.0p2',
    description: 'Patch for warehouse scanners network connectivity.',
    targetCount: 120,
    successCount: 95,
    failureCount: 5,
    deviceStatuses: Array.from({ length: 120 }, (_, i) => ({
      device: { id: `DEV-${5000 + i}`, name: `Warehouse Scanner ${5000 + i}`, group: 'Warehouse Scanners', tags: ['Hotfix', 'Network'] },
      status: i < 95 ? OtaStatus.COMPLETED : (i < 100 ? OtaStatus.FAILED : OtaStatus.UPDATING),
      reason: i >= 95 && i < 100 ? FailureReason.NO_RESPONSE : undefined,
      lastUpdate: '2024-07-20 18:00 UTC'
    })),
    history: [
      { status: OtaStatus.PENDING, timestamp: '2024-07-20 17:00:00 UTC', note: '任務已建立' },
      { status: OtaStatus.UPDATING, timestamp: '2024-07-20 18:00:00 UTC', note: '更新已開始' }
    ],
  },
   {
    id: 'OTA-2024-07-15-C',
    releaseDate: '2024-07-15',
    version: 'v2.3.0',
    description: 'Initial rollout of the new UI for logistics devices.',
    targetCount: 250,
    successCount: 248,
    failureCount: 2,
    deviceStatuses: Array.from({ length: 250 }, (_, i) => ({
      device: { id: `DEV-${2000 + i}`, name: `Device ${2000 + i}`, group: 'Logistics', tags: ['UI-Refresh'] },
      status: i < 248 ? OtaStatus.COMPLETED : OtaStatus.FAILED,
      reason: i >= 248 ? FailureReason.INSTALL_ERROR : undefined,
      lastUpdate: '2024-07-15 14:00 UTC'
    })),
    history: [
      { status: OtaStatus.PENDING, timestamp: '2024-07-15 13:00:00 UTC', note: '任務已建立' },
      { status: OtaStatus.UPDATING, timestamp: '2024-07-15 13:30:00 UTC', note: '更新已開始' },
      { status: OtaStatus.FAILED, timestamp: '2024-07-15 14:00:00 UTC', note: '部分設備更新失敗' }
    ],
  },
  {
    id: 'OTA-2024-07-10-B',
    releaseDate: '2024-07-10',
    version: 'v2.2.8',
    description: 'Hotfix for battery drain issue on legacy models.',
    targetCount: 80,
    successCount: 80,
    failureCount: 0,
    deviceStatuses: Array.from({ length: 80 }, (_, i) => ({
      device: { id: `DEV-${3000 + i}`, name: `Device ${3000 + i}`, group: 'Legacy', tags: ['Hotfix'] },
      status: OtaStatus.COMPLETED,
      lastUpdate: '2024-07-10 09:00 UTC'
    })),
    history: [
      { status: OtaStatus.PENDING, timestamp: '2024-07-10 08:00:00 UTC', note: '任務已建立' },
      { status: OtaStatus.UPDATING, timestamp: '2024-07-10 08:30:00 UTC', note: '更新已開始' },
      { status: OtaStatus.COMPLETED, timestamp: '2024-07-10 09:00:00 UTC', note: '所有設備更新成功' }
    ],
  },
];

const getTaskStatus = (task: OtaTask): OtaStatus => {
  if (new Date(task.releaseDate) > new Date()) {
    return OtaStatus.PENDING;
  }
  if (task.successCount + task.failureCount < task.targetCount) {
    return OtaStatus.UPDATING;
  }
  if (task.failureCount > 0) {
    return OtaStatus.FAILED;
  }
  return OtaStatus.COMPLETED;
};

const StatusBadge: React.FC<{ status: OtaStatus }> = ({ status }) => {
    const statusConfig = {
        [OtaStatus.COMPLETED]: {
            style: 'bg-green-100 text-green-800',
            icon: <CheckCircleIcon className="w-4 h-4" />
        },
        [OtaStatus.FAILED]: {
            style: 'bg-red-100 text-red-800',
            icon: <ExclamationCircleIcon className="w-4 h-4" />
        },
        [OtaStatus.UPDATING]: {
            style: 'bg-blue-100 text-blue-800',
            icon: <UpdateIcon className="w-4 h-4 animate-spin" />
        },
        [OtaStatus.PENDING]: {
            style: 'bg-yellow-100 text-yellow-800',
            icon: <ClockIcon className="w-4 h-4" />
        },
    };

    const config = statusConfig[status];

    return (
        <span className={`inline-flex items-center gap-x-1.5 px-2 py-1 text-xs font-medium rounded-full ${config.style}`}>
            {config.icon}
            {status}
        </span>
    );
};

const FailureReasonChart: React.FC<{ data: DeviceStatus[] }> = ({ data }) => {
    const failureData = useMemo(() => {
        const counts = data.reduce((acc, curr) => {
            if (curr.status === OtaStatus.FAILED && curr.reason) {
                acc[curr.reason] = (acc[curr.reason] || 0) + 1;
            }
            return acc;
        }, {} as Record<FailureReason, number>);
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [data]);

    const COLORS = ['#ef4444', '#f97316', '#eab308', '#84cc16'];

    if(failureData.length === 0) {
        return <div className="flex items-center justify-center h-full text-slate-500">沒有失敗數據</div>
    }

    return (
        <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer>
                <PieChart>
                    <Pie
                        data={failureData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        nameKey="name"
                        label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                            const radius = Number(innerRadius) + (Number(outerRadius) - Number(innerRadius)) * 0.5;
                            const x = Number(cx) + radius * Math.cos(-Number(midAngle) * (Math.PI / 180));
                            const y = Number(cy) + radius * Math.sin(-Number(midAngle) * (Math.PI / 180));
                            return <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central">
                                {`${(Number(percent) * 100).toFixed(0)}%`}
                            </text>
                        }}
                    >
                        {failureData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};

const TaskDetailView: React.FC<{ task: OtaTask; onBack: () => void }> = ({ task, onBack }) => {
    const [filter, setFilter] = useState<'ALL' | 'FAILED'>('ALL');

    const filteredDevices = useMemo(() => {
        if (filter === 'FAILED') {
            return task.deviceStatuses.filter(d => d.status === OtaStatus.FAILED);
        }
        return task.deviceStatuses;
    }, [task.deviceStatuses, filter]);
    
    return (
         <div className="bg-white p-6 rounded-xl shadow-lg animate-fade-in">
            <button onClick={onBack} className="text-blue-600 hover:underline mb-4">&larr; 返回任務列表</button>
            <h2 className="text-2xl font-bold text-slate-800">{task.id} - {task.version}</h2>
            <p className="text-slate-500 mt-1 mb-6">{task.description}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-slate-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-slate-700 mb-2">任務詳情</h3>
                    <div className="flex justify-between py-1 border-b"><span className="text-slate-500">發布日期</span><span className="font-medium text-slate-800">{task.releaseDate}</span></div>
                    <div className="flex justify-between py-1 border-b"><span className="text-slate-500">目標設備</span><span className="font-medium text-slate-800">{task.targetCount}</span></div>
                    <div className="flex justify-between py-1 border-b"><span className="text-slate-500 text-green-600">成功</span><span className="font-medium text-green-600">{task.successCount}</span></div>
                    <div className="flex justify-between pt-1"><span className="text-slate-500 text-red-600">失敗</span><span className="font-medium text-red-600">{task.failureCount}</span></div>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-slate-700 mb-2">失敗原因分析</h3>
                    <FailureReasonChart data={task.deviceStatuses} />
                </div>
            </div>

            {task.history && task.history.length > 0 && (
              <div className="bg-slate-50 p-6 rounded-lg mb-6">
                  <h3 className="font-semibold text-slate-700 mb-4">任務歷史紀錄</h3>
                  <div className="relative pl-4 border-l-2 border-slate-200">
                      {task.history
                          .slice()
                          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                          .map((item, index) => {
                              const statusDotColor = {
                                  [OtaStatus.COMPLETED]: 'bg-green-500',
                                  [OtaStatus.FAILED]: 'bg-red-500',
                                  [OtaStatus.UPDATING]: 'bg-blue-500',
                                  [OtaStatus.PENDING]: 'bg-yellow-500',
                              };
                              return (
                                  <div key={index} className="relative pl-8 pb-8 last:pb-0">
                                      <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full ${statusDotColor[item.status]}`}></div>
                                      <div className="flex items-center gap-3">
                                          <StatusBadge status={item.status} />
                                          <span className="text-sm text-slate-500 font-mono">{new Date(item.timestamp).toLocaleString('zh-TW')}</span>
                                      </div>
                                      <p className="mt-2 text-sm text-slate-600">{item.note}</p>
                                  </div>
                              );
                          })}
                  </div>
              </div>
            )}

            <div>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold text-slate-800">設備狀態</h3>
                    <div className="flex space-x-2">
                        <button onClick={() => setFilter('ALL')} className={`px-3 py-1 text-sm rounded-md ${filter === 'ALL' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'}`}>全部</button>
                        <button onClick={() => setFilter('FAILED')} className={`px-3 py-1 text-sm rounded-md ${filter === 'FAILED' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'}`}>僅顯示失敗</button>
                    </div>
                </div>
                <div className="overflow-x-auto max-h-96">
                    <table className="w-full text-sm text-left text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-100 sticky top-0">
                            <tr>
                                <th scope="col" className="px-6 py-3">設備 ID</th>
                                <th scope="col" className="px-6 py-3">狀態</th>
                                <th scope="col" className="px-6 py-3">失敗原因</th>
                                <th scope="col" className="px-6 py-3">最後更新</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredDevices.map(({ device, status, reason, lastUpdate }) => (
                                <tr key={device.id} className="bg-white border-b hover:bg-slate-50">
                                    <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">{device.name}</td>
                                    <td className="px-6 py-4"><StatusBadge status={status} /></td>
                                    <td className="px-6 py-4">{reason || 'N/A'}</td>
                                    <td className="px-6 py-4">{lastUpdate}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
         </div>
    );
};


const ReportsPage: React.FC<{ onBackToDashboard: () => void }> = ({ onBackToDashboard }) => {
  const [selectedTask, setSelectedTask] = useState<OtaTask | null>(null);
  const [statusFilter, setStatusFilter] = useState<OtaStatus | 'ALL'>('ALL');

  const sortedTasks = useMemo(() => 
    [...mockTasks].sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime()), 
    []
  );

  const filteredTasks = useMemo(() => {
      if (statusFilter === 'ALL') {
          return sortedTasks;
      }
      return sortedTasks.filter(task => getTaskStatus(task) === statusFilter);
  }, [statusFilter, sortedTasks]);

  if (selectedTask) {
    return <TaskDetailView task={selectedTask} onBack={() => setSelectedTask(null)} />;
  }
  
  const getFilterButtonClasses = (isActive: boolean) => {
    return `px-3 py-1 text-sm rounded-full transition-colors ${isActive ? 'bg-blue-600 text-white font-semibold' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`;
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center space-x-4">
        <button onClick={onBackToDashboard} className="text-blue-600 hover:underline">&larr; 返回儀表板</button>
        <h1 className="text-3xl font-bold text-slate-800">OTA 任務報告</h1>
      </div>
      
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="flex items-center space-x-2 mb-6">
          <span className="text-sm font-medium text-slate-600">篩選狀態:</span>
          <button onClick={() => setStatusFilter('ALL')} className={getFilterButtonClasses(statusFilter === 'ALL')}>全部</button>
          {Object.values(OtaStatus).map(status => (
              <button key={status} onClick={() => setStatusFilter(status)} className={getFilterButtonClasses(statusFilter === status)}>{status}</button>
          ))}
        </div>

        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-500">
                <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                    <tr>
                        <th scope="col" className="px-6 py-3">任務 ID</th>
                        <th scope="col" className="px-6 py-3">版本</th>
                        <th scope="col" className="px-6 py-3">狀態</th>
                        <th scope="col" className="px-6 py-3">發布日期</th>
                        <th scope="col" className="px-6 py-3">目標設備</th>
                        <th scope="col" className="px-6 py-3">成功</th>
                        <th scope="col" className="px-6 py-3">失敗</th>
                        <th scope="col" className="px-6 py-3">成功率</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredTasks.map((task) => (
                        <tr key={task.id} className="bg-white border-b hover:bg-slate-50 cursor-pointer" onClick={() => setSelectedTask(task)}>
                            <td className="px-6 py-4 font-medium text-blue-600 whitespace-nowrap">{task.id}</td>
                            <td className="px-6 py-4">{task.version}</td>
                            <td className="px-6 py-4"><StatusBadge status={getTaskStatus(task)} /></td>
                            <td className="px-6 py-4">{task.releaseDate}</td>
                            <td className="px-6 py-4">{task.targetCount}</td>
                            <td className="px-6 py-4 text-green-600">{task.successCount}</td>
                            <td className="px-6 py-4 text-red-600">{task.failureCount}</td>
                            <td className="px-6 py-4">{task.targetCount > 0 ? ((task.successCount / task.targetCount) * 100).toFixed(2) : '100.00'}%</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;