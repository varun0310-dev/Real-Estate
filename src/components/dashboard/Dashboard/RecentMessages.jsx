import React from "react";
import { Link } from "react-router-dom";
import { FiMessageSquare, FiArrowRight } from "react-icons/fi";
import { API_URL } from "../../../config";

const RecentMessages = ({ messages = [], title = "Recent Messages", viewAllLink = "/dashboard/messages" }) => {
  // Normalize real backend messages only — strictly no dummy or static fallbacks
  const formattedMessages = Array.isArray(messages) && messages.length > 0 ? messages.map((m) => {
    const buyer = m.buyerId || {};
    const seller = m.sellerId || {};
    const sender = buyer.name ? buyer : (seller.name ? seller : {});
    const otherParty = buyer.name && (seller.name || seller.companyName) ? (seller.name || seller.companyName) : null;

    const avatar = sender.profileImage
      ? (sender.profileImage.startsWith('http') ? sender.profileImage : `${API_URL}/${sender.profileImage.replace(/^\/+/, '')}`)
      : `https://ui-avatars.com/api/?name=${encodeURIComponent(sender.name || 'User')}&background=4960B2&color=fff`;

    // Format readable or relative timestamp
    let formattedTime = 'Recently';
    if (m.lastMessageAt || m.updatedAt) {
      const d = new Date(m.lastMessageAt || m.updatedAt);
      const now = new Date();
      const diffMs = now - d;
      const diffMin = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMin / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMin < 2) formattedTime = 'Just now';
      else if (diffMin < 60) formattedTime = `${diffMin}m ago`;
      else if (diffHours < 24) formattedTime = `${diffHours}h ago`;
      else if (diffDays === 1) formattedTime = 'Yesterday';
      else formattedTime = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    }

    return {
      id: m._id,
      name: sender.name || sender.companyName || 'Anonymous User',
      otherParty,
      message: m.lastMessage || 'Property inquiry conversation',
      img: avatar,
      time: formattedTime,
      propertyTitle: m.propertyId?.title,
    };
  }) : [];

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-[#111827]">{title}</h2>
        <Link
          to={viewAllLink}
          className="text-xs font-semibold text-[#4960B2] hover:text-[#3b4f98] flex items-center gap-1 transition"
        >
          View All <FiArrowRight size={13} />
        </Link>
      </div>

      <div className="space-y-3">
        {formattedMessages.slice(0, 5).map((msg, idx) => (
          <Link
            key={msg.id || idx}
            to={viewAllLink}
            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition group"
          >
            <div className="relative shrink-0">
              <img
                src={msg.img}
                alt={msg.name}
                className="w-10 h-10 rounded-full object-cover border border-gray-100 shadow-xs"
                onError={(e) => {
                  e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(msg.name)}&background=4960B2&color=fff`;
                }}
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 truncate">
                  <p className="font-semibold text-xs text-gray-900 group-hover:text-[#4960B2] truncate transition">
                    {msg.name}
                  </p>
                  {msg.otherParty && (
                    <span className="text-[10px] text-gray-400 font-normal shrink-0">
                      &rarr; {msg.otherParty}
                    </span>
                  )}
                </div>
                {msg.time && (
                  <span className="text-[10px] text-gray-400 font-medium ml-2 shrink-0">
                    {msg.time}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 truncate mt-0.5">{msg.message}</p>
              {msg.propertyTitle && (
                <span className="inline-block mt-1 text-[10px] px-2 py-0.5 bg-blue-50 text-[#4960B2] font-semibold rounded truncate max-w-full">
                  {msg.propertyTitle}
                </span>
              )}
            </div>
          </Link>
        ))}

        {formattedMessages.length === 0 && (
          <div className="text-center py-8 px-4">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-[#4960B2] flex items-center justify-center mx-auto mb-3">
              <FiMessageSquare size={22} />
            </div>
            <p className="font-semibold text-xs text-gray-700 mb-1">No conversations right now</p>
            <p className="text-[11px] text-gray-400 max-w-xs mx-auto">
              Real conversations between buyers and sellers will appear here once inquiries are sent.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentMessages;
