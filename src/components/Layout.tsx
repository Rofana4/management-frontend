import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import styles from './Layout.module.css';

const Layout: React.FC = () => (
  <div className={styles.layout}>
    <Sidebar />
    <main className={styles.main}>
      <Outlet />
    </main>
  </div>
);

export default Layout;
