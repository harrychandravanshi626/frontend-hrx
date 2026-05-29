import React, { useEffect, useState } from 'react';
import { File, Folder, Trash2, UploadCloud } from 'lucide-react';
import api, { resolveBackendAssetUrl } from '../utils/api';

const folderNames = ['My Documents', 'HR Policies', 'Financial', 'Onboarding'];

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [formData, setFormData] = useState({
    name: '',
    category: 'My Documents',
    fileType: 'PDF',
    size: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/documents');
      setDocuments(res.data || []);
    } catch {
      alert('Failed to fetch documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    try {
      const payload = new FormData();
      payload.append('name', formData.name);
      payload.append('category', formData.category);
      payload.append('fileType', formData.fileType);
      payload.append('size', formData.size);
      if (selectedFile) {
        payload.append('file', selectedFile);
      }

      await api.post('/documents/upload', payload);
      setIsModalOpen(false);
      setFormData({
        name: '',
        category: 'My Documents',
        fileType: 'PDF',
        size: ''
      });
      setSelectedFile(null);
      fetchDocuments();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to upload document');
    }
  };

  const resolveFileUrl = (fileUrl) => {
    if (!fileUrl) return '#';
    return resolveBackendAssetUrl(fileUrl);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document?')) return;
    try {
      await api.delete(`/documents/${id}`);
      fetchDocuments();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete document');
    }
  };

  const filteredDocs = selectedCategory === 'All'
    ? documents
    : documents.filter((doc) => doc.category === selectedCategory);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Documents Vault</h1>
          <p className="text-gray-400 text-sm">Manage secure company and personal files</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex gap-2 items-center justify-center w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600"
        >
          <UploadCloud size={16} />
          Upload File
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-6">
        <button
          key="all"
          onClick={() => setSelectedCategory('All')}
          className={`glass-card p-4 flex items-center gap-3 text-left hover:bg-white/5 transition-colors ${selectedCategory === 'All' ? 'border-primary-500/30' : ''}`}
        >
          <Folder className="text-primary-400" size={24} />
          <span className="text-white font-medium">All</span>
        </button>
        {folderNames.map((folder) => (
          <button
            key={folder}
            onClick={() => setSelectedCategory(folder)}
            className={`glass-card p-4 flex items-center gap-3 text-left hover:bg-white/5 transition-colors ${selectedCategory === folder ? 'border-primary-500/30' : ''}`}
          >
            <Folder className="text-primary-400" size={24} />
            <span className="text-white font-medium">{folder}</span>
          </button>
        ))}
      </div>

      <div className="glass-card p-6">
        <h3 className="text-lg font-bold text-white mb-4">Recent Files ({filteredDocs.length})</h3>
        <div className="space-y-3">
          {loading ? (
            <div className="text-gray-400 text-sm py-8 text-center">Loading documents...</div>
          ) : filteredDocs.length === 0 ? (
            <div className="text-gray-500 text-sm py-8 text-center">No documents found.</div>
          ) : (
            filteredDocs.map((doc) => (
              <div key={doc._id} className="flex items-center justify-between p-3 rounded-lg border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/5 rounded-md text-gray-400">
                    <File size={20} />
                  </div>
                  <div>
                    <p className="text-white font-medium text-sm">{doc.name}</p>
                    <p className="text-gray-500 text-xs">
                      {(doc.size || 'Unknown size')} • {doc.fileType || 'File'} • Uploaded {new Date(doc.createdAt).toLocaleDateString()}
                    </p>
                    <a href={resolveFileUrl(doc.fileUrl)} target="_blank" rel="noreferrer" className="text-xs text-primary-400 hover:text-primary-300">
                      Open file
                    </a>
                  </div>
                </div>
                <button onClick={() => handleDelete(doc._id)} className="text-rose-400 hover:text-white p-2">
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="glass-card w-full max-w-lg max-h-[90vh] overflow-y-auto border border-white/20 shadow-2xl">
            <form onSubmit={handleUpload}>
              <div className="p-6 border-b border-white/10 bg-white/5">
                <h2 className="text-xl font-bold text-white">Upload Document</h2>
              </div>
              <div className="p-6 space-y-4">
                <input
                  className="glass-input w-full"
                  placeholder="Document name"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
                <input
                  type="file"
                  className="glass-input w-full"
                  required
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <select
                    className="glass-input w-full bg-[#1e293b]"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {folderNames.map((folder) => (
                      <option key={folder} value={folder}>{folder}</option>
                    ))}
                  </select>
                  <input
                    className="glass-input w-full"
                    placeholder="File Type (PDF, DOCX...)"
                    value={formData.fileType}
                    onChange={(e) => setFormData({ ...formData, fileType: e.target.value })}
                  />
                </div>
                <input
                  className="glass-input w-full"
                  placeholder="File Size (e.g. 2.4 MB)"
                  value={formData.size}
                  onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                />
              </div>
              <div className="p-6 border-t border-white/10 flex justify-end gap-3 bg-white/5">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg text-gray-300 hover:bg-white/5">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Documents;
