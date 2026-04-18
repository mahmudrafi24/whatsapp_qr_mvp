import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getMenus, uploadMenu, updateMenu, deleteMenu } from '../../services/menu.service';
import { FileText, Plus, Trash2, Eye, Check, X, Upload } from 'lucide-react';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import toast from 'react-hot-toast';

export default function MenusPage() {
  const { selectedRestaurant } = useOutletContext();
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchMenus = async () => {
    if (!selectedRestaurant?._id) return;
    try {
      setLoading(true);
      const data = await getMenus(selectedRestaurant._id);
      setMenus(data.menus || data || []);
    } catch (error) {
      console.error('Failed to fetch menus:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenus();
  }, [selectedRestaurant?._id]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file');
      return;
    }
    const formData = new FormData();
    formData.append('menu', file);
    formData.append('title', title || file.name);

    try {
      setUploading(true);
      await uploadMenu(selectedRestaurant._id, formData);
      toast.success('Menu uploaded successfully!');
      setShowUploadModal(false);
      setTitle('');
      setFile(null);
      await fetchMenus();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload menu');
    } finally {
      setUploading(false);
    }
  };

  const handleToggleActive = async (menu) => {
    try {
      await updateMenu(menu._id, { isActive: !menu.isActive });
      toast.success(menu.isActive ? 'Menu deactivated' : 'Menu activated');
      await fetchMenus();
    } catch (error) {
      toast.error('Failed to update menu');
    }
  };

  const handleDelete = async (menuId) => {
    try {
      await deleteMenu(menuId);
      toast.success('Menu deleted');
      setDeleteConfirm(null);
      await fetchMenus();
    } catch (error) {
      toast.error('Failed to delete menu');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Menus</h2>
          <p className="text-gray-500 mt-1">Manage your restaurant menus</p>
        </div>
        <Button onClick={() => setShowUploadModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Upload Menu
        </Button>
      </div>

      {menus.length === 0 ? (
        <Card>
          <EmptyState
            icon={FileText}
            title="No menus yet"
            description="Upload your restaurant menu as a PDF or image. Customers will receive it via WhatsApp when they scan your QR code."
            actionLabel="Upload Menu"
            onAction={() => setShowUploadModal(true)}
          />
        </Card>
      ) : (
        <div className="grid gap-4">
          {menus.map((menu) => (
            <Card key={menu._id} padding="p-0">
              <div className="flex items-center justify-between p-4 sm:p-6">
                <div className="flex items-center gap-4 min-w-0">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    menu.isActive ? 'bg-green-50' : 'bg-gray-50'
                  }`}>
                    <FileText className={`w-5 h-5 ${menu.isActive ? 'text-green-600' : 'text-gray-400'}`} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-gray-900 truncate">{menu.title || menu.fileName}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Uploaded {new Date(menu.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {/* Active toggle */}
                  <button
                    onClick={() => handleToggleActive(menu)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      menu.isActive
                        ? 'bg-green-50 text-green-700 hover:bg-green-100'
                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    {menu.isActive ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                    {menu.isActive ? 'Active' : 'Inactive'}
                  </button>
                  {/* Preview */}
                  {menu.fileUrl && (
                    <a
                      href={menu.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </a>
                  )}
                  {/* Delete */}
                  <button
                    onClick={() => setDeleteConfirm(menu._id)}
                    className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="Upload Menu"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <Input
            label="Menu Title"
            placeholder="e.g., Lunch Menu, Full Menu"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">File (PDF or Image)</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-indigo-400 transition-colors">
              <div className="text-center">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <div className="text-sm text-gray-600">
                  <label className="cursor-pointer text-indigo-600 hover:text-indigo-700 font-medium">
                    Choose a file
                    <input
                      type="file"
                      className="sr-only"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                    />
                  </label>
                  <span> or drag and drop</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">PDF, JPG, PNG up to 10MB</p>
                {file && (
                  <p className="text-sm text-indigo-600 font-medium mt-2">{file.name}</p>
                )}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowUploadModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={uploading}>
              Upload
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Menu"
      >
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete this menu? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => handleDelete(deleteConfirm)}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
