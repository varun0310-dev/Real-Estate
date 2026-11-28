import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config';
import { FaCalendarAlt, FaClock, FaTimes, FaArrowRight, FaBookOpen, FaChevronLeft, FaChevronRight } from 'react-icons/fa';

const DEFAULT_BLOG_IMAGE = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80';
const ITEMS_PER_PAGE = 10;

export default function Blog() {
  const [blogs, setBlogs]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBlogs, setTotalBlogs] = useState(0);
  const [activeBlog, setActiveBlog] = useState(null);

  useEffect(() => {
    fetchBlogs(currentPage);
    // Scroll to top of blog list on page change
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  const fetchBlogs = async (page) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/blogs?page=${page}&limit=${ITEMS_PER_PAGE}`);
      setBlogs(res.data.blogs || []);
      setCurrentPage(res.data.currentPage || page);
      setTotalPages(res.data.totalPages || 1);
      setTotalBlogs(res.data.totalBlogs || 0);
    } catch (err) {
      console.error('Error fetching blogs:', err);
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (img) => {
    if (!img) return DEFAULT_BLOG_IMAGE;
    if (img.startsWith('http://') || img.startsWith('https://')) return img;
    return `${API_URL}${img}`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true,
    });
  };

  // Page range for compact pagination buttons
  const getPageNumbers = () => {
    const delta = 2; // pages on each side of current
    const range = [];
    const rangeWithDots = [];

    for (
      let i = Math.max(2, currentPage - delta);
      i <= Math.min(totalPages - 1, currentPage + delta);
      i++
    ) {
      range.push(i);
    }

    if (currentPage - delta > 2) rangeWithDots.push(1, '...');
    else rangeWithDots.push(1);

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) rangeWithDots.push('...', totalPages);
    else if (totalPages > 1) rangeWithDots.push(totalPages);

    return rangeWithDots;
  };

  // "Showing X – Y of Z" text
  const rangeStart = totalBlogs === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const rangeEnd   = Math.min(currentPage * ITEMS_PER_PAGE, totalBlogs);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-gray-800">

      {/* ── Hero Section ── */}
      <div className="bg-[#0b1329] text-white py-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#4960B2_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <span className="inline-block bg-[#4960B2]/20 border border-[#4960B2]/40 text-blue-300 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-4">
            Insights &amp; Updates
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4">
            Real Estate News &amp; Expert Guides
          </h1>
          <p className="text-gray-300 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            Explore the latest market analysis, home-buying strategies, and investment tips curated by our property specialists.
          </p>
        </div>
      </div>

      {/* ── Content Section ── */}
      <div className="max-w-7xl mx-auto px-6 py-12">

        {/* ── Loading Skeleton ── */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: ITEMS_PER_PAGE }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 animate-pulse">
                <div className="h-48 bg-gray-200" />
                <div className="p-6 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                  <div className="h-6 bg-gray-200 rounded w-4/5" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : blogs.length === 0 ? (
          /* ── Empty State ── */
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center max-w-lg mx-auto shadow-sm my-8">
            <div className="w-16 h-16 bg-blue-50 text-[#4960B2] rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
              <FaBookOpen />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Articles Yet</h3>
            <p className="text-gray-500 text-sm">
              Check back soon for new articles and market updates!
            </p>
          </div>
        ) : (
          /* ── Blog Cards Grid ── */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map((blog) => (
              <article
                key={blog._id}
                onClick={() => setActiveBlog(blog)}
                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-gray-100 transition-all duration-300 flex flex-col cursor-pointer group"
              >
                {/* Thumbnail */}
                <div className="relative h-52 overflow-hidden bg-gray-100">
                  <img
                    src={getImageUrl(blog.image)}
                    alt={blog.title}
                    onError={(e) => { e.target.src = DEFAULT_BLOG_IMAGE; }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {blog.category && (
                    <span className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm text-[#4960B2] font-bold text-xs px-3 py-1 rounded-full shadow-sm">
                      {blog.category}
                    </span>
                  )}
                </div>

                {/* Body */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Meta */}
                    <div className="flex items-center gap-4 text-xs text-gray-400 mb-3">
                      <span className="flex items-center gap-1.5">
                        <FaCalendarAlt className="text-[#4960B2]" />
                        {formatDate(blog.createdAt)}
                      </span>
                      {blog.readTime && (
                        <span className="flex items-center gap-1.5">
                          <FaClock className="text-[#4960B2]" />
                          {blog.readTime}
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h2 className="text-xl font-bold text-gray-900 group-hover:text-[#4960B2] transition line-clamp-2 mb-3 leading-snug">
                      {blog.title}
                    </h2>

                    {/* Summary */}
                    <p className="text-gray-600 text-sm line-clamp-3 leading-relaxed mb-4">
                      {blog.summary || blog.content}
                    </p>
                  </div>

                  {/* Author & CTA */}
                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 text-[#4960B2] flex items-center justify-center text-xs font-bold">
                        {blog.author ? blog.author.charAt(0).toUpperCase() : 'A'}
                      </div>
                      <span className="text-xs font-semibold text-gray-700">
                        {blog.author || 'Admin'}
                      </span>
                    </div>
                    <span className="text-sm font-bold text-[#4960B2] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Read <FaArrowRight size={12} />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* ── Pagination ── */}
        {!loading && totalPages > 1 && (
          <div className="mt-12 flex flex-col items-center gap-4">
            {/* Page counter text */}
            <p className="text-sm text-gray-400">
              Showing{' '}
              <span className="font-semibold text-gray-700">{rangeStart} – {rangeEnd}</span>
              {' '}of{' '}
              <span className="font-semibold text-gray-700">{totalBlogs}</span> articles
            </p>

            {/* Page number buttons */}
            <div className="flex items-center gap-1.5 flex-wrap justify-center">
              {/* Prev */}
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="flex items-center gap-1 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:border-[#4960B2] hover:text-[#4960B2] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <FaChevronLeft size={12} /> Prev
              </button>

              {/* Page Numbers */}
              {getPageNumbers().map((p, idx) =>
                p === '...' ? (
                  <span
                    key={`dots-${idx}`}
                    className="px-2 py-2 text-gray-400 text-sm select-none"
                  >
                    •••
                  </span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setCurrentPage(p)}
                    className={`w-10 h-10 rounded-lg text-sm font-bold transition cursor-pointer ${
                      currentPage === p
                        ? 'bg-[#4960B2] text-white shadow-md'
                        : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-[#4960B2] hover:text-[#4960B2]'
                    }`}
                  >
                    {p}
                  </button>
                )
              )}

              {/* Next */}
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="flex items-center gap-1 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:border-[#4960B2] hover:text-[#4960B2] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                Next <FaChevronRight size={12} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Article Reader Modal ── */}
      {activeBlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8 overflow-hidden relative flex flex-col max-h-[90vh]">
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white sticky top-0 z-20">
              <div className="flex items-center gap-2">
                <span className="bg-[#4960B2]/10 text-[#4960B2] text-xs font-bold px-3 py-1 rounded-full">
                  {activeBlog.category || 'Article'}
                </span>
                <span className="text-xs text-gray-400">
                  {formatDate(activeBlog.createdAt)}
                </span>
              </div>
              <button
                onClick={() => setActiveBlog(null)}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 flex items-center justify-center transition cursor-pointer"
              >
                <FaTimes size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto px-6 md:px-10 py-6 space-y-6">
              {/* Featured Image */}
              {activeBlog.image && (
                <div className="rounded-xl overflow-hidden max-h-[380px] w-full bg-gray-100 shadow-sm">
                  <img
                    src={getImageUrl(activeBlog.image)}
                    alt={activeBlog.title}
                    onError={(e) => { e.target.src = DEFAULT_BLOG_IMAGE; }}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Title */}
              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 leading-tight">
                {activeBlog.title}
              </h1>

              {/* Author & Read Time */}
              <div className="flex items-center gap-4 text-sm text-gray-500 pb-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-[#4960B2] flex items-center justify-center font-bold text-sm">
                    {activeBlog.author ? activeBlog.author.charAt(0).toUpperCase() : 'A'}
                  </div>
                  <div>
                    <span className="font-semibold text-gray-800 block text-xs">
                      {activeBlog.author || 'Super Admin'}
                    </span>
                    <span className="text-[11px] text-gray-400">Author</span>
                  </div>
                </div>
                {activeBlog.readTime && (
                  <span className="text-xs text-gray-400 flex items-center gap-1.5 ml-auto">
                    <FaClock className="text-[#4960B2]" /> {activeBlog.readTime}
                  </span>
                )}
              </div>

              {/* Content */}
              <div className="text-gray-700 leading-relaxed text-base space-y-4 whitespace-pre-line font-normal">
                {activeBlog.content}
              </div>

              {/* Close Button */}
              <div className="pt-6 border-t border-gray-100 flex justify-end">
                <button
                  onClick={() => setActiveBlog(null)}
                  className="bg-[#4960B2] text-white px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-[#3b4f98] transition cursor-pointer"
                >
                  Close Article
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
