'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import MeetingGuide from './meeting-guide';
import LibaoGuide from './libao-guide';
import { arrivalOptions, goalOptions, initialProfile, matchesWelcomeCode, welcomeNextStep, type WelcomeProfile } from '../../core/welcome';

export default function WelcomeDemo() {
  const [entered, setEntered] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [profile, setProfile] = useState<WelcomeProfile>(initialProfile);
  const [previousStep, setPreviousStep] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => { heading.current?.focus(); }, [entered]);

  function enter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!matchesWelcomeCode(code)) {
      setError('体验码不匹配，请核对后重试。');
      return;
    }
    setCode('');
    setError('');
    setEntered(true);
  }

  function update(next: WelcomeProfile) {
    setPreviousStep(welcomeNextStep(profile));
    setProfile(next);
  }

  const nextStep = welcomeNextStep(profile);
  return (
    <main className="welcome">
      {entered ? (
        <>
          <div className="welcome-top"><span>LIBAO · 比赛演示</span><button type="button" onClick={() => { setProfile(initialProfile); setPreviousStep(''); setEntered(false); }}>退出并清空</button></div>
          <h1 ref={heading} tabIndex={-1}>海南学院 2026 级 · 我的报到日</h1>
          <p className="welcome-intro">北京邮电大学玛丽女王海南学院 · 海南陵水黎安园区</p>
          <LibaoGuide />
          <details className="welcome-tutorial"><summary>查看年级会手册与报到工具</summary>
          <p className="welcome-note">来源：《2026新生年级会》整理稿。适用于海南学院 2026 级新生；这是报到后的引导，不是现场报到通知。具体办理时间、地点和政策以学院当期通知为准。</p>
          <MeetingGuide />
          <div className="welcome-guide">
            <section className="welcome-panel" aria-labelledby="profile-title">
              <h2 id="profile-title">告诉黎宝你的情况</h2>
              <label>到达安排
                <select value={profile.arrival} onChange={event => update({ ...profile, arrival: event.target.value as WelcomeProfile['arrival'] })}>
                  {arrivalOptions.map(option => <option key={option}>{option}</option>)}
                </select>
              </label>
              <label>你想先做什么？
                <select value={profile.goal} onChange={event => update({ ...profile, goal: event.target.value as WelcomeProfile['goal'] })}>
                  {goalOptions.map(option => <option key={option}>{option}</option>)}
                </select>
              </label>
              <label className="welcome-check"><input type="checkbox" checked={profile.prepared} onChange={event => update({ ...profile, prepared: event.target.checked })} />我已按通知准备材料</label>
              <p className="welcome-meta">选择仅保留在当前页面。刷新或退出会清空。勾选记录个人准备进度。</p>
            </section>
            <section className="welcome-panel welcome-next" aria-live="polite" aria-atomic="true">
              <h2>现在先做什么</h2>
              <p>{nextStep}</p>
              {previousStep && previousStep !== nextStep && <p className="welcome-meta">已根据当前情况更新建议。材料准备状态为「{profile.prepared ? '已准备' : '待准备'}」。</p>}
              <span className="welcome-meta">基于演示页面规则生成</span>
            </section>
          </div>
          <section className="welcome-tutorial" aria-labelledby="tutorial-title">
            <h2 id="tutorial-title">报到教程 · 怎样用好黎宝</h2>
            <ol>
              <li><strong>出发前 · 确认通知、准备材料。</strong> 先核对年份、学院、校区和适用对象，再逐项核对通知中的准备要求。看不清某条时，先找原文的对应段落。</li>
              <li><strong>到达时 · 按通知确认时间和地点。</strong> 通知写到哪一栋，就去地图查哪一栋。可用楼栋图片或全景提前认环境。时间有变时，回到上方修改到达安排，保留准备进度。</li>
              <li><strong>办理后 · 核对是否办结。</strong> 以学校系统回执或工作人员确认为准，按通知检查还有没有后续步骤。</li>
              <li><strong>提问时 · 说清目标、进度和变化。</strong> 例如「我是 2026 级新生，材料已备齐，可能晚到。现在先确认什么？」当前页面请用上方选项试验。若要查一个校园地点，可到首页使用「问黎宝」。</li>
            </ol>
            <div className="welcome-links"><Link href="/">探索校园地图与全景</Link><Link href="/notices">打开公告目录</Link></div>
          </section>
          </details>
        </>
      ) : (
        <div className="welcome-entry">
          <div className="welcome-art" role="img" aria-label="黎安园区插画地图" />
          <section className="welcome-entry-body">
            <p className="welcome-kicker">LIBAO · 迎新演示</p>
            <h1 ref={heading} tabIndex={-1}>我的报到日</h1>
            <p className="welcome-intro">用体验码打开北邮海南学院 2026 级新生报到指南。</p>
            <form onSubmit={enter}>
              <label htmlFor="welcome-code">比赛体验码</label>
              <input id="welcome-code" value={code} onChange={event => { setCode(event.target.value); setError(''); }} inputMode="numeric" autoComplete="off" maxLength={20} required aria-invalid={!!error} aria-describedby={error ? 'welcome-error' : 'welcome-privacy'} />
              {error && <p id="welcome-error" role="alert" className="welcome-error">{error}</p>}
              <button className="button" type="submit">进入新生指南</button>
            </form>
            <p className="welcome-meta" id="welcome-privacy">演示入口使用体验码。无需输入真实学生资料。体验码只在此页校验。</p>
            <Link href="/">返回校园地图 →</Link>
          </section>
        </div>
      )}
    </main>
  );
}
