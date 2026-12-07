// Public demo trigger. It never grants access to private records or accounts.
export function matchesWelcomeCode(value: string): boolean {
  return value.trim() === '2026214107';
}

export const arrivalOptions = ['待确定', '按原计划到达', '可能晚到'] as const;
export const goalOptions = ['先做行前准备', '先确认现场办理', '先熟悉园区'] as const;
export type WelcomeProfile = {
  arrival: typeof arrivalOptions[number];
  goal: typeof goalOptions[number];
  prepared: boolean;
};

export const initialProfile: WelcomeProfile = {
  arrival: '待确定', goal: '先做行前准备', prepared: false,
};

export function welcomeNextStep(profile: WelcomeProfile): string {
  if (profile.arrival === '可能晚到') {
    return '先查适用于你的通知是否写明晚到安排。未写明时，向学校公布的迎新渠道确认到达后能否办理。';
  }
  if (profile.goal === '先熟悉园区') {
    return '打开园区地图认识环境。确认通知明确写出的地点后，再到地图里找对应楼栋。';
  }
  if (profile.goal === '先确认现场办理' || profile.prepared) {
    return '核对通知的适用对象、现场办理时间与地点，把原文没说明的事项列为待确认。';
  }
  return '先找到适用于你的报到通知，按原文核对需要提前准备的事项。';
}
