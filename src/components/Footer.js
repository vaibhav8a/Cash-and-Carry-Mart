import React from 'react';

const Footer = () => {
  return (
    <footer className="footer bg-light border-top py-3 mt-auto">
      <div className="container">
        <div className="row">
          <div className="col-12 text-center">
            <p className="mb-0 text-dark">
              &copy; {new Date().getFullYear()} Cash & Carry Mart. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;