import { router, type Href } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DemoPageRow } from '@/components/demo/DemoPageRow';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { ScreenBackground } from '@/components/ui';
import { setPreviewRole, usePreviewRole, type PreviewRole } from '@/lib/devRole';
import { useResetRebalance } from '@/lib/queries/reallocation';
import { strings } from '@/lib/strings';

/** `null` role = signed out, so the onboarding screens are reachable. */
type DemoPage = { key: keyof typeof strings.demo.pages; role: PreviewRole | null; href: Href };

const pages: DemoPage[] = [
  { key: 'onboarding', role: null, href: '/' },
  { key: 'home', role: 'volunteer', href: '/' },
  { key: 'shift', role: 'volunteer', href: '/shift/s1' },
  { key: 'checkIn', role: 'volunteer', href: '/check-in' },
  { key: 'tasks', role: 'volunteer', href: '/tasks' },
  { key: 'points', role: 'volunteer', href: '/points' },
  { key: 'chat', role: 'volunteer', href: '/chat/group-b' },
  { key: 'cantMakeIt', role: 'volunteer', href: '/cant-make-it/s1' },
  { key: 'reportIncident', role: 'volunteer', href: '/incident/new' },
  { key: 'incidentStatus', role: 'volunteer', href: '/incident/i2' },
  { key: 'yourReports', role: 'volunteer', href: '/chat' },
  { key: 'incidentQueue', role: 'manager', href: '/incidents' },
  { key: 'incidentTriage', role: 'manager', href: '/incident/i1' },
  { key: 'coverRequest', role: 'volunteer', href: '/cover/o1' },
  { key: 'replacementList', role: 'manager', href: '/replacements' },
  { key: 'replacementSend', role: 'manager', href: '/replacements/r2' },
  { key: 'replacementConfirm', role: 'manager', href: '/replacements/r3' },
  { key: 'managerDashboard', role: 'manager', href: '/' },
  { key: 'managerShifts', role: 'manager', href: '/shifts' },
  { key: 'groups', role: 'manager', href: '/manage/groups' },
  { key: 'pointsAdmin', role: 'manager', href: '/manage/points' },
  { key: 'rebalance', role: 'manager', href: '/rebalance' },
  { key: 'rebalanceApprove', role: 'lead', href: '/rebalance/approve' },
  { key: 'teamAward', role: 'manager', href: '/rebalance/award/b' },
  { key: 'teamSplit', role: 'lead', href: '/rebalance/split' },
  { key: 'leadGroup', role: 'lead', href: '/group' },
  { key: 'leadTasks', role: 'lead', href: '/tasks' },
  { key: 'profile', role: 'volunteer', href: '/profile' },
];

/**
 * TEMPORARY (presentation demo): one tap to each finished page, with sample data.
 * Lives outside the Stack.Protected groups so it's reachable signed in or out.
 * Switching role changes which routes exist, so we navigate only after the
 * root layout has re-rendered with the new role (the effect below).
 */
export default function Demo() {
  const role = usePreviewRole();
  const pending = useRef<DemoPage | null>(null);
  const reset = useResetRebalance();

  useEffect(() => {
    const page = pending.current;
    if (page && page.role === role) {
      pending.current = null;
      router.push(page.href);
    }
  }, [role]);

  const open = (page: DemoPage) => {
    if (page.role === role) {
      router.push(page.href);
      return;
    }
    pending.current = page;
    setPreviewRole(page.role);
  };

  return (
    <ScreenBackground>
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right', 'bottom']}>
        <ScrollView contentContainerClassName="flex-grow gap-3 px-5 pb-8 pt-4">
          <ScreenHeader title={strings.demo.title} subtitle={strings.demo.subtitle} />
          {pages.map((page, i) => (
            <DemoPageRow
              key={page.key}
              number={i + 1}
              title={strings.demo.pages[page.key].title}
              body={strings.demo.pages[page.key].body}
              onPress={() => open(page)}
            />
          ))}
          <DemoPageRow
            number={pages.length + 1}
            title={strings.demo.reset.title}
            body={strings.demo.reset.body}
            onPress={() => reset.mutate()}
          />
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}
