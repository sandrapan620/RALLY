/**
 * Every user-facing string lives here. Group by feature.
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
    incidents: 'Incidents',
    shift: 'Shift',
    task: 'Task',
    newIncident: 'Report an incident',
    incident: 'Incident',
    conversation: 'Conversation',
    checkIn: 'Check in',
    notFound: 'Page not found',
  },
  a11y: {
    openRole: (role: string) => `Preview the ${role} app`,
    goHome: 'Go to the start screen',
  },
} as const;

export default strings;
