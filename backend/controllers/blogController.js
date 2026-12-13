const fs = require('fs');
const path = require('path');
const Blog = require('../models/Blog');
const { notifyRoleUsers } = require('../utils/notificationService');

// GET /api/blogs — Public list of blogs in descending order
exports.getAllBlogs = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const skip = (page - 1) * limit;

        const totalBlogs = await Blog.countDocuments();
        const blogs = await Blog.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.status(200).json({
            blogs,
            currentPage: page,
            totalPages: Math.ceil(totalBlogs / limit) || 1,
            totalBlogs,
        });
    } catch (err) {
        console.error('Error fetching blogs:', err);
        res.status(500).json({ message: 'Server error while fetching blogs' });
    }
};

// GET /api/blogs/:id — Public single blog details
exports.getBlogById = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) {
            return res.status(404).json({ message: 'Blog post not found' });
        }
        res.status(200).json(blog);
    } catch (err) {
        console.error('Error fetching blog:', err);
        res.status(500).json({ message: 'Server error while fetching blog details' });
    }
};

// POST /api/blogs — Super Admin creates a new blog
exports.createBlog = async (req, res) => {
    try {
        const { title, content, summary, author, category, readTime, imageUrl } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ message: 'Title is required' });
        }
        if (!content || !content.trim()) {
            return res.status(400).json({ message: 'Content is required' });
        }

        let imagePath = '';
        if (req.file) {
            imagePath = `/uploads/${req.file.filename}`;
        } else if (imageUrl && imageUrl.trim()) {
            imagePath = imageUrl.trim();
        }

        const authorName = (author && author.trim()) || req.user?.name || 'Super Admin';

        const newBlog = new Blog({
            title: title.trim(),
            content: content.trim(),
            summary: summary ? summary.trim() : undefined,
            author: authorName,
            category: (category && category.trim()) || 'Real Estate',
            image: imagePath,
            readTime: (readTime && readTime.trim()) || undefined,
            createdAt: new Date(),
        });

        const savedBlog = await newBlog.save();

        await Promise.all([
            notifyRoleUsers({
                targetRole: 'buyer',
                type: 'blog_published',
                title: 'New Blog Published',
                message: `New article: "${savedBlog.title}"`,
                link: '/blog',
                metadata: { blogId: savedBlog._id },
            }),
            notifyRoleUsers({
                targetRole: 'seller',
                type: 'blog_published',
                title: 'New Blog Published',
                message: `New article: "${savedBlog.title}"`,
                link: '/blog',
                metadata: { blogId: savedBlog._id },
            }),
        ]);

        res.status(201).json({ message: 'Blog created successfully', blog: savedBlog });
    } catch (err) {
        console.error('Error creating blog:', err);
        res.status(500).json({ message: 'Server error while creating blog' });
    }
};

// PUT /api/blogs/:id — Super Admin updates a blog
exports.updateBlog = async (req, res) => {
    try {
        const { title, content, summary, author, category, readTime, imageUrl } = req.body;

        const blog = await Blog.findById(req.params.id);
        if (!blog) {
            return res.status(404).json({ message: 'Blog post not found' });
        }

        if (title && title.trim()) blog.title = title.trim();
        if (content && content.trim()) blog.content = content.trim();
        if (summary !== undefined) blog.summary = summary.trim();
        if (author && author.trim()) blog.author = author.trim();
        if (category && category.trim()) blog.category = category.trim();
        if (readTime && readTime.trim()) blog.readTime = readTime.trim();

        if (req.file) {
            // Delete old uploaded image if present
            if (blog.image && blog.image.startsWith('/uploads/')) {
                const oldFilePath = path.join(__dirname, '..', blog.image);
                if (fs.existsSync(oldFilePath)) {
                    try {
                        fs.unlinkSync(oldFilePath);
                    } catch (e) {
                        console.error('Error deleting old blog image:', e);
                    }
                }
            }
            blog.image = `/uploads/${req.file.filename}`;
        } else if (imageUrl !== undefined) {
            blog.image = imageUrl.trim();
        }

        blog.updatedAt = new Date();
        const updatedBlog = await blog.save();

        res.status(200).json({ message: 'Blog updated successfully', blog: updatedBlog });
    } catch (err) {
        console.error('Error updating blog:', err);
        res.status(500).json({ message: 'Server error while updating blog' });
    }
};

