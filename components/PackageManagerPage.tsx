import React, { useState } from 'react';
import { Package, PackageType } from '../types';
import { PencilIcon, TrashIcon } from './icons';
import PackageModal from './PackageModal';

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

const ConfirmationModal: React.FC<{ isOpen: boolean, onClose: () => void, onConfirm: () => void, title: string, message: string }> = ({ isOpen, onClose, onConfirm, title, message }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm">
                <h3 className="text-lg font-bold text-slate-800">{title}</h3>
                <p className="mt-2 text-sm text-slate-600">{message}</p>
                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300">取消</button>
                    <button onClick={onConfirm} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">確認刪除</button>
                </div>
            </div>
        </div>
    );
}

const PackageManagerPage: React.FC = () => {
  const [packages, setPackages] = useState<Package[]>(mockPackages);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [packageToEdit, setPackageToEdit] = useState<Package | null>(null);
  const [packageToDelete, setPackageToDelete] = useState<Package | null>(null);

  const handleOpenCreateModal = () => {
    setPackageToEdit(null);
    setIsModalOpen(true);
  };
  
  const handleOpenEditModal = (pkg: Package) => {
    setPackageToEdit(pkg);
    setIsModalOpen(true);
  };

  const handleSavePackage = (pkg: Package) => {
    setPackages(prev => {
      const index = prev.findIndex(p => p.id === pkg.id);
      if (index > -1) {
        // Update
        const newPackages = [...prev];
        newPackages[index] = pkg;
        return newPackages;
      } else {
        // Create
        return [pkg, ...prev];
      }
    });
  };
  
  const handleDeletePackage = (pkg: Package) => {
      setPackageToDelete(pkg);
  };
  
  const confirmDelete = () => {
      if(packageToDelete) {
          setPackages(prev => prev.filter(p => p.id !== packageToDelete.id));
          setPackageToDelete(null);
      }
  };

  const getTypeBadgeStyle = (type: PackageType) => {
    switch(type) {
      case PackageType.APP: return 'bg-sky-100 text-sky-800';
      case PackageType.OS: return 'bg-indigo-100 text-indigo-800';
      case PackageType.FIRMWARE: return 'bg-teal-100 text-teal-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-800">套件管理</h1>
        <button
          onClick={handleOpenCreateModal}
          className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg shadow-md hover:bg-blue-700 transition-colors"
        >
          上傳新套件
        </button>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-500">
            <thead className="text-xs text-slate-700 uppercase bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3">套件名稱</th>
                <th scope="col" className="px-6 py-3">版本</th>
                <th scope="col" className="px-6 py-3">類型</th>
                <th scope="col" className="px-6 py-3">上傳日期</th>
                <th scope="col" className="px-6 py-3">檔案大小</th>
                <th scope="col" className="px-6 py-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((pkg) => (
                <tr key={pkg.id} className="bg-white border-b hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-900">{pkg.name}</td>
                  <td className="px-6 py-4 font-mono">{pkg.version}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeBadgeStyle(pkg.type)}`}>
                      {pkg.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">{pkg.uploadDate}</td>
                  <td className="px-6 py-4 font-mono">{pkg.fileSize}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end space-x-4">
                       <button onClick={() => handleOpenEditModal(pkg)} className="text-slate-500 hover:text-blue-600"><PencilIcon className="w-5 h-5"/></button>
                       <button onClick={() => handleDeletePackage(pkg)} className="text-slate-500 hover:text-red-600"><TrashIcon className="w-5 h-5"/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <PackageModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSavePackage}
        packageToEdit={packageToEdit}
      />
      
      <ConfirmationModal
        isOpen={!!packageToDelete}
        onClose={() => setPackageToDelete(null)}
        onConfirm={confirmDelete}
        title="確認刪除套件"
        message={`您確定要刪除套件 "${packageToDelete?.name} (${packageToDelete?.version})"? 此操作無法復原。`}
      />
    </div>
  );
};

export default PackageManagerPage;
