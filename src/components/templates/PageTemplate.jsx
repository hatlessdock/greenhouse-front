import React from 'react';
import Navbar from '../organisms/Navbar.jsx';
import Footer from '../organisms/Footer.jsx';

export function PageTemplate({ children }) {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="flex-grow-1 site-container">{children}</main>
      <Footer />
    </div>
  );
}

export default PageTemplate;