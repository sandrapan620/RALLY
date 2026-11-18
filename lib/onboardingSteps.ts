/** Position of each onboarding screen for StepScreen's "Step N of 7". Pending approval is a status screen, not a step. */
const order = ['signIn', 'verifyCode', 'confirmAge', 'joinEvent', 'roleRequest', 'confirmGroup', 'notifications'] as const;

export type OnboardingStepName = (typeof order)[number];

export function onboardingStep(name: OnboardingStepName) {
  return { current: order.indexOf(name) + 1, total: order.length };
}
