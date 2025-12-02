
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Device, Package, PackageType } from '../types';
import { CloudUploadIcon, LinkIcon, CubeIcon, TagIcon, ArchiveIcon, CheckCircleIcon } from './icons';

interface UpdateWorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const mockDevices: Device[] = Array.from({ length: 50 }, (_, i) => ({
    id: `DEV-${1000 + i}`,
    name: `Device ${1000 + i}`,
    group: i % 5 === 0 ? 'Retail Kiosks' : 'Warehouse Scanners',
    tags: i % 3 === 0 ? ['Q3-Update', 'High-Traffic'] : (i % 7 === 0 ? [] : ['Q3-Update']),
}));

const mockPackages: Package[] = [
  {
    id: 'PKG-1678886400000',
    name: 'Kiosk UI App',
    version: 'v3.1.2',
    type: PackageType.APP,
    description: 'Updated user interface with new branding and accessibility features for retail kiosks.',
    fileName: 'kiosk-ui-v3.1.2.zip',
    fileSize: '12.5 MB',
    uploadDate: '2024-07-20',
  },
  {
    id: 'PKG-1678800000000',
    name: 'Scanner Firmware',
    version: 'v1.9.0-hotfix',
    type: PackageType.FIRMWARE,
    description: 'Hotfix for barcode scanner connectivity issues in low-light environments.',
    fileName: 'scanner-fw-1.9.0-hf.bin',
    fileSize: '2.1 MB',
    uploadDate: '2024-07-18',
  },
  {
    id: 'PKG-1678713600000',
    name: 'Android OS Patch',
    version: 'v11.0.3-sec',
    type: PackageType.OS,
    description: 'Quarterly security patch for all Android-based devices.',
    fileName: 'android-os-patch-11.0.3.zip',
    fileSize: '256.7 MB',
    uploadDate: '2024-07-15',
  },
];


