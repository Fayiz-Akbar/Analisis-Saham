import React from "react";

/**
 * Wrapper latar Glassmorphism (Light) & Obsidian Red-Black-White (Dark)
 * dengan animasi transisi masuk halus antar halaman Edukasi dan Simulasi.
 */
export default function EduSimShell({ children, transitionKey = "", className = "" }) {
  return (
    <div className={`edusim-scope w-full min-w-0 ${className}`}>
      <div key={transitionKey || undefined} className="edusim-page-enter">
        {children}
      </div>
    </div>
  );
}
