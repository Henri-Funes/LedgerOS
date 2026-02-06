'use client';

import CardInfo from './cardInfo';
import { container } from '../styles/stylesHome';

export default function DashboardHome() {
  return (
    <main className={container}>
      <CardInfo />
    </main>
  );
}