// Step Components defined within the same file for simplicity
const Step1Source: React.FC<{ onNext: (data: any) => void }> = ({ onNext }) => {
    const [sourceType, setSourceType] = useState('url');
    const [url, setUrl] = useState('');
    const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
    const [error, setError] = useState<string | null>(null);

    const isValidUrl = (urlString: string) => {
        if (!urlString.trim().startsWith('http://') && !urlString.trim().startsWith('https://')) {
            return false;
        }
        try {
            new URL(urlString);
            return true;
        } catch (e) {
            return false;
        }
    };

    const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setUrl(e.target.value);
        if (error) {
            setError(null);
        }
    };

    const handleNextClick = () => {
        if (sourceType === 'url') {
            if (!url.trim()) {
                setError('URL 不可為空');
                return;
            }
            if (!isValidUrl(url)) {
                setError('請輸入有效的 URL 格式');
                return;
            }
            setError(null);
            onNext({ sourceType, url });
        } else if (sourceType === 'package') {
            if (!selectedPackage) {
                setError('請選擇一個套件');
                return;
            }
            setError(null);
            onNext({ sourceType, selectedPackage });
        } else {
             onNext({ sourceType }); // For S3
        }
    };
    
    const getButtonClass = (type: string) => {
        return `w-full rounded-md py-2 text-sm font-medium ${sourceType === type ? 'bg-white shadow-sm text-blue-700' : 'text-slate-600'}`;
    };

    return (
        <div>
            <h3 className="text-lg font-medium text-slate-900">步驟一：選擇更新來源</h3>
            <div className="mt-4 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
                <button onClick={() => setSourceType('url')} className={getButtonClass('url')}>下載 URL</button>
                <button onClick={() => setSourceType('package')} className={getButtonClass('package')}>從套件庫</button>
                <button onClick={() => setSourceType('s3')} className={getButtonClass('s3')}>AWS S3</button>
            </div>
            <div className="mt-6">
                {sourceType === 'url' && (
                    <div>
                        <label htmlFor="ota-url" className="block text-sm font-medium text-slate-700">OTA 檔案 URL</label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center"><LinkIcon className="h-5 w-5 text-slate-400" /></div>
                            <input type="text" id="ota-url" value={url} onChange={handleUrlChange} className={`block w-full rounded-md pl-10 focus:ring-blue-500 sm:text-sm ${error ? 'border-red-500 ring-red-500 focus:border-red-500' : 'border-slate-300 focus:border-blue-500'}`} placeholder="https://example.com/update.zip"/>
                        </div>
                        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                    </div>
                )}
                 {sourceType === 'package' && (
                     <div>
                        <label className="block text-sm font-medium text-slate-700">從套件庫中選擇</label>
                         <div className="mt-2 border border-slate-300 rounded-lg p-2 h-48 overflow-y-auto space-y-2">
                           {mockPackages.map(pkg => (
                               <div key={pkg.id} onClick={() => setSelectedPackage(pkg)} className={`flex items-center p-3 rounded-md cursor-pointer transition-colors ${selectedPackage?.id === pkg.id ? 'bg-blue-100 border-blue-400 border' : 'bg-white hover:bg-slate-50 border border-transparent'}`}>
                                   <ArchiveIcon className="w-6 h-6 text-slate-500 mr-4 shrink-0" />
                                   <div className="flex-1">
                                      <p className="font-semibold text-slate-800">{pkg.name}</p>
                                      <p className="text-sm text-slate-500">{pkg.version} - {pkg.fileSize}</p>
                                   </div>
                                   {selectedPackage?.id === pkg.id && <CheckCircleIcon className="w-6 h-6 text-blue-600 shrink-0"/>}
                               </div>
                           ))}
                        </div>
                        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                    </div>
                )}
                {sourceType === 's3' && (
                     <div>
                        <label className="block text-sm font-medium text-slate-700">從 S3 儲存桶中選擇</label>
                         <div className="mt-2 border border-slate-300 rounded-lg p-4 h-48 overflow-y-auto">
                           {['update_v2.3.1.zip', 'hotfix_v2.3.0a.zip', 'firmware_stable.bin'].map(file => (
                               <div key={file} className="flex items-center p-2 rounded-md hover:bg-slate-100 cursor-pointer">
                                   <CloudUploadIcon className="w-5 h-5 text-slate-500 mr-3" />
                                   <span>{file}</span>
                               </div>
                           ))}
                        </div>
                    </div>
                )}
            </div>
            <div className="mt-8 text-right">
                <button onClick={handleNextClick} className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-blue-700 transition-colors">下一步</button>
            </div>
        </div>
    );
};

