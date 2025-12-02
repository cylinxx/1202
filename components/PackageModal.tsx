import React, { useState, useEffect, useRef } from 'react';
import { Package, PackageType } from '../types';
import { CloudUploadIcon } from './icons';

interface PackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (pkg: Package) => void;
  packageToEdit?: Package | null;
}

const PackageModal: React.FC<PackageModalProps> = ({ isOpen, onClose, onSave, packageToEdit }) => {
  const isEditMode = !!packageToEdit;
  const [name, setName] = useState('');
  const [version, setVersion] = useState('');
  const [type, setType] = useState<PackageType>(PackageType.APP);
  const [description, setDescription] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (packageToEdit) {
      setName(packageToEdit.name);
      setVersion(packageToEdit.version);
      setType(packageToEdit.type);
      setDescription(packageToEdit.description);
      setFileName(packageToEdit.fileName);
      setFileSize(packageToEdit.fileSize);
    } else {
      // Reset form for create mode
      setName('');
      setVersion('');
      setType(PackageType.APP);
      setDescription('');
      setFileName('');
      setFileSize('');
    }
  }, [packageToEdit, isOpen]);
  
  if (!isOpen) return null;

  const handleFileSelect = (file: File) => {
    if (file) {
      setFileName(file.name);
      setFileSize(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
      e.dataTransfer.clearData();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
          handleFileSelect(e.target.files[0]);
      }
  };

  const handleSubmit = () => {
    const pkg: Package = {
      id: packageToEdit?.id || `PKG-${Date.now()}`,
      name,
      version,
      type,
      description,
      fileName,
      fileSize,
      uploadDate: packageToEdit?.uploadDate || new Date().toISOString().split('T')[0],
    };
    onSave(pkg);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg transform transition-all p-8">
        <div className="flex justify-between items-start">
          <h2 className="text-2xl font-bold text-slate-800">{isEditMode ? '編輯套件' : '上傳新套件'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">&times;</button>
        </div>
        <div className="mt-6 space-y-4">
          {!isEditMode && (
             <div 
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 hover:border-slate-400'}`}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
             >
                <CloudUploadIcon className="w-12 h-12 mx-auto text-slate-400" />
                {fileName ? (
                    <div>
                        <p className="mt-2 text-sm font-semibold text-slate-800">{fileName}</p>
                        <p className="text-xs text-slate-500">{fileSize}</p>
                    </div>
                ) : (
                    <p className="mt-2 text-sm text-slate-600">拖放檔案至此, 或點擊上傳</p>
                )}
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pkg-name" className="block text-sm font-medium text-slate-700">套件名稱</label>
              <input type="text" id="pkg-name" value={name} onChange={e => setName(e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
            </div>
            <div>
              <label htmlFor="pkg-version" className="block text-sm font-medium text-slate-700">版本</label>
              <input type="text" id="pkg-version" value={version} onChange={e => setVersion(e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm" />
            </div>
          </div>
          <div>
            <label htmlFor="pkg-type" className="block text-sm font-medium text-slate-700">類型</label>
            <select id="pkg-type" value={type} onChange={e => setType(e.target.value as PackageType)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm">
              {Object.values(PackageType).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="pkg-description" className="block text-sm font-medium text-slate-700">說明</label>
            <textarea id="pkg-description" rows={3} value={description} onChange={e => setDescription(e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"></textarea>
          </div>
        </div>
        <div className="mt-8 flex justify-end space-x-4">
          <button onClick={onClose} className="bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-lg hover:bg-slate-300 transition-colors">取消</button>
          <button onClick={handleSubmit} className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-blue-700 transition-colors">儲存</button>
        </div>
      </div>
    </div>
  );
};

export default PackageModal;
