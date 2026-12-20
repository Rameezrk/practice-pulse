// @ts-ignore
import AuthGate from '../components/AuthGate';
// @ts-ignore
import PracticePulse from '../components/PracticePulse';

export default function Home() {
  return (
    <AuthGate>
      <PracticePulse />
    </AuthGate>
  );
}