const Step2Info: React.FC<{ onNext: (data: any) => void, onBack: () => void, formData: any }> = ({ onNext, onBack, formData }) => {
    const [version, setVersion] = useState(formData.step1?.selectedPackage?.version || 'v2.3.1');
    const [description, setDescription] = useState(formData.step1?.selectedPackage?.description || 'Quarterly security update and performance improvements.');
    const fileSize = formData.step1?.selectedPackage?.fileSize || '256.7 MB';

    const handleNext = () => {
        onNext({ version, description });
    };
    
    return (
        <div>
             <h3 className="text-lg font-medium text-slate-900">步驟二：輸入版本資訊</h3>
             <div className="mt-4 space-y-4">
                 <div>
                    <label htmlFor="version" className="block text-sm font-medium text-slate-700">版本號</label>
                    <input type="text" id="version" value={version} onChange={e => setVersion(e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
                 </div>
                 <div>
                    <label htmlFor="description" className="block text-sm font-medium text-slate-700">說明</label>
                    <textarea id="description" rows={3} value={description} onChange={e => setDescription(e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"></textarea>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                     <div className="bg-slate-100 p-3 rounded-md">
                         <p className="text-sm text-slate-500">檔案大小</p>
                         <p className="font-mono text-slate-800">{fileSize}</p>
                     </div>
                     <div className="bg-slate-100 p-3 rounded-md">
                         <p className="text-sm text-slate-500">SHA-256</p>
                         <p className="font-mono text-slate-800 text-xs truncate">a1b2c3d4e5f6...</p>
                     </div>
                 </div>
             </div>
             <div className="mt-8 flex justify-between">
                <button onClick={onBack} className="bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-lg hover:bg-slate-300 transition-colors">上一步</button>
                <button onClick={handleNext} className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-blue-700 transition-colors">下一步</button>
            </div>
        </div>
    );
};

const Step3Targets: React.FC<{ onNext: (data: any) => void, onBack: () => void }> = ({ onNext, onBack }) => {
    const allGroups = useMemo(() => [...new Set(mockDevices.map(d => d.group))].sort(), []);
    const allTags = useMemo(() => [...new Set(mockDevices.flatMap(d => d.tags))].sort(), []);

    const [selectedFilters, setSelectedFilters] = useState<{type: 'group' | 'tag', value: string}[]>([]);
    const [filterSearchTerm, setFilterSearchTerm] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [selectedDeviceIds, setSelectedDeviceIds] = useState<Set<string>>(new Set());
    const [deviceSearchTerm, setDeviceSearchTerm] = useState('');
    
    const dropdownRef = useRef<HTMLDivElement>(null);

    const filteredDevices = useMemo(() => {
        if (selectedFilters.length === 0) {
            return [];
        }

        const selectedGroups = new Set(selectedFilters.filter(f => f.type === 'group').map(f => f.value));
        const selectedTags = new Set(selectedFilters.filter(f => f.type === 'tag').map(f => f.value));

        return mockDevices.filter(device => {
            const inGroup = selectedGroups.has(device.group);
            const inTag = device.tags.some(tag => selectedTags.has(tag));
            return inGroup || inTag;
        });
    }, [selectedFilters]);

    useEffect(() => {
        setSelectedDeviceIds(new Set(filteredDevices.map(d => d.id)));
    }, [filteredDevices]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const addFilter = (type: 'group' | 'tag', value: string) => {
        if (!selectedFilters.some(f => f.type === type && f.value === value)) {
            setSelectedFilters([...selectedFilters, { type, value }]);
        }
        setFilterSearchTerm('');
        setIsDropdownOpen(false);
    };

    const removeFilter = (index: number) => {
        setSelectedFilters(selectedFilters.filter((_, i) => i !== index));
    };
    
    const handleToggleDeviceSelection = (deviceId: string) => {
        const newSelection = new Set(selectedDeviceIds);
        if (newSelection.has(deviceId)) {
            newSelection.delete(deviceId);
        } else {
            newSelection.add(deviceId);
        }
        setSelectedDeviceIds(newSelection);
    };

    const handleSelectAll = () => {
        setSelectedDeviceIds(new Set(filteredDevices.map(d => d.id)));
    };

    const handleDeselectAll = () => {
        setSelectedDeviceIds(new Set());
    };

    const availableFilters = useMemo(() => {
        const groups = allGroups
            .filter(g => !selectedFilters.some(f => f.type === 'group' && f.value === g))
            .filter(g => g.toLowerCase().includes(filterSearchTerm.toLowerCase()))
            .map(value => ({ type: 'group' as const, value }));

        const tags = allTags
            .filter(t => !selectedFilters.some(f => f.type === 'tag' && f.value === t))
            .filter(t => t.toLowerCase().includes(filterSearchTerm.toLowerCase()))
            .map(value => ({ type: 'tag' as const, value }));
        
        return [...groups, ...tags];
    }, [filterSearchTerm, selectedFilters, allGroups, allTags]);

    const displayedDevices = useMemo(() => filteredDevices.filter(d => 
        d.name.toLowerCase().includes(deviceSearchTerm.toLowerCase())
    ), [filteredDevices, deviceSearchTerm]);

    return (
        <div>
            <h3 className="text-lg font-medium text-slate-900">步驟三：選擇目標設備</h3>
            
            <div className="mt-4">
                <label className="block text-sm font-medium text-slate-700 mb-1">依群組或標籤篩選</label>
                <div ref={dropdownRef} className="relative">
                    <div className="w-full border border-slate-300 rounded-lg p-2 flex flex-wrap items-center gap-2 min-h-[42px]" onClick={() => setIsDropdownOpen(true)}>
                        {selectedFilters.map((filter, index) => (
                           <span key={`${filter.type}-${filter.value}`} className="inline-flex items-center gap-x-1.5 px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                                {filter.type === 'group' ? <CubeIcon className="w-3 h-3"/> : <TagIcon className="w-3 h-3" />}
                                {filter.value}
                                <button onClick={(e) => { e.stopPropagation(); removeFilter(index); }} className="ml-1 text-blue-600 hover:text-blue-800 focus:outline-none">&times;</button>
                           </span>
                        ))}
                        <input 
                            type="text" 
                            value={filterSearchTerm}
                            onChange={e => setFilterSearchTerm(e.target.value)}
                            onFocus={() => setIsDropdownOpen(true)}
                            placeholder={selectedFilters.length > 0 ? "新增篩選..." : "選擇群組或標籤..."}
                            className="flex-grow border-none focus:ring-0 p-1 text-sm min-w-[120px]"
                        />
                    </div>
                    
                    {isDropdownOpen && (
                        <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                            {availableFilters.length > 0 ? availableFilters.map(filter => (
                                <div key={`${filter.type}-${filter.value}`} onClick={() => addFilter(filter.type, filter.value)} className="cursor-pointer select-none relative py-2 pl-3 pr-9 text-slate-900 hover:bg-slate-100 flex items-center gap-3">
                                    {filter.type === 'group' ? 
                                        <span className="text-xs font-semibold uppercase text-sky-600 bg-sky-100 px-2 py-0.5 rounded-full">群組</span> : 
                                        <span className="text-xs font-semibold uppercase text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">標籤</span>}
                                    <span className="font-normal block truncate">{filter.value}</span>
                                </div>
                            )) : (
                                <div className="cursor-default select-none relative py-2 px-4 text-slate-500">
                                    沒有結果
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-6">
                <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-4">
                        <h4 className="text-md font-medium text-slate-800">目標設備 ({selectedDeviceIds.size})</h4>
                         {filteredDevices.length > 0 && (
                            <div className="flex space-x-3">
                                <button onClick={handleSelectAll} className="text-sm font-semibold text-blue-600 hover:underline">全選</button>
                                <button onClick={handleDeselectAll} className="text-sm font-semibold text-blue-600 hover:underline">全部取消</button>
                            </div>
                        )}
                    </div>
                    <input 
                        type="text" 
                        placeholder="搜尋設備..." 
                        value={deviceSearchTerm} 
                        onChange={(e) => setDeviceSearchTerm(e.target.value)} 
                        className="block w-1/3 rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" 
                    />
                </div>
                <div className="border border-slate-300 rounded-lg p-2 h-60 overflow-y-auto space-y-2 bg-slate-50">
                    {displayedDevices.length > 0 ? displayedDevices.map(device => (
                        <div key={device.id} className="bg-white rounded-lg shadow-sm border transition-colors hover:bg-slate-50">
                             <label htmlFor={`device-${device.id}`} className="flex items-start p-3 space-x-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    id={`device-${device.id}`}
                                    checked={selectedDeviceIds.has(device.id)}
                                    onChange={() => handleToggleDeviceSelection(device.id)}
                                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-1"
                                />
                                <div className="flex-1">
                                    <div className="font-semibold text-slate-800 truncate text-sm">{device.name}</div>
                                    <div className="mt-2 space-y-2 text-xs">
                                        <div className="flex items-center text-slate-600">
                                            <CubeIcon className="w-4 h-4 mr-2 text-slate-400 shrink-0" />
                                            <span className="font-medium text-slate-500 mr-2">群組:</span>
                                            <span>{device.group}</span>
                                        </div>
                                        <div className="flex items-start text-slate-600">
                                            <TagIcon className="w-4 h-4 mr-2 text-slate-400 shrink-0 mt-0.5" />
                                            <span className="font-medium text-slate-500 mr-2 shrink-0">標籤:</span>
                                            <div className="flex flex-wrap gap-1">
                                                {device.tags.map(tag => (
                                                    <span key={tag} className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                        {tag}
                                                    </span>
                                                ))}
                                                {device.tags.length === 0 && <span className="text-slate-400">無</span>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </label>
                        </div>
                    )) : (
                        <div className="flex items-center justify-center h-full text-sm text-slate-500">
                            <p>{selectedFilters.length === 0 ? '請選擇篩選條件以檢視設備' : '沒有符合條件的設備'}</p>
                        </div>
                    )}
                </div>
            </div>
            
            <div className="mt-8 flex justify-between">
                <button onClick={onBack} className="bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-lg hover:bg-slate-300 transition-colors">上一步</button>
                <button onClick={() => onNext({ count: selectedDeviceIds.size })} className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-blue-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed" disabled={selectedDeviceIds.size === 0}>下一步</button>
            </div>
        </div>
    );
};

const Step4Schedule: React.FC<{ onNext: (data: any) => void, onBack: () => void }> = ({ onNext, onBack }) => {
    const [scheduleType, setScheduleType] = useState<'IMMEDIATE' | 'SCHEDULED'>('IMMEDIATE');
    
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    now.setMinutes(now.getMinutes() + 5);
    const defaultTime = now.toTimeString().substring(0, 5);

    const [date, setDate] = useState(today);
    const [time, setTime] = useState(defaultTime);

    const handleNext = () => {
        let releaseDate;
        if (scheduleType === 'IMMEDIATE') {
            releaseDate = new Date().toISOString();
        } else {
            if (!date || !time) {
                // This is a basic alert, in a real app a more robust validation UI would be better.
                alert("請選擇有效的日期和時間。");
                return;
            }
            const scheduledDateTime = new Date(`${date}T${time}`);
            if (scheduledDateTime < new Date()) {
                alert("排程時間必須是未來的時間。");
                return;
            }
            releaseDate = scheduledDateTime.toISOString();
        }
        onNext({ scheduleType, releaseDate });
    };

    return (
        <div>
            <h3 className="text-lg font-medium text-slate-900">步驟四：排程部署</h3>
            <div className="mt-4">
                <div className="grid grid-cols-2 gap-4">
                    <button 
                        onClick={() => setScheduleType('IMMEDIATE')}
                        className={`p-4 rounded-lg border-2 text-center transition-colors ${scheduleType === 'IMMEDIATE' ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-white hover:bg-slate-50'}`}
                    >
                        <h4 className="font-semibold text-slate-800">立即部署</h4>
                        <p className="text-sm text-slate-500">完成後立即開始更新</p>
                    </button>
                    <button 
                        onClick={() => setScheduleType('SCHEDULED')}
                        className={`p-4 rounded-lg border-2 text-center transition-colors ${scheduleType === 'SCHEDULED' ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-white hover:bg-slate-50'}`}
                    >
                        <h4 className="font-semibold text-slate-800">排程部署</h4>
                        <p className="text-sm text-slate-500">在指定時間開始更新</p>
                    </button>
                </div>

                {scheduleType === 'SCHEDULED' && (
                    <div className="mt-6 p-4 bg-slate-50 rounded-lg animate-fade-in">
                         <h4 className="font-semibold text-slate-700 mb-2">設定部署時間</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="schedule-date" className="block text-sm font-medium text-slate-700">日期</label>
                                <input 
                                    type="date" 
                                    id="schedule-date"
                                    value={date}
                                    onChange={e => setDate(e.target.value)}
                                    min={today}
                                    className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label htmlFor="schedule-time" className="block text-sm font-medium text-slate-700">時間</label>
                                <input 
                                    type="time" 
                                    id="schedule-time"
                                    value={time}
                                    onChange={e => setTime(e.target.value)}
                                    className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <div className="mt-8 flex justify-between">
                <button onClick={onBack} className="bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-lg hover:bg-slate-300 transition-colors">上一步</button>
                <button onClick={handleNext} className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-blue-700 transition-colors">下一步</button>
            </div>
        </div>
    );
};

const Step5Confirm: React.FC<{ data: any, onBack: () => void, onSubmit: () => void }> = ({ data, onBack, onSubmit }) => {
    const sourceText = data.step1.sourceType === 'package' 
        ? data.step1.selectedPackage.name 
        : data.step1.sourceType === 'url' ? data.step1.url : 'AWS S3';
    const versionText = data.step2.version;
    const scheduleData = data.step4;
    const scheduleText = scheduleData.scheduleType === 'IMMEDIATE' 
        ? '立即' 
        : new Date(scheduleData.releaseDate).toLocaleString('zh-TW', { dateStyle: 'long', timeStyle: 'short' });
    
    return (
        <div>
            <h3 className="text-lg font-medium text-slate-900">步驟五：確認與發布</h3>
            <div className="mt-4 space-y-3 bg-slate-50 p-4 rounded-lg">
                <div className="flex justify-between border-b pb-2"><span className="text-slate-500">更新來源</span><span className="font-mono text-slate-800 truncate w-1/2 text-right">{sourceText}</span></div>
                <div className="flex justify-between border-b pb-2"><span className="text-slate-500">版本</span><span className="font-medium text-slate-800">{versionText}</span></div>
                <div className="flex justify-between border-b pb-2"><span className="text-slate-500">目標設備數</span><span className="font-medium text-slate-800">{data.step3.count}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">部署時間</span><span className="font-medium text-slate-800">{scheduleText}</span></div>
            </div>
            <div className="mt-8 flex justify-between">
                <button onClick={onBack} className="bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-lg hover:bg-slate-300 transition-colors">上一步</button>
                <button onClick={onSubmit} className="bg-green-600 text-white font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-green-700 transition-colors">確認部署</button>
            </div>
        </div>
    );
};


const UpdateWorkflowModal: React.FC<UpdateWorkflowModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<any>({});

  if (!isOpen) return null;

  const handleNext = (stepData: any) => {
    setFormData(prev => ({ ...prev, [`step${step}`]: stepData }));
    setStep(prev => prev + 1);
  };
  
  const handleBack = () => {
    setStep(prev => prev - 1);
  };
  
  const resetWorkflow = () => {
    setStep(1);
    setFormData({});
  };

  const handleSubmit = () => {
    console.log("Deploying OTA update with data:", formData);
    resetWorkflow();
    onClose();
    // Here you would typically show a success notification
  };
  
  const handleClose = () => {
      resetWorkflow();
      onClose();
  };

  const renderStep = () => {
    switch (step) {
      case 1: return <Step1Source onNext={handleNext} />;
      case 2: return <Step2Info onNext={handleNext} onBack={handleBack} formData={formData} />;
      case 3: return <Step3Targets onNext={handleNext} onBack={handleBack} />;
      case 4: return <Step4Schedule onNext={handleNext} onBack={handleBack} />;
      case 5: return <Step5Confirm data={formData} onBack={handleBack} onSubmit={handleSubmit} />;
      default: return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all p-8">
        <div className="flex justify-between items-start">
            <h2 className="text-2xl font-bold text-slate-800">發起新更新</h2>
            <button onClick={handleClose} className="text-slate-400 hover:text-slate-600">&times;</button>
        </div>
        
        {/* Progress Bar */}
        <div className="my-6">
            <div className="flex justify-between mb-1">
                {['來源', '資訊', '目標', '排程', '確認'].map((name, index) => (
                    <div key={name} className={`text-sm ${index + 1 <= step ? 'text-blue-600 font-semibold' : 'text-slate-500'}`}>{name}</div>
                ))}
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${(step-1)/4 * 100}%` }}></div>
            </div>
        </div>
        
        <div className="mt-4">
            {renderStep()}
        </div>
      </div>
    </div>
  );
};

export default UpdateWorkflowModal;