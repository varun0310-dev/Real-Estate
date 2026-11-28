import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useOutletContext } from 'react-router-dom';
import { FaPlus, FaEdit, FaTrash, FaEye, FaSearch, FaTimes, FaImage, FaCalendarAlt } from 'react-icons/fa';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { API_URL } from '../../config';
import ConfirmationModal from '../../components/dashboard/Common/ConfirmationModal';

const DEFAULT_BLOG_IMG = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=400&q=80';

export default function ManageBlogs() {
  const { profile } = useOutletContext();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBlogs, setTotalBlogs] = useState(0);

  // Modals state
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [viewingBlog, setViewingBlog] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [blogToDelete, setBlogToDelete] = useState(null);

  // Form state
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('Real Estate');
  const [formAuthor, setFormAuthor] = useState('');
  const [formSummary, setFormSummary] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formImageFile, setFormImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchBlogs = async (page = 1) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/blogs?page=${page}&limit=10`);
      setBlogs(res.data.blogs || []);
      setCurrentPage(res.data.currentPage || 1);
      setTotalPages(res.data.totalPages || 1);
      setTotalBlogs(res.data.totalBlogs || 0);
    } catch (err) {
      console.error('Error fetching blogs:', err);
      toast.error('Failed to load blogs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs(currentPage);
  }, [currentPage]);

  const getFullImageUrl = (img) => {
    if (!img) return DEFAULT_BLOG_IMG;
    if (img.startsWith('http://') || img.startsWith('https://')) return img;
    return `${API_URL}${img}`;
  };

  const handleOpenAdd = () => {
    setEditingBlog(null);
    setFormTitle('');
    setFormCategory('Real Estate');
    setFormAuthor(profile?.name || 'Super Admin');
    setFormSummary('');
    setFormContent('');
    setFormImageUrl('');
    setFormImageFile(null);
    setImagePreview('');
    setShowFormModal(true);
  };

  const handleOpenEdit = (blog) => {
    setEditingBlog(blog);
    setFormTitle(blog.title || '');
    setFormCategory(blog.category || 'Real Estate');
    setFormAuthor(blog.author || profile?.name || 'Super Admin');
    setFormSummary(blog.summary || '');
    setFormContent(blog.content || '');
    setFormImageUrl(blog.image && !blog.image.startsWith('/uploads/') ? blog.image : '');
    setFormImageFile(null);
    setImagePreview(blog.image ? getFullImageUrl(blog.image) : '');
    setShowFormModal(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setFormImageUrl('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      toast.error('Please enter a blog title');
      return;
    }
    if (!formContent.trim()) {
      toast.error('Please enter blog content');
      return;
    }

    setSubmitting(true);
    const token = localStorage.getItem('token');

    try {
      const formData = new FormData();
      formData.append('title', formTitle.trim());
      formData.append('category', formCategory.trim() || 'Real Estate');
      formData.append('author', formAuthor.trim() || 'Super Admin');
      formData.append('summary', formSummary.trim());
      formData.append('content', formContent.trim());

      if (formImageFile) {
        formData.append('image', formImageFile);
      } else if (formImageUrl.trim()) {
        formData.append('imageUrl', formImageUrl.trim());
      }

      if (editingBlog) {
        await axios.put(`${API_URL}/api/blogs/${editingBlog._id}`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        });
        toast.success('Blog updated successfully');
      } else {
        await axios.post(`${API_URL}/api/blogs`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        });
        toast.success('Blog created successfully');
      }

      setShowFormModal(false);
      fetchBlogs(currentPage);
    } catch (err) {
      console.error('Error saving blog:', err);
      toast.error(err.response?.data?.message || 'Error saving blog');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClick = (blog) => {
    setBlogToDelete(blog);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!blogToDelete) return;
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`${API_URL}/api/blogs/${blogToDelete._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Blog deleted successfully');
      setDeleteModalOpen(false);
      setBlogToDelete(null);
      fetchBlogs(currentPage);
    } catch (err) {
      console.error('Error deleting blog:', err);
      toast.error(err.response?.data?.message || 'Failed to delete blog');
    }
  };

  const filteredBlogs = blogs.filter((b) =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    (b.category && b.category.toLowerCase().includes(search.toLowerCase())) ||
    (b.author && b.author.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-6 bg-[#f5f6fa] min-h-screen">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1e1e2d]">Blog Management</h1>
          <p className="text-sm text-gray-500 mt-1">
            Create, publish, and manage real estate articles for your site. Displayed in descending order.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-[#4960B2] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#3b4f98] transition shadow flex items-center gap-2 cursor-pointer w-max"
        >
          <FaPlus size={13} /> Add New Blog
        </button>
      </div>

      {/* Search & Stats Bar */}
      <div className="bg-white rounded-xl p-4 shadow-sm mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <input
            type="text"
            placeholder="Search by title, author, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4960B2]"
          />
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
        </div>
        <div className="text-sm text-gray-500 font-medium self-end md:self-center">
          Total Published: <span className="text-[#4960B2] font-bold">{totalBlogs}</span>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 border-b border-gray-100 text-gray-700 font-bold uppercase text-xs">
              <tr>
                <th className="py-4 px-6 text-center w-16">#</th>
                <th className="py-4 px-6">Article</th>
                <th className="py-4 px-6">Category</th>
                <th className="py-4 px-6">Author</th>
                <th className="py-4 px-6">Published Date</th>
                <th className="py-4 px-6 text-center w-36">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-gray-400">
                    Loading blogs...
                  </td>
                </tr>
              ) : filteredBlogs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-gray-400">
                    No blogs found. Click <strong>"Add New Blog"</strong> to create one!
                  </td>
                </tr>
              ) : (
                filteredBlogs.map((blog, idx) => (
                  <tr key={blog._id} className="hover:bg-gray-50/70 transition">
                    <td className="py-4 px-6 text-center font-bold text-gray-400">
                      {(currentPage - 1) * 10 + idx + 1}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <img
                          src={getFullImageUrl(blog.image)}
                          alt={blog.title}
                          onError={(e) => {
                            e.target.src = DEFAULT_BLOG_IMG;
                          }}
                          className="w-12 h-12 rounded-lg object-cover bg-gray-100 border border-gray-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 truncate max-w-md" title={blog.title}>
                            {blog.title}
                          </p>
                          <p className="text-xs text-gray-400 truncate max-w-md">
                            {blog.summary || blog.content}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-block bg-blue-50 text-[#4960B2] text-xs font-semibold px-2.5 py-1 rounded-full border border-blue-100">
                        {blog.category || 'General'}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-medium text-gray-800">
                      {blog.author || 'Super Admin'}
                    </td>
                    <td className="py-4 px-6 text-xs text-gray-500 whitespace-nowrap">
                      {new Date(blog.createdAt).toLocaleString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      })}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setViewingBlog(blog)}
                          title="Preview Blog"
                          className="p-2 text-gray-500 hover:text-[#4960B2] hover:bg-blue-50 rounded-lg transition cursor-pointer"
                        >
                          <FaEye size={15} />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(blog)}
                          title="Edit Blog"
                          className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                        >
                          <FaEdit size={15} />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(blog)}
                          title="Delete Blog"
                          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        >
                          <FaTrash size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-600">
            <div>
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex gap-2">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <HiChevronLeft size={18} />
              </button>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <HiChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Blog Modal */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full my-8 overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">
                {editingBlog ? 'Edit Blog Post' : 'Add New Blog Post'}
              </h2>
              <button
                onClick={() => setShowFormModal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 flex items-center justify-center transition cursor-pointer"
              >
                <FaTimes />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Title */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 5 Mistakes First-Time Home Buyers Make in 2026"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4960B2]"
                />
              </div>

              {/* Category & Author row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Buying Guide, Investment, Trends"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4960B2]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Author Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Super Admin"
                    value={formAuthor}
                    onChange={(e) => setFormAuthor(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4960B2]"
                  />
                </div>
              </div>

              {/* Image Input Options */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Featured Image
                </label>
                <div className="flex flex-col md:flex-row gap-4 items-start">
                  <div className="flex-1 w-full space-y-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#4960B2]/10 file:text-[#4960B2] hover:file:bg-[#4960B2]/20 cursor-pointer"
                    />
                    <div className="text-center text-xs text-gray-400 font-medium">OR Enter Direct Image URL:</div>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={formImageUrl}
                      onChange={(e) => {
                        setFormImageUrl(e.target.value);
                        if (e.target.value) {
                          setImagePreview(e.target.value);
                          setFormImageFile(null);
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#4960B2]"
                    />
                  </div>

                  {/* Image Preview thumbnail */}
                  {imagePreview && (
                    <div className="relative w-28 h-24 rounded-lg overflow-hidden border border-gray-200 bg-gray-50 shrink-0">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = DEFAULT_BLOG_IMG;
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImagePreview('');
                          setFormImageFile(null);
                          setFormImageUrl('');
                        }}
                        className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 hover:bg-black"
                      >
                        <FaTimes size={10} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Summary / Excerpt */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Short Summary / Excerpt <span className="text-gray-400 font-normal lowercase">(optional)</span>
                </label>
                <textarea
                  rows="2"
                  placeholder="A brief 1-2 sentence teaser about the article (will auto-generate from content if empty)..."
                  value={formSummary}
                  onChange={(e) => setFormSummary(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4960B2]"
                />
              </div>

              {/* Full Content */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Full Article Content <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows="8"
                  required
                  placeholder="Write the full blog post here. Paragraph breaks and formatting are supported..."
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4960B2] font-normal leading-relaxed"
                />
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="px-5 py-2.5 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 text-sm font-bold text-white bg-[#4960B2] hover:bg-[#3b4f98] rounded-xl transition shadow cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingBlog ? 'Update Blog' : 'Publish Blog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {viewingBlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full my-8 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <span className="text-xs font-bold uppercase tracking-wider bg-blue-50 text-[#4960B2] px-3 py-1 rounded-full">
                {viewingBlog.category || 'Article'} Preview
              </span>
              <button
                onClick={() => setViewingBlog(null)}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 flex items-center justify-center transition cursor-pointer"
              >
                <FaTimes />
              </button>
            </div>
            <div className="p-6 max-h-[75vh] overflow-y-auto space-y-4">
              {viewingBlog.image && (
                <div className="h-60 rounded-xl overflow-hidden bg-gray-100">
                  <img
                    src={getFullImageUrl(viewingBlog.image)}
                    alt={viewingBlog.title}
                    onError={(e) => {
                      e.target.src = DEFAULT_BLOG_IMG;
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <h2 className="text-2xl font-bold text-gray-900">{viewingBlog.title}</h2>
              <div className="text-xs text-gray-400 flex items-center gap-4">
                <span>By <strong>{viewingBlog.author || 'Super Admin'}</strong></span>
                <span>•</span>
                <span>{new Date(viewingBlog.createdAt).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</span>
              </div>
              <div className="text-sm text-gray-700 whitespace-pre-line leading-relaxed pt-2 border-t border-gray-100">
                {viewingBlog.content}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Delete */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        title="Delete Blog Post"
        message={`Are you sure you want to permanently delete "${blogToDelete?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteModalOpen(false);
          setBlogToDelete(null);
        }}
      />
    </div>
  );
}
