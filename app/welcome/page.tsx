import type { Metadata } from 'next';
import WelcomeDemo from './welcome-demo';
import './welcome.css';

export const metadata: Metadata = {
  title: '我的报到日 · LIBAO 黎宝',
  description: '北邮 2026 新生报到指南体验',
};

export default function WelcomePage() {
  return <WelcomeDemo />;
}
