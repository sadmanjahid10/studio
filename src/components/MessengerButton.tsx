'use client';

import React from 'react';

export default function MessengerButton() {
  const messengerUrl = 'https://m.me/453298084525761';

  return (
    <a
      href={messengerUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-24 right-6 z-50 flex items-center justify-center w-14 h-14 bg-[#0084FF] text-white rounded-full shadow-2xl hover:scale-110 transition-all duration-300 group"
      aria-label="Contact on Messenger"
    >
      <svg 
        viewBox="0 0 24 24" 
        fill="currentColor" 
        className="w-8 h-8"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M12 2C6.477 2 2 6.145 2 11.258c0 2.908 1.463 5.503 3.746 7.218v3.524l3.33-1.826c.928.257 1.91.397 2.924.397 5.523 0 10-4.145 10-9.258C22 6.145 17.523 2 12 2zm1.06 12.016l-2.583-2.752-5.043 2.752 5.545-5.888 2.583 2.752 5.043-2.752-5.545 5.888z" />
      </svg>
      <span className="absolute right-16 bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest border border-border opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl pointer-events-none">
        Chat on Messenger
      </span>
    </a>
  );
}
