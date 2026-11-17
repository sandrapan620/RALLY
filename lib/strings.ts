/**
 * Every user-facing string lives here. Group by feature.
 * Design-system components take their default copy from `strings.ui`.
 */
export const strings = {
  app: {
    name: 'RALLY',
  },
  placeholder: {
    comingSoon: 'This screen is a placeholder. It gets built in a later task.',
    devNavTitle: 'Preview a role',
    devNavHint: 'Developer shortcut until sign-in is built.',
    switchRole: 'Switch role',
  },
  roles: {
    volunteer: 'Volunteer',
    lead: 'Lead',
    manager: 'Manager',
  },
  screens: {
    signIn: 'Sign in',
    verifyCode: 'Enter your code',
    confirmAge: 'Confirm your age',
    joinEvent: 'Join your event',
    roleRequest: 'Request a role',
    home: 'Home',
    dashboard: 'Dashboard',
    tasks: 'Tasks',
    chat: 'Chat',
    points: 'Points',
    profile: 'Profile',
    group: 'Group',
    shifts: 'Shifts',
    shiftsTasks: 'Shifts & tasks',
    incidents: 'Incidents',
    shift: 'Shift',
    task: 'Task',
    newIncident: 'Report an incident',
    incident: 'Incident',
    conversation: 'Conversation',
    checkIn: 'Check in',
    notFound: 'Page not found',
  },
  ui: {
    loading: 'Loading…',
    errorTitle: 'Something went wrong',
    errorBody: 'Check your connection and try again.',
    retry: 'Try again',
    emptyTitle: 'Nothing here yet',
    codeInputLabel: '6-digit code',
    codeDigit: (index: number, total: number) => `Digit ${index} of ${total}`,
    daySelected: 'selected',
    dayHasShift: 'has shifts',
    severity: {
      low: 'Low',
      medium: 'Medium',
      high: 'High',
      critical: 'Critical',
    },
    severityA11y: (label: string) => `Severity: ${label}`,
  },
  a11y: {
    openRole: (role: string) => `Preview the ${role} app`,
    goHome: 'Go to the start screen',
  },
} as const;

export default strings;