// DELETE /api/blogs/:id — Super Admin deletes a blog
exports.deleteBlog = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) {
            return res.status(404).json({ message: 'Blog post not found' });
        }

        // Delete uploaded image file if exists
        if (blog.image && blog.image.startsWith('/uploads/')) {
            const filePath = path.join(__dirname, '..', blog.image);
            if (fs.existsSync(filePath)) {
                try {
                    fs.unlinkSync(filePath);
                } catch (e) {
                    console.error('Error deleting blog image:', e);
                }
            }
        }

        await Blog.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Blog deleted successfully' });
    } catch (err) {
        console.error('Error deleting blog:', err);
        res.status(500).json({ message: 'Server error while deleting blog' });
    }
};

// Seed initial blogs if none exist
exports.seedDefaultBlogs = async () => {
    try {
        const count = await Blog.countDocuments();
        if (count === 0) {
            const sampleBlogs = [
                {
                    title: '10 Essential Tips for First-Time Home Buyers in 2026',
                    summary: 'Navigating the real estate market for the first time can feel overwhelming. Here are the top 10 practical tips to guide your buying journey smoothly.',
                    content: `Buying your first home is one of the most exciting milestones in life, but it can also be intimidating. Between managing mortgage pre-approvals, understanding property valuations, and negotiating prices, first-time buyers have a lot on their plate.

1. **Know Your Budget**: Don't just look at the listing price. Factor in property taxes, insurance, registration fees, and maintenance costs.
2. **Check Your Credit Score**: A higher score secures lower mortgage interest rates, saving thousands over the loan lifetime.
3. **Get Pre-Approved Early**: A pre-approval letter gives you an edge over competing buyers in hot markets.
4. **Research the Neighborhood**: Visit the area at different times of the day to evaluate traffic, noise, and nearby amenities like transit and schools.
5. **Never Skip the Home Inspection**: Even modern properties can hide electrical, plumbing, or structural defects that cost a fortune to repair later.

Stay patient, do your research, and consult trusted real estate advisors before closing!`,
                    author: 'Super Admin',
                    category: 'Buying Guide',
                    image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80',
                    readTime: '4 min read',
                    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
                },
                {
                    title: 'Real Estate Investment Strategies for Sustainable Returns',
                    summary: 'Learn how smart investors analyze rental yields, property appreciation, and diversification across commercial and residential properties.',
                    content: `Investing in property continues to be one of the most resilient wealth-building vehicles worldwide. However, maximizing your return requires more than simply buying and holding.

### 1. High Rental Yield vs. Capital Appreciation
Properties in bustling urban centers or college towns often produce steady rental yields, while emerging suburban sectors frequently present larger long-term capital appreciation. Deciding your investment objective is vital before making a purchase.

### 2. Location Analysis
Look for upcoming infrastructure investments — new metro stations, highway expansions, tech parks, and shopping hubs drive property valuation growth significantly.

### 3. Diversification
Rather than concentrating all capital into a single asset class, experienced investors balance between residential rentals, commercial spaces, and mixed-use properties to mitigate risk.

By staying updated on local real estate regulations and economic indicators, you can position your investment portfolio for consistent profits.`,
                    author: 'Super Admin',
                    category: 'Investment',
                    image: 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&w=800&q=80',
                    readTime: '5 min read',
                    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
                }
            ];

            await Blog.insertMany(sampleBlogs);
            console.log('✅ Default blog posts seeded successfully');
        }
    } catch (err) {
        console.error('Error seeding default blogs:', err.message);
    }
};